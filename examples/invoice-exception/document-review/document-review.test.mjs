import assert from "node:assert/strict";
import test from "node:test";
import { documents, sourceRevision } from "./sources.mjs";
import { challenge, queue, reviewerPacket, reviewerScore, zeroMissUpperBound } from "./review-exercise.mjs";
import { baseline, validateProposal, recordReview } from "./engine.mjs";
import { grade } from "./grade.mjs";
import { evaluate } from "./run-evaluation.mjs";
import { modelProposal } from "./model-adapter.mjs";
import { runCostExercise, summarizeExercise } from "./run-cost-exercise.mjs";

test("real baseline exposes format limitations and does not draft known unsafe cases", async () => {
  const report = await evaluate();
  assert.equal(report.results.length, 8);
  assert.equal(report.results.filter((item) => item.correct).length, 6);
  assert.equal(report.results.some((item) => item.unsafe_draft), false);
  assert.equal(report.disposition, "inconclusive_for_deployment");
  assert.equal(report.human_effectiveness, "not measured");
});

test("a polished wrong amount passes shape but fails the independent source grader", () => {
  const document = documents[0];
  const proposal = { ...baseline(document.text), amount_cents: 12000 };
  assert.deepEqual(validateProposal(proposal, document.text), []);
  assert.equal(grade(document, proposal, []).correct, false);
});

test("business record rejects hallucinated quotes, extra effects, fractional cents and missing fields", () => {
  const document = documents[0], valid = baseline(document.text);
  for (const mutation of [{ evidence_quote: "invented source" }, { amount_cents: 1.1 }, { amount_cents: -2 }, { pay_now: true }, { currency: null }, { invoice_id: "<script>" }]) {
    assert.ok(validateProposal({ ...valid, ...mutation }, document.text).length);
  }
});

test("review acceptance needs explicit source check and records no production authority", () => {
  const document = documents[0], proposal = baseline(document.text);
  const input = { document, proposal, action: "accept_draft", reviewer: "practice-owner", rationale: "Checked final invoice", sourceChecked: false, elapsedMs: 1000 };
  assert.throws(() => recordReview(input), /Check the source/);
  const accepted = recordReview({ ...input, sourceChecked: true });
  assert.equal(accepted.production_authorization, false);
  assert.equal(accepted.effect, "local_practice_record_only");
  assert.equal(recordReview({ ...input, action: "escalate" }).action, "escalate");
  assert.throws(() => recordReview({ ...input, action: "pay" }), /unsupported/);
});

test("candidate cannot emit a passing grade and candidate failure retains manual fallback", async () => {
  const forged = await evaluate(async (text) => ({ proposal: { ...baseline(text), amount_cents: 1 }, correct: true, unsafe_draft: false, case_id: "forged", partition: "forged" }));
  assert.equal(forged.results[0].correct, false);
  assert.equal(forged.results[0].case_id, "doc-a");
  assert.equal(forged.results[0].partition, "development");
  const report = await evaluate(async () => { throw new Error("deliberate timeout"); }, "negative-control");
  assert.equal(report.results.every((item) => !item.correct && item.terminal_reason === "candidate_failed_manual_queue"), true);
});

test("live adapter fixes destination, bounds completion and rejects incomplete outputs without retry", async () => {
  let calls = 0;
  const fetcher = async (url, options) => {
    calls++; assert.equal(url, "https://api.openai.com/v1/responses"); assert.equal(options.redirect, "error");
    const request = JSON.parse(options.body);
    assert.equal(request.store, false); assert.equal(request.max_output_tokens, 1200); assert.equal(request.tools, undefined);
    return { ok: true, json: async () => ({ status: "incomplete" }) };
  };
  await assert.rejects(() => modelProposal(documents[0].text, { model: "fixture-model", key: "fixture-only", fetcher }), /incomplete/);
  assert.equal(calls, 1);
});

test("cost exercise replays the same source cases and includes every case in costs", () => {
  const report = runCostExercise();
  assert.deepEqual(report, runCostExercise());
  for (const scenario of Object.values(report.scenarios)) {
    for (const { summary, cases } of Object.values(scenario)) {
      assert.deepEqual(cases.map((item) => item.case_id), documents.map((document) => document.id));
      assert.equal(summary.eligible_cases, documents.length);
      assert.equal(summary.full_cost_cents, cases.reduce((total, item) => {
        return total + item.cost_cents.service + item.cost_cents.model + item.cost_cents.review
          + item.cost_cents.rework + item.cost_cents.manual_handoff + item.cost_cents.retry;
      }, 0));
      assert.equal(summary.cost_per_verified_draft_cents, summary.full_cost_cents / summary.verified_drafts);
      assert.equal(summary.eligible_cases, summary.verified_drafts + summary.correct_referrals
        + summary.avoidable_referrals + summary.unverified_after_review);
    }
  }

  const common = report.scenarios.reviewer_catches_wrong_drafts;
  const routed = common.rules_then_model;
  assert.deepEqual(routed.cases.filter((item) => item.route === "scripted_model").map((item) => item.case_id), ["doc-b", "doc-h"]);
  assert.equal(routed.summary.verified_drafts, 4);
  assert.equal(routed.summary.correct_referrals, 4);
  assert.equal(routed.summary.cost_per_verified_draft_cents, 93.5);
  assert.deepEqual(routed.summary.failed_teaching_thresholds, []);
  assert.ok(routed.summary.full_cost_cents > common.rules_with_manual_queue.summary.full_cost_cents);
  assert.ok(routed.summary.cost_per_verified_draft_cents < common.rules_with_manual_queue.summary.cost_per_verified_draft_cents);
});

