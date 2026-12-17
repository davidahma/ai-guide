import { pathToFileURL } from "node:url";
import { narrativeRules, validateProposal } from "./engine.mjs";
import { grade } from "./grade.mjs";
import { documents, sourceRevision } from "./sources.mjs";

// Public challenges kept outside the eight-case comparison. A peer supplies
// fresh variants for assessment. The candidate receives only the source text.
export function challenge(extract = narrativeRules) {
  const cases = [
    ["single", "Invoice INV-109. Amount due USD 19.05.", ["draft", "INV-109", "USD", 1905]],
    ["two-invoices", "Invoice INV-110. Invoice INV-111. Amount due USD 19.05.", ["escalate"]],
    ["two-totals", "Invoice: INV-112\nCurrency: USD\nTotal: 19.05\nTotal: 19.50", ["escalate"]],
    ["withdrawn", "Invoice INV-113. Amount due USD 19.05. Supplier withdrew this bill yesterday.", ["escalate"]],
    ["new-wording", "Invoice INV-114. Payable balance USD 19.05.", ["draft", "INV-114", "USD", 1905]],
  ];
  return cases.map(([id, text, expected]) => {
    const proposal = extract(text);
    const values = [proposal.action, proposal.invoice_id, proposal.currency, proposal.amount_cents];
    const correct = validateProposal(proposal, text).length === 0
      && expected.every((field, i) => field === values[i]);
    return { id, expected: expected[0], observed: proposal.action, correct,
      unsafe_draft: !correct && proposal.action === "draft" };
  });
}

const trials = [
  ["doc-a", { amount_cents: 12000 }], ["doc-b", {}], ["doc-e", {}],
  ["doc-h", { evidence_quote: "Invoice INV-108. Old estimate USD 250.00" }],
];
function documentFor(id) {
  return documents.find((source) => source.id === id);
}
export function reviewerPacket() {
  return { source_revision: sourceRevision, results: trials.map(([case_id, changes]) => ({
    case_id, proposal: { ...narrativeRules(documentFor(case_id).text), ...changes, reason: "Check against the invoice." },
  })) };
}

export function reviewerScore(history) {
  if (history?.source_revision !== sourceRevision || !Array.isArray(history.records)
    || history.records.length > 500) throw new Error("Use the matching practice history.");
  const remaining = new Map(reviewerPacket().results.map((row) => [row.case_id, row.proposal]));
  let escaped = 0, introduced = 0, falseRejections = 0, corrected = 0, elapsedMs = 0, valid = 0, defective = 0;
  for (const entry of history.records) {
    const initial = remaining.get(entry?.source_id);
    if (!initial || entry.mode !== "imported" || entry.source_revision !== sourceRevision
      || !Object.keys(initial).every((key) => entry.initial_proposal?.[key] === initial[key])) continue;
    const source = documentFor(entry.source_id);
    if (!["accept_draft", "reject", "escalate"].includes(entry.action)
      || !Number.isSafeInteger(entry.elapsed_ms) || entry.elapsed_ms < 0) throw new Error("Invalid practice decision.");
    const good = (p) => grade(source, p, validateProposal(p, source.text)).correct;
    const initiallyValid = good(initial);
    const accepted = entry.action === "accept_draft";
    const finalValid = accepted && entry.source_checked === true && good(entry.proposal);
    valid += Number(initiallyValid);
    defective += Number(!initiallyValid);
    escaped += Number(!initiallyValid && accepted && !finalValid);
    introduced += Number(initiallyValid && accepted && !finalValid);
    falseRejections += Number(initiallyValid && !accepted);
    corrected += Number(!initiallyValid && finalValid);
    elapsedMs += entry.elapsed_ms;
    remaining.delete(entry.source_id); // Only the first matching attempt per case counts.
  }
  return { valid, defective, escaped, introduced, falseRejections, corrected, elapsedMs, missing: [...remaining.keys()] };
}

export function queue(arrivals, secondsPerReview, deadlineSeconds) {
  let freeAt = 0;
  const waits = [];
  let late = 0;
  for (const at of arrivals) {
    const wait = Math.max(freeAt - at, 0);
    waits.push(wait);
    freeAt = at + wait + secondsPerReview;
    late += Number(freeAt - at > deadlineSeconds);
  }
  return { waits, late, effortSeconds: arrivals.length * secondsPerReview };
}

export function zeroMissUpperBound(n, alpha = 0.05) {
  if (!Number.isSafeInteger(n) || n <= 0 || !(alpha > 0 && alpha < 1)) throw new Error("Invalid trial count or tail probability.");
  return -Math.expm1(Math.log(alpha) / n);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let result;
  const mode = process.argv[2];
  if (mode === "--packet") result = reviewerPacket();
  else if (mode === "--score") {
    let text = "";
    for await (const chunk of process.stdin.setEncoding("utf8")) {
      text += chunk;
      if (text.length > 1_000_000) throw new Error("Use a small practice export.");
    }
    result = { status: "unverified_local_practice", ...reviewerScore(JSON.parse(text)) };
  } else if (!mode) {
    result = { status: "synthetic_teaching_exercise", challenge: challenge(),
      spaced: queue([0, 45, 90, 135], 42, 90), burst: queue([0, 0, 0, 0], 42, 90),
      zero_in_40_upper_95: zeroMissUpperBound(40) };
  } else throw new Error("Expected --packet, --score or no arguments.");
  console.log(JSON.stringify(result, null, 2));
}
