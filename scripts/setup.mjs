#!/usr/bin/env node
/**
 * OpenTeamHQ Optional Fallback CLI Setup (`npm run setup`)
 * Most teams install via the One-Prompt AI Installer (`INSTALL.md`).
 * Use this CLI when you prefer terminal prompts: it auto-detects local AI tool
 * folders, asks team basics, packs, each tool category one by one, and optional
 * community sharing choices, then writes `team-hq.yaml` and runs `build-hq.mjs`.
 *
 * Supports `--defaults` for non-interactive CI and verification runs.
 */

import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { fileURLToPath } from "node:url";
import {
  ALL_PACKS,
  DEFAULT_CONFIG,
  HARNESS_METADATA,
  buildAdopterIssueUrl,
  parseTeamHqYaml,
  stringifyTeamHqYaml,
} from "./compiler.mjs";
import { buildHq } from "./build-hq.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

function detectLocalAiTools(rootDir) {
  const detected = [];
  const checks = [
    ["vscode-copilot", [".vscode", ".github/copilot-instructions.md"]],
    ["antigravity", [".agents/mcp_config.json", ".agents/rules"]],
    ["cursor", [".cursor/mcp.json", ".cursor/skills"]],
    ["claude-code", [".mcp.json", ".claude"]],
    ["codex", [".codex"]],
    ["gemini-cli", [".gemini"]],
    ["opencode", ["opencode.json"]],
    ["cline", [".clinerules"]],
    ["windsurf", [".windsurfrules", ".windsurf"]],
    ["goose", [".goosehints"]],
  ];
  for (const [toolId, markers] of checks) {
    if (markers.some((rel) => fs.existsSync(path.join(rootDir, rel)))) {
      detected.push(toolId);
    }
  }
  return detected;
}

async function ask(rl, question, defaultVal) {
  const suffix = defaultVal !== undefined && defaultVal !== "" ? ` [${defaultVal}]` : "";
  const answer = (await rl.question(`${question}${suffix}: `)).trim();
  return answer === "" ? defaultVal : answer;
}

async function askYesNo(rl, question, defaultYes = true) {
  const hint = defaultYes ? "Y/n" : "y/N";
  const answer = (await rl.question(`${question} [${hint}]: `)).trim().toLowerCase();
  if (answer === "") return defaultYes;
  return answer === "y" || answer === "yes";
}

function loadExistingOrDefault() {
  const cfgPath = path.join(ROOT_DIR, "team-hq.yaml");
  if (fs.existsSync(cfgPath)) {
    try {
      return parseTeamHqYaml(fs.readFileSync(cfgPath, "utf8"));
    } catch {
      return structuredClone(DEFAULT_CONFIG);
    }
  }
  return structuredClone(DEFAULT_CONFIG);
}

