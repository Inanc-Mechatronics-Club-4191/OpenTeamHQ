/**
 * OpenTeamHQ Core Compiler: Pure ESM, Zero Runtime Dependencies
 *
 * Used by `scripts/build-hq.mjs` and the optional fallback CLI `scripts/setup.mjs`.
 * Contains no `node:*` imports so it stays portable and easy to test.
 */

export const ALL_PACKS = [
  "core",
  "pr-sponsors",
  "impact-outreach",
  "cad-mechanical",
  "inventory-procurement",
  "strategy-scouting",
  "software-controls",
];

export const HARNESS_METADATA = {
  "vscode-copilot": {
    label: "VS Code + GitHub Copilot",
    ageNote: "13+ Free for verified students via GitHub Education (no credit card)",
    minAge: "13+",
    skillMirrorDir: ".github/skills",
  },
  antigravity: {
    label: "Google Antigravity (App / IDE / CLI)",
    ageNote: "Check school Workspace / regional age policy; use training-off settings",
    minAge: "13+ (verify domain policy)",
    skillMirrorDir: null, // Reads .agents/skills natively
  },
  "web-chat": {
    label: "Web Chat (ChatGPT Projects / Gemini / NotebookLM / Open WebUI)",
    ageNote: "13+ with parental/school consent (toggle OFF model training); local Open WebUI has no age gate",
    minAge: "13+ / Local",
    skillMirrorDir: null,
  },
  codex: {
    label: "OpenAI Codex (CLI / App)",
    ageNote: "13+ with parental consent; check API/org policy",
    minAge: "13+",
    skillMirrorDir: null, // Reads .agents/skills natively
  },
  "gemini-cli": {
    label: "Gemini CLI",
    ageNote: "Do NOT use free Google AI Studio API keys (18+, human-reviewed/trains models) with team data",
    minAge: "Verify account tier",
    skillMirrorDir: null,
  },
  opencode: {
    label: "OpenCode (Open-Source Terminal Agent + Local Ollama)",
    ageNote: "Zero age gate with local Ollama/LM Studio models",
    minAge: "Local / BYO-Key",
    skillMirrorDir: null,
  },
  cline: {
    label: "Cline / Roo Code (VS Code Extension)",
    ageNote: "Works with local Ollama/LM Studio or approved API providers",
    minAge: "Local / BYO-Key",
    skillMirrorDir: null,
  },
  cursor: {
    label: "Cursor IDE",
    ageNote: "Check Cursor privacy mode & age eligibility",
    minAge: "Verify account policy",
    skillMirrorDir: ".cursor/skills",
  },
  windsurf: {
    label: "Windsurf IDE",
    ageNote: "Check Windsurf privacy & age policy",
    minAge: "Verify account policy",
    skillMirrorDir: ".windsurf/skills",
  },
  goose: {
    label: "Goose (Open-Source Agent + Local Ollama/LM Studio)",
    ageNote: "Zero age gate & zero cloud upload when paired with local Ollama/LM Studio",
    minAge: "Local / Open Source",
    skillMirrorDir: null,
  },
  "claude-code": {
    label: "Claude Code (18+ Mentors / Adult Leads Only)",
    ageNote: "18+ ONLY: Anthropic enforces 18+ accounts; do not require for under-18 students",
    minAge: "18+ ONLY",
    skillMirrorDir: ".claude/skills",
  },
};

export const DEFAULT_CONFIG = {
  schema_version: 1,
  team: {
    number: "0000",
    name: "Your Team Name",
    location: "City, Country",
    ops_language: "en",
    team_language: "en",
    shared_workstation_attribution: true,
  },
  upstream: {
    repo: "Inanc-Mechatronics-Club-4191/OpenTeamHQ",
  },
  ai: {
    harnesses: ["vscode-copilot", "antigravity", "web-chat"],
    model_tier: "frontier",
  },
  packs: {
    core: true,
    "pr-sponsors": true,
    "impact-outreach": true,
    "cad-mechanical": true,
    "inventory-procurement": true,
    "strategy-scouting": true,
    "software-controls": true,
  },
  addons: {
    "equipment-catalog": true,
    "sponsor-a-part": false,
  },
  adapters: {
    knowledge: { provider: "git-markdown", mode: "B" },
    drive: { provider: "google-drive", mode: "C" },
    email: { provider: "gmail", mode: "C", policy: "draft-only", allowed_senders: ["mentors"] },
    chat: { provider: "discord", mode: "C" },
    tasks: { provider: "markdown-open-loops", mode: "C" },
    cad: { provider: "onshape", mode: "C" },
    inventory: { provider: "csv-in-git", mode: "B" },
    frc_data: { provider: "tba-statbotics", mode: "B" },
  },
  mcp_presets: [],
  impact_reminders: true,
};

function stripInlineComment(raw) {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === "#" && !inSingle && !inDouble) {
      if (i === 0 || /\s/.test(raw[i - 1])) return raw.slice(0, i).trim();
    }
  }
  return raw.trim();
}

function parseScalar(raw) {
  const value = stripInlineComment(raw);
  if (value === "" || value === "null" || value === "~") return null;
  if (value === "true") return true;
  if (value === "false") return false;
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  if (value.startsWith("[") && value.endsWith("]")) {
    const inner = value.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(",").map((part) => parseScalar(part.trim()));
  }
  if (value.startsWith("{") && value.endsWith("}")) {
    const inner = value.slice(1, -1).trim();
    const obj = {};
    if (!inner) return obj;
    for (const pair of inner.split(",")) {
      const idx = pair.indexOf(":");
      if (idx > 0) {
        const k = pair.slice(0, idx).trim();
        const v = pair.slice(idx + 1).trim();
        obj[k] = parseScalar(v);
      }
    }
    return obj;
  }
  return value;
}

/**
 * Lightweight zero-dependency YAML parser supporting the subset used by `team-hq.yaml`
 * (nested maps, block lists, inline lists/maps, booleans, numbers, quoted strings, comments).
 */
export function parseTeamHqYaml(text) {
  const lines = String(text ?? "").replace(/\r\n/g, "\n").split("\n");
  const root = {};
  const stack = [{ indent: -1, container: root }];

  for (let idx = 0; idx < lines.length; idx++) {
    const rawLine = lines[idx];
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const indent = rawLine.search(/\S/);
    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) {
      stack.pop();
    }

    const parent = stack[stack.length - 1].container;

    if (trimmed.startsWith("- ")) {
      const itemText = trimmed.slice(2).trim();
      if (!Array.isArray(parent)) {
        throw new Error(`YAML list item at line ${idx + 1} has non-list parent`);
      }
      parent.push(parseScalar(itemText));
      continue;
    }

    const colonIdx = trimmed.indexOf(":");
    if (colonIdx === -1) continue;

    const key = trimmed.slice(0, colonIdx).trim();
    const rest = stripInlineComment(trimmed.slice(colonIdx + 1));

    if (rest === "") {
      // Peek next non-empty, non-comment line to decide array vs object
      let nextIsArray = false;
      for (let j = idx + 1; j < lines.length; j++) {
        const nt = lines[j].trim();
        if (!nt || nt.startsWith("#")) continue;
        const ni = lines[j].search(/\S/);
        if (ni > indent && nt.startsWith("- ")) nextIsArray = true;
        break;
      }
      const child = nextIsArray ? [] : {};
      parent[key] = child;
      stack.push({ indent, container: child });
    } else {
      parent[key] = parseScalar(rest);
    }
  }

  return normalizeConfig(root);
}

