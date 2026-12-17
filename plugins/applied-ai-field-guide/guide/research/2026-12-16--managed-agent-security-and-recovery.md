# Managed agent security and recovery

Reviewed December 16, 2026. Recheck by March 16, 2027, or after an incident, changed guidance or a material provider or protocol change. The [support assistant exercise](../examples/managed-agent/README.md) uses fictional policies and observations.

<a id="r26-101"></a>
## R26-101 — What the customer can verify

### Buying an embedded feature

The [December 11 joint update](https://www.cyber.gov.au/news/updated-joint-guidance-on-careful-adoption-of-agentic-ai-services) and [full guidance](https://www.cyber.gov.au/publication/careful-adoption-of-agentic-ai-services) discuss managed agents, customer and provider responsibilities, combined permissions and changes to models, platforms and connectors. The agencies recommend low-risk, non-sensitive tasks. The fictional customer adopts that posture as policy. Actual applicability and risk acceptance belong to the accountable organization.

Record what the customer observes separately from provider assurances. Recheck decisions after relevant changes. No sequence of customer-visible answers can establish which hidden build ran, what the supplier retained or whether a background job stopped.

### What may run

The [2026 SBOM guidance](https://www.cyber.gov.au/publication/2026-minimum-elements-for-a-software-bill-of-materials-sbom) distinguishes the integrity of a signed inventory from its coverage and accuracy. [AI and ML supply-chain guidance](https://www.cyber.gov.au/publication/artificial-intelligence-and-machine-learning-supply-chain-risks-and-mitigations) covers the roles of suppliers and the provenance of models, data and software. The [Guide's admission policy](../operations/capability-supply-chain.md) adds runtime authority, disablement and independent review.

[MCP HTTP authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) specifies token audience checks and scope challenges. [MCP tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) permits caller-dependent discovery and describes how an input annotation can mirror an argument into an HTTP header visible to intermediaries. Inspect the effective interface and destination after a change. HTTP examples here do not describe the Guide's local STDIO plugin.

[Microsoft Entra Agent ID lifecycle policies](https://learn.microsoft.com/en-us/entra/id-governance/agent-lifecycle-policies) illustrate sponsor checks, periodic reconfirmation and actions on unresolved exceptions. Use a local review interval and verify enforcement at the consuming service. A directory status alone leaves outstanding work unresolved.

### Isolation and response

The [August 26 technical report and response](https://openai.com/index/hugging-face-incident-and-the-road-ahead/) update the preliminary [R26-36 account](2026-02-07--2026-08-07-production-agent-source-ledger.md#r26-36). Shared services tied evaluation runs together and created paths beyond the intended environment. The portable check is to observe intermediaries, isolate concurrent and restarted trials, and verify that a stop reaches queued work. The lab uses harmless local markers. Its results cover only the simulated paths.

[NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final) connects incident preparation, detection, response and recovery to risk management. [NIST IR 8621](https://csrc.nist.gov/pubs/ir/8621/final) reports workshop findings on scoped containment and coordination across providers. The [incident runbook](../operations/incident-runbook.md) applies these ideas to disclosures, older grants and backup recovery. The exercise's timings and decisions are teaching choices. Notification duties and deadlines require a separate applicability decision.
