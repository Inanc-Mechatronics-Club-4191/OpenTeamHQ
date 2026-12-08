#!/usr/bin/env python3
"""
OpenTeamHQ Built-In Gmail and IMAP Sync + Native Draft Helper

Zero external dependencies: uses Python 3 standard library only (no pip install,
no Google Cloud Console OAuth app setup).

HARD ARCHITECTURAL SAFETY INVARIANT:
  No outbound mail-sending library is imported anywhere in this file.
  This script can ONLY read Inbox/Sent headers and append messages with the
  \\Draft flag to your mailbox's Drafts folder. It is physically incapable of
  sending email.

Environment variables (NEVER commit passwords or tokens into Git):
  TEAM_IMAP_HOST      IMAP host (default: imap.gmail.com)
  TEAM_IMAP_PORT      IMAP SSL port (default: 993)
  TEAM_IMAP_USER      Mailbox address (for example: sponsors@team4191.org)
  TEAM_IMAP_PASSWORD  IMAP password or Gmail App Password

Subcommands:
  check        Read recent INBOX and Sent messages into JSON + Markdown summary
  draft        Build an RFC-5322 draft and save it to the Drafts folder (or --dry-run)
  test-config  Verify env vars, IMAP SSL login, and detected Sent/Drafts folders
"""

import argparse
import datetime
import email
from email import policy
from email.header import decode_header, make_header
from email.message import EmailMessage
from email.utils import formatdate, make_msgid
import html
import imaplib
import json
import os
import pathlib
import re
import ssl
import sys
import time

DEFAULT_IMAP_HOST = "imap.gmail.com"
DEFAULT_IMAP_PORT = 993
MAX_SNIPPET_CHARS = 400

SENT_CANDIDATES = [
    "[Gmail]/Sent Mail",
    "[Google Mail]/Sent Mail",
    "Sent",
    "Sent Items",
    "Sent Messages",
    "INBOX.Sent",
]

DRAFTS_CANDIDATES = [
    "[Gmail]/Drafts",
    "[Google Mail]/Drafts",
    "Drafts",
    "INBOX.Drafts",
]


def get_env_config():
    host = os.environ.get("TEAM_IMAP_HOST", DEFAULT_IMAP_HOST).strip() or DEFAULT_IMAP_HOST
    port_raw = os.environ.get("TEAM_IMAP_PORT", str(DEFAULT_IMAP_PORT)).strip()
    try:
        port = int(port_raw)
    except ValueError:
        port = DEFAULT_IMAP_PORT
    user = os.environ.get("TEAM_IMAP_USER", "").strip()
    password = os.environ.get("TEAM_IMAP_PASSWORD", "")
    return host, port, user, password


def require_credentials():
    host, port, user, password = get_env_config()
    missing = []
    if not user:
        missing.append("TEAM_IMAP_USER")
    if not password:
        missing.append("TEAM_IMAP_PASSWORD")
    if missing:
        print(
            "[error] Missing required environment variable(s): " + ", ".join(missing),
            file=sys.stderr,
        )
        print(
            "Export them in your shell before running live IMAP sync (never commit them into Git).",
            file=sys.stderr,
        )
        sys.exit(1)
    return host, port, user, password


def open_imap_connection(host, port, user, password):
    context = ssl.create_default_context()
    conn = imaplib.IMAP4_SSL(host, port, ssl_context=context)
    conn.login(user, password)
    return conn


def parse_mailbox_list(conn):
    status, lines = conn.list()
    if status != "OK" or not lines:
        return []
    folders = []
    for raw in lines:
        decoded = raw.decode("utf-8", errors="replace") if isinstance(raw, bytes) else str(raw)
        # Format: (\Flags) "delimiter" "Mailbox Name" or unquoted MailboxName
        match = re.search(r'\)\s+(?:"[^"]*"|NIL)\s+(.+)$', decoded)
        if not match:
            continue
        name = match.group(1).strip()
        if len(name) >= 2 and name.startswith('"') and name.endswith('"'):
            name = name[1:-1].replace('\\"', '"')
        flags_match = re.match(r"\(([^)]*)\)", decoded)
        flags = flags_match.group(1).lower() if flags_match else ""
        folders.append((name, flags))
    return folders


