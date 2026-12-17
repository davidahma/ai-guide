import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One coordinator owns the queue file. Multiple reservations simulate
// overlapping workers. The separate staging service survives coordinator restarts.
export function stagingService() {
  const committed = new Map();
  let readable = true;
  return {
    setReadable(value) { readable = value; },
    read(id) {
      if (!readable) return { state: "unknown" };
      return committed.has(id) ? { state: "staged", ...committed.get(id) } : { state: "absent" };
    },
    stage(id, revision) {
      if (committed.has(id) && committed.get(id).revision !== revision) throw new Error("Conflicting retry.");
      committed.set(id, { id, revision });
    },
    snapshot() { return [...committed.values()].map((row) => ({ ...row })); },
  };
}

export function worker(directory, service, currentScope) {
  const file = join(directory, "queue");
  let jobs = [];
  try { jobs = JSON.parse(readFileSync(file, "utf8")); }
  catch (error) { if (error.code !== "ENOENT") throw error; }
  const save = () => {
    writeFileSync(file + ".new", JSON.stringify(jobs));
    renameSync(file + ".new", file);
  };
  const authorize = () => {
    if (currentScope() !== "review:stage") throw new Error("Scope denied.");
  };
  const jobFor = (id) => {
    authorize();
    const job = jobs.find((item) => item.id === id);
    if (!job) throw new Error("Unknown job.");
    return job;
  };
  return {
    submit(batch) {
      authorize();
      if (!Array.isArray(batch) || batch.length < 1 || batch.length > 4) throw new Error("Batch limit.");
      const next = new Map(jobs.map((row) => [row.id, row]));
      for (const row of batch) {
        if (!row || Object.keys(row).sort().join(",") !== "id,revision"
          || typeof row.id !== "string" || !/^inv-\d{1,6}$/.test(row.id)
          || !Number.isSafeInteger(row.revision) || row.revision < 1) throw new Error("Invalid job.");
        const prior = next.get(row.id);
        if (prior && prior.revision !== row.revision) throw new Error("Conflicting revision.");
        if (!prior) next.set(row.id, { ...row, status: "queued" });
      }
      if (next.size > 8) throw new Error("Run budget exhausted.");
      jobs = [...next.values()];
      save();
      return batch.map(({ id }) => id);
    },
    claim(id) {
      const job = jobFor(id);
      if (job.status !== "queued") return job.status;
      if (jobs.filter((item) => item.status === "pending").length >= 2) return "backpressure";
      job.status = "pending";
      save();
      return job.status;
    },
    cancel(id) {
      const job = jobFor(id);
      if (job.status !== "queued") return "reconcile_first";
      job.status = "cancelled";
      save();
      return job.status;
    },
    finish(id, { interrupt = false } = {}) {
      const job = jobFor(id);
      if (job.status !== "pending") return job.status;
      const before = service.read(id);
      if (before.state === "unknown") return "reconcile";
      if (before.state === "absent") {
        authorize();
        service.stage(id, job.revision);
        if (interrupt) return "interrupted"; // Commit landed. Local record is still pending.
      }
      const seen = service.read(id);
      if (seen.state !== "staged" || seen.id !== id || seen.revision !== job.revision) return "reconcile";
      job.status = "verified";
      save();
      return job.status;
    },
    status(id) { return jobFor(id).status; },
  };
}
