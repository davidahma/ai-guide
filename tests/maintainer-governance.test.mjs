import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { access, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

const layers = [
  { label: "library/*.md", ceiling: 18, directory: "library", include: (entry) => entry.isFile() && entry.name.endsWith(".md") },
  { label: "top-level templates/*", ceiling: 37, directory: "templates", include: (entry) => entry.isFile() },
  { label: "blueprints/*.md", ceiling: 12, directory: "blueprints", include: (entry) => entry.isFile() && entry.name.endsWith(".md") },
  { label: "guide/*.md", ceiling: 5, directory: "guide", include: (entry) => entry.isFile() && entry.name.endsWith(".md") },
];

function documentedCeilings(body) {
  const section = body.split("## Contract change matrix", 1)[0].split("The v1.26.0 inventory is the consolidation ceiling for the densest public layers:", 2)[1];
  assert.ok(section, "the consolidation-ceiling section is missing");
  return new Map([...section.matchAll(/^\| (.+?) \| (\d+) \|/gm)].map(([, label, ceiling]) => [label.replaceAll("`", ""), Number(ceiling)]));
}

test("maintainer consolidation ceilings are explicit and enforced against the current inventory", async () => {
  const maintenance = await readFile(path.join(root, "docs", "maintainers", "repository-maintenance.md"), "utf8");
  const ceilings = documentedCeilings(maintenance);

  assert.equal(ceilings.size, layers.length, "the maintenance table should expose only the governed consolidation ceilings");
  assert.match(maintenance, /explicit maintainer decision in the changelog/i);
  assert.match(maintenance, /repository test suite parses this table and counts the named layers/i);

  for (const layer of layers) {
    assert.equal(ceilings.get(layer.label), layer.ceiling, `${layer.label} ceiling drifted without an explicit test update`);
    const entries = await readdir(path.join(root, layer.directory), { withFileTypes: true });
    const count = entries.filter(layer.include).length;
    assert.ok(count <= layer.ceiling, `${layer.label} has ${count} files, exceeding its ceiling of ${layer.ceiling}`);
  }
});

test("plugin sync packages tracked and staged Guide sources while excluding local-only files", async (t) => {
  const fixture = await mkdtemp(path.join(tmpdir(), "guide-sync-index-"));
  t.after(() => rm(fixture, { recursive: true, force: true }));
  const put = async (name, body) => {
    const file = path.join(fixture, name);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, body);
  };
  const plugin = "plugins/applied-ai-field-guide";
  const fixed = [
    "AGENTS.md", "CHANGELOG.md", "CITATION.cff", "CODE_OF_CONDUCT.md", "CONTRIBUTING.md", "GOVERNANCE.md",
    "LICENSE", "NOTICE", "README.md", "SECURITY.md", "SUPPORT.md", "catalog.json", "llms.txt", "package-lock.json",
    "output/pdf/ai-value-engineering-scorecard.pdf", `${plugin}/README.md`, `${plugin}/SECURITY.md`,
  ];
  for (const name of fixed) await put(name, "Public fixture\n");
  for (let number = 0; number < 10; number += 1) {
    await put(`.agents/skills/example-${number}/SKILL.md`, "[Reference](../../../README.md)\n");
  }
  await put("package.json", '{"version":"0.1.0"}\n');
  await put(`${plugin}/.codex-plugin/plugin.json`, "{}\n");
  await put(".gitignore", "examples/scratch.md\n");
  await put("examples/public.md", "Staged public fixture\n");
  await put("scripts/sync-guide-plugin.mjs", await readFile(path.join(root, "scripts/sync-guide-plugin.mjs")));
  const git = (...args) => execFileSync("git", args, { cwd: fixture });
  git("init", "--quiet");
  git("add", "--", ".");
  await put("examples/public.md", "Current public working-tree text\n");
  await put("examples/untracked.md", "Local-only note\n");
  await put("examples/scratch.md", "Ignored local-only note\n");
  await put(".agents/skills/example-0/untracked.md", "Local-only skill note\n");
  execFileSync(process.execPath, ["scripts/sync-guide-plugin.mjs"], { cwd: fixture });

  const packaged = (target) => path.join(fixture, plugin, ...target);
  assert.equal(await readFile(packaged(["guide", "examples", "public.md"]), "utf8"), "Current public working-tree text\n");
  assert.equal(await readFile(packaged(["skills", "example-0", "SKILL.md"]), "utf8"), "[Reference](../../guide/README.md)\n");
  for (const localPath of [
    ["guide", "examples", "untracked.md"],
    ["guide", "examples", "scratch.md"],
    ["guide", ".agents", "skills", "example-0", "untracked.md"],
    ["skills", "example-0", "untracked.md"],
  ]) {
    await assert.rejects(access(packaged(localPath)), { code: "ENOENT" });
  }
});