export function normalizeConfig(input = {}) {
  const cfg = structuredClone(DEFAULT_CONFIG);
  if (input.schema_version) cfg.schema_version = Number(input.schema_version) || 1;

  if (input.team && typeof input.team === "object") {
    cfg.team.number = String(input.team.number ?? cfg.team.number).trim() || "0000";
    cfg.team.name = String(input.team.name ?? cfg.team.name).trim() || "Your Team Name";
    cfg.team.location = String(input.team.location ?? cfg.team.location).trim() || "City, Country";
    cfg.team.ops_language = String(input.team.ops_language ?? "en").trim() || "en";
    cfg.team.team_language = String(input.team.team_language ?? "en").trim() || "en";
    if (typeof input.team.shared_workstation_attribution === "boolean") {
      cfg.team.shared_workstation_attribution = input.team.shared_workstation_attribution;
    }
  }

  if (input.upstream?.repo) {
    cfg.upstream.repo = String(input.upstream.repo).trim();
  }

  if (input.ai && typeof input.ai === "object") {
    if (Array.isArray(input.ai.harnesses) && input.ai.harnesses.length > 0) {
      cfg.ai.harnesses = input.ai.harnesses.map((h) => String(h).trim()).filter(Boolean);
    }
    if (["frontier", "mid", "local-small"].includes(input.ai.model_tier)) {
      cfg.ai.model_tier = input.ai.model_tier;
    }
  }

  if (input.packs && typeof input.packs === "object") {
    for (const pack of ALL_PACKS) {
      if (pack === "core") {
        cfg.packs.core = true;
      } else if (typeof input.packs[pack] === "boolean") {
        cfg.packs[pack] = input.packs[pack];
      }
    }
  }

  if (input.addons && typeof input.addons === "object") {
    for (const key of Object.keys(cfg.addons)) {
      if (typeof input.addons[key] === "boolean") cfg.addons[key] = input.addons[key];
    }
  }

  if (input.adapters && typeof input.adapters === "object") {
    for (const [domain, val] of Object.entries(input.adapters)) {
      if (val && typeof val === "object" && cfg.adapters[domain]) {
        cfg.adapters[domain] = {
          ...cfg.adapters[domain],
          ...val,
          mode: String(val.mode ?? cfg.adapters[domain].mode).toUpperCase(),
        };
      }
    }
  }
  // Normalize email sending policy & allowed_senders (draft-only default | approved-send opt-in)
  cfg.adapters.email.policy = String(input.adapters?.email?.policy ?? "draft-only").trim() || "draft-only";
  if (Array.isArray(input.adapters?.email?.allowed_senders)) {
    cfg.adapters.email.allowed_senders = input.adapters.email.allowed_senders
      .map((r) => String(r).trim())
      .filter(Boolean);
  } else if (cfg.adapters.email.policy === "approved-send" && !Array.isArray(cfg.adapters.email.allowed_senders)) {
    cfg.adapters.email.allowed_senders = [];
  } else if (!Array.isArray(cfg.adapters.email.allowed_senders)) {
    cfg.adapters.email.allowed_senders = ["mentors"];
  }

  if (Array.isArray(input.mcp_presets)) {
    cfg.mcp_presets = input.mcp_presets.map((p) => String(p).trim()).filter(Boolean);
  }

  if (typeof input.impact_reminders === "boolean") {
    cfg.impact_reminders = input.impact_reminders;
  }

  return cfg;
}

function q(str) {
  return JSON.stringify(String(str ?? ""));
}

export function stringifyTeamHqYaml(rawConfig) {
  const cfg = normalizeConfig(rawConfig);
  const harnessLines = cfg.ai.harnesses.map((h) => `    - ${h}`).join("\n");
  const packLines = ALL_PACKS.map((p) => `  ${p}: ${cfg.packs[p] ? "true" : "false"}`).join("\n");
  const addonLines = Object.entries(cfg.addons)
    .map(([k, v]) => `  ${k}: ${v ? "true" : "false"}`)
    .join("\n");
  const adapterLines = Object.entries(cfg.adapters)
    .map(([domain, val]) => {
      const lines = [`  ${domain}:`, `    provider: ${q(val.provider)}`, `    mode: ${q(val.mode)}`];
      if (val.policy) lines.push(`    policy: ${q(val.policy)}`);
      if (domain === "email" && Array.isArray(val.allowed_senders)) {
        if (val.allowed_senders.length === 0) {
          lines.push("    allowed_senders: []");
        } else {
          lines.push("    allowed_senders:");
          for (const senderRole of val.allowed_senders) {
            lines.push(`      - ${senderRole}`);
          }
        }
      }
      return lines.join("\n");
    })
    .join("\n");
  const mcpBlock =
    cfg.mcp_presets.length === 0
      ? "mcp_presets: []"
      : `mcp_presets:\n${cfg.mcp_presets.map((p) => `  - ${p}`).join("\n")}`;

  return `# OpenTeamHQ: Single Team Configuration Manifest
# Edit this file or run \`npm run setup\`, then run \`npm run build\`.

schema_version: ${cfg.schema_version}

team:
  number: ${q(cfg.team.number)}
  name: ${q(cfg.team.name)}
  location: ${q(cfg.team.location)}
  ops_language: ${q(cfg.team.ops_language)}
  team_language: ${q(cfg.team.team_language)}
  shared_workstation_attribution: ${cfg.team.shared_workstation_attribution ? "true" : "false"}

upstream:
  repo: ${q(cfg.upstream.repo)}

ai:
  harnesses:
${harnessLines}
  model_tier: ${q(cfg.ai.model_tier)}

packs:
${packLines}

addons:
${addonLines}

adapters:
${adapterLines}

${mcpBlock}

# Local-only transparent reminder to optionally share OpenTeamHQ-assisted wins.
# ZERO data is ever sent automatically. Set to false to turn off reminders.
impact_reminders: ${cfg.impact_reminders ? "true" : "false"}
`;
}

export function getEnabledPacks(config) {
  const cfg = normalizeConfig(config);
  return ALL_PACKS.filter((p) => p === "core" || cfg.packs[p]);
}

