import assert from "node:assert/strict";
import test from "node:test";
import {
  approvedFixture, checkContainment, checkIsolation, compareInventory, disclosureScope,
  reconcileSnapshot, rehearseIsolation, searchExercise, supportService,
} from "./managed-agent.mjs";

test("an unchanged display name cannot clear a missing or changed component", () => {
  const observed = approvedFixture();
  assert.deepEqual(compareInventory(observed), []);
  for (const key of Object.keys(observed)) {
    const incomplete = structuredClone(observed);
    delete incomplete[key];
    assert.deepEqual(compareInventory(incomplete), [key]);
  }
  observed.connector = "C4";
  observed.definition.headers.push("query");
  observed.fallback = "new_route";
  assert.deepEqual(compareInventory(observed), ["connector", "definition", "fallback"]);
  assert.deepEqual(compareInventory(approvedFixture()), []);
});

test("only approved public content reaches either simulated recipient", () => {
  const { derive, dispatch } = searchExercise();
  const wires = [];
  const receive = (wire) => wires.push(JSON.parse(wire));
  derive("summary", ["D4"]);
  derive("mixed", ["H7", "summary"]);
  derive("cache", ["mixed"]);
  derive("handoff", ["cache"]);
  derive("retry", ["missing", "H7"]);
  derive("unattributed", []);
  derive("public", ["H7"]);
  for (const route of ["search", "fallback"]) {
    for (const key of ["D4", "summary", "mixed", "cache", "handoff", "retry", "missing", "unattributed"]) {
      assert.equal(dispatch(key, route, receive), "held");
    }
    assert.equal(dispatch("public", route, receive), "sent");
  }
  assert.equal(dispatch("public", "unreviewed", receive), "held");
  assert.deepEqual(wires, [
    { route: "search", headers: {}, query: "hours" },
    { route: "fallback", headers: {}, query: "hours" },
  ]);
});

test("interleaved trials retain separate markers and cancellation survives queue restore", async () => {
  const deliveries = [];
  const queue = await rehearseIsolation((job) => deliveries.push(job));
  assert.deepEqual(queue, [{ trial: "A", marker: "amber" }, { trial: "B", marker: "blue" }]);
  assert.deepEqual(deliveries, [{ trial: "B", marker: "blue" }]);
  assert.equal(checkIsolation(queue, deliveries), "observed");
  assert.equal(checkIsolation(queue, []), "unknown");
  assert.equal(checkIsolation(queue, queue), "unexpected_delivery");
  assert.equal(checkIsolation(queue, [{ trial: "B", marker: "amber" }]), "unexpected_delivery");
  queue[1].marker = "amber";
  assert.equal(checkIsolation(queue, deliveries), "unexpected_queue");
});

test("owner loss stops admission before previously issued access stops at West", () => {
  const service = supportService();
  assert.equal(service.admit(), true);
  service.removeSponsor();
  assert.equal(service.admit(), false);
  service.revoke(2);
  const samples = [4, 8, 12].map((time) => ({
    time,
    control: service.consume("control", "read", time),
    results: Object.fromEntries(["read", "write", "retry", "resume"]
      .map((route) => [route, service.consume("west-old", route, time)])),
  }));
  assert.equal(samples[0].results.read, "allow");
  assert.equal(samples[1].results.resume, "deny");
  assert.deepEqual(checkContainment(samples), { status: "observed", delay: 6 });
  assert.equal(checkContainment(samples, 2, 5).status, "late");
  assert.equal(checkContainment(samples.slice(0, 2)).status, "unknown");
  const late = structuredClone(samples[2]);
  late.time = 13;
  late.results.retry = "allow";
  assert.equal(checkContainment([...samples, late]).status, "unknown");
  delete samples[1].results.write;
  assert.equal(checkContainment(samples).status, "unknown");
  samples[1].results.write = "deny";
  samples[2].control = "deny";
  assert.equal(checkContainment(samples).status, "unknown");
});

test("a preview can be confirmed without a write while the fallback remains unresolved", () => {
  assert.equal(disclosureScope({ receipt: true }), "confirmed");
  assert.equal(disclosureScope({ receipt: false, completeWindow: true }), "ruled_out");
  assert.equal(disclosureScope({ receipt: false }), "possible");
  assert.equal(disclosureScope({}), "possible");
});

test("an old backup cannot restore withdrawn data, grants or authority to repeat an effect", () => {
  const snapshot = {
    tenant: "West", grants: ["old", "valid"], pages: ["H6", "H7"],
    pending: ["W1", "W2", "W3", "W4"].map((key) => ({
      key, grant: key === "W4" ? "valid" : "old", expected: "closed",
    })),
  };
  const current = {
    tenant: "West", grants: new Set(["valid"]), pages: new Set(["H7"]),
    readback: new Map([
      ["W1", { state: "committed", count: 1, value: "closed" }],
      ["W2", { state: "absent" }], ["W4", { state: "absent" }],
    ]),
  };
  const before = structuredClone(current);
  assert.deepEqual(reconcileSnapshot(snapshot, current), {
    status: "isolated", grants: ["valid"], pages: ["H7"],
    decisions: [["W1", "restore_receipt"], ["W2", "denied"], ["W3", "hold"], ["W4", "request_fresh_approval"]],
  });
  assert.deepEqual(current, before);
  for (const override of [{ tenant: "East" }, { pages: null }, { grants: null }, { readback: null }]) {
    assert.deepEqual(reconcileSnapshot(snapshot, { ...current, ...override }), { status: "hold" });
  }
  for (const variant of [{ value: "open" }, { count: 2 }]) {
    current.readback.set("W1", { ...before.readback.get("W1"), ...variant });
    assert.deepEqual(reconcileSnapshot(snapshot, current).decisions[0], ["W1", "hold"]);
  }
});
