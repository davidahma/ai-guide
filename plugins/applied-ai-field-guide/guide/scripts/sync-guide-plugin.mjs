#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import { copyFile, lstat, mkdir, readFile, realpath, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const plugin = "plugins/applied-ai-field-guide";
const skillPrefix = ".agents/skills/";
const skillsTarget = path.join(root, plugin, "skills");
const guideTarget = path.join(root, plugin, "guide");
const pluginManifestPath = path.join(root, plugin, ".codex-plugin", "plugin.json");
const guideFiles = [
  "AGENTS.md", "CHANGELOG.md", "CITATION.cff", "CODE_OF_CONDUCT.md", "CONTRIBUTING.md", "GOVERNANCE.md",
  "LICENSE", "NOTICE", "README.md", "SECURITY.md", "SUPPORT.md", "catalog.json", "llms.txt", "package.json", "package-lock.json",
  "output/pdf/ai-value-engineering-scorecard.pdf",
  `${plugin}/README.md`, `${plugin}/SECURITY.md`,
];
const guideDirectories = new Set([
  "assets", "blueprints", "controls", "docs", "examples", "guide", "library", "operations", "patterns",
  "playbooks", "research", "schemas", "scripts", "solutions", "templates",
]);

const canonicalRoot = await realpath(root);
const git = (args) => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
let gitRoot;
try {
  gitRoot = await realpath(git(["rev-parse", "--show-toplevel"]).trim());
} catch {
  throw new Error("Plugin sync requires a Git checkout. Source archives include a generated package.");
}
if (gitRoot !== canonicalRoot) throw new Error("Plugin sync must run from the Guide Git checkout.");

const indexed = new Set(git(["ls-files", "--cached", "-z"]).split("\0").filter(Boolean));
const skillFiles = [...indexed].filter((file) => file.startsWith(skillPrefix));
const skillCount = skillFiles.filter((file) => /^\.agents\/skills\/[^/]+\/SKILL\.md$/.test(file)).length;
if (skillCount < 10) throw new Error("canonical skill set in the Git index is unexpectedly small");
for (const file of guideFiles) {
  if (!indexed.has(file)) throw new Error(`plugin snapshot requires an indexed source: ${file}`);
}
const guideSources = [
  ...guideFiles,
  ...skillFiles,
  ...[...indexed].filter((file) => guideDirectories.has(file.split("/")[0])),
];

// Index membership admits a source path. Use its working-tree bytes so edits to
// public files remain testable, while local-only files never enter the package.
for (const file of guideSources) {
  const origin = path.join(root, file);
  if (!(await lstat(origin)).isFile() || await realpath(origin) !== path.join(canonicalRoot, file)) {
    throw new Error(`plugin snapshot requires an unlinked regular source: ${file}`);
  }
}

const packageMetadata = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
const pluginManifest = JSON.parse(await readFile(pluginManifestPath, "utf8"));

async function copyInto(directory, file, name = file) {
  const destination = path.join(directory, name);
  await mkdir(path.dirname(destination), { recursive: true });
  await copyFile(path.join(root, file), destination);
  return destination;
}

await rm(skillsTarget, { recursive: true, force: true });
await rm(guideTarget, { recursive: true, force: true });
for (const file of skillFiles) {
  const destination = await copyInto(skillsTarget, file, file.slice(skillPrefix.length));
  if (path.basename(file) === "SKILL.md") {
    const body = await readFile(destination, "utf8");
    await writeFile(destination, body.replaceAll("(../../../", "(../../guide/"), "utf8");
  }
}
for (const file of guideSources) await copyInto(guideTarget, file);

pluginManifest.version = packageMetadata.version;
await writeFile(pluginManifestPath, `${JSON.stringify(pluginManifest, null, 2)}\n`, "utf8");
process.stdout.write(`Synced ${skillCount} skills and their canonical Guide snapshot into plugins/applied-ai-field-guide at version ${packageMetadata.version}.\n`);
