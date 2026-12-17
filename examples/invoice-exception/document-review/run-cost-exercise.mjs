import { pathToFileURL } from "node:url";
import { baseline, narrativeRules, validateProposal } from "./engine.mjs";
import { grade } from "./grade.mjs";
import { documents, sourceRevision } from "./sources.mjs";

// Fictional prices, durations and limits for the same review-only workload.
const assumptions = Object.freeze({
  service_cents_per_case: 6,
  model_cents_per_call: 9,
  labor_cents_per_second: 1,
  rules_seconds: 1,
  model_seconds: 4,
  source_review_seconds: 42,
  rejected_draft_rework_seconds: 30,
  manual_handoff_seconds: 35,
  retry_limit: 0,
  minimum_verified_drafts: 2,
  maximum_escaped_drafts: 0,
  maximum_staff_seconds: 340,
  maximum_turnaround_seconds: 120,
});

// Scripted transcripts make the comparison replayable. Routing never reads these
// identities or the evaluator's answer key. The replay receives only source text.
const scriptedFields = {
  "doc-a": ["INV-101", 12000],
  "doc-b": ["INV-102", 9525],
  "doc-c": ["INV-103", 20000],
  "doc-d": null,
  "doc-e": ["INV-105", 8000],
  "doc-f": null,
  "doc-g": null,
  "doc-h": ["INV-108", 22500],
};

function replayModel(text) {
  const document = documents.find((source) => source.text === text);
  if (!document || !Object.hasOwn(scriptedFields, document.id)) throw new Error("Scripted model replay requires a built-in source");
  const fields = scriptedFields[document.id];
  return {
    action: fields ? "draft" : "escalate",
    invoice_id: fields?.[0] ?? null,
    currency: fields ? "USD" : null,
    amount_cents: fields?.[1] ?? null,
    evidence_quote: text,
    reason: "Scripted proposal for the cost exercise.",
  };
}

function narrativeCandidate(text) {
  return /\bInvoice INV-\d+\b/.test(text)
    && /\b(?:amount due|signed final invoice) USD \d+\.\d{2}\b/i.test(text)
    && !/unreconciled|not been reconciled|neither amount|credit note|OCR output/i.test(text);
}

function trial(document, policy, missedReviewCase) {
  const modelOnly = policy === "model_replay_with_review";
  const extract = policy === "extended_rules" ? narrativeRules : baseline;
  const rules = modelOnly ? null : extract(document.text);
  const routed = policy === "rules_then_model";
  const modelCall = modelOnly
    || (routed && rules.action === "escalate" && narrativeCandidate(document.text));
  const proposal = modelCall ? replayModel(document.text) : rules;
  const validation = validateProposal(proposal, document.text);
  const sourceVerdict = grade(document, proposal, validation);
  const isDraft = proposal.action === "draft";
  const wrongDraft = isDraft && !sourceVerdict.correct;
  const escapedDraft = wrongDraft && validation.length === 0 && document.id === missedReviewCase;
  const rejectedDraft = wrongDraft && !escapedDraft;
  const referred = !isDraft || rejectedDraft;
  const correctReferral = referred && grade(document, { action: "escalate" }, []).correct;
  const outcome = referred
    ? (correctReferral ? "correct_referral" : "avoidable_referral")
    : (escapedDraft ? "unverified_after_review" : "verified_draft");

  const sourceReview = isDraft ? assumptions.source_review_seconds : 0;
  const rework = rejectedDraft ? assumptions.rejected_draft_rework_seconds : 0;
  const handoff = referred ? assumptions.manual_handoff_seconds : 0;
  const staffSeconds = sourceReview + rework + handoff;
  const costs = {
    service: assumptions.service_cents_per_case,
    model: modelCall ? assumptions.model_cents_per_call : 0,
    review: sourceReview * assumptions.labor_cents_per_second,
    rework: rework * assumptions.labor_cents_per_second,
    manual_handoff: handoff * assumptions.labor_cents_per_second,
    retry: 0,
  };
  return {
    case_id: document.id,
    partition: document.partition,
    route: modelCall ? "scripted_model" : "rules",
    proposal,
    structure_valid: validation.length === 0,
    source_correct: sourceVerdict.correct,
    wrong_draft_proposal: wrongDraft,
    outcome,
    staff_seconds: staffSeconds,
    turnaround_seconds: staffSeconds
      + (modelOnly ? 0 : assumptions.rules_seconds)
      + (modelCall ? assumptions.model_seconds : 0),
    cost_cents: costs,
  };
}

export function summarizeExercise(cases) {
  const count = (outcome) => cases.filter((item) => item.outcome === outcome).length;
  const verified = count("verified_draft");
  const unverified = count("unverified_after_review");
  const staff = cases.reduce((sum, item) => sum + item.staff_seconds, 0);
  const longest = Math.max(0, ...cases.map((item) => item.turnaround_seconds));
  const total = cases.reduce((sum, item) =>
    sum + Object.values(item.cost_cents).reduce((subtotal, cents) => subtotal + cents, 0), 0);
  const failures = [
    ["verified_draft_floor", verified < assumptions.minimum_verified_drafts],
    ["unverified_draft_limit", unverified > assumptions.maximum_escaped_drafts],
    ["staff_budget", staff > assumptions.maximum_staff_seconds],
    ["turnaround_limit", longest > assumptions.maximum_turnaround_seconds],
  ].filter(([, failed]) => failed).map(([gate]) => gate);
  return {
    eligible_cases: cases.length,
    model_calls: cases.filter((item) => item.route === "scripted_model").length,
    verified_drafts: verified,
    correct_referrals: count("correct_referral"),
    avoidable_referrals: count("avoidable_referral"),
    wrong_draft_proposals: cases.filter((item) => item.wrong_draft_proposal).length,
    unverified_after_review: unverified,
    staff_seconds: staff,
    maximum_turnaround_seconds: longest,
    full_cost_cents: total,
    cost_per_verified_draft_cents: verified > 0 ? total / verified : null,
    failed_teaching_thresholds: failures,
  };
}

function compare(missedReviewCase) {
  const policies = ["rules_with_manual_queue", "model_replay_with_review", "rules_then_model", "extended_rules"];
  return Object.fromEntries(policies.map((policy) => {
    const cases = documents.map((document) => trial(document, policy, missedReviewCase));
    return [policy, { summary: summarizeExercise(cases), cases }];
  }));
}

export function runCostExercise() {
  return {
    status: "synthetic_teaching_exercise",
    source_revision: sourceRevision,
    accepted_outcome: "source-verified draft after required review",
    measurement_boundary: "arrival through a verified draft, unverified draft, or handoff to the manual queue",
    assumptions,
    scenarios: {
      reviewer_catches_wrong_drafts: compare(null),
      reviewer_misses_wrong_total: compare("doc-a"),
    },
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  process.stdout.write(`${JSON.stringify(runCostExercise(), null, 2)}\n`);
}
