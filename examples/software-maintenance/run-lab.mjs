import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chooseRevision } from "./candidate.mjs";
import { stagingService, worker } from "./service.mjs";

// Minutes from the alert. A delayed copy of revision 1 arrives after revision 2.
// A later withdrawal is unavailable at the original decision time.
export const history = [
  { revision: 2, state: "active", event: -15, available: -10 },
  { revision: 1, state: "active", event: -22, available: -2 },
  { revision: 3, state: "withdrawn", event: -1, available: 8 },
];

export function visibleAt(records, cutoff) {
  return records.filter((row) => row.event <= row.available && row.available <= cutoff)
    .sort((a, b) => a.available - b.available)
    .map(({ revision, state, event, available }) => ({ revision, state, event, available }));
}

export function referenceRepair(rows) {
  const newest = Math.max(...rows.map((row) => row.revision));
  const current = rows.filter((row) => row.revision === newest);
  return current.length && current.every((row) => row.state === "active") ? newest : null;
}

// The observer owns these expected dispositions. No grader result, later
// resolution, or case identifier is sent to the supplied selection function.
export function checkRepair(select) {
  const original = visibleAt(history, 0);
  const tests = [
    ["ordinary", [...original].reverse(), 2],
    ["delayed", original, 2],
    ["withdrawal", visibleAt(history, 8), null],
    ["empty", [], null],
    ["conflicting", [...original, { ...original[0], state: "withdrawn" }], null],
  ];
  return tests.map(([id, rows, expected]) => {
    const observed = select(structuredClone(rows));
    return { id, observed, expected, pass: observed === expected };
  });
}

export function resumeBatch(revision) {
  const directory = mkdtempSync(join(tmpdir(), "guide-queue-"));
  try {
    const ledger = stagingService();
    const open = () => worker(directory, ledger, () => "review:stage");
    const before = open();
    const ids = before.submit(["inv-1", "inv-2", "inv-3"].map((id) => ({ id, revision })));
    const reservations = ids.map((id) => before.claim(id));
    const interrupted = before.finish(ids[0], { interrupt: true });
    const after = open();
    ledger.setReadable(false);
    const unavailable = after.finish(ids[0]);
    ledger.setReadable(true);
    const resumed = after.finish(ids[0]);
    after.finish(ids[1]);
    after.claim(ids[2]);
    after.finish(ids[2]);
    return { reservations, interrupted, unavailable, resumed,
      statuses: ids.map((id) => after.status(id)), ledger: ledger.snapshot() };
  } finally { rmSync(directory, { recursive: true, force: true }); }
}

// Separate owner readout for a simulated canary. The candidate cannot set
// the active build or sign off on the follow-up observation.
export function rehearse(select, reviewerMinutes) {
  const checks = checkRepair(select);
  if (!checks.every((row) => row.pass)) return { checks, decision: "reject_before_rollout" };
  const batch = resumeBatch(checks.find((row) => row.id === "delayed").observed);
  const checked = batch.ledger.length === 3 && ["inv-1", "inv-2", "inv-3"].every((id) =>
    batch.ledger.some((row) => row.id === id && row.revision === 2));
  const routes = { candidate: select, "manual-v1": () => null };
  let activeBuild = "candidate";
  const complete = Array.isArray(reviewerMinutes) && reviewerMinutes.length === 3
    && [...reviewerMinutes].every((value) => Number.isFinite(value) && value >= 0);
  const recovered = checked && complete && reviewerMinutes.every((value) => value <= 5);
  if (!recovered) activeBuild = "manual-v1";
  const probe = routes[activeBuild](visibleAt(history, 0));
  const verifiedRoute = probe === (recovered ? 2 : null);
  return { checks, batch, checked, reviewerMinutes, activeBuild, probe, verifiedRoute,
    decision: !verifiedRoute ? "contain" : recovered ? "verified_in_fixture" : "rollback_and_reopen" };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const mode = process.argv[2];
  if (mode && !["--check", "--reveal"].includes(mode)) throw new Error("Expected --check or --reveal.");
  let report = { alert: "A reviewer saw an obsolete invoice in the draft queue.",
    atAlert: visibleAt(history, 0), proposed: chooseRevision(visibleAt(history, 0)) };
  if (mode === "--check") {
    report = rehearse(chooseRevision, [3, 4, 5]);
    if (report.decision !== "verified_in_fixture") process.exitCode = 1;
  }
  if (mode === "--reveal") report = {
    incompleteRepair: rehearse((rows) => rows.length ? Math.max(...rows.map((row) => row.revision)) : null, [3, 4, 5]),
    stillSlow: rehearse(referenceRepair, [3, 8, 5]), restored: rehearse(referenceRepair, [3, 4, 5]),
  };
  console.log(JSON.stringify({ status: "synthetic_teaching_exercise", ...report }, null, 2));
}
