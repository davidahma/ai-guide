import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { reconcile, snapshot } from "./replay.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const check = (...args) => spawnSync(process.execPath,
  [fileURLToPath(new URL("./replay.mjs", import.meta.url)), ...args], { encoding: "utf8" });

test("opening charges reconcile to the independent key at each cutoff", () => {
  const key = read("review.md");
  const rows = [...key.matchAll(/^\| ([ABDF]) \| (\d+) \| (\d+) \| (\d+) \| (\d+) \|$/gm)];
  const opening = snapshot("october").charges.filter(([, , kind]) => kind === "deduction");
  assert.deepEqual(rows.map(([, id]) => id), opening.map(([id]) => id));
  for (const [period, offset, settled] of [["october", 2, 1500], ["november", 4, 1800]]) {
    const data = snapshot(period);
    for (const [index, [id, amount]] of opening.entries()) {
      const row = rows[index];
      const expected = { settled: Number(row[offset]), open: Number(row[offset + 1]) };
      assert.equal(expected.settled + expected.open, amount);
      assert.deepEqual(reconcile({
        charges: data.charges.filter(([key]) => key === id),
        rows: data.rows.filter(([, , key]) => key === id),
      }), expected);
    }
    assert.deepEqual(reconcile(data), { settled, open: 2700 - settled });
    assert.deepEqual(reconcile({ ...data, rows: data.rows.toReversed() }), reconcile(data));
  }
});

test("replaying an export is harmless, conflicting postings and impossible amounts block", () => {
  const data = snapshot("october");
  const posted = data.rows.find(([, source]) => source === "receivables");
  data.rows.push([...posted]);
  assert.equal(reconcile(data).settled, 1500);
  data.rows.at(-1)[4] += 1;
  assert.throws(() => reconcile(data), /Conflicting posting/);
  for (const id of ["C", "E", "missing", "A"]) {
    const trial = snapshot("october");
    trial.rows.push(["2026-10-23", "receivables", id, "P9", 10]);
    assert.throws(() => reconcile(trial), /Hold the close/);
  }
  const duplicate = snapshot("october");
  duplicate.charges.push(duplicate.charges[0]);
  assert.throws(() => reconcile(duplicate), /Invalid opening/);
});

test("first reveal hides later postings and does not print the answer", () => {
  const first = check("october");
  assert.equal(first.status, 0);
  assert.match(first.stdout, /P2/);
  assert.doesNotMatch(first.stdout, /2026-11|P3|P4|1500/);
  assert.equal(check("october", "1500", "1200").status, 0);
  assert.equal(check("october", "1800", "900").status, 1);
  assert.equal(check("november", "1800", "900").status, 0);
  assert.equal(check("november", "1500", "1200").status, 1);
  assert.equal(check("november", "1800").status, 2);
});

test("compare eligible and adopted uplift once and catch infeasible review thresholds", () => {
  const model = read("../../templates/value-case.md");
  assert.match(model, /eligible_volume × uplift_per_eligible_case/);
  assert.match(model, /eligible_volume × measured_adoption_rate × uplift_per_adopted_case/);
  assert.doesNotMatch(model, /measured_adoption_rate × uplift_per_eligible_case/);
  const [eligibleRate, eligible, adopted, adoptedRate] =
    model.match(/A (\d+) percentage point improvement across (\d+) eligible.+the (\d+) adopted cases alone, a (\d+) percentage point/)
      .slice(1).map(Number);
  assert.equal(eligible * eligibleRate / 100, 3);
  assert.equal(adopted * adoptedRate / 100, 3);
  const invoice = read("../invoice-exception/engagement/value-case.md");
  const [, minutes, cases] = invoice.match(/baseline below is (\d+) minutes across (\d+) cases/);
  const baseline = Number(minutes) / Number(cases);
  assert.equal(baseline, 4.5);
  assert.ok(baseline < 5);
  assert.match(invoice, /Hold the request/);
  assert.match(invoice, new RegExp(`caps review at ${baseline - 1} minutes`));
});