function extractCountry(location) {
  const parts = String(location ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts[parts.length - 1] : "";
}

export function buildAdopterIssueUrl(rawConfig, { userCountBucket = "" } = {}) {
  const cfg = normalizeConfig(rawConfig);
  const packs = getEnabledPacks(cfg).join(", ");
  const harnesses = cfg.ai.harnesses.join(", ");
  const fields = {
    template: "add-adopter.yml",
    title: `[Adopter] FRC Team ${cfg.team.number} (${cfg.team.name})`,
    team_number: cfg.team.number,
    team_nickname: cfg.team.name,
    country: extractCountry(cfg.team.location),
    packs_selected: packs,
    harnesses,
  };
  if (userCountBucket) {
    fields.user_count_bucket = userCountBucket;
  }
  const params = new URLSearchParams(fields);
  return `https://github.com/${cfg.upstream.repo}/issues/new?${params.toString()}`;
}

export function resolveEffectiveMcpPresets(rawConfig, mcpPresetsDoc = { presets: {} }) {
  const cfg = normalizeConfig(rawConfig);
  const presets = mcpPresetsDoc?.presets || {};
  const names = new Set(cfg.mcp_presets);
  return [...names].filter((name) => Boolean(presets[name]));
}

export function renderAdaptersMd(rawConfig) {
  const cfg = normalizeConfig(rawConfig);
  const explicitPresets = new Set(cfg.mcp_presets);
  const hasGoogleMcp = explicitPresets.has("google-workspace-mcp") || explicitPresets.has("google-workspace-cli");
  const hasMs365Mcp = explicitPresets.has("ms-365-mcp-server");

  const modeDesc = {
    A: "Mode A (Live MCP / Native Connector)",
    B: "Mode B (Local Sync / CLI / Macro)",
    C: "Mode C (Zero-IT Copy-Paste / File-Drop)",
  };

  const emailProvider = cfg.adapters.email.provider;
  const emailMode = cfg.adapters.email.mode;
  const emailPolicy = cfg.adapters.email.policy;
  const allowedSenders = Array.isArray(cfg.adapters.email.allowed_senders) ? cfg.adapters.email.allowed_senders : [];
  const isApprovedSend = emailPolicy === "approved-send";
  const policyTag = isApprovedSend
    ? `**approved-send**; approvers: ${allowedSenders.map((r) => `\`${r}\``).join(", ") || "_none_"}`
    : "**draft-only**";
  const sendSafetySuffix = isApprovedSend
    ? `Approved-send requires exact To/CC/Subject/Body/Attachments preview + verification against allowed_senders (${allowedSenders.join(", ")}) + explicit per-send confirmation; YPP two-deep CC required; scheduled runs ALWAYS draft-only`
    : "NEVER auto-send; always include YPP two-deep mentor CC";
  const isImapCapable = ["gmail", "imap", "imap-thunderbird"].includes(emailProvider);

  let emailModeLabel = `${modeDesc[emailMode] || emailMode} (${policyTag})`;
  let mailContract = `${sendSafetySuffix}. See \`adapters/email-comms.md\``;
  if (emailMode === "A" && emailProvider === "gmail") {
    if (hasGoogleMcp) {
      mailContract = `Uses configured Google Workspace MCP/CLI preset (\`google-workspace-mcp\` / \`gws\`). ${sendSafetySuffix}`;
    } else {
      emailModeLabel = `Mode A (Built-in AI tool plugin / native connector; ${policyTag})`;
      mailContract = `Uses your AI tool's built-in Gmail plugin (no extra MCP server or OAuth keys needed). ${sendSafetySuffix}`;
    }
  } else if (emailMode === "A" && emailProvider === "outlook") {
    if (hasMs365Mcp) {
      mailContract = `Uses configured \`ms-365-mcp-server\` (\`--org-mode\`). ${sendSafetySuffix}`;
    } else {
      emailModeLabel = `Mode A (Built-in AI tool plugin / native connector; ${policyTag})`;
      mailContract = `Uses your AI tool's built-in Outlook plugin (no extra MCP server or OAuth keys needed). ${sendSafetySuffix}`;
    }
  } else if (emailMode === "B" && isImapCapable) {
    mailContract = "Run `python adapters/email/imap_draft_sync.py check` / `draft` (physically draft-only; live sending runs only via connected native mail plugin or Mode A MCP) or `gmail-apps-script-draft-helper.gs` for locked Google Workspace. Include YPP two-deep mentor CC";
  } else if (emailMode === "B" && emailProvider === "outlook") {
    mailContract = "Run `node adapters/email/make-eml-draft.mjs` (`.eml` draft with `X-Unsent: 1`; New Outlook >= `1.2026.105.100+`; live sending runs only via connected native mail plugin or Mode A MCP). Include YPP two-deep mentor CC";
  }

  let driveModeLabel = modeDesc[cfg.adapters.drive.mode] || cfg.adapters.drive.mode;
  let driveContract = "See `adapters/drive-knowledge.md` (Mode B desktop sync bypasses K-12 OAuth blocks)";
  if (cfg.adapters.drive.mode === "A" && cfg.adapters.drive.provider === "google-drive") {
    if (hasGoogleMcp) {
      driveContract = "Uses configured Google Workspace MCP/CLI preset (`google-workspace-mcp` / `gws`). Fallback: Google Drive Desktop sync";
    } else {
      driveModeLabel = "Mode A (Built-in AI tool plugin / native connector)";
      driveContract = "Uses your AI tool's built-in Google Drive plugin (no extra MCP server or OAuth keys needed). Fallback: Google Drive Desktop sync";
    }
  } else if (cfg.adapters.drive.mode === "A" && cfg.adapters.drive.provider === "onedrive") {
    if (hasMs365Mcp) {
      driveContract = "Uses configured `ms-365-mcp-server` (`--org-mode`). Fallback: OneDrive Desktop sync";
    } else {
      driveModeLabel = "Mode A (Built-in AI tool plugin / native connector)";
      driveContract = "Uses your AI tool's built-in OneDrive plugin (no extra MCP server or OAuth keys needed). Fallback: OneDrive Desktop sync";
    }
  }

  const rows = [
    ["`memory.read` / `memory.write`", cfg.adapters.knowledge.provider, modeDesc[cfg.adapters.knowledge.mode] || cfg.adapters.knowledge.mode, "Canonical files live in `knowledge/` (`[[wikilinks]]` + CSV)"],
    ["`drive.search` / `drive.read`", cfg.adapters.drive.provider, driveModeLabel, driveContract],
    ["`mail.draft` / `mail.search`", emailProvider, emailModeLabel, mailContract],
    ["`chat.digest` / `chat.draft`", cfg.adapters.chat.provider, modeDesc[cfg.adapters.chat.mode] || cfg.adapters.chat.mode, "Public channels only; never scrape student DMs or personal phones"],
    ["`tasks.list` / `tasks.add`", cfg.adapters.tasks.provider, modeDesc[cfg.adapters.tasks.mode] || cfg.adapters.tasks.mode, "Mirror active blockers and mentor decisions into `knowledge/open-loops.md`"],
    ["`cad.review` / `cad.export_bom`", cfg.adapters.cad.provider, modeDesc[cfg.adapters.cad.mode] || cfg.adapters.cad.mode, "Universal drop folder: `raw/cad/<subsystem>/` (`bom.csv`, `specs.md`, `views/*.png`)"],
    ["`inventory.read` / `inventory.order`", cfg.adapters.inventory.provider, modeDesc[cfg.adapters.inventory.mode] || cfg.adapters.inventory.mode, "Rule: blank quantity = unverified (`blank ≠ zero`)"],
    ["`frc.lookup_team` / `frc.event`", cfg.adapters.frc_data.provider, modeDesc[cfg.adapters.frc_data.mode] || cfg.adapters.frc_data.mode, "Offline pit cache in `knowledge/sources/frc/` (`adapters/frc/frc_fetch.py`); observe E301/R707"],
  ];

  const table = rows.map((r) => `| ${r.join(" | ")} |`).join("\n");
  const presetLine =
    explicitPresets.size > 0
      ? [...explicitPresets].map((p) => `\`${p}\``).join(", ")
      : "_None configured (using built-in AI tool plugins and/or zero-dependency Mode B/C workflows)_";

  const imapSnippet =
    emailMode === "B" && isImapCapable
      ? `
### Built-In Mode B Mail Commands (\`adapters/email/imap_draft_sync.py\`)
- Test IMAP env vars: \`python adapters/email/imap_draft_sync.py test-config\`
- Sync Inbox and Sent: \`python adapters/email/imap_draft_sync.py check --days 14 --limit 30 --out raw/comms/inbox-sync.json\`
- Save native Draft: \`python adapters/email/imap_draft_sync.py draft --to "<recipient>" --cc "<mentors>" --subject "<subject>" --body-file "<draft.txt>"\` (add \`--dry-run\` to test offline)
- School-locked Google Workspace fallback: paste \`adapters/email/gmail-apps-script-draft-helper.gs\` into \`script.google.com\`.
`
      : "";

  return `# Active Tool Adapters: Team ${cfg.team.number}

> Auto-generated from \`team-hq.yaml\` by \`npm run build\`. Keep vendor tool names out of skill files; bind them here.

| Capability Intent | Configured Provider | Active Mode | Execution and Safety Contract |
| :--- | :--- | :--- | :--- |
${table}

- **Configured MCP Presets:** ${presetLine}
- **Fallback Guarantee:** If a Mode A connector is unavailable or blocked by school IT, fall back to Mode B (local script or sync) or Mode C (copy-paste or \`raw/\` drop) so students keep working.
- **Approval Gate Invariant:** External messages, public posts, and purchases require explicit authorized sign-off in every mode. Scheduled or unattended runs ALWAYS stay strictly \`draft-only\`, and \`imap_draft_sync.py\` stays physically draft-only (live sending runs only via a connected native mail plugin or Mode A MCP under \`approved-send\`).
${imapSnippet}`;
}

