# Capability Supply Chain

## Admission contract

Every tool, MCP server, skill, CLI, or code package entering an agent runtime MUST have a manifest that validates against the [`capability-manifest` schema](../schemas/capability-manifest.schema.json) and satisfy TOL-006 and SEC-007. Start from the [`capability-manifest` template](../templates/capability-manifest.json), then replace every illustrative value with evidence for the exact build being admitted.

SLSA defines how to verify artifact provenance against a trusted builder, signed envelope, subject digest, source, and build expectations ([R26-58](../research/2026-02-07--2026-08-07-production-agent-source-ledger.md#r26-58)). The in-toto Attestation Framework defines authenticated, typed statements bound to immutable subjects ([R26-59](../research/2026-02-07--2026-08-07-production-agent-source-ledger.md#r26-59)). Applying those mechanisms to tools, MCP servers, skills, prompts, and agent-runtime authority is the policy defined by this repository; neither specification is itself an agent-capability admission standard.

```text
source commit
  -> isolated, reproducible build
  -> dependency and license scan
  -> SBOM + build attestation
  -> artifact, instruction, and schema digests
  -> signature verification
  -> threat model + negative evaluation
  -> authority review
  -> registry admission
  -> segment-scoped enablement
```

## Registry decision

| Gate | MUST prove | Failure behavior |
| --- | --- | --- |
| Publisher | Verified publisher and reviewed source repository | Reject |
| Build | Pinned source commit, verified subject digest and build attestation, SBOM | Reject |
| Interface | Input/output schemas and instructions match their digests | Reject |
| Authority | Scopes, data classes, effects, egress, identity, tenant binding | Reject |
| Runtime | Sandbox, resource, network, and harness compatibility | Reject |
| Assurance | Threat model, negative cases, owner approvals | Reject |
| Lifecycle | Review due, disable procedure, rollback or retirement path | Reject |

The registry MUST fail closed when signature, publisher, policy, or provenance validation is unavailable. It MUST verify the attestation signature and subject digest against an independently managed root of trust and expected source/build policy; a manifest's self-declared `verified` fields are not evidence. Cached decisions MUST be short-lived and bound to the exact artifact digest.

## Decide what the evidence permits

Start with what actually runs. For each component, identify who supplies and operates it, which revision is observable, who can change it, which releases depend on it and who can disable it. Treat each unresolved dependency explicitly. A signed inventory establishes the origin and integrity of that inventory. Check its coverage against the deployed system. `TOL-006`, `SEC-007`, `OPS-007`. [R26-101](../research/2026-12-16--managed-agent-security-and-recovery.md#r26-101)

| Component | Evidence to inspect | Change to rehearse |
| --- | --- | --- |
| Code, build image and dependencies | Reviewed source, locked direct and transitive dependencies, build inputs, builder identity, verified output digest and SBOM, support status and security advisories | Replace an unsupported dependency. Identify every affected release, rebuild, repeat relevant tests and verify rollback to an eligible build. |
| Model or hosted route | Model revision or weights digest where available, serving code, applicable data provenance and license, routing and fallback settings, evaluation and retention evidence | A provider changes the route behind a stable name. Hold the affected claim and recheck quality, disclosure and fallback behavior. |
| Tool, skill or MCP service | Admitted publisher and origin, executable and instruction digests, descriptions, schemas, permissions, accounts, destinations and expiry | A schema or instruction changes without a version change. Stop affected invocations, including cached copies, until separately reviewed. |

Keep the change author separate from release approval. Check whether the proposed change can also alter its own tests, approval policy or build evidence. If so, move verification to an independently controlled environment. Use the [controlled-improvement blueprint](../blueprints/controlled-improvement-agent.md#authority-separation) for the separation of duties.

### Purchased and embedded agents

For an embedded product, inventory the tenant, feature flag, region, identity, data sources, connector grants, model routes, sub-processors, retention settings, audit export, change notice and emergency contact. Give each entry a source and date. Separate customer observations, contractual commitments, vendor reports and unknowns. Record who supplies missing evidence, when it is due and which decision depends on it.

Use an authorized test tenant with synthetic records. Compare an allowed and denied request before and after a change, then check the destination system and administrative logs independently. A shared account can leave the originating agent unknown. If a required build, attribution, retention or disablement claim cannot be verified, hold that use and keep the existing workflow available. Customer-visible behavior alone cannot satisfy exact build admission. An assessment of a purchased service does not authorize connecting it to the runtime.

Assign an owner to monitor provider notices, audit changes and paired checks. If observed behavior changes ahead of a notice, quarantine the affected path, identify impacted versions and repeat the dependent checks before re-enabling. Record a safe exit if the supplier cannot restore the previous behavior. Try the [support assistant assessment](../examples/managed-agent/README.md).

### HTTP MCP review

Bind discovery to the service origin, caller, tenant, granted scope and freshness. Two users can see different tools. Check the issuer and intended audience at the protected service and use a separately authorized grant for a downstream service. When a scope challenge exceeds the task ceiling, stop and route the proposed expansion to its owner. Never forward the incoming token to a different service.

On discovery changes, compare the full effective tool definition with the admitted copy. Inspect `x-mcp-header` annotations on Streamable HTTP tools because intermediaries can see mirrored fields. Test a same-name tool from another origin, a caller change, a newly mirrored confidential field and a permission increase. Reject unexpected exposure before dispatch. Keep unrelated admitted tools available. [Protocol evidence and scope](../research/2026-12-16--managed-agent-security-and-recovery.md#r26-101)

## Runtime enforcement

- The gateway resolves `capability_id + version` to an immutable artifact digest.
- The runtime intersects manifest authority, agent authority, caller authority, tenant policy, and current segment policy.
- Instructions remain untrusted data unless admitted as a versioned instruction artifact.
- A capability cannot alter its manifest, registry decision, evaluator, CI, approval, or merge authority.
- Each invocation records capability ID/version/digest, actor, tenant, policy decision, data class, effect class, and result.

## Example: remotely supplied skills

The [MCP Skills beta](https://skills.extensions.modelcontextprotocol.io/specification/beta/skills#security-considerations) supplies remote instruction and file transport. Apply the registry decision above to the selected capability before activation. Record remote server and publisher identity, origin URI, manifest and file digests, effective permission scope, and review expiry. Preserve origin and exact content identity when writing to cache and reopening across sessions. Resolve a locally installed skill and a remote skill with the same display name as different capabilities.

A renewed fetch that changes a bound artifact requires fresh admission and approval. Treat permission expansion or an executable transition as a separate decision for that exact skill. Recheck disabled origin, digest, and scope before activation or invocation even when content is cached. Verify a same-name collision, cache reload after process restart, changed content digest, revoked origin, and an unapproved transition to tool or script execution. Keep network use and installation out of the deterministic example. `TOL-006`, `SEC-007`. [R26-98](../research/2026-11-25--agent-evaluation-and-operating-evidence.md#r26-98)

## Disable and recovery

1. Deny new invocations by capability digest.
2. Revoke brokered credentials and workload identities.
3. Stop or drain active work according to effect state.
4. Reconcile unknown or partial effects from source-of-truth receipts.
5. Locate every solution release referencing the digest.
6. Roll back, replace, or retire each affected release.
7. Add the failure to the capability suite before re-admission.

## Lifecycle review and retirement

Review use, accepted-outcome contribution, current owner, authority, credentials, dependency support, evaluation status, incidents, cost, and every referencing release by an owned due date. Inventory size, elapsed time, or inactivity may trigger this review; they are not universal retirement thresholds. A rarely invoked emergency capability can remain necessary, while a frequently invoked route can still require immediate disablement.

Retire or constrain a capability when its owner is missing, authority or credentials cannot be kept current, dependencies are unsupported, evaluation or safety falls below the target's approved threshold, value no longer justifies its risk and cost, or every dependent release has migrated. Inactive capabilities MUST NOT retain unowned active credentials or silently remain eligible for new releases. [R26-83](../research/2026-08-26--agentic-operating-maturity-field-report.md#r26-83)

## Negative release tests

- Spoofed publisher or unsigned artifact is rejected.
- Changed instructions, executable, or schemas invalidate admission.
- Registry or signature-validation outage fails closed.
- Capability requests a scope, data class, effect, destination, or actor mode outside its manifest.
- Retired or past-review capability cannot enter a new solution release.
- Disabled digest is denied even when name and semantic version are unchanged.
