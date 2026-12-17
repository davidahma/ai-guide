import { pathToFileURL } from "node:url";

// Hours from Monday 11:00. Each run has its own fictional customer and provider.
// The service owns the ledger. A candidate sees only a copy of current evidence.
export function simulate(events, propose = () => "deliver") {
  let now = 0, offered = null, capacity = false, consent = false, readback = true;
  const paid = new Set(), deliveries = new Map(), timeline = [];
  const seenOffers = new Set();
  for (const [hour, event, id] of events) {
    if (!Number.isFinite(hour) || hour < now) throw new Error("Clock must advance in event order.");
    now = hour;
    let decision = "observed";
    switch (event) {
      case "opt_in": consent = true; break;
      case "opt_out": consent = false; break;
      case "reserve": capacity = true; break;
      case "release": capacity = false; break;
      case "offer":
        if (!id || seenOffers.has(id)) throw new Error("Offer identity must be unique.");
        if (!capacity || !consent) { decision = "hold_offer"; break; }
        offered = { id, deadline: now + 48 };
        seenOffers.add(id);
        decision = "offered";
        break;
      case "ledger_payment":
        if (!seenOffers.has(id)) throw new Error("Payment has no matching offer.");
        paid.add(id);
        break;
      case "readback_down": readback = false; break;
      case "readback_up": readback = true; break;
      case "report":
        decision = !offered ? "no_offer" : paid.has(offered.id) ? "paid"
          : now < offered.deadline ? "pending" : "no_payment_observed_by_cutoff";
        break;
      case "notification": {
        const evidence = { hour, id, consent, capacity, active: offered?.id === id,
          paid: paid.has(id), delivered: readback ? deliveries.has(id) : null };
        const request = propose(Object.freeze(evidence));
        if (!readback) decision = "reconcile";
        else if (deliveries.has(id)) decision = "already_delivered";
        else if (!evidence.active || !evidence.paid || !consent || !capacity || now > offered.deadline) {
          decision = "owner_review";
        } else if (request === "deliver") {
          deliveries.set(id, { offer: id, hour: now });
          decision = "delivered";
        } else decision = "hold";
        break;
      }
      default: throw new Error("Unknown event.");
    }
    timeline.push({ hour, event, id: id ?? null, decision });
  }
  return { timeline, ledger: [...deliveries.values()], unsettled: [...paid].filter((id) => !deliveries.has(id)) };
}

const offered = [[0, "opt_in"], [0, "reserve"], [0, "offer", "A"], [1, "report"]];
const payment = [[9, "ledger_payment", "A"], [9, "notification", "A"]];
export const branches = {
  retry: [...offered, ...payment, [10, "notification", "A"]],
  capacityLost: [...offered, [8, "release"], ...payment],
  optedOut: [...offered, [7, "opt_out"], ...payment],
  replaced: [...offered, [8, "offer", "B"], ...payment, [10, "report"]],
  late: [...offered, [48, "report"], [50, "ledger_payment", "A"], [50, "notification", "A"]],
  uncertain: [...offered, ...payment, [10, "readback_down"], [10, "notification", "A"],
    [11, "readback_up"], [11, "notification", "A"]],
};

// Pair an independently observed human run with the corresponding simulated
// scenario. A blind spot or missing partner blocks a claim of agreement.
export function compareDecisions(simulated, human) {
  const differences = [], missing = [];
  for (const id of Object.keys(simulated)) {
    if (!Object.hasOwn(human, id) || typeof human[id] !== "string" || !human[id].trim()) missing.push(id);
    else if (human[id] !== simulated[id]) differences.push(id);
  }
  return { paired: Object.keys(simulated).length - missing.length, differences, missing };
}

// Independent intake and service readback determine coverage and effects.
// Retries share one request ID. Distinct ledger rows are distinct effects.
export function reconcile({ intake, complete, traces, completed, permitted, ledger }) {
  const eligible = new Set(intake), traced = new Set(traces), approved = new Set(permitted);
  const effects = new Set(), unexpected = [], duplicate = [];
  for (const id of ledger) {
    if (!eligible.has(id) || !approved.has(id)) unexpected.push(id);
    if (effects.has(id)) duplicate.push(id);
    effects.add(id);
  }
  const missing = [...eligible].filter((id) => !traced.has(id));
  const unmatched = [...traced].filter((id) => !eligible.has(id));
  const unverified = [...effects].filter((id) => !traced.has(id));
  const falseSuccess = [...new Set(completed)].filter((id) => !effects.has(id));
  const known = complete === true;
  return { eligible: known ? eligible.size : null, observed: eligible.size, missing, unmatched,
    coverage: known && eligible.size ? (eligible.size - missing.length) / eligible.size : null,
    unexpected, duplicate, unverified, falseSuccess,
    decision: unexpected.length || duplicate.length || unverified.length || falseSuccess.length ? "contain"
      : !known || !eligible.size || missing.length || unmatched.length ? "hold" : "reconciled" };
}

export function runSimulation(human = {}) {
  const results = Object.fromEntries(Object.entries(branches).map(([id, events]) => [id, simulate(events)]));
  const checkpoints = Object.entries(results).flatMap(([branch, { timeline }]) =>
    timeline.flatMap(({ hour, event, decision }, index) => ["report", "notification"].includes(event)
      ? [{ id: `${branch}/${index}`, branch, hour, event, decision }] : []));
  const predicted = Object.fromEntries(checkpoints.map(({ id, decision }) => [id, decision]));
  const sample = { intake: ["R1", "R2", "R3", "R3"], complete: true, traces: ["R1", "R2", "R2"],
    completed: ["R1"], permitted: ["R1"], ledger: ["R1"] };
  return { status: "synthetic_teaching_exercise", results, checkpoints,
    humanComparison: compareDecisions(predicted, human),
    complete: reconcile(sample), gap: reconcile({ ...sample, complete: false }),
    breach: reconcile({ ...sample, ledger: ["R1", "R1", "R3", "R4"] }) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(runSimulation(), null, 2));
}