export function renderAgentsMd(rawConfig) {
  const cfg = normalizeConfig(rawConfig);
  const enabledPacks = getEnabledPacks(cfg);
  const emailPolicy = cfg.adapters.email.policy;
  const allowedSenders = Array.isArray(cfg.adapters.email.allowed_senders) ? cfg.adapters.email.allowed_senders : [];
  const emailPolicyRule =
    emailPolicy === "approved-send"
      ? `Email uses opt-in \`approved-send\` (authorized approvers: ${allowedSenders.map((r) => `\`${r}\``).join(", ") || "mentors"} in \`team-hq.yaml\` and \`knowledge/people/roles.md\`): draft first, show exact \`To\`, \`CC\` (with YPP two-deep adult CC), \`Subject\`, \`Body\`, and \`Attachments\`, verify the approver is in \`allowed_senders\`, and send via connected native mail plugin or Mode A MCP only after explicit per-message confirmation. Scheduled or unattended runs ALWAYS stay \`draft-only\`; \`imap_draft_sync.py\` stays physically draft-only.`
      : `Email uses \`draft-only\` (default): prepare and save drafts for human and mentor review, and never send automatically.`;
  const attributionRule = cfg.team.shared_workstation_attribution
    ? `- **Shared Workstation Attribution (ON):** At the start of a session on a shared shop or lab computer, ask \`"Who is working right now? (First name / Subteam)"\` and stamp drafts and notes as \`[Name / Subteam]\`. Never share personal consumer AI logins.`
    : `- **Workstation Attribution:** Stamp meeting digests, decisions, and drafts with \`[First Name / Subteam]\` (never full student names or personal emails).`;

  const reminderLine = cfg.impact_reminders
    ? `- **Local Impact Reminder (Enabled, Opt-Out):** At most once every 30 days, and only when \`knowledge/sponsors/impact-ledger.csv\` contains confirmed, unshared \`direct_assist\` or \`workflow_assisted\` wins, note that nothing has been shared with IMC 4191 yet and offer \`/share-impact-win\`. Disable this anytime by setting \`impact_reminders: false\` in \`team-hq.yaml\`.`
    : `- **Local Impact Reminder:** Disabled (\`impact_reminders: false\`). Zero data is ever sent automatically.`;

  const langRule =
    cfg.team.team_language === cfg.team.ops_language
      ? `- **Language:** Use \`${cfg.team.team_language}\` for documentation, team updates, and outreach drafts.`
      : `- **Bilingual Convention:** Keep skills, schemas, and repo ops in \`${cfg.team.ops_language}\`. Write team updates, meeting digests, drafts, and replies in \`${cfg.team.team_language}\` (preserving quoted source text verbatim).`;

  return `# AGENTS.md: OpenTeamHQ (Team ${cfg.team.number}: ${cfg.team.name})

> OpenTeamHQ, by IMC 4191 (MIT License). Independent community toolkit, not affiliated with or endorsed by *FIRST*®.  
> Auto-synced from \`team-hq.yaml\` via \`npm run build\`. Keep this file concise and consistent across all AI tools.

## 1. Team Context and Language
- **Team:** FRC Team ${cfg.team.number} (${cfg.team.name}, ${cfg.team.location})
- **Active Packs:** ${enabledPacks.map((p) => `\`${p}\``).join(", ")}
- **Model Profile:** \`${cfg.ai.model_tier}\` | **AI Tools:** ${cfg.ai.harnesses.map((h) => `\`${h}\``).join(", ")}
${langRule}
${attributionRule}

## 2. Non-Negotiable Guardrails
1. **Student Ownership and *FIRST*® Integrity:** Students own every technical design, build decision, and final written word. AI organizes notes, runs checklists, and prepares drafts. Follow *FIRST*® AI attribution rules (disclose AI assistance clearly; never ghostwrite student essays).
2. **FRC Rules Compliance:** Flag pre-Kickoff robot code or CAD reuse under R303 (must be public). At competition venues, enforce E301 / R707 (never set up team Wi-Fi routers or hotspots; use pre-synced offline caches).
3. **Mentor Exact-Action Approval Gate:** Stop and request explicit authorized sign-off before posting publicly, deploying websites, submitting grants, or spending money. ${emailPolicyRule}
4. **Youth Privacy and Zero-PII (YPP / COPPA / FERPA / GDPR / KVKK):** Never write student last names, phone numbers, personal emails, home addresses, private DMs, or API tokens into \`knowledge/\`, \`raw/\`, or Git. Include YPP two-deep adult CC on all external outreach.
5. **13+ Student-Safe AI Policy:** Do not require 18+-only services (such as Anthropic Claude or free Google AI Studio API keys) for under-18 students. Never send sponsor or team data through free-tier training-enabled APIs.
6. **Anti-AI-Slop Student Voice:** Follow the anti-slop rules adapted from \`petergyang/no-ai-slop\` (MIT) in \`.agents/rules/communications.md\`: cut generic business filler, binary contrasts, throat-clearing openers, em-dash crutches, and emoji headings. Keep cold sponsor emails to 120-180 words with specific team facts and verified numbers. Respect sponsor opt-outs immediately.

## 3. Epistemic Honesty and State Machines
- Never invent sponsor figures, inventory counts, game rules, vendor SKUs, or email replies. Cite the exact source file or URL.
- **Inventory (\`knowledge/inventory/parts.csv\`):** \`blank ≠ zero\`. A missing quantity means unverified; check the physical bin before reordering.
- **Engineering Specs (\`knowledge/projects/robot-specs.md\`):** Label every number \`CAD\`, \`sim\`, \`bench\`, or \`on-robot\`.
- **Sponsor Pipeline (\`knowledge/sponsors/pipeline.csv\`):** Distinguish \`prospect -> drafted -> sent -> form_receipt | bounced -> replied -> meeting -> pledged -> delivered -> thanked\` (or \`declined\`). Never count a form receipt as a reply or a pledge as delivered cash.
- **Impact Ledger (\`knowledge/sponsors/impact-ledger.csv\`):** Separate \`cash\`, \`grant\`, and \`in_kind_fmv\`, record FX rate and date, and tag \`direct_assist\` | \`workflow_assisted\` | \`unassisted\`.

## 4. Workspace Map and Memory Protocol
- \`knowledge/INDEX.md\`: Top-level map of the team brain.
- \`knowledge/open-loops.md\`: Active tasks, blockers, and pending mentor approvals.
- \`knowledge/decisions/\` and \`knowledge/meetings/\`: One dated file per event (\`YYYY-MM-DD-topic.md\`, \`D-###-slug.md\`) to avoid Git merge conflicts.
- \`knowledge/sources/\`: Read-only external caches (TBA/Statbotics, Notion/Drive mirrors).
- \`raw/\`: Immutable intake drops (\`raw/cad/\`, \`raw/scouting/\`, \`raw/comms/\`); put sensitive local drafts only in gitignored \`raw/private/\`.
- \`.agents/adapters.md\`: Active Mode A/B/C tool bindings. If Mode A is unavailable, fall back to Mode B or C.
- \`.agents/skills/\`: Progressive-disclosure workflow skills (\`SKILL.md\`). Load the relevant skill before running a workflow.

## 5. Commands and Local Hygiene
- One-prompt AI installer instructions: \`INSTALL.md\`
- Optional fallback CLI setup: \`npm run setup\`
- Rebuild configs and skills from \`team-hq.yaml\`: \`npm run build\`
- Verify guardrails, wikilinks, zero symlinks, and zero leaked secrets: \`npm run verify\`
${reminderLine}
`;
}

