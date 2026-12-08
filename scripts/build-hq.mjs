#!/usr/bin/env node
/**
 * OpenTeamHQ Builder (`npm run build`)
 * Reads `team-hq.yaml` + `adapters/mcp-presets.json`, copies enabled pack skills
 * into `.agents/skills/` (and selected harness skill mirrors — ZERO symlinks!),
 * and regenerates `AGENTS.md`, `.agents/adapters.md`, `SETUP_GUIDE.md`,
 * selected harness MCP/bridge configs, and optional `dist/web-chat/` pack.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_CONFIG,
  HARNESS_METADATA,
  getEnabledPacks,
  parseTeamHqYaml,
  renderAdaptersMd,
  renderAgentsMd,
  renderAgentsMinMd,
  renderHarnessConfigs,
  renderSetupGuideMd,
  renderWebChatPack,
} from "./compiler.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT = path.resolve(__dirname, "..");

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function writeText(filePath, content) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, content, "utf8");
}

function copyDirRecursiveNoSymlinks(srcDir, destDir) {
  ensureDir(destDir);
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    const stat = fs.lstatSync(srcPath);
    if (stat.isSymbolicLink()) {
      throw new Error(`Refusing to copy symbolic link (breaks on Windows school PCs): ${srcPath}`);
    }
    if (stat.isDirectory()) {
      copyDirRecursiveNoSymlinks(srcPath, destPath);
    } else if (stat.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function cleanDirContents(dirPath) {
  if (!fs.existsSync(dirPath)) return;
  for (const entry of fs.readdirSync(dirPath)) {
    fs.rmSync(path.join(dirPath, entry), { recursive: true, force: true });
  }
}

function collectKnowledgeFiles(rootDir) {
  const knowledgeRoot = path.join(rootDir, "knowledge");
  const result = {};
  if (!fs.existsSync(knowledgeRoot)) return result;

  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".") || entry.name === "private") continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile() && /\.(md|csv)$/i.test(entry.name)) {
        const rel = path.relative(rootDir, full).replace(/\\/g, "/");
        result[rel] = fs.readFileSync(full, "utf8");
      }
    }
  };
  walk(knowledgeRoot);
  return result;
}

export function buildHq({ rootDir = DEFAULT_ROOT, quiet = false } = {}) {
  const configPath = path.join(rootDir, "team-hq.yaml");
  let config = DEFAULT_CONFIG;
  if (fs.existsSync(configPath)) {
    config = parseTeamHqYaml(fs.readFileSync(configPath, "utf8"));
  }

  const presetsPath = path.join(rootDir, "adapters", "mcp-presets.json");
  const mcpPresets = fs.existsSync(presetsPath)
    ? JSON.parse(fs.readFileSync(presetsPath, "utf8"))
    : { presets: {} };

  const writtenFiles = [];

  // 1. Canonical root AGENTS.md (+ AGENTS.min.md for local-small profile)
  writeText(path.join(rootDir, "AGENTS.md"), renderAgentsMd(config));
  writtenFiles.push("AGENTS.md");

  const minPath = path.join(rootDir, "AGENTS.min.md");
  if (config.ai.model_tier === "local-small") {
    writeText(minPath, renderAgentsMinMd(config));
    writtenFiles.push("AGENTS.min.md");
  } else if (fs.existsSync(minPath)) {
    fs.rmSync(minPath, { force: true });
  }

  // 2. Active adapters binding sheet & personalized SETUP_GUIDE.md
  writeText(path.join(rootDir, ".agents", "adapters.md"), renderAdaptersMd(config));
  writtenFiles.push(".agents/adapters.md");

  writeText(path.join(rootDir, "SETUP_GUIDE.md"), renderSetupGuideMd(config));
  writtenFiles.push("SETUP_GUIDE.md");

  // 3. Copy enabled pack skills -> .agents/skills/ (zero symlinks!)
  const canonicalSkillsDir = path.join(rootDir, ".agents", "skills");
  ensureDir(canonicalSkillsDir);
  cleanDirContents(canonicalSkillsDir);

  const enabledPacks = getEnabledPacks(config);
  const loadedSkillDocs = {};
  let copiedSkillCount = 0;

  for (const packName of enabledPacks) {
    const packSkillsDir = path.join(rootDir, "packs", packName, "skills");
    if (!fs.existsSync(packSkillsDir)) continue;
    for (const entry of fs.readdirSync(packSkillsDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const srcSkillDir = path.join(packSkillsDir, entry.name);
      const skillMdPath = path.join(srcSkillDir, "SKILL.md");
      if (!fs.existsSync(skillMdPath)) continue;

      const destSkillDir = path.join(canonicalSkillsDir, entry.name);
      copyDirRecursiveNoSymlinks(srcSkillDir, destSkillDir);
      loadedSkillDocs[entry.name] = fs.readFileSync(skillMdPath, "utf8");
      copiedSkillCount++;
    }
  }

  // 4. Mirror skills ONLY for selected harnesses that require a dedicated mirror path
  const activeHarnesses = new Set(config.ai.harnesses);
  for (const [harnessId, meta] of Object.entries(HARNESS_METADATA)) {
    if (!meta.skillMirrorDir) continue;
    const mirrorPath = path.join(rootDir, meta.skillMirrorDir);
    if (activeHarnesses.has(harnessId) && copiedSkillCount > 0) {
      ensureDir(mirrorPath);
      cleanDirContents(mirrorPath);
      copyDirRecursiveNoSymlinks(canonicalSkillsDir, mirrorPath);
      writtenFiles.push(`${meta.skillMirrorDir}/ (${copiedSkillCount} skills)`);
    } else if (fs.existsSync(mirrorPath)) {
      fs.rmSync(mirrorPath, { recursive: true, force: true });
    }
  }

  // 5. Emit ONLY selected harness config files
  const harnessFiles = renderHarnessConfigs(config, mcpPresets);
  for (const [relPath, content] of Object.entries(harnessFiles)) {
    writeText(path.join(rootDir, relPath), content);
    writtenFiles.push(relPath);
  }

  // 6. Emit compiled dist/web-chat/ bundle when web-chat harness is enabled
  const webChatDir = path.join(rootDir, "dist", "web-chat");
  if (activeHarnesses.has("web-chat")) {
    const knowledgeFiles = collectKnowledgeFiles(rootDir);
    const webFiles = renderWebChatPack(config, knowledgeFiles, loadedSkillDocs);
    for (const [relPath, content] of Object.entries(webFiles)) {
      writeText(path.join(rootDir, relPath), content);
      writtenFiles.push(relPath);
    }
  } else if (fs.existsSync(webChatDir)) {
    fs.rmSync(webChatDir, { recursive: true, force: true });
  }

  if (!quiet) {
    console.log(
      `[openteamhq:build] Team ${config.team.number} (${config.team.name}) — ` +
        `${enabledPacks.length} packs, ${copiedSkillCount} skills copied (zero symlinks), ${writtenFiles.length} outputs updated.`
    );
  }

  return { config, enabledPacks, copiedSkillCount, writtenFiles };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  buildHq();
}
