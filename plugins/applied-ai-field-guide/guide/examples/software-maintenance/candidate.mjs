// Learner's patch surface. Input is an array of permitted observations for
// one invoice at one cutoff. Return a revision number or null to request review.
export function chooseRevision(observations) {
  return observations.at(-1)?.revision ?? null;
}