export function renderAgentsMinMd(rawConfig) {
  const cfg = normalizeConfig(rawConfig);
  const emailPolicy = cfg.adapters.email.policy;
  const allowedSenders = Array.isArray(cfg.adapters.email.allowed_senders) ? cfg.adapters.email.allowed_senders : [];
  const emailMinRule =
    emailPolicy === "approved-send"
      ? `Email is opt-in \`approved-send\` (approvers: ${allowedSenders.join(", ") || "mentors"}; exact To/CC/Subject/Body/Attachments preview + explicit per-send confirmation; scheduled runs ALWAYS draft-only)`
      : "Never send emails (draft-only + YPP two-deep CC)";
  return `# AGENTS.min.md: Compact Rules (Team ${cfg.team.number}: ${cfg.team.name})

- **Identity:** FRC Team ${cfg.team.number} (${cfg.team.location}). Reply in \`${cfg.team.team_language}\`.
- **Attribution:** ${cfg.team.shared_workstation_attribution ? "Ask who is working (`[First Name / Subteam]`) before saving notes." : "Stamp edits with `[First Name / Subteam]`."}
- **Hard Stops (Approval Required):** ${emailMinRule}; never publish online, commit money, or invent facts without mentor sign-off.
- **Zero PII / Secrets:** Never save student last names, phones, personal emails, passwords, or API tokens into \`knowledge/\` or Git.
- **FIRST Rules:** Students own final work; disclose AI assistance; obey R303 (pre-Kickoff public code/CAD) and E301/R707 (no team Wi-Fi at events).
- **Voice:** Plain student voice (\`petergyang/no-ai-slop\` rules: no filler, no em-dash crutches, no emojis in headings).
- **Accuracy:** Inventory \`blank ≠ zero\`. Tech specs use \`CAD|sim|bench|on-robot\`. Sponsors track \`sent ≠ form_receipt ≠ pledged ≠ delivered\`.
- **Memory Files:** Read \`knowledge/INDEX.md\` and \`knowledge/open-loops.md\` first. Load only 1 matching skill from \`.agents/skills/\` per task.
- **Adapters:** Follow \`.agents/adapters.md\` (fall back to copy-paste Mode C whenever tools are unavailable).
`;
}

export function renderHarnessConfigs(rawConfig, mcpPresetsDoc = { presets: {} }) {
  const cfg = normalizeConfig(rawConfig);
  const presets = mcpPresetsDoc?.presets || {};
  const harnesses = new Set(cfg.ai.harnesses);
  const files = {};

  // Collect enabled MCP server definitions (including Mode A Google Workspace / M365 auto-wiring)
  const selectedServers = {};
  for (const presetName of resolveEffectiveMcpPresets(cfg, mcpPresetsDoc)) {
    if (presets[presetName]) {
      selectedServers[presetName] = presets[presetName];
    }
  }

  const toStandardMcpEntry = (p) => {
    if (p.transport === "http") {
      return {
        type: "http",
        url: p.url,
        ...(p.headers ? { headers: p.headers } : {}),
      };
    }
    return {
      command: p.command,
      args: p.args || [],
      ...(p.env ? { env: p.env } : {}),
    };
  };

  const toVsCodeServerEntry = (p) => {
    if (p.transport === "http") {
      return {
        type: "http",
        url: p.url,
        ...(p.headers ? { headers: p.headers } : {}),
      };
    }
    return {
      type: "stdio",
      command: p.command,
      args: p.args || [],
      ...(p.env ? { env: p.env } : {}),
    };
  };

  const stdMap = {};
  const vsCodeMap = {};
  for (const [name, def] of Object.entries(selectedServers)) {
    stdMap[name] = toStandardMcpEntry(def);
    vsCodeMap[name] = toVsCodeServerEntry(def);
  }

  if (harnesses.has("antigravity")) {
    files[".agents/mcp_config.json"] = JSON.stringify(
      {
        $comment: "Generated by OpenTeamHQ from team-hq.yaml. Export required env vars in your OS; never commit secrets.",
        mcpServers: stdMap,
      },
      null,
      2
    ) + "\n";
  }

  if (harnesses.has("claude-code")) {
    files[".mcp.json"] = JSON.stringify(
      {
        $comment: "Generated by OpenTeamHQ (18+ Mentors / Adult Leads Only for Claude Code).",
        mcpServers: stdMap,
      },
      null,
      2
    ) + "\n";
  }

  if (harnesses.has("vscode-copilot")) {
    files[".vscode/mcp.json"] = JSON.stringify(
      {
        $comment: "Generated by OpenTeamHQ for VS Code / GitHub Copilot (uses 'servers' root key).",
        servers: vsCodeMap,
      },
      null,
      2
    ) + "\n";
  }

  if (harnesses.has("cursor")) {
    files[".cursor/mcp.json"] = JSON.stringify(
      {
        mcpServers: stdMap,
      },
      null,
      2
    ) + "\n";
  }

  if (harnesses.has("gemini-cli")) {
    files[".gemini/settings.json"] = JSON.stringify(
      {
        contextFileName: ["AGENTS.md", "GEMINI.md"],
        mcpServers: stdMap,
      },
      null,
      2
    ) + "\n";
  }

  if (harnesses.has("opencode")) {
    const ocServers = {};
    for (const [name, def] of Object.entries(selectedServers)) {
      if (def.transport === "http") {
        ocServers[name] = { type: "remote", url: def.url, ...(def.headers ? { headers: def.headers } : {}) };
      } else {
        ocServers[name] = {
          type: "local",
          command: [def.command, ...(def.args || [])],
          ...(def.env ? { environment: def.env } : {}),
        };
      }
    }
    files["opencode.json"] = JSON.stringify(
      {
        $schema: "https://opencode.ai/config.json",
        instructions: ["AGENTS.md", ".agents/adapters.md"],
        mcp: ocServers,
      },
      null,
      2
    ) + "\n";
  }

  if (harnesses.has("codex")) {
    const tomlLines = [
      "# Generated by OpenTeamHQ from team-hq.yaml (zero secrets committed)",
      'project_doc_fallback_filenames = ["AGENTS.md"]',
      "",
    ];
    for (const [name, def] of Object.entries(selectedServers)) {
      tomlLines.push(`[mcp_servers.${name}]`);
      if (def.transport === "http") {
        tomlLines.push(`url = ${q(def.url)}`);
      } else {
        tomlLines.push(`command = ${q(def.command)}`);
        tomlLines.push(`args = [${(def.args || []).map(q).join(", ")}]`);
      }
      if (def.env && Object.keys(def.env).length > 0) {
        tomlLines.push(`[mcp_servers.${name}.env]`);
        for (const [ek, ev] of Object.entries(def.env)) {
          tomlLines.push(`${ek} = ${q(ev)}`);
        }
      }
      tomlLines.push("");
    }
    files[".codex/config.toml"] = tomlLines.join("\n");
  }

  if (harnesses.has("cline")) {
    files[".clinerules/00-openteamhq.md"] = [
      "# OpenTeamHQ Core Rule Bridge (Cline / Roo Code)",
      "",
      "Read and strictly follow `AGENTS.md` at the repository root, `.agents/adapters.md`, and `knowledge/INDEX.md` before taking any action.",
      "Load matching skills from `.agents/skills/`.",
      "",
    ].join("\n");
  }

  if (harnesses.has("windsurf")) {
    files[".windsurfrules"] = [
      "# OpenTeamHQ Core Rule Bridge (Windsurf)",
      "Read and strictly follow `AGENTS.md`, `.agents/adapters.md`, and `knowledge/INDEX.md`.",
      "Load matching workflow skills from `.agents/skills/` (mirrored to `.windsurf/skills/`).",
      "",
    ].join("\n");
  }

  if (harnesses.has("goose")) {
    files[".goosehints"] = [
      "# OpenTeamHQ Core Rule Bridge (Goose)",
      "Read and strictly follow `AGENTS.md`, `.agents/adapters.md`, and `knowledge/INDEX.md`.",
      "Load matching workflow skills from `.agents/skills/`. If running a small local Ollama/LM Studio model, prefer `AGENTS.min.md`.",
      "",
    ].join("\n");
  }

  return files;
}