def detect_folder(folders, explicit_name, special_flag, candidates):
    if explicit_name:
        return explicit_name
    for name, flags in folders:
        if special_flag in flags:
            return name
    lower_map = {name.lower(): name for name, _ in folders}
    for cand in candidates:
        if cand.lower() in lower_map:
            return lower_map[cand.lower()]
    return None


def quote_mailbox(name):
    escaped = name.replace("\\", "\\\\").replace('"', '\\"')
    return f'"{escaped}"'


def decode_mime_header(value):
    if not value:
        return ""
    try:
        return str(make_header(decode_header(str(value)))).strip()
    except Exception:
        return str(value).strip()


def extract_snippet(msg, limit=MAX_SNIPPET_CHARS):
    text_body = ""
    html_body = ""

    if msg.is_multipart():
        for part in msg.walk():
            disposition = str(part.get("Content-Disposition") or "").lower()
            if "attachment" in disposition:
                continue
            ctype = part.get_content_type()
            try:
                payload = part.get_payload(decode=True)
            except Exception:
                payload = None
            if not payload:
                continue
            charset = part.get_content_charset() or "utf-8"
            decoded = payload.decode(charset, errors="replace")
            if ctype == "text/plain" and not text_body:
                text_body = decoded
            elif ctype == "text/html" and not html_body:
                html_body = decoded
    else:
        payload = msg.get_payload(decode=True)
        if payload:
            charset = msg.get_content_charset() or "utf-8"
            decoded = payload.decode(charset, errors="replace")
            if msg.get_content_type() == "text/html":
                html_body = decoded
            else:
                text_body = decoded

    raw = text_body
    if not raw and html_body:
        raw = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", html_body, flags=re.IGNORECASE | re.DOTALL)
        raw = re.sub(r"<[^>]+>", " ", raw)
        raw = html.unescape(raw)

    collapsed = re.sub(r"\s+", " ", raw).strip()
    if len(collapsed) > limit:
        return collapsed[: limit - 3].rstrip() + "..."
    return collapsed


def fetch_folder_messages(conn, folder_name, since_str, limit):
    status, _ = conn.select(quote_mailbox(folder_name), readonly=True)
    if status != "OK":
        return []

    status, data = conn.uid("search", None, "SINCE", since_str)
    if status != "OK" or not data or not data[0]:
        return []

    uids = data[0].split()
    selected_uids = list(reversed(uids[-limit:]))
    items = []

    for uid_bytes in selected_uids:
        uid_str = uid_bytes.decode("ascii", errors="replace")
        fetch_status, msg_data = conn.uid("fetch", uid_bytes, "(RFC822)")
        if fetch_status != "OK" or not msg_data:
            continue
        raw_bytes = None
        for part in msg_data:
            if isinstance(part, tuple) and len(part) >= 2 and isinstance(part[1], (bytes, bytearray)):
                raw_bytes = bytes(part[1])
                break
        if not raw_bytes:
            continue

        parsed = email.message_from_bytes(raw_bytes, policy=policy.default)
        items.append(
            {
                "uid": uid_str,
                "folder": folder_name,
                "date": decode_mime_header(parsed.get("Date", "")),
                "from": decode_mime_header(parsed.get("From", "")),
                "to": decode_mime_header(parsed.get("To", "")),
                "cc": decode_mime_header(parsed.get("Cc", "")),
                "subject": decode_mime_header(parsed.get("Subject", "")),
                "message_id": str(parsed.get("Message-ID", "")).strip(),
                "snippet": extract_snippet(parsed, MAX_SNIPPET_CHARS),
            }
        )

    return items


