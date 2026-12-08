/**
 * OpenTeamHQ Google Apps Script Draft & Inbox Helper (Zero External OAuth App)
 *
 * Built for school-managed Google Workspace accounts where third-party OAuth
 * apps and IMAP App Passwords are blocked by district IT.
 *
 * HARD SAFETY INVARIANT:
 *   This script ONLY reads recent Inbox/Sent thread summaries into a Drive
 *   folder and creates editable drafts with GmailApp.createDraft().
 *   It contains NO outbound send calls. Mentors review and send manually.
 *
 * Setup (2 minutes, inside your team Google account):
 *   1. Open https://script.google.com -> New project -> paste this file.
 *   2. Run `exportRecentThreadsToDrive` once to grant first-party script access.
 *   3. Optional: Add a daily Time-Driven Trigger on `exportRecentThreadsToDrive`
 *      so fresh `inbox-sync.json` / `inbox-sync.md` snapshots stay updated in Drive.
 */

var DEFAULT_DRIVE_FOLDER = "OpenTeamHQ-Inbox-Sync";
var MAX_SNIPPET_LENGTH = 400;

/**
 * Exports recent Inbox and Sent threads (metadata + short plain-text snippet)
 * as JSON and Markdown files inside a Google Drive folder for weekly-check
 * and sponsor-pipeline reconciliation.
 *
 * @param {number} days Lookback window in days (default: 14).
 * @param {string} folderName Target Drive folder name (default: OpenTeamHQ-Inbox-Sync).
 * @return {Object} Export summary metadata.
 */
function exportRecentThreadsToDrive(days, folderName) {
  var lookback = Number(days) > 0 ? Number(days) : 14;
  var targetFolderName = folderName || DEFAULT_DRIVE_FOLDER;
  var query = "(in:inbox OR in:sent) newer_than:" + lookback + "d";
  var threads = GmailApp.search(query, 0, 50);

  var records = [];
  for (var i = 0; i < threads.length; i++) {
    var thread = threads[i];
    var msgs = thread.getMessages();
    if (!msgs || msgs.length === 0) continue;
    var last = msgs[msgs.length - 1];
    var plain = String(last.getPlainBody() || "").replace(/\s+/g, " ").trim();
    if (plain.length > MAX_SNIPPET_LENGTH) {
      plain = plain.slice(0, MAX_SNIPPET_LENGTH - 3).trim() + "...";
    }

    records.push({
      threadId: thread.getId(),
      date: last.getDate().toISOString(),
      from: last.getFrom(),
      to: last.getTo(),
      cc: last.getCc(),
      subject: last.getSubject(),
      messageCount: msgs.length,
      isUnread: thread.isUnread(),
      snippet: plain
    });
  }

  var syncedUtc = new Date().toISOString();
  var payload = {
    synced_utc: syncedUtc,
    days: lookback,
    thread_count: records.length,
    threads: records
  };

  var mdLines = [
    "# Gmail Inbox and Sent Sync (" + syncedUtc + ")",
    "",
    "- Lookback: last " + lookback + " days (" + records.length + " threads)",
    "- Privacy note: Strip personal contacts before committing summaries to Git.",
    "",
    "| Date | From | To | Subject | Unread |",
    "| :--- | :--- | :--- | :--- | :---: |"
  ];

  for (var j = 0; j < records.length; j++) {
    var r = records[j];
    mdLines.push(
      "| " +
        r.date.slice(0, 10) +
        " | " +
        sanitizeCell_(r.from, 40) +
        " | " +
        sanitizeCell_(r.to, 40) +
        " | " +
        sanitizeCell_(r.subject, 70) +
        " | " +
        (r.isUnread ? "yes" : "no") +
        " |"
    );
  }

  var folder = getOrCreateFolder_(targetFolderName);
  upsertTextFile_(folder, "inbox-sync.json", JSON.stringify(payload, null, 2) + "\n", MimeType.PLAIN_TEXT);
  upsertTextFile_(folder, "inbox-sync.md", mdLines.join("\n") + "\n", MimeType.PLAIN_TEXT);

  Logger.log("Exported " + records.length + " threads to Drive folder: " + targetFolderName);
  return { synced_utc: syncedUtc, folder: targetFolderName, thread_count: records.length };
}

/**
 * Creates a native editable Gmail draft from a JSON object.
 * NEVER dispatches email: calls GmailApp.createDraft() only.
 *
 * @param {Object} payload { to, subject, body, cc?, replyTo? }
 * @return {Object} Created draft summary.
 */
function createDraftFromJson(payload) {
  if (!payload || typeof payload !== "object") {
    throw new Error("Payload object is required: { to, subject, body, cc?, replyTo? }");
  }
  var to = String(payload.to || "").trim();
  var subject = String(payload.subject || "").trim();
  var body = String(payload.body || "");

  if (!to || !subject || !body) {
    throw new Error("Draft requires non-empty to, subject, and body fields.");
  }

  var options = {};
  if (payload.cc) options.cc = String(payload.cc).trim();
  if (payload.replyTo) options.replyTo = String(payload.replyTo).trim();

  var draft = GmailApp.createDraft(to, subject, body, options);
  Logger.log("Created draft-only Gmail entry: " + draft.getId() + " -> " + to);

  return {
    draftId: draft.getId(),
    status: "draft-only",
    to: to,
    cc: options.cc || "",
    subject: subject
  };
}

/**
 * Optional mentor test helper (creates one local Draft only, never sends).
 */
function runSampleDraftTest() {
  return createDraftFromJson({
    to: "sponsors@example.org",
    cc: "mentors@example.org",
    subject: "OpenTeamHQ Draft Test (Safe to Delete)",
    body: "This test confirms GmailApp.createDraft works inside your Google Workspace account."
  });
}

function getOrCreateFolder_(name) {
  var iter = DriveApp.getFoldersByName(name);
  if (iter.hasNext()) return iter.next();
  return DriveApp.createFolder(name);
}

function upsertTextFile_(folder, filename, content, mimeType) {
  var existing = folder.getFilesByName(filename);
  if (existing.hasNext()) {
    var file = existing.next();
    file.setContent(content);
    return file;
  }
  return folder.createFile(filename, content, mimeType);
}

function sanitizeCell_(text, maxLen) {
  var clean = String(text || "").replace(/\|/g, "/").replace(/\s+/g, " ").trim();
  return clean.length > maxLen ? clean.slice(0, maxLen - 3) + "..." : clean;
}