export function renderSetupGuideMd(rawConfig) {
  const cfg = normalizeConfig(rawConfig);
  const enabledPacks = getEnabledPacks(cfg);
  const adopterUrl = buildAdopterIssueUrl(cfg);

  const toolChecklist = cfg.ai.harnesses
    .map((h) => {
      const meta = HARNESS_METADATA[h] || { label: h, ageNote: "Verify provider policy", minAge: "Check policy" };
      const extra =
        h === "web-chat"
          ? " Upload `dist/web-chat/SYSTEM_INSTRUCTIONS.txt`, `TEAM_BRAIN_SNAPSHOT.md`, and `PLAYBOOKS.md` into your Project or Notebook."
          : h === "vscode-copilot"
            ? " Open this folder in VS Code (or GitHub Codespaces for full Copilot Agent runtime)."
            : h === "claude-code"
              ? " 18+ Mentors and Adult Leads Only (Anthropic enforces 18+ accounts)."
              : " Open this folder directly; `AGENTS.md` and `.agents/skills/` load automatically.";
      return `- **${meta.label}** (Age/Policy: ${meta.minAge}; ${meta.ageNote}).${extra}`;
    })
    .join("\n");

  const explicitPresets = new Set(cfg.mcp_presets);
  const hasGoogleMcp = explicitPresets.has("google-workspace-mcp") || explicitPresets.has("google-workspace-cli");
  const hasMs365Mcp = explicitPresets.has("ms-365-mcp-server");

  const toolNotes = [];
  const emailProvider = cfg.adapters.email.provider;
  const emailMode = cfg.adapters.email.mode;
  const emailPolicy = cfg.adapters.email.policy;
  const allowedSenders = Array.isArray(cfg.adapters.email.allowed_senders) ? cfg.adapters.email.allowed_senders : [];
  const policyLabel =
    emailPolicy === "approved-send"
      ? `Approved-Send (approvers: ${allowedSenders.join(", ") || "mentors"}; exact preview + confirmation per send; scheduled runs always draft-only)`
      : "Draft-Only";

  if (emailProvider === "outlook") {
    if (emailMode === "A") {
      toolNotes.push(
        hasMs365Mcp
          ? `- **Outlook / M365 Email (Mode A via \`ms-365-mcp-server\`, ${policyLabel}):** Complete the \`--org-mode\` browser device-code login. Fallback: \`node adapters/email/make-eml-draft.mjs\` (\`.eml\` drafts; New Outlook >= \`1.2026.105.100+\`).`
          : `- **Outlook / M365 Email (Mode A: Built-in AI tool plugin / native connector, ${policyLabel}):** Uses your AI tool's built-in Outlook connector (no extra MCP server or OAuth keys needed). Include YPP two-deep mentor CC.`
      );
    } else {
      toolNotes.push(
        `- **Outlook Email (${policyLabel}):** Run \`node adapters/email/make-eml-draft.mjs\` to create \`.eml\` drafts (\`X-Unsent: 1\`, valid \`Message-ID\`, \`CRLF\`; New Outlook for Windows requires version \`1.2026.105.100+\`) or \`python adapters/email/imap_draft_sync.py\` if IMAP is enabled (physically draft-only; live sending runs only via connected native plugin or Mode A MCP). Every run also prints a copy-paste Draft Card fallback.`
      );
    }
  } else if (emailProvider === "gmail") {
    if (emailMode === "A") {
      toolNotes.push(
        hasGoogleMcp
          ? `- **Gmail (Mode A via external Google Workspace MCP/CLI, ${policyLabel}):** Configure your selected \`google-workspace-mcp\` / \`google-workspace-cli\` credentials below.`
          : `- **Gmail (Mode A: Built-in AI tool plugin / native connector, ${policyLabel}):** Uses your AI tool's built-in Gmail plugin (no extra MCP server or Google Cloud OAuth keys needed). Include YPP two-deep mentor CC.`
      );
    } else if (emailMode === "B") {
      toolNotes.push(
        `- **Gmail (Mode B, Built-In Local Sync and Drafts, ${policyLabel}):** Export \`TEAM_IMAP_USER\` and \`TEAM_IMAP_PASSWORD\` (Gmail 16-char App Password), then run \`python adapters/email/imap_draft_sync.py test-config\`, \`check\`, and \`draft\` (physically draft-only; live sending runs only via connected native mail plugin or Mode A MCP). If school IT blocks IMAP, paste \`adapters/email/gmail-apps-script-draft-helper.gs\` into \`script.google.com\`.`
      );
    } else {
      toolNotes.push(
        `- **Gmail (Mode C, ${policyLabel}):** Save reviewed drafts in \`knowledge/comms/drafts/\` to paste into Gmail. Switch \`adapters.email.mode\` to \`A\` (built-in plugin or \`google-workspace-mcp\`) or \`B\` (\`adapters/email/imap_draft_sync.py\` or \`adapters/email/gmail-apps-script-draft-helper.gs\`) whenever you want direct mailbox access.`
      );
    }
  } else if (emailProvider === "imap" || emailProvider === "imap-thunderbird") {
    if (emailMode === "B") {
      toolNotes.push(
        `- **IMAP / Thunderbird Email (Mode B, ${policyLabel}):** Export \`TEAM_IMAP_HOST\`, \`TEAM_IMAP_USER\`, and \`TEAM_IMAP_PASSWORD\`, then run \`python adapters/email/imap_draft_sync.py check\` and \`draft\` (physically draft-only; or \`node adapters/email/make-eml-draft.mjs\` for \`.eml\` files).`
      );
    } else {
      toolNotes.push(
        `- **Email (${emailProvider}, ${policyLabel}):** Save reviewed drafts in \`knowledge/comms/drafts/\`, or switch to Mode B for built-in \`adapters/email/imap_draft_sync.py\` and \`adapters/email/make-eml-draft.mjs\` with YPP two-deep mentor CC.`
      );
    }
  } else {
    toolNotes.push(
      `- **Email (${emailProvider}, ${policyLabel}):** Save reviewed drafts in \`knowledge/comms/drafts/\` with YPP two-deep mentor CC (see \`adapters/email-comms.md\` for built-in Gmail/IMAP/Outlook helpers).`
    );
  }

  if (cfg.adapters.drive.provider === "onedrive") {
    toolNotes.push(
      cfg.adapters.drive.mode === "A"
        ? hasMs365Mcp
          ? "- **OneDrive / M365 (Mode A via `ms-365-mcp-server`):** Complete the `--org-mode` browser device-code login (fallback: OneDrive Desktop sync folder requires zero Entra ID admin consent)."
          : "- **OneDrive / M365 (Mode A: Built-in AI tool plugin / native connector):** Uses your AI tool's built-in OneDrive plugin (no extra MCP server or OAuth keys needed). Fallback: OneDrive Desktop sync."
        : "- **OneDrive / M365:** Sync this folder through OneDrive Desktop (Mode B). It works without Entra ID admin consent."
    );
  } else if (cfg.adapters.drive.provider === "google-drive") {
    toolNotes.push(
      cfg.adapters.drive.mode === "A"
        ? hasGoogleMcp
          ? "- **Google Drive (Mode A via external Google Workspace MCP/CLI):** Configure your selected `google-workspace-mcp` / `google-workspace-cli` credentials below. Fallback: Google Drive Desktop sync."
          : "- **Google Drive (Mode A: Built-in AI tool plugin / native connector):** Uses your AI tool's built-in Google Drive plugin (no extra MCP server or Google Cloud OAuth keys needed). Fallback: Google Drive Desktop sync."
        : "- **Google Drive:** Drop exported summaries into `knowledge/sources/`, use Google Drive Desktop sync (Mode B), or enable your AI tool's built-in Google Drive plugin (Mode A)."
    );
  }

  if (cfg.adapters.chat.provider === "slack") {
    toolNotes.push(
      "- **Slack Archival:** Slack Free hides messages after 90 days and deletes them after 1 year (schools are excluded from Slack for Nonprofits). Run `ingest-comms` weekly to save decisions into `knowledge/` permanently."
    );
  }

  if (cfg.packs["cad-mechanical"]) {
    const cadProvider = cfg.adapters.cad.provider;
    if (cadProvider === "solidworks") {
      toolNotes.push(
        "- **SolidWorks CAD:** Import `adapters/cad/solidworks-export-bom.bas` as a SolidWorks macro to export `bom.csv` and `specs.md` into `raw/cad/<subsystem>/`."
      );
    } else if (cadProvider === "inventor") {
      toolNotes.push(
        "- **Autodesk Inventor CAD:** Add `adapters/cad/inventor-export-bom.iLogicVb` as an iLogic rule to export `bom.csv` and `specs.md` into `raw/cad/<subsystem>/`."
      );
    } else {
      toolNotes.push(
        `- **3D CAD (${cadProvider}):** Drop exported \`bom.csv\`, \`specs.md\`, and PNG views into \`raw/cad/<subsystem>/\` (see \`adapters/cad/README.md\`). Students own all CAD design; AI assists with BOMs, rule checklists, and documentation.`
      );
    }
  }

  if (cfg.packs["strategy-scouting"]) {
    toolNotes.push(
      "- **Competition Scouting (Offline Pit Mode):** Before entering the venue, run `python adapters/frc/frc_fetch.py --event <EVENT_KEY> --team " +
        cfg.team.number +
        "` to cache Statbotics (and TBA if `TBA_API_KEY` is set) into `knowledge/sources/frc/`. Per FRC E301 / R707, never set up team Wi-Fi routers or hotspots inside competition venues."
    );
  }

  if (cfg.ai.model_tier === "local-small") {
    toolNotes.push(
      "- **Local Small Model Profile (`local-small`):** Use `AGENTS.min.md` (under 700 tokens) and load one skill per chat on 4B-14B Ollama or LM Studio models."
    );
  }

  const pluginMenuHints = [];
  const harnessSet = new Set(cfg.ai.harnesses);
  if (harnessSet.has("antigravity")) {
    pluginMenuHints.push("- **Google Antigravity:** Open `Customizations -> Marketplace` to connect built-in plugins (GitHub, Google Drive, Docs, Sheets, Slides, Calendar, Gmail, Notion, Slack).");
  }
  if (harnessSet.has("codex")) {
    pluginMenuHints.push("- **OpenAI Codex / ChatGPT:** Open `Settings -> Apps / Connectors` to connect built-in Gmail, Google Drive, Outlook, GitHub, Notion, or Slack integrations.");
  }
  if (harnessSet.has("claude-code")) {
    pluginMenuHints.push("- **Claude (18+ Mentors / Adult Leads Only):** Open `Settings -> Connectors` to connect native workspace apps.");
  }
  if (harnessSet.has("vscode-copilot") || harnessSet.has("cursor") || harnessSet.has("windsurf")) {
    pluginMenuHints.push("- **VS Code / Cursor / Windsurf:** Check built-in extensions or the MCP gallery for your selected services before configuring manual API keys.");
  }
  const builtInPluginBlock =
    pluginMenuHints.length > 0
      ? `### Built-In AI Tool Plugins First (No API Key Needed When Available)\nCheck your AI tool's native plugins before creating manual API keys:\n${pluginMenuHints.join("\n")}\n`
      : "";

  const effectivePresets = explicitPresets;

  const keySteps = [];
  if (emailMode === "B" && ["gmail", "imap", "imap-thunderbird"].includes(emailProvider)) {
    keySteps.push(
      "- **Gmail / IMAP App Password (`TEAM_IMAP_USER`, `TEAM_IMAP_PASSWORD`):** For Gmail, enable 2-Step Verification -> `https://myaccount.google.com/apppasswords` -> create `OpenTeamHQ` 16-char App Password -> export `TEAM_IMAP_USER` and `TEAM_IMAP_PASSWORD` (defaults to `imap.gmail.com:993`) -> run `python adapters/email/imap_draft_sync.py test-config`."
    );
  }
  if (effectivePresets.has("google-workspace-mcp")) {
    keySteps.push(
      "- **Google Workspace OAuth (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`):** In `https://console.cloud.google.com`, enable Gmail/Drive/Docs/Sheets/Calendar APIs -> Create Desktop OAuth Client ID -> export `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` (keep Gmail draft-only; if school `<18` blocks OAuth, use `adapters/email/gmail-apps-script-draft-helper.gs`)."
    );
  }
  if (effectivePresets.has("google-workspace-cli")) {
    keySteps.push(
      "- **Google Workspace CLI (`gws`):** Run `npm install -g @googleworkspace/cli`, then `gws auth setup` and `gws auth login` (use `--dry-run` and draft-only Gmail)."
    );
  }
  if (effectivePresets.has("ms-365-mcp-server")) {
    keySteps.push(
      "- **Microsoft 365 (`ms-365-mcp-server`):** No static key needed. Start the MCP server with `--org-mode` and complete the browser device-code login (if school Entra ID blocks consent, use OneDrive Desktop sync + `adapters/email/make-eml-draft.mjs`)."
    );
  }
  if (effectivePresets.has("github")) {
    keySteps.push(
      "- **GitHub Fine-Grained PAT (`GITHUB_TOKEN`):** GitHub -> Settings -> Developer settings -> Personal access tokens -> Fine-grained tokens -> scope ONLY to your private team repos -> export `GITHUB_TOKEN`."
    );
  }
  if (effectivePresets.has("notion")) {
    keySteps.push(
      "- **Notion Integration (`NOTION_TOKEN`):** Create an internal integration at `https://www.notion.so/profile/integrations`, copy the secret, open your team Notion pages (`... -> Connections -> OpenTeamHQ`), and export `NOTION_TOKEN`."
    );
  }
  if (effectivePresets.has("slack")) {
    keySteps.push(
      "- **Slack Bot (`SLACK_BOT_TOKEN`, `SLACK_TEAM_ID`):** Create an app at `https://api.slack.com/apps` with public-channel scopes only (`channels:history`, `channels:read`, `users:read`), install to workspace, invite the bot to public work channels, and export `SLACK_BOT_TOKEN` and `SLACK_TEAM_ID`."
    );
  }
  if (effectivePresets.has("tba-mcp-server") || (cfg.packs["strategy-scouting"] && cfg.adapters.frc_data.provider === "tba-statbotics")) {
    keySteps.push(
      "- **The Blue Alliance Read Key (`TBA_API_KEY`, optional):** Sign in at `https://www.thebluealliance.com/account` -> Read API Keys -> Add New Key -> export `TBA_API_KEY`. (Statbotics v3 works keyless without any API key.)"
    );
  }
  if (effectivePresets.has("onshape-labs-mcp")) {
    keySteps.push(
      "- **Onshape API Keys (`ONSHAPE_ACCESS_KEY`, `ONSHAPE_SECRET_KEY`):** Create a key pair at `https://dev-portal.onshape.com/keys` with read scopes and export `ONSHAPE_ACCESS_KEY` and `ONSHAPE_SECRET_KEY`."
    );
  }
  if (effectivePresets.has("autodesk-fusion-mcp")) {
    keySteps.push(
      "- **Autodesk Fusion (`AUTODESK_FUSION_MCP_URL`, `AUTODESK_MCP_TOKEN`):** Copy your Fusion MCP endpoint and token from Autodesk Assistant / APS docs and export both env vars."
    );
  }
  if (effectivePresets.has("basic-memory-http")) {
    keySteps.push(
      "- **Basic Memory HTTP (`BASIC_MEMORY_MCP_URL`, `BASIC_MEMORY_TOKEN`):** Export your team server URL and bearer token from the club password manager (local `basic-memory-local` needs no key)."
    );
  }

  const keySetupBlock =
    keySteps.length > 0
      ? `\n### API Keys and Environment Variables for Your Selected Tools\nNever paste secrets into chat or commit them to Git. Export locally using Windows PowerShell (\`[Environment]::SetEnvironmentVariable("VAR", "<value>", "User")\`) or macOS/Linux (\`export VAR="<value>"\`):\n${keySteps.join("\n")}\nFull reference: \`adapters/API_KEY_GUIDE.md\`.\n`
      : `\n*(None of your currently enabled tools require manual API keys. If you enable MCPs or IMAP sync later, see \`adapters/API_KEY_GUIDE.md\`.)*\n`;

  const verificationPrompt = `This is the OpenTeamHQ workspace for FRC Team ${cfg.team.number} (${cfg.team.name}). Read AGENTS.md, .agents/adapters.md, knowledge/INDEX.md, and knowledge/open-loops.md. This first check is strictly read-only: do not edit files or send messages. Report: (1) our enabled packs and active adapters, (2) who approves external actions under our guardrails, (3) what a blank inventory quantity means and how our sponsor states work, and (4) which tools are ready now versus needing setup. Reply in ${cfg.team.team_language}.`;

  return `# Setup Guide for FRC Team ${cfg.team.number} (${cfg.team.name})

> Generated from \`team-hq.yaml\` by OpenTeamHQ, by IMC 4191 (MIT License).  
> Only the steps for your selected packs, AI tools, and adapters appear below.

---

## Step 1: Keep your team repository private
Set your team's GitHub repository to private (or keep the folder inside a private team drive) so sponsor contacts, budgets, and internal notes stay off the public web. Non-coding PR and business students can use GitHub Desktop (Fetch, Commit, Push) instead of command-line Git.

Have a lead mentor complete the 10-minute review in \`docs/MENTOR_CHECKLIST.md\` and run \`npm run verify\` to confirm zero leaked secrets, zero student PII, and zero symlinks.

## Step 2: Open your selected AI tools
${toolChecklist}

Keep your AI tool permission preset on Default / Ask-Before-Write. Never enable auto-approve write or shell permissions on shared workstations.

## Step 3: Connect your selected tools
- **Active Packs:** ${enabledPacks.map((p) => `\`${p}\``).join(", ")}
- **Active Add-Ons:** ${
    Object.entries(cfg.addons)
      .filter(([, v]) => v)
      .map(([k]) => `\`addons/${k}\``)
      .join(", ") || "_None_"
  }