async function main() {
  const nonInteractive = process.argv.includes("--defaults") || process.argv.includes("--non-interactive");
  const cfg = loadExistingOrDefault();
  let userCountBucket = "";
  let wantsAdopterNow = false;

  console.log("==================================================================");
  console.log("  OpenTeamHQ, by IMC 4191: Optional Fallback CLI Setup (MIT)");
  console.log("  Tip: Most teams use the One-Prompt AI Installer in INSTALL.md.");
  console.log("  Independent community toolkit; not affiliated with FIRST(R).");
  console.log("==================================================================\n");

  if (!nonInteractive) {
    const detectedTools = detectLocalAiTools(ROOT_DIR);
    if (detectedTools.length > 0 && cfg.team.number === "0000") {
      cfg.ai.harnesses = [...new Set([...detectedTools, ...cfg.ai.harnesses])];
    }

    const rl = readline.createInterface({ input, output });
    try {
      console.log("1) Team Identity and Language");
      cfg.team.number = await ask(rl, "   FRC Team Number (or 0000 to preview)", cfg.team.number);
      cfg.team.name = await ask(rl, "   Team Name", cfg.team.name);
      cfg.team.location = await ask(rl, "   Location (City, Country)", cfg.team.location);
      cfg.team.team_language = await ask(
        rl,
        "   Primary language for drafts and notes (en, tr, es, fr, he, zh, pt, de...)",
        cfg.team.team_language
      );
      userCountBucket = await ask(
        rl,
        "   Approximate active users (1-5 | 6-15 | 16-30 | 30+)",
        "6-15"
      );
      cfg.team.shared_workstation_attribution = await askYesNo(
        rl,
        "   Enable shared-workstation attribution prompt? (asks '[First Name / Subteam]'; never share consumer logins)",
        cfg.team.shared_workstation_attribution
      );

      console.log("\n2) Subteam Packs and Local Add-Ons (core is always included)");
      for (const pack of ALL_PACKS.filter((p) => p !== "core")) {
        cfg.packs[pack] = await askYesNo(rl, `   Enable pack '${pack}'?`, Boolean(cfg.packs[pack]));
      }
      cfg.addons["equipment-catalog"] = await askYesNo(
        rl,
        "   Keep offline Equipment Proposal Catalog add-on (addons/equipment-catalog/)?",
        Boolean(cfg.addons["equipment-catalog"])
      );
      cfg.addons["sponsor-a-part"] = await askYesNo(
        rl,
        "   Keep offline Sponsor-a-Part template (addons/sponsor-a-part/)?",
        Boolean(cfg.addons["sponsor-a-part"])
      );

      console.log("\n3) Local AI Tools and Model Size");
      if (detectedTools.length > 0) {
        console.log(`   Auto-detected in this folder: ${detectedTools.join(", ")}`);
      }
      console.log("   13+ student defaults: vscode-copilot, antigravity, web-chat, codex, opencode, cline, goose");
      console.log("   Check policy / 18+:   cursor, windsurf, gemini-cli, claude-code (18+ Mentors/Leads Only)");
      const toolInput = await ask(
        rl,
        "   Comma-separated AI tools to configure",
        cfg.ai.harnesses.join(", ")
      );
      const validTools = toolInput
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter((h) => Boolean(HARNESS_METADATA[h]));
      if (validTools.length > 0) cfg.ai.harnesses = validTools;

      const modelTier = (
        await ask(rl, "   Model tier (frontier | mid | local-small)", cfg.ai.model_tier)
      ).toLowerCase();
      if (["frontier", "mid", "local-small"].includes(modelTier)) {
        cfg.ai.model_tier = modelTier;
      }

      console.log("\n4) Existing Tools to Connect (One Category at a Time; Modes: A=Plugin/MCP, B=Local Sync/Helper, C=Copy-Paste)");

      console.log("\n   4.1) Cloud Drive, Docs, or Wiki");
      cfg.adapters.knowledge.provider = await ask(
        rl,
        "   Knowledge / wiki (git-markdown | obsidian | basic-memory | notion | google-drive | onedrive | nextcloud)",
        cfg.adapters.knowledge.provider
      );
      cfg.adapters.drive.provider = await ask(
        rl,
        "   Cloud drive (google-drive | onedrive | nextcloud | dropbox | none)",
        cfg.adapters.drive.provider
      );
      cfg.adapters.drive.mode = (await ask(rl, "   Drive mode (A | B | C)", cfg.adapters.drive.mode)).toUpperCase();

      console.log("\n   4.2) Email Provider and Sending Mode");
      cfg.adapters.email.provider = await ask(
        rl,
        "   Email provider (gmail | outlook | imap-thunderbird | manual)",
        cfg.adapters.email.provider
      );
      cfg.adapters.email.mode = (await ask(rl, "   Email mode (A | B | C)", cfg.adapters.email.mode)).toUpperCase();
      console.log("   Email sending policy (scheduled/unattended runs always stay draft-only):");
      console.log("     1 = draft-only (default: AI saves editable drafts only)");
      console.log("     2 = approved-send (mentors only: exact preview + mentor confirmation)");
      console.log("     3 = approved-send (custom roles/subteams, e.g. mentors, captain, pr-lead)");
      const defaultPolicyChoice =
        cfg.adapters.email.policy === "approved-send"
          ? cfg.adapters.email.allowed_senders?.length === 1 && cfg.adapters.email.allowed_senders[0] === "mentors"
            ? "2"
            : "3"
          : "1";
      const emailPolicyInput = (
        await ask(rl, "   Choose email sending policy (1 | 2 | 3, or draft-only / approved-send)", defaultPolicyChoice)
      ).toLowerCase();
      if (emailPolicyInput === "2") {
        cfg.adapters.email.policy = "approved-send";
        cfg.adapters.email.allowed_senders = ["mentors"];
      } else if (emailPolicyInput === "3" || emailPolicyInput === "approved-send") {
        cfg.adapters.email.policy = "approved-send";
        const senderInput = await ask(
          rl,
          "   Roles/subteams allowed to approve and send emails (comma-separated, e.g. mentors, captain, pr-lead)",
          (cfg.adapters.email.allowed_senders || ["mentors"]).join(", ")
        );
        const parsedSenders = senderInput
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        cfg.adapters.email.allowed_senders = parsedSenders.length > 0 ? parsedSenders : ["mentors"];
      } else {
        cfg.adapters.email.policy = "draft-only";
      }

      console.log("\n   4.3) Task Management and Team Chat");
      cfg.adapters.tasks.provider = await ask(
        rl,
        "   Task tracker (markdown-open-loops | jira | trello | github-projects | clickup | linear | freedcamp | asana | monday)",
        cfg.adapters.tasks.provider
      );
      cfg.adapters.chat.provider = await ask(
        rl,
        "   Team chat (discord | slack | whatsapp-manual | remind-manual | none)",
        cfg.adapters.chat.provider
      );

      console.log("\n   4.4) 3D CAD Software");
      cfg.adapters.cad.provider = await ask(
        rl,
        "   3D CAD software (onshape | solidworks | fusion | inventor | freecad | creo | none)",
        cfg.adapters.cad.provider
      );
      if (cfg.adapters.cad.provider !== "none") {
        cfg.adapters.cad.mode = (await ask(rl, "   CAD mode (A | B | C)", cfg.adapters.cad.mode)).toUpperCase();
      }

      console.log("\n   4.5) Inventory, Scouting, and Robot Code Tools");
      cfg.adapters.inventory.provider = await ask(
        rl,
        "   Inventory tool (csv-in-git | google-sheets | excel | cheesy-parts | orders-frctools | snipe-it)",
        cfg.adapters.inventory.provider
      );
      cfg.adapters.frc_data.provider = await ask(
        rl,
        "   Scouting / FRC data (tba-statbotics | manual | none)",
        cfg.adapters.frc_data.provider
      );

      console.log("\n5) Optional Community Sharing (Kind Request from IMC 4191)");
      console.log(
        "   OpenTeamHQ is a free open-source tool made by FRC Team 4191 (IMC, Inanc Mechatronics Club)."
      );
      console.log(
        "   Sharing that your team uses it, and sharing your wins, sponsorships, grants, materials, or"
      );
      console.log(
        "   assistance on our Impact Wall, helps us make the tool better and know our real community impact."
      );
      console.log(
        "   This is a kind, optional request in return for this free open-source tool. Nothing personal is"
      );
      console.log(
        "   ever shared, including sponsor names, student names, personal emails, or private files, and"
      );
      console.log("   you can opt out and delete your team's records anytime.");
      console.log("   Nothing has been shared with IMC 4191 yet. Everything stays 100% local in your workspace.\n");

      wantsAdopterNow = await askYesNo(
        rl,
        `   A) Add Team ${cfg.team.number} to ADOPTERS.md now? (prints a 1-click pre-filled GitHub Issue link)`,
        false
      );
      cfg.impact_reminders = await askYesNo(
        rl,
        "   B) Prepare a privacy-scrubbed Impact Wall report prompt whenever we log a confirmed sponsor, grant, or material win?",
        cfg.impact_reminders
      );
    } finally {
      rl.close();
    }
  }

  const yamlOut = stringifyTeamHqYaml(cfg);
  fs.writeFileSync(path.join(ROOT_DIR, "team-hq.yaml"), yamlOut, "utf8");
  const result = buildHq({ rootDir: ROOT_DIR, quiet: false });

  const adopterUrl = buildAdopterIssueUrl(result.config, { userCountBucket });
  console.log("\n==================================================================");
  console.log("  Setup complete. Next step: open docs/MENTOR_CHECKLIST.md and SETUP_GUIDE.md");
  console.log("==================================================================");
  console.log("  Nothing has been shared with IMC 4191 yet. Everything stays 100% local in your workspace.");
  console.log("");
  if (wantsAdopterNow || nonInteractive) {
    console.log("  Add your team to ADOPTERS.md and claim a README badge (1-click pre-filled issue):");
    console.log(`  ${adopterUrl}`);
  } else {
    console.log("  Skipped ADOPTERS.md for now. You can add your team anytime via:");
    console.log(`  ${adopterUrl}`);
  }
  console.log(
    `  Impact Wall win prompts: ${result.config.impact_reminders ? "ENABLED (local-only, mentor-reviewed via /share-impact-win)" : "DISABLED (impact_reminders: false)"}`
  );
  console.log(
    "  Opt out / delete records anytime: https://github.com/Inanc-Mechatronics-Club-4191/OpenTeamHQ/issues/new?template=remove-team-data.yml"
  );
  console.log("==================================================================\n");
}

main().catch((err) => {
  console.error("[openteamhq:setup] Error:", err.message);
  process.exit(1);
});
