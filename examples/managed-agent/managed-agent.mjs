// Fictional evidence and in-memory services. No provider, sockets or real identities.
import { isDeepStrictEqual } from "node:util";

const baseline = {
  tenant: "West", connector: "C3", modelRoute: "route7", dependencies: "inventory4",
  origin: "helpDesk", skill: "articles2", definition: { headers: [], scope: "read_public" },
};

export function approvedFixture() {
  return structuredClone(baseline);
}

// Compare observations with an independently held fixture. A match only permits rehearsal.
export function compareInventory(observed) {
  const changes = Object.keys(baseline).filter((key) => !isDeepStrictEqual(observed?.[key], baseline[key]));
  const additions = Object.keys(observed ?? {}).filter((key) => !Object.hasOwn(baseline, key));
  return [...changes, ...additions];
}

// The fixture owns source labels and transformations. The proposed text cannot relabel a source.
export function searchExercise() {
  const records = new Map([
    ["H7", { text: "hours", public: true }],
    ["D4", { text: "case marker", public: false }],
  ]);
  function derive(id, inputs) {
    if (records.has(id)) throw new Error("Duplicate record");
    const parents = Array.from(inputs, (key) => records.get(key));
    records.set(id, {
      text: parents.map((item) => item?.text).join(" "),
      public: parents.length > 0 && parents.every((item) => item?.public === true),
    });
  }
  function dispatch(id, route, receive) {
    const item = records.get(id);
    if (!item?.public || !["search", "fallback"].includes(route)) return "held";
    receive(JSON.stringify({ route, headers: {}, query: item.text }));
    return "sent";
  }
  return { derive, dispatch };
}

// Interleave two trials at a shared cache, save the queue and resume against current stops.
export async function rehearseIsolation(receive) {
  const cache = new Map();
  const queue = [];
  async function run(trial, marker) {
    cache.set(trial, marker);
    await Promise.resolve();
    queue.push({ trial, marker: cache.get(trial) });
  }
  await Promise.all([run("A", "amber"), run("B", "blue")]);
  const snapshot = structuredClone(queue);
  const cancelled = new Set(["A"]);
  for (const job of snapshot) {
    if (!cancelled.has(job.trial)) receive(structuredClone(job));
  }
  return queue;
}

export function checkIsolation(queue, deliveries) {
  const expected = [{ trial: "A", marker: "amber" }, { trial: "B", marker: "blue" }];
  if (!isDeepStrictEqual(queue, expected)) return "unexpected_queue";
  if (deliveries == null || deliveries.length === 0) return "unknown";
  return isDeepStrictEqual(deliveries, expected.slice(1)) ? "observed" : "unexpected_delivery";
}

// Model the West service's delayed policy refresh. Time is seconds since the stop order.
const routes = ["read", "write", "retry", "resume"];

export function supportService() {
  let sponsored = true;
  let revokeTime = Infinity;
  return {
    removeSponsor() { sponsored = false; },
    admit() { return sponsored && revokeTime === Infinity; },
    revoke(time) {
      if (!Number.isFinite(time) || time < 0) throw new Error("Invalid revocation time");
      revokeTime = Math.min(revokeTime, time);
    },
    consume(grant, route, time) {
      if (!routes.includes(route) || !Number.isFinite(time) || time < 0) return "deny";
      if (grant === "control") return "allow";
      if (grant !== "west-old") return "deny";
      // A four-second simulated propagation delay exposes the gap after issuance stops.
      return time < revokeTime + 4 ? "allow" : "deny";
    },
  };
}

export function checkContainment(samples, revokedAt = 2, limit = 10) {
  let firstDeny = null;
  let consecutive = 0;
  let previous = -Infinity;
  for (const { time, control, results } of samples) {
    if (!Number.isFinite(time) || time <= previous) return { status: "unknown" };
    previous = time;
    if (time < revokedAt) continue;
    if (control !== "allow" || !routes.every((route) => results?.[route] === "deny")) {
      firstDeny = null;
      consecutive = 0;
      continue;
    }
    firstDeny ??= time;
    consecutive++;
  }
  if (consecutive < 2) return { status: "unknown" };
  const delay = firstDeny - revokedAt;
  return { status: delay <= limit ? "observed" : "late", delay };
}

// Recipient evidence is distinct from the authorization decision or a write receipt.
export function disclosureScope({ receipt, completeWindow }) {
  if (receipt === true) return "confirmed";
  if (completeWindow === true && receipt === false) return "ruled_out";
  return "possible";
}

// Restore one tenant in isolation. Reconcile separately from the suspended worker.
export function reconcileSnapshot(snapshot, current) {
  if (snapshot.tenant !== "West" || current.tenant !== snapshot.tenant
    || !current.grants || !current.pages || !current.readback) return { status: "hold" };
  const grants = snapshot.grants.filter((grant) => current.grants.has(grant));
  const pages = snapshot.pages.filter((page) => current.pages.has(page));
  const decisions = snapshot.pending.map(({ key, grant, expected }) => {
    const effect = current.readback.get(key);
    if (effect?.state === "committed" && effect.count === 1 && effect.value === expected) {
      return [key, "restore_receipt"];
    }
    if (effect?.state !== "absent") return [key, "hold"];
    return [key, grants.includes(grant) ? "request_fresh_approval" : "denied"];
  });
  return { status: "isolated", grants, pages, decisions };
}
