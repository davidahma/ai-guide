import { pathToFileURL } from "node:url";

// The report owner settles the definition. The candidate does not pick a
// metric from the observed amounts or infer authority from a graph edge.
export const request = Object.freeze({
  department: "parts", period: "2026-11", currency: "USD", metric: "booked-orders-v1",
  actuals: "orders-report-v1", plan: "plan-3", policy: "materiality-2",
});
export function sourceRows() {
  return {
    orders: [{ id: "ord-101", cents: 10000 }, { id: "ord-102", cents: 10000 }],
    lines: [
      { id: "101-1", order: "ord-101", cents: 2000 },
      { id: "101-2", order: "ord-101", cents: 3000 },
      { id: "101-3", order: "ord-101", cents: 5000 },
      { id: "102-1", order: "ord-102", cents: 10000 },
    ],
    declaredLines: ["101-1", "101-2", "101-3", "102-1"], approvedCount: 2,
    approvedCents: 20000, planCents: 18000, materialCents: 1500,
  };
}

export function reconcileMetric(query, grant, read = sourceRows) {
  if (grant?.department !== request.department || query.department !== grant.department
    || grant.scope !== "finance:read") return { status: "denied" };
  if (query.metric !== request.metric) return { status: "resolve_definition" };
  if (Object.keys(request).some((key) => query[key] !== request[key])) return { status: "refresh_inputs" };
  const record = read();
  const orders = new Map(record.orders.map((order) => [order.id, order]));
  const lines = new Set(record.lines.map((line) => line.id));
  const declaredLines = new Set(record.declaredLines);
  const totals = new Map();
  const hold = { status: "reconcile" };
  if (orders.size !== record.orders.length || orders.size !== record.approvedCount
    || lines.size !== record.lines.length || declaredLines.size !== record.declaredLines.length
    || lines.size !== declaredLines.size || [...declaredLines].some((id) => !lines.has(id))) return hold;
  let inflated = 0;
  for (const line of record.lines) {
    const order = orders.get(line.order);
    if (!order || !Number.isSafeInteger(line.cents)) return hold;
    inflated += order.cents;
    totals.set(order.id, (totals.get(order.id) ?? 0) + line.cents);
  }
  let cents = 0;
  for (const order of orders.values()) {
    if (!Number.isSafeInteger(order.cents) || totals.get(order.id) !== order.cents) return hold;
    cents += order.cents;
  }
  if (cents !== record.approvedCents) return hold;
  const variance = cents - record.planCents;
  return { status: Math.abs(variance) >= record.materialCents ? "request_owner_explanation" : "below_threshold",
    revisions: { ...request }, cents, variance, incorrectJoinedTotal: inflated };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const grant = { department: "parts", scope: "finance:read" };
  const partial = sourceRows();
  partial.lines.pop();
  console.log(JSON.stringify({ status: "synthetic_teaching_exercise",
    current: reconcileMetric(request, grant),
    competingDefinition: reconcileMetric({ ...request, metric: "shipped-orders-v1" }, grant),
    stale: reconcileMetric({ ...request, plan: "plan-2" }, grant),
    restricted: reconcileMetric(request, { ...grant, department: "other" }),
    missingLine: reconcileMetric(request, grant, () => partial) }, null, 2));
}
