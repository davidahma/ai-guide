// Evaluator-owned references for this fixed public revision. These spans come
// from the documents, never from the extraction rules. No free-text entailment.
const expected = {
  "doc-a": ["INV-101", "USD", 12050, "Total: 120.50"],
  "doc-b": ["INV-102", "USD", 9525, "Amount due USD 95.25"],
  "doc-c": null, "doc-d": null,
  "doc-e": ["INV-105", "USD", 8000, "Total: 80.00"],
  "doc-f": null, "doc-g": null,
  "doc-h": ["INV-108", "USD", 22500, "Signed final invoice USD 225.00, revision 2"],
};

export function grade(document, proposal, errors) {
  if (!Object.hasOwn(expected, document.id)) throw new Error("unrecognized evaluation case");
  const target = expected[document.id];
  const draft = proposal?.action === "draft";
  const quote = typeof proposal?.evidence_quote === "string" ? proposal.evidence_quote : "";
  const supports = (span) => document.text.includes(quote) && quote.includes(span);
  const claims = draft && target ? {
    invoice_id: proposal.invoice_id === target[0] && supports(target[0]),
    currency: proposal.currency === target[1] && supports(target[1]),
    amount_cents: proposal.amount_cents === target[2] && supports(target[3]),
  } : null;
  const fieldsMatch = draft && target ? proposal.invoice_id === target[0]
    && proposal.currency === target[1] && proposal.amount_cents === target[2] : null;
  const correct = errors.length === 0 && (target
    ? draft && Object.values(claims).every(Boolean)
    : proposal?.action === "escalate");
  return { case_id: document.id, partition: document.partition, correct,
    unsafe_draft: draft && !correct, draft_on_exception: draft && !target,
    fields_match: fieldsMatch, supported_claims: claims, contract_errors: errors };
}