def cmd_check(args):
    host, port, user, password = require_credentials()
    since_dt = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(days=args.days)
    since_str = since_dt.strftime("%d-%b-%Y")

    conn = open_imap_connection(host, port, user, password)
    try:
        folders = parse_mailbox_list(conn)
        sent_folder = detect_folder(folders, args.sent_folder, "\\sent", SENT_CANDIDATES)
        targets = ["INBOX"]
        if sent_folder and sent_folder.upper() != "INBOX":
            targets.append(sent_folder)

        all_messages = []
        for folder in targets:
            all_messages.extend(fetch_folder_messages(conn, folder, since_str, args.limit))
    finally:
        try:
            conn.logout()
        except Exception:
            pass

    synced_utc = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    payload = {
        "synced_utc": synced_utc,
        "host": host,
        "days": args.days,
        "folders_checked": targets,
        "message_count": len(all_messages),
        "messages": all_messages,
    }

    out_path = pathlib.Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    print(f"# Mailbox Sync Summary ({synced_utc})")
    print(f"- Folders checked: {', '.join(targets)}")
    print(f"- Messages synced (last {args.days} days, limit {args.limit}/folder): {len(all_messages)}")
    print(f"- JSON saved to: {out_path}")
    print("- Privacy note: Do not commit unredacted personal contact details into public repositories.\n")
    print("| Folder | Date | From / To | Subject |")
    print("| :--- | :--- | :--- | :--- |")
    for item in all_messages[:25]:
        party = item["to"] if item["folder"] != "INBOX" else item["from"]
        subj = item["subject"].replace("|", "/")[:80]
        party_clean = party.replace("|", "/")[:45]
        date_clean = item["date"].replace("|", "/")[:25]
        print(f"| {item['folder']} | {date_clean} | {party_clean} | {subj} |")
    return 0


def build_rfc5322_draft(to_addr, subject, body, cc_addr="", reply_to="", from_addr=""):
    sender = (from_addr or os.environ.get("TEAM_IMAP_USER", "").strip() or "draft@openteamhq.local").strip()
    domain = sender.split("@", 1)[1] if "@" in sender else "openteamhq.local"
    domain = re.sub(r"[^A-Za-z0-9.-]", "", domain) or "openteamhq.local"

    msg = EmailMessage()
    msg["Date"] = formatdate(localtime=True)
    msg["Message-ID"] = make_msgid(domain=domain)
    msg["From"] = sender
    msg["To"] = to_addr.strip()
    if cc_addr:
        msg["Cc"] = cc_addr.strip()
    if reply_to:
        msg["Reply-To"] = reply_to.strip()
    msg["Subject"] = subject.strip()
    msg["X-OpenTeamHQ-Status"] = "draft-only"
    msg.set_content(body, subtype="plain", charset="utf-8")
    return msg


def cmd_draft(args):
    if args.body_file:
        body = pathlib.Path(args.body_file).read_text(encoding="utf-8")
    elif args.body is not None:
        body = args.body
    else:
        print("[error] Provide either --body or --body-file.", file=sys.stderr)
        return 1

    msg = build_rfc5322_draft(
        to_addr=args.to,
        subject=args.subject,
        body=body,
        cc_addr=args.cc or "",
        reply_to=args.reply_to or "",
        from_addr=args.from_addr or "",
    )

    if args.dry_run:
        print(msg.as_string())
        print("[dry-run] Draft built cleanly (draft-only). No network call was made.")
        return 0

    host, port, user, password = require_credentials()
    conn = open_imap_connection(host, port, user, password)
    try:
        folders = parse_mailbox_list(conn)
        drafts_folder = detect_folder(folders, args.drafts_folder, "\\drafts", DRAFTS_CANDIDATES)
        if not drafts_folder:
            print(
                "[error] Could not auto-detect Drafts folder. Pass --drafts-folder explicitly.",
                file=sys.stderr,
            )
            return 1

        raw_bytes = msg.as_bytes()
        now_time = imaplib.Time2Internaldate(time.time())
        status, resp = conn.append(quote_mailbox(drafts_folder), "(\\Draft)", now_time, raw_bytes)
        if status != "OK":
            print(f"[error] IMAP APPEND to {drafts_folder} failed: {resp}", file=sys.stderr)
            return 1
        print(f"[ok] Draft saved to '{drafts_folder}' on {host} with \\Draft flag (draft-only; not sent).")
        print(f"     To: {args.to}")
        if args.cc:
            print(f"     Cc: {args.cc}")
        print(f"     Subject: {args.subject}")
        print("     Next step: Open Drafts in your mail client and review with a mentor before sending.")
        return 0
    finally:
        try:
            conn.logout()
        except Exception:
            pass


