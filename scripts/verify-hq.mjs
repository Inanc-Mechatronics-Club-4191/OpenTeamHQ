#!/usr/bin/env node
/**
 * OpenTeamHQ Verifier & Hygiene Scanner (`npm run verify`)
 * Checks:
 *  1. `team-hq.yaml` parses cleanly & adheres to schema guardrails
 *  2. `AGENTS.md` exists and is <= 250 lines
 *  3. ZERO symbolic links anywhere in the repo (prevents silent Windows breakage)
 *  4. Every `SKILL.md` in `packs/` and `.agents/skills/` has valid agentskills.io YAML frontmatter & zero mojibake
 *  5. Every `[[wikilink]]` in `knowledge/` Markdown files resolves cleanly
 *  6. Zero leaked secrets, tokens, private Drive resourcekeys, raw/private files, or hardcoded IMC private endpoints
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ALL_PACKS, parseTeamHqYaml } from "./compiler.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootArgIdx = process.argv.indexOf("--root");
const ROOT_DIR =
  rootArgIdx !== -1 && process.argv[rootArgIdx + 1]
    ? path.resolve(process.argv[rootArgIdx + 1])
    : path.resolve(__dirname, "..");

const errors = [];
const warnings = [];

const SKIP_DIRS = new Set([".git", "node_modules", ".venv", "__pycache__"]);

// Regex rules assembled cleanly so the scanner doesn't false-positive on its own source file
const SECRET_PATTERNS = [
  { name: "64-char hex token", regex: /(?<![0-9a-f])[0-9a-f]{64}(?![0-9a-f])/i, allowIn: ["package-lock.json"] },
  { name: "GitHub PAT", regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{25,}\b/ },
  { name: "GitHub Fine-Grained PAT", regex: /\bgithub_pat_[A-Za-z0-9_]{30,}\b/ },
  { name: "OpenAI/Anthropic API key", regex: /\bsk-(?:proj-|ant-)?[A-Za-z0-9_-]{24,}\b/ },
  { name: "Google API key", regex: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { name: "Slack Bot/User Token", regex: /\bxox[baprs]-[0-9A-Za-z-]{20,}\b/ },
  { name: "Private key block", regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: "Google Drive resourcekey leak", regex: /[?&]resourcekey=/i },
  { name: "Private IMC VPS endpoint", regex: /\bmemory\.imc4191\.org\b/i },
  { name: "Microsoft Clarity tracking tag", regex: /clarity\.ms\/tag\//i },
];

// Checked ONLY when team.number === "0000" (upstream public template repo) so IMC 4191's
// own public website/email never false-positive when Team 4191 installs OpenTeamHQ for itself.
const TEMPLATE_ONLY_PATTERNS = [
  {
    name: "Upstream template contamination: IMC 4191 club website/email",
    regex: /\b(?:imctevitol\.org|team4191@gmail\.com)\b/i,
  },
];

const MOJIBAKE_PATTERN = /(?:\u00C3[\x80-\xBF]|\u00E2\u20AC[\u2122\u201C\u201D\u2013\u2014]|\uFFFD)/;

function walkAll(dir, onEntry) {
  for (const name of fs.readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = path.join(dir, name);
    const stat = fs.lstatSync(full);
    const rel = path.relative(ROOT_DIR, full).replace(/\\/g, "/");
    onEntry(full, rel, stat);
    if (stat.isDirectory() && !stat.isSymbolicLink()) {
      walkAll(full, onEntry);
    }
  }
}

function checkTeamHqYaml() {
  const cfgPath = path.join(ROOT_DIR, "team-hq.yaml");
  if (!fs.existsSync(cfgPath)) {
    errors.push("Missing required root manifest: team-hq.yaml");
    return null;
  }
  try {
    const cfg = parseTeamHqYaml(fs.readFileSync(cfgPath, "utf8"));
    if (!cfg.team.number) errors.push("team-hq.yaml: team.number is required");
    const emailPolicy = cfg.adapters.email.policy;
    if (emailPolicy !== "draft-only" && emailPolicy !== "approved-send") {
      errors.push(`team-hq.yaml: adapters.email.policy must be 'draft-only' or 'approved-send' (got '${emailPolicy}')`);
    }
    if (emailPolicy === "approved-send") {
      const senders = cfg.adapters.email.allowed_senders;
      if (!Array.isArray(senders) || senders.length === 0) {
        errors.push("team-hq.yaml: adapters.email.allowed_senders must be a non-empty list when policy is 'approved-send'");
      }
    }
    if (!Array.isArray(cfg.ai.harnesses) || cfg.ai.harnesses.length === 0) {
      errors.push("team-hq.yaml: ai.harnesses must contain at least one AI tool");
    }
    for (const pack of ALL_PACKS) {
      if (typeof cfg.packs[pack] !== "boolean") {
        errors.push(`team-hq.yaml: packs.${pack} must be boolean`);
      }
    }
    return cfg;
  } catch (err) {
    errors.push(`team-hq.yaml parse error: ${err.message}`);
    return null;
  }
}

function checkAgentsMd() {
  const agentsPath = path.join(ROOT_DIR, "AGENTS.md");
  if (!fs.existsSync(agentsPath)) {
    errors.push("Missing root AGENTS.md (run `npm run build`)");
    return;
  }
  const lines = fs.readFileSync(agentsPath, "utf8").split(/\r?\n/);
  if (lines.length > 250) {
    errors.push(`AGENTS.md has ${lines.length} lines (must be <= 250 lines to avoid context bloat)`);
  }
}

function validateSkillFile(fullPath, relPath) {
  const text = fs.readFileSync(fullPath, "utf8");
  const parentDir = path.basename(path.dirname(fullPath));

  if (MOJIBAKE_PATTERN.test(text)) {
    errors.push(`UTF-8 mojibake detected in ${relPath}`);
  }

  const fmMatch = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!fmMatch) {
    errors.push(`${relPath}: missing valid YAML frontmatter (--- ... ---)`);
    return;
  }

  const frontmatter = fmMatch[1];
  const body = fmMatch[2].trim();
  const nameMatch = frontmatter.match(/^name:\s*["']?([^"'\r\n]+)["']?/m);

  // Support both single-line and YAML multiline (`>` / `|` / indented continuation) descriptions
  let descText = "";
  const fmLines = frontmatter.split(/\r?\n/);
  for (let i = 0; i < fmLines.length; i++) {
    const m = fmLines[i].match(/^description:\s*(.*)$/);
    if (m) {
      const first = m[1].trim();
      if (first === ">" || first === "|" || first === ">-" || first === "|-" || first === "") {
        const parts = [];
        for (let j = i + 1; j < fmLines.length; j++) {
          if (/^\s+/.test(fmLines[j])) parts.push(fmLines[j].trim());
          else if (fmLines[j].trim() === "") continue;
          else break;
        }
        descText = parts.join(" ").trim();
      } else {
        descText = first.replace(/^["']|["']$/g, "").trim();
      }
      break;
    }
  }

  if (!nameMatch) {
    errors.push(`${relPath}: missing frontmatter 'name'`);
  } else {
    const skillName = nameMatch[1].trim();
    if (!/^[a-z0-9-]{1,64}$/.test(skillName)) {
      errors.push(`${relPath}: skill name '${skillName}' must match ^[a-z0-9-]{1,64}$`);
    }
    if (skillName !== parentDir) {
      errors.push(`${relPath}: frontmatter name '${skillName}' must match parent directory '${parentDir}'`);
    }
  }

  if (!descText) {
    errors.push(`${relPath}: missing frontmatter 'description'`);
  } else if (descText.length > 1024) {
    errors.push(`${relPath}: description exceeds 1024 characters`);
  }

  if (body.length < 40) {
    errors.push(`${relPath}: skill body is unexpectedly short (<40 chars)`);
  }
}

function checkWikilinks() {
  const knowledgeDir = path.join(ROOT_DIR, "knowledge");
  if (!fs.existsSync(knowledgeDir)) return;

  const knownTargets = new Set();
  const mdFiles = [];

  walkAll(knowledgeDir, (full, rel, stat) => {
    if (!stat.isFile()) return;
    const relFromKnowledge = path.relative(knowledgeDir, full).replace(/\\/g, "/");
    const noExt = relFromKnowledge.replace(/\.(md|csv)$/i, "");
    const baseNoExt = path.basename(noExt);
    knownTargets.add(relFromKnowledge.toLowerCase());
    knownTargets.add(noExt.toLowerCase());
    knownTargets.add(baseNoExt.toLowerCase());
    knownTargets.add(path.basename(relFromKnowledge).toLowerCase());
    if (rel.endsWith(".md")) mdFiles.push({ full, rel });
  });

  const wikilinkRegex = /\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]/g;
  for (const { full, rel } of mdFiles) {
    // Ignore fenced code blocks and inline code ticks when resolving wikilinks
    const raw = fs.readFileSync(full, "utf8");
    const stripped = raw.replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "");
    let match;
    while ((match = wikilinkRegex.exec(stripped)) !== null) {
      const target = match[1].trim().replace(/\\/g, "/").toLowerCase();
      if (!target || target.includes("<") || target.includes(">")) continue;
      if (!knownTargets.has(target)) {
        errors.push(`Broken wikilink [[${match[1]}]] in ${rel}`);
      }
    }
  }
}

function checkTreeAndSecrets(isUpstreamTemplate) {
  let skillCount = 0;
  let checkedFiles = 0;
  const activePatterns = isUpstreamTemplate
    ? [...SECRET_PATTERNS, ...TEMPLATE_ONLY_PATTERNS]
    : SECRET_PATTERNS;

  walkAll(ROOT_DIR, (full, rel, stat) => {
    if (stat.isSymbolicLink()) {
      errors.push(`Symbolic link forbidden (breaks on school Windows PCs): ${rel}`);
      return;
    }

    if (rel.startsWith("raw/private/") && path.basename(rel) !== ".gitkeep") {
      errors.push(`Private file present in raw/private/ (must never be committed): ${rel}`);
    }

    if (!stat.isFile()) return;
    checkedFiles++;

    if (path.basename(rel) === "SKILL.md" && (rel.startsWith("packs/") || rel.startsWith(".agents/skills/"))) {
      validateSkillFile(full, rel);
      skillCount++;
    }

    // Skip binary files and scanner's own definition file
    if (/\.(png|jpe?g|gif|ico|zip|pdf|woff2?|ttf|eot|svg)$/i.test(rel)) return;
    if (rel === "scripts/verify-hq.mjs") return;

    const text = fs.readFileSync(full, "utf8");
    for (const rule of activePatterns) {
      if (rule.allowIn?.includes(path.basename(rel))) continue;
      if (rule.regex.test(text)) {
        errors.push(`Security/privacy violation (${rule.name}) in ${rel}`);
      }
    }
  });

  return { skillCount, checkedFiles };
}

function main() {
  const cfg = checkTeamHqYaml();
  const isUpstreamTemplate = !cfg || String(cfg.team?.number ?? "0000") === "0000";
  checkAgentsMd();
  const { skillCount, checkedFiles } = checkTreeAndSecrets(isUpstreamTemplate);
  checkWikilinks();

  if (warnings.length > 0) {
    console.log(`[openteamhq:verify] ${warnings.length} warning(s):`);
    for (const w of warnings) console.log(`  - [warn] ${w}`);
  }

  if (errors.length > 0) {
    console.error(`[openteamhq:verify] FAILED with ${errors.length} error(s):`);
    for (const e of errors) console.error(`  - [error] ${e}`);
    process.exit(1);
  }

  console.log(
    `[openteamhq:verify] PASSED (${checkedFiles} files scanned, ${skillCount} SKILL.md validated, 0 symlinks, 0 broken wikilinks, 0 secret/PII violations).`
  );
}

main();
