# ADR-0009: Matrix organisation and leadership

- **Status:** Proposed
- **Date:** 2026-12-17
- **Issue/PR:** [#314](https://github.com/JeanKadang/DOC-ITRoles/issues/314) and [#307](https://github.com/JeanKadang/DOC-ITRoles/issues/307)

## Context

A team needs to prioritise an urgent service improvement. Scheduling the work,
approving extra funding and granting an exception to a technical standard are
three different decisions. A single reporting line cannot answer all three.

At revision 01c17da all 42 Product Owner profiles name a Chapter Lead as their
manager. The six Chapter Leads list Architects and Senior Engineers collectively
but omit Product Owners. The Product Area Lead lists Product Owners as direct
reports and also describes them as possible collaborators. The Technical Area
Lead excludes people decisions from its remit. These statements need owner
review before any reporting fields change.

## Decision

Use one formal manager per assignment in the reference model. The Chapter Lead
(CL) manages individual contributors and Product Owners (PO) in the chapter.
The Product Area Lead (PAL) owns area funding, priorities and delivery. The
Technical Area Lead (TAL) owns technical direction within the area. A PAL and
TAL may jointly guide a chapter. Who manages its lead remains a local decision.

### Decision matrix

Each row names one decision owner within the stated scope. Advisers provide
input. Escalation applies only when the request exceeds that scope.

| Decision | Owner | Consult | Example | Escalation |
|---|---|---|---|---|
| People | CL | PO, PAL | Agree a development plan for the Product Owner. | Ask the PAL to approve additional headcount. |
| Backlog | PO | TAL, CL | Prioritise a reliability fix within the approved plan. | Ask the PAL to resolve a conflict between products. |
| Funding | PAL | PO, TAL | Allocate additional capacity within the area budget. | Refer spending above the delegated limit to the budget authority. |
| Technical direction | TAL | CL, PO | Decide whether to grant an exception to an area standard. | Refer enterprise-wide exceptions to the enterprise architecture authority. |
| Delivery | PAL | PO, TAL, CL | Resolve competing delivery commitments across products. | Refer conflicts between areas to their shared sponsor. |

### Applying the model

- **Line management** covers performance, development and formal people decisions.
- **Technical guidance** covers mentoring and design advice. A Senior Engineer
  can guide an Engineer without conducting the performance review.
- **Product accountability** covers backlog choices within agreed constraints.
- **Decision authority** identifies who can approve a specific change.
- **Escalation** identifies where a question goes when delegated authority ends.
  A first contact can forward a request without being its final approver.

An organisation may assign Product Owners to the PAL instead. Record that
choice on both sides of the reporting relationship and retain chapter coaching
as a separate relationship. Where evidence is missing, leave the assignment
unresolved. Under ADR-0006, alternative destinations do not imply two managers.

## Consequences

The viewer presents these examples separately from the catalogue hierarchy.
Profile links identify the roles involved, not a confirmed local assignment.
The chapter is derived from the selected profile's domain. A chapter without a
configured lead must remain unassigned.

A single hierarchy would be simpler to draw but would conflate coaching and
approval. Two simultaneous formal managers would leave performance decisions
ambiguous. The proposed model requires an explicit scope for each decision.

Keep ADR-0002's career tracks and ADR-0006's relationship syntax. This proposal
does not change role files, review dates or validation rules. Confirm the
reference model and document local exceptions before migrating relationships.
Revisit the model if shared formal accountability becomes a requirement.
