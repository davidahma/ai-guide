// Fictional, whole Canadian dollars. This exercise has no external connections.
import { pathToFileURL } from "node:url";

const charges = [
  ["A", 1200, "deduction"],
  ["B", 800, "deduction"],
  ["C", 300, "agreed rebate"],
  ["D", 500, "deduction"],
  ["E", 650, "exempted before charge"],
  ["F", 200, "deduction"],
];
const events = [
  // Day, source, case, stable event, signed amount. Two exports overlap.
  ["2026-10-12", "portal", "A", "reversed", 1200],
  ["2026-10-14", "receivables", "A", "P1", 1200],
  ["2026-10-16", "receivables", "B", "P2", 300],
  ["2026-10-16", "receivables", "B", "P2", 300],
  ["2026-10-17", "freight report", "B", "P2", 300],
  ["2026-10-20", "portal", "F", "reversed", 200],
  ["2026-11-05", "receivables", "D", "P3", 500],
  ["2026-11-12", "receivables", "A", "P4 reopens A", -200],
];
const cutoffs = new Map([["october", "2026-10-31"], ["november", "2026-11-30"]]);

export function snapshot(period, rows = events) {
  const cutoff = cutoffs.get(period);
  if (!cutoff) throw new Error("Choose october or november.");
  return structuredClone({ cutoff, charges, rows: rows.filter(([day]) => day <= cutoff) });
}

// Only the fictional receivables ledger attests to settlement. A positive
// unresolved amount stays open even if a portal lists the fine as reversed.
export function reconcile({ charges, rows }) {
  if (new Set(charges.map(([id]) => id)).size !== charges.length
    || charges.some(([, amount, kind]) => !Number.isSafeInteger(amount) || amount <= 0
      || !["deduction", "agreed rebate", "exempted before charge"].includes(kind))) {
    throw new Error("Invalid opening balance. Hold the close.");
  }
  const due = new Map(charges.filter(([, , kind]) => kind === "deduction")
    .map(([id, amount]) => [id, amount]));
  const seen = new Map();
  let settled = 0;
  for (const [date, source, id, event, amount] of rows) {
    if (source !== "receivables") continue;
    const signature = JSON.stringify([date, id, amount]);
    if (seen.has(event)) {
      if (seen.get(event) !== signature) throw new Error("Conflicting posting. Hold the close.");
      continue;
    }
    if (!due.has(id) || !event || !Number.isSafeInteger(amount)) {
      throw new Error("Unmatched posting. Hold the close.");
    }
    seen.set(event, signature);
    settled += amount;
    due.set(id, due.get(id) - amount);
  }
  for (const [id, amount, kind] of charges) {
    if (kind !== "deduction") continue;
    if (due.get(id) < 0 || due.get(id) > amount) throw new Error("Balance outside exposure. Hold the close.");
  }
  return { settled, open: [...due.values()].reduce((sum, value) => sum + value, 0) };
}

function exercise([period, ...prediction]) {
  if (!cutoffs.has(period) || (prediction.length !== 0 && prediction.length !== 2)
    || prediction.some((value) => !/^\d+$/.test(value))) {
    console.error("Use october or november, optionally followed by two whole CAD amounts, settled then open.");
    return 2;
  }
  const data = snapshot(period);
  if (!prediction.length) {
    console.log("Fictional CAD through", data.cutoff);
    console.table(data.charges.map(([id, amount, status]) => ({ id, amount, status })));
    console.table(data.rows.map(([day, source, id, event, amount]) => ({ day, source, id, event, amount })));
    return 0;
  }
  const { settled, open } = reconcile(data);
  if (Number(prediction[0]) !== settled || Number(prediction[1]) !== open) {
    console.error("Hold. Check source authority, overlapping exports and signed adjustments.");
    return 1;
  }
  console.log("Amounts reconcile. Explain the open cases and defend any claim of incremental benefit.");
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    process.exitCode = exercise(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
