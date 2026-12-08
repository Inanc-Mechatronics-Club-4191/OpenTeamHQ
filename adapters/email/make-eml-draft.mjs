#!/usr/bin/env node
/**
 * OpenTeamHQ Mode-B Email Draft Generator (.eml)
 * Generates an RFC 5322 draft email with valid Message-ID, Date, CRLF endings,
 * and `X-Unsent: 1` so it opens as an editable draft in Classic Outlook,
 * Thunderbird, Apple Mail, and New Outlook for Windows (v1.2026.105.100+).
 *
 * Also prints a Mode-C Copy-Paste Draft Card to stdout so it works even if the
 * user's mail client does not support `.eml` draft import.
 *
 * Security: `.eml` files are gitignored by default. Never commit recipient PII.
 *
 * Usage:
 *   node adapters/email/make-eml-draft.mjs \
 *     --to "sponsors@example.com" \
 *     --cc "mentor1@team.org, mentor2@team.org" \
 *     --subject "FRC Team 4191 — Local Machining Partnership" \
 *     --body-file "knowledge/comms/drafts/sample.txt" \
 *     --out "raw/private/draft-example.eml"
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        args[key] = true;
      } else {
        args[key] = next;
        i++;
      }
    }
  }
  return args;
}

function sanitizeHeaderValue(value) {
  return String(value ?? "").replace(/[\r\n]+/g, " ").trim();
}

function encodeHeaderIfNeeded(value) {
  const clean = sanitizeHeaderValue(value);
  if (/^[\x20-\x7E]*$/.test(clean)) return clean;
  const b64 = Buffer.from(clean, "utf8").toString("base64");
  return `=?UTF-8?B?${b64}?=`;
}

export function buildEmlDraft({ to = "", cc = "", from = "", subject = "", body = "" }) {
  const dateHeader = new Date().toUTCString();
  const domainPart = from.includes("@") ? from.split("@")[1].replace(/[^a-zA-Z0-9.-]/g, "") : "openteamhq.local";
  const messageId = `<${crypto.randomUUID()}@${domainPart || "openteamhq.local"}>`;

  const headers = [
    `Date: ${dateHeader}`,
    `Message-ID: ${messageId}`,
    `X-Unsent: 1`,
    `MIME-Version: 1.0`,
    `Content-Type: text/plain; charset=UTF-8`,
    `Content-Transfer-Encoding: 8bit`,
  ];

  if (from) headers.push(`From: ${sanitizeHeaderValue(from)}`);
  if (to) headers.push(`To: ${sanitizeHeaderValue(to)}`);
  if (cc) headers.push(`Cc: ${sanitizeHeaderValue(cc)}`);
  headers.push(`Subject: ${encodeHeaderIfNeeded(subject)}`);

  // Normalize all line endings to strict RFC 5322 CRLF (\r\n)
  const normalizedBody = String(body ?? "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/\n/g, "\r\n");
  return `${headers.join("\r\n")}\r\n\r\n${normalizedBody}\r\n`;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || (!args.subject && !args.body && !args["body-file"])) {
    console.log(
      [
        "OpenTeamHQ Draft-Only .eml Generator",
        "Usage:",
        '  node adapters/email/make-eml-draft.mjs --to "a@b.com" --cc "mentor@team.org" --subject "Hello" --body "Text..." [--out "raw/private/draft.eml"]',
        "",
        "Compatibility: Classic Outlook, Thunderbird, Apple Mail, New Outlook >= 1.2026.105.100.",
        "Always prints a Mode-C copy-paste block as fallback. NEVER auto-sends.",
      ].join("\n")
    );
    return;
  }

  let body = args.body || "";
  if (args["body-file"]) {
    body = fs.readFileSync(path.resolve(args["body-file"]), "utf8");
  }

  const eml = buildEmlDraft({
    from: args.from || "",
    to: args.to || "",
    cc: args.cc || "",
    subject: args.subject || "(Draft Subject)",
    body,
  });

  if (args.out) {
    const outPath = path.resolve(args.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, eml, "utf8");
    console.log(`Draft saved to: ${outPath}`);
    console.log("Note: .eml drafts are gitignored. Open in Outlook (New Outlook >= 1.2026.105.100) or Thunderbird to review with a mentor before sending.\n");
  }

  console.log("=== MODE-C COPY-PASTE DRAFT CARD (Fallback for Webmail / Locked Clients) ===");
  console.log(`To:      ${sanitizeHeaderValue(args.to || "[Fill recipient]")}`);
  console.log(`Cc:      ${sanitizeHeaderValue(args.cc || "[Add YPP two-deep mentor CC]")}`);
  console.log(`Subject: ${sanitizeHeaderValue(args.subject || "(Draft Subject)")}`);
  console.log("----------------------------------------------------------------------------");
  console.log(body.trim());
  console.log("============================================================================");
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, "/")}` || process.argv[1]?.endsWith("make-eml-draft.mjs")) {
  main();
}
