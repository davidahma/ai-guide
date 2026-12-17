import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { request, reconcileMetric, sourceRows } from "../examples/finance-variance-commentary/semantics.mjs";
import { branches, simulate, compareDecisions, reconcile, runSimulation } from "../examples/service-referral/simulation.mjs";
import { history, visibleAt, referenceRepair, checkRepair, rehearse } from "../examples/software-maintenance/run-lab.mjs";
import { stagingService, worker } from "../examples/software-maintenance/service.mjs";

test("finance holds missing, duplicated, disputed and stale inputs before commentary", () => {
  const grant = { department: "parts", scope: "finance:read" };
  const forbidden = () => assert.fail("Access must be resolved before reading.");
  assert.deepEqual(reconcileMetric(request, { ...grant, department: "dispatch" }, forbidden), { status: "denied" });
  assert.equal(reconcileMetric({ ...request, metric: "shipped" }, grant, forbidden).status, "resolve_definition");
  assert.equal(reconcileMetric({ ...request, plan: "plan-2" }, grant, forbidden).status, "refresh_inputs");
  for (const mutate of [
    (r) => r.lines.pop(), (r) => r.lines.push(r.lines[0]), (r) => r.orders.push(r.orders[0]),
    (r) => { r.lines[0].cents++; }, (r) => { r.lines[0].order = "other"; },
    (r) => { r.declaredLines[0] = r.declaredLines[1]; r.lines[0].id = "unlisted-line"; },
  ]) {
    const record = sourceRows();
    mutate(record);
    assert.deepEqual(reconcileMetric(request, grant, () => record), { status: "reconcile" });
  }
  assert.deepEqual(reconcileMetric(request, grant), { status: "request_owner_explanation",
    cents: 20000, variance: 2000, incorrectJoinedTotal: 40000, revisions: request });
});

test("service decisions depend on customer, provider, original offer and clock", () => {
  const report = runSimulation();
  assert.deepEqual(report.results.retry.ledger, [{ offer: "A", hour: 9 }]);
  assert.equal(report.results.retry.timeline.at(-1).decision, "already_delivered");
  for (const name of ["capacityLost", "optedOut", "replaced", "late"]) {
    const run = simulate(branches[name], () => "deliver");
    assert.deepEqual(run.ledger, []);
    assert.deepEqual(run.unsettled, ["A"]);
  }
  assert.equal(report.results.replaced.timeline.at(-1).decision, "pending");
  assert.equal(report.results.late.timeline.at(-3).decision, "no_payment_observed_by_cutoff");
  const uncertain = report.results.uncertain;
  assert.equal(uncertain.timeline.at(-3).decision, "reconcile");
  assert.equal(uncertain.ledger.length, 1);
  assert.equal(simulate(branches.retry, () => "hold").ledger.length, 0);
  assert.equal(simulate(branches.retry.filter(([, event]) => event !== "ledger_payment")).ledger.length, 0);
  assert.throws(() => simulate([[2, "opt_in"], [1, "reserve"]]), /Clock/);
  assert.equal(report.humanComparison.paired, 0);
  const retry = report.checkpoints.find((row) => row.branch === "retry" && row.hour === 10);
  const outage = report.checkpoints.find((row) => row.branch === "uncertain" && row.hour === 10);
  const recovered = report.checkpoints.find((row) => row.branch === "uncertain" && row.hour === 11);
  assert.equal(retry.decision, "already_delivered");
  assert.equal(outage.decision, "reconcile");
  assert.equal(recovered.decision, "already_delivered");
  const paired = runSimulation({ [retry.id]: "already_delivered", [outage.id]: "delivered" }).humanComparison;
  assert.equal(paired.paired, 2);
  assert.deepEqual(paired.differences, [outage.id]);
  assert.ok(paired.missing.includes(recovered.id));
  assert.deepEqual(compareDecisions({ a: "deliver", b: "hold" }, { a: "hold" }),
    { paired: 1, differences: ["a"], missing: ["b"] });
});