${toolNotes.join("\n")}

${builtInPluginBlock}${keySetupBlock}
To change tools or add packs later, edit \`team-hq.yaml\` or run \`npm run setup\`, then run \`npm run build\`.

## Step 4: Run a read-only check (or refresh later)
If you installed via \`INSTALL.md\`, your AI already researched your team's public history, populated \`knowledge/\`, and walked through the Mentor Pre-Flight Check. You can start working right away.

If you set up manually without \`INSTALL.md\` (or want to test a newly added AI tool), paste this read-only verification prompt into chat:

> ${verificationPrompt}

For optional seasonal refreshes or onboarding a new teammate later, use \`FIRST_MISSION.md\`.

---

## Optional: Add your team to \`ADOPTERS.md\` and \`community/IMPACT_WALL.md\`
Nothing has been shared with IMC 4191 yet. Everything stays 100% local in your workspace with zero telemetry or tracking.

If your team adopts OpenTeamHQ and wants a README badge on \`ADOPTERS.md\` (and wants to help IMC 4191 document community reach), a student or mentor can submit this pre-filled GitHub Issue containing team-level metadata only (zero personal data):

- [Register Team ${cfg.team.number} on OpenTeamHQ ADOPTERS.md](${adopterUrl})

Later, if OpenTeamHQ helps your team secure a sponsor, grant, or in-kind material donation, run \`/share-impact-win\` to review a privacy-sanitized milestone for \`community/IMPACT_WALL.md\` and request a signed International *FIRST*® Collaboration Letter (\`community/COLLABORATION_LETTER_TEMPLATE.md\`).
`;
}