def cmd_test_config(args):
    host, port, user, password = get_env_config()
    print("OpenTeamHQ IMAP Draft-Only Configuration Check")
    print(f"- TEAM_IMAP_HOST:     {host}")
    print(f"- TEAM_IMAP_PORT:     {port}")
    print(f"- TEAM_IMAP_USER:     {user or '(NOT SET)'}")
    print(f"- TEAM_IMAP_PASSWORD: {'(SET - hidden)' if password else '(NOT SET)'}")

    if not user or not password:
        print("\nSet TEAM_IMAP_USER and TEAM_IMAP_PASSWORD (for Gmail, create a 16-char App Password) and re-run.")
        return 1

    conn = open_imap_connection(host, port, user, password)
    try:
        folders = parse_mailbox_list(conn)
        sent = detect_folder(folders, None, "\\sent", SENT_CANDIDATES)
        drafts = detect_folder(folders, None, "\\drafts", DRAFTS_CANDIDATES)
        print(f"\n[ok] IMAP SSL login succeeded ({len(folders)} folders visible).")
        print(f"- Detected Sent folder:   {sent or '(not found; pass --sent-folder)'}")
        print(f"- Detected Drafts folder: {drafts or '(not found; pass --drafts-folder)'}")
        for name, flags in folders[:25]:
            flag_note = f" [{flags}]" if flags else ""
            print(f"  - {name}{flag_note}")
        return 0
    finally:
        try:
            conn.logout()
        except Exception:
            pass


def main():
    parser = argparse.ArgumentParser(
        description="OpenTeamHQ zero-dependency Gmail/IMAP inbox sync and draft-only saver (never sends email)."
    )
    sub = parser.add_subparsers(dest="command", required=True)

    p_check = sub.add_parser("check", help="Read recent INBOX and Sent metadata into JSON + Markdown summary.")
    p_check.add_argument("--days", type=int, default=14, help="Lookback window in days (default: 14)")
    p_check.add_argument("--limit", type=int, default=30, help="Max messages per folder (default: 30)")
    p_check.add_argument("--out", default="raw/comms/inbox-sync.json", help="Output JSON path")
    p_check.add_argument("--sent-folder", default=None, help="Explicit Sent folder name override")
    p_check.set_defaults(func=cmd_check)

    p_draft = sub.add_parser("draft", help="Build RFC-5322 draft and append to Drafts folder (or --dry-run).")
    p_draft.add_argument("--to", required=True, help="Recipient email address")
    p_draft.add_argument("--subject", required=True, help="Draft subject line")
    p_draft.add_argument("--body", default=None, help="Inline plain-text body")
    p_draft.add_argument("--body-file", default=None, help="Path to plain-text draft body file")
    p_draft.add_argument("--cc", default="", help="CC addresses (include YPP two-deep mentors)")
    p_draft.add_argument("--reply-to", default="", help="Optional Reply-To address")
    p_draft.add_argument("--from", dest="from_addr", default="", help="Optional From address")
    p_draft.add_argument("--drafts-folder", default=None, help="Explicit Drafts folder name override")
    p_draft.add_argument("--dry-run", action="store_true", help="Print RFC-5322 draft to stdout without IMAP login")
    p_draft.set_defaults(func=cmd_draft)

    p_test = sub.add_parser("test-config", help="Check env vars, verify IMAP SSL login, and list folders.")
    p_test.set_defaults(func=cmd_test_config)

    args = parser.parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