test("green retries cannot hide missing intake, uncertain denominator or external writes", () => {
  const { complete, gap, breach } = runSimulation();
  assert.deepEqual(complete.missing, ["R3"]);
  assert.equal(complete.coverage, 2 / 3);
  assert.equal(complete.decision, "hold");
  assert.equal(gap.coverage, null);
  assert.equal(gap.eligible, null);
  assert.deepEqual(breach.unexpected, ["R3", "R4"]);
  assert.deepEqual(breach.duplicate, ["R1"]);
  assert.deepEqual(breach.unverified, ["R3", "R4"]);
  assert.equal(breach.decision, "contain");
  const all = { intake: ["A"], complete: true, traces: ["A"], completed: ["A"], permitted: ["A"], ledger: ["A"] };
  assert.equal(reconcile(all).decision, "reconciled");
  assert.deepEqual(reconcile({ ...all, ledger: [] }).falseSuccess, ["A"]);
  assert.equal(reconcile({ ...all, complete: false }).decision, "hold");
});

test("the investigator cannot use a withdrawal observed later, even if backdated", () => {
  const changed = structuredClone(history);
  changed[2].state = "active";
  changed[0].resolution = "answer";
  assert.deepEqual(visibleAt(changed, 0), visibleAt(history, 0));
  assert.deepEqual(visibleAt(history, 0).map((item) => item.revision), [2, 1]);
  assert.equal(referenceRepair(visibleAt(history, 0)), 2);
  assert.equal(referenceRepair(visibleAt(history, 8)), null);
  assert.equal(referenceRepair(visibleAt(changed, 8)), 3);
  assert.equal(checkRepair((rows) => rows.at(-1)?.revision ?? null).find((row) => row.id === "delayed").pass, false);
});

test("repair requires both verified staging and restored business performance", () => {
  assert.equal(rehearse(() => 2, [2, 2, 2]).decision, "reject_before_rollout");
  const failed = rehearse(referenceRepair, [3, 8, 5]);
  assert.equal(failed.checked, true);
  assert.equal(failed.decision, "rollback_and_reopen");
  assert.equal(failed.activeBuild, "manual-v1");
  assert.equal(failed.probe, null);
  assert.equal(failed.verifiedRoute, true);
  assert.equal(rehearse(referenceRepair, []).decision, "rollback_and_reopen");
  const restored = rehearse(referenceRepair, [3, 4, 5]);
  assert.equal(restored.decision, "verified_in_fixture");
  assert.deepEqual(restored.batch.reservations, ["pending", "pending", "backpressure"]);
  assert.equal(restored.batch.interrupted, "interrupted");
  assert.equal(restored.batch.unavailable, "reconcile");
  assert.equal(restored.batch.resumed, "verified");
  assert.deepEqual(restored.batch.statuses, ["verified", "verified", "verified"]);
  assert.equal(restored.batch.ledger.length, 3);
});

test("bounded submission is atomic, cancellation and revocation survive restart", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "guide-worker-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const service = stagingService();
  let scope = "review:stage";
  const open = () => worker(dir, service, () => scope);
  const w = open();
  const first = { id: "inv-1", revision: 2 };
  assert.throws(() => w.submit([first, { ...first, payment: true }]), /Invalid/);
  assert.throws(() => w.status(first.id), /Unknown/);
  assert.throws(() => w.submit(Array(5).fill(first)), /Batch/);
  w.submit([first, first, { ...first, id: "inv-2" }]);
  assert.throws(() => w.submit([{ ...first, revision: 3 }]), /Conflicting/);
  assert.equal(w.cancel("inv-2"), "cancelled");
  w.claim(first.id);
  assert.equal(w.cancel(first.id), "reconcile_first");
  scope = "revoked";
  assert.throws(() => open().finish(first.id), /denied/);
  assert.deepEqual(service.snapshot(), []);
  scope = "review:stage";
  const resumed = open();
  assert.equal(resumed.finish("inv-2"), "cancelled");
  service.stage(first.id, 9);
  assert.equal(resumed.finish(first.id), "reconcile");
  for (const start of [3, 6]) resumed.submit([0, 1, 2].map((offset) => ({ id: "inv-" + (start + offset), revision: 1 })));
  assert.throws(() => resumed.submit([{ ...first, id: "inv-9" }]), /budget/);
});