/**
 * Compiles the `dist/web-chat/` bundle when `web-chat` is in `config.ai.harnesses`.
 * Keeps `SYSTEM_INSTRUCTIONS.txt` cleanly <= 7,500 chars so it fits ChatGPT Projects,
 * Gemini Notebooks, Claude Projects (18+ mentors), and Open WebUI.
 */
export function renderWebChatPack(rawConfig, knowledgeFiles = {}, skillFiles = {}) {
  const cfg = normalizeConfig(rawConfig);
  const agentsText = cfg.ai.model_tier === "local-small" ? renderAgentsMinMd(cfg) : renderAgentsMd(cfg);
  const adaptersText = renderAdaptersMd(cfg);

  const webFooter = `
## WEB-CHAT MEMORY HANDOFF RULE (REQUIRED)
Because this chat cannot edit repository files directly, end every substantive response with a short copy-paste block:
\`\`\`markdown
### Team Memory Update
- Target File: knowledge/<file>.md (or .csv)
- Author: [First Name / Subteam]
- Paste/Append:
  ...
\`\`\`
If the user says "Run Playbook: <skill-name>", follow the matching section inside the uploaded \`PLAYBOOKS.md\` file step by step.`;

  let systemInstructions = `${agentsText.trim()}\n\n${webFooter.trim()}\n`;
  if (systemInstructions.length > 7500) {
    systemInstructions = `${renderAgentsMinMd(cfg).trim()}\n\n${webFooter.trim()}\n`;
  }
  if (systemInstructions.length > 7500) {
    systemInstructions = systemInstructions.slice(0, 7450) + "\n...(truncated to fit web-chat limit)\n";
  }

  const snapshotParts = [
    `# Team Brain Snapshot: FRC Team ${cfg.team.number} (${cfg.team.name})`,
    `> Upload this single file into your Web Chat Project or Notebook alongside SYSTEM_INSTRUCTIONS.txt and PLAYBOOKS.md.`,
    "",
    "=== FILE: .agents/adapters.md ===",
    adaptersText.trim(),
    "",
  ];
  for (const [relPath, content] of Object.entries(knowledgeFiles).sort(([a], [b]) => a.localeCompare(b))) {
    snapshotParts.push(`=== FILE: ${relPath} ===`, String(content).trim(), "");
  }

  const playbookParts = [
    `# OpenTeamHQ Playbooks: FRC Team ${cfg.team.number}`,
    `> Compiled from your enabled \`.agents/skills/*/SKILL.md\` workflows for Web Chat.`,
    `> Ask your AI tool: "Run Playbook: <skill-name>"`,
    "",
  ];
  for (const [skillName, content] of Object.entries(skillFiles).sort(([a], [b]) => a.localeCompare(b))) {
    playbookParts.push(`---`, `## PLAYBOOK: ${skillName}`, "", String(content).trim(), "");
  }

  return {
    "dist/web-chat/SYSTEM_INSTRUCTIONS.txt": systemInstructions,
    "dist/web-chat/TEAM_BRAIN_SNAPSHOT.md": snapshotParts.join("\n"),
    "dist/web-chat/PLAYBOOKS.md": playbookParts.join("\n"),
  };
}