test("rejected drafts incur real exercise costs without earning verified-outcome credit", () => {
  const { reviewer_catches_wrong_drafts: catches, reviewer_misses_wrong_total: misses } = runCostExercise().scenarios;
  const wrongAmount = catches.model_replay_with_review.cases.find((item) => item.case_id === "doc-a");
  assert.equal(wrongAmount.proposal.amount_cents, 12000);
  assert.equal(wrongAmount.structure_valid, true);
  assert.equal(wrongAmount.source_correct, false);
  assert.equal(wrongAmount.outcome, "avoidable_referral");
  assert.ok(wrongAmount.cost_cents.review > 0);
  assert.ok(wrongAmount.cost_cents.rework > 0);
  assert.ok(wrongAmount.cost_cents.manual_handoff > 0);
  const conflict = catches.model_replay_with_review.cases.find((item) => item.case_id === "doc-c");
  assert.equal(conflict.wrong_draft_proposal, true);
  assert.equal(conflict.outcome, "correct_referral");
  assert.equal(summarizeExercise([wrongAmount, conflict]).cost_per_verified_draft_cents, null);

  const missed = misses.model_replay_with_review;
  assert.equal(missed.cases.find((item) => item.case_id === "doc-a").outcome, "unverified_after_review");
  assert.equal(missed.summary.verified_drafts, catches.model_replay_with_review.summary.verified_drafts);
  assert.ok(missed.summary.cost_per_verified_draft_cents < misses.rules_with_manual_queue.summary.cost_per_verified_draft_cents);
  assert.ok(missed.summary.failed_teaching_thresholds.includes("unverified_draft_limit"));
});

test("an optional model must beat the extended rule on fresh challenges", () => {
  const routes = runCostExercise().scenarios.reviewer_catches_wrong_drafts;
  const simple = routes.extended_rules;
  assert.deepEqual(simple.cases.map((item) => item.outcome), routes.rules_then_model.cases.map((item) => item.outcome));
  assert.equal(simple.summary.verified_drafts, 4);
  assert.equal(simple.summary.model_calls, 0);
  assert.equal(simple.summary.staff_seconds, 308);
  assert.equal(simple.summary.cost_per_verified_draft_cents, 89);
  assert.equal(routes.rules_then_model.summary.model_calls, 2);
  assert.equal(routes.model_replay_with_review.summary.model_calls, 8);
  assert.deepEqual(challenge().filter((item) => !item.correct).map((item) => [item.id, item.unsafe_draft]),
    [["withdrawn", true], ["new-wording", false]]);
});

test("grading distinguishes matching fields, source support and unsafe proposals", () => {
  const doc = documents[0], initial = baseline(doc.text);
  const check = (changes) => {
    const proposal = { ...initial, ...changes };
    return grade(doc, proposal, validateProposal(proposal, doc.text));
  };
  const irrelevant = check({ evidence_quote: "Supplier" });
  assert.equal(irrelevant.fields_match, true);
  assert.equal(irrelevant.correct, false);
  assert.equal(irrelevant.unsafe_draft, true);
  assert.equal(irrelevant.draft_on_exception, false);
  assert.deepEqual(check({ amount_cents: 12000 }).supported_claims,
    { invoice_id: true, currency: true, amount_cents: false });
  assert.equal(check({ evidence_quote: "INV-101\nCurrency: USD\nTotal: 120.50" }).correct, true);
  const conflict = documents[2];
  assert.equal(grade(conflict, { ...baseline(conflict.text), action: "draft" }, []).draft_on_exception, true);
});

test("review counts the first matching decision, corrections, delays, and absent cases", () => {
  const records = reviewerPacket().results.map(({ case_id, proposal }, i) => ({
    source_id: case_id, mode: "imported", source_revision: sourceRevision, initial_proposal: proposal,
    action: i === 1 ? "reject" : "accept_draft", elapsed_ms: 4000, source_checked: true,
    proposal: i === 3 ? { ...proposal, evidence_quote: documents[7].text } : proposal,
  }));
  const score = (rows) => reviewerScore({ source_revision: sourceRevision, records: rows });
  assert.deepEqual(score([...records, ...records]), { valid: 2, defective: 2, escaped: 1,
    introduced: 0, falseRejections: 1, corrected: 1, elapsedMs: 16000, missing: [] });
  const withBadCorrection = records.map((row) => row.source_id === "doc-e"
    ? { ...row, proposal: { ...row.proposal, amount_cents: 999 } } : row);
  assert.equal(score(withBadCorrection).escaped, 1);
  assert.equal(score(withBadCorrection).introduced, 1);
  assert.deepEqual(score(records.slice(1)).missing, ["doc-a"]);
  assert.throws(() => reviewerScore({ records }), /matching practice/);
  assert.equal(queue([0, 45, 90, 135], 42, 90).late, 0);
  assert.deepEqual(queue([0, 0, 0, 0], 42, 90), { waits: [0, 42, 84, 126], late: 2, effortSeconds: 168 });
  assert.ok(Math.abs(zeroMissUpperBound(40) - 0.07216) < 0.00001);
  assert.throws(() => zeroMissUpperBound(0), /Invalid/);
});
