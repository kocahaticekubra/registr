# RegistrAI Decision Log

Decision history, reasoning, and status as of 8 December 2026

This English version records the decisions from the original handover, when **RegistryAI** was the working name. See the [project brief](01-project-brief.md) for the legal and technical detail and [progress and next steps](03-progress-and-next-steps.md) for the work sequence recorded at the time.

The labels below preserve the original statuses. **User** (K) means the user expressly stated or approved the position. **Proposal** (A) means the assistant suggested or inferred it and express approval may still be pending. **Revised** (D) means the original approach was corrected or dropped. **Open** means unresolved or unverified. The decision IDs are for traceability.

## Career experiment and project scope

| ID | Status | Decision and reasoning |
| --- | --- | --- |
| D01 | User | Treat Legal AI as a two-week career experiment from 8 to 21 December. The user agreed to the time limit. The purpose was to experience the work and reduce uncertainty about career fit. Finding a job within two weeks was never guaranteed. |
| D02 | Proposal | Build on 8–11 December, prepare portfolio materials and applications on 12–14 December, contact the market on 15–20 December, and evaluate the experiment on 21 December. Use existing credentials and defer new certifications and expensive training. Send ready applications and continue applications for lawyer roles. The user accepted the overall experiment. The individual scheduling details had yet to receive separate approval. |
| D03 | User / Proposal | The user proposed the thesis problem of *ex officio* cancellation. A generic contract summariser was considered. The assistant proposed a tool that draws on the user's subject-matter expertise and uses a specialised problem to demonstrate transferable skills. |
| D04 | Proposal | RegistryAI was the working name. The assistant proposed an English interface, demo, and project documentation. The intended deliverable was a small, reliable prototype for the portfolio. Learning Python was optional at the start. Claude was suggested for the initial prototype. The choice of tool and implementation were still open. |
| D05 | User | Fees and general authority for *ex officio* cancellation fall outside the direct scope of the prototype. The thesis proposes separate solutions whose details were not shared. The system identifies loss of legal effect and leaves the cancellation action to the registrar. |
| D06 | Proposal / Revised | The initial proposal considered solutions under the law in force (*de lege lata*) and proposed changes to the law (*de lege ferenda*) separately. Fees and general authority for cancellation were then taken out of scope. The user later included specific statutes providing for *ex officio* cancellation. The general authority analysis remained outside scope. |

## Data, automation, and safeguards

| ID | Status | Decision and reasoning |
| --- | --- | --- |
| D07 | User | Design the electronic data fields and integrated sources using a physical register page as a model. The user explicitly agreed that the supporting documents would be linked to the entry and accessible online. The actual TAKBİS layout was unverified. |
| D08 | Proposal | Use wholly fictional entries and documents. The proposed data groups were land register entries, supporting documents, and external records. The assistant suggested matching by unique identifiers. Real personal data and connections to public systems were outside the proposed scope. |
| D09 | Proposal | Use a hybrid system. Conventional software performs deterministic tasks such as dates and identity matching. AI supports text analysis and legal reasoning. The legal sources are expert rules and legislation. |
| D10 | User | Reserve Cancellation Alerts for clear cases. Where a contract requires interpretation, issue a general Review Alert and let the registrar consult AI if useful. The assistant proposed treating a false positive Cancellation Alert as a serious error in the evaluation. |
| D11 | Proposal | Use three outcomes, **Cancellation Alert**, **Review Alert**, and **No Alert**. A Cancellation Alert goes to the registrar for review. AI quotes the relevant clause and presents the basis and reasoning. Incomplete or contradictory documents prevent a definite outcome. |
| D12 | Proposal | For annotations subject to a special deadline, distinguish verified non-submission from unavailable filing records. Missing or inaccessible records call for a Review Alert. Verified non-submission by the deadline can trigger a Cancellation Alert. The assistant proposed extending this safeguard to all rules. |
| D13 | User / Proposal | The user raised destruction of the property or of the subject of the right. Examples included land submerged below sea level and a spring or lake drying up. Permanence may require expert input. The assistant proposed deferring the scenario from the MVP and later reviewing official findings or technical reports in place of automated satellite image analysis. The final scope decision was open. |
| D14 | Proposal | The discussion had yet to identify duration rules for declarations in the register. The assistant proposed deferring declarations and prioritising a working prototype. A final decision on the exclusion was open. |

## Legal decisions on expiry and death

| ID | Status | Decision and reasoning |
| --- | --- | --- |
| D15 | User | Once expiry is established, the easement loses its legal effect in full. The start and end must be clear from the register. The user rejected a scenario that made the right in rem or the registration application conditional on a future event such as marriage or completion of construction. |
| D16 | User / Revised | The assistant initially required the term to appear in the official deed for building rights only. The user extended the requirement to all easements. A term appearing only in the agreement creating an obligation is insufficient for the right in rem to end by operation of law. The thesis footnote addresses building rights, and the extension reflects the user's expert interpretation. |
| D17 | User / Proposal | The thesis described the 100-year limit for an independent building right and expiry at the statutory limit where the parties specified no term. The assistant added the 100-year limit for usufruct held by a legal person, the 10-year periods for pre-emption, purchase and repurchase rights and their annotations, and a check for valid extensions. The cited articles and their scope remained for verification. |
| D18 | User / Revised | The user clarified that the effect of an annotation and the existence of the underlying personal right are separate questions. The prototype reports on the entry when the annotation ends. The continued existence of the personal right outside the register falls outside the assessment. |
| D19 | User | Death, a declaration of absence, and a declaration of death trigger the same mechanism. Usufruct and a right of residence do not pass to heirs. Building rights and spring rights can ordinarily pass, while other personal easements ordinarily do not. The contract can alter the defaults for the last two categories. The assistant noted the distinction between appurtenant and personal easements. |
| D20 | User | **A**, express exclusion of heirs in a building right clause, produces a Cancellation Alert upon death. **B**, a restriction on transfer, signals possible exclusion of heirs and produces a Review Alert only. The user expressly rejected a Cancellation Alert for B. **C**, a personal-needs clause, leaves the default in place on its own. **D**, the absence of a clause, was an assistant-added example applying the statutory default. |
| D21 | Open | A usufruct has several holders and only one dies. The original discussion asked how the right was established and what effect the official deed had, to avoid a mistaken Cancellation Alert for the entire entry. The question was unanswered at the handover. An analogous trigger on dissolution of a legal person was proposed and deferred. |

## Legal decisions on acquisition and special provisions

| ID | Status | Decision and reasoning |
| --- | --- | --- |
| D22 | User / Revised | Use the same mechanism whether ownership results from exercise of the underlying right or another route. The possible routes include inheritance, sale, and enforcement. The discussion dropped a proposed document review undertaken solely to identify the cause of acquisition. |
| D23 | User / Revised | The initial identity match was insufficient. The beneficiary must become sole owner of the entire property. A share in co-ownership or participation in joint ownership without defined shares is insufficient for a Cancellation Alert. This applies to six annotation types. The other rules remain independent. |
| D24 | User | Apply TST arts. 51(1) and 69(3) to annotation terms. Expiry of a statutory or agreed term ends the annotation's effect. An agreed term is subject to the statutory maximum. Where no term is specified and a statutory maximum exists, the thesis applies that maximum. The underlying personal right falls outside this inquiry. |
| D25 | User | Consider the special *ex officio* cancellation provisions as a group. They cover Land Registry Law art. 26 on promises of sale and promises to establish condominium servitudes, Expropriation Law art. 7(3), Anti-Terror Law art. 20/A, and Law on Land Production and Development art. 10. |
| D26 | Proposal | Apply a shared alert mechanism to general loss of legal effect in rules 01–03 and special *ex officio* provisions in subrules 04-A through 04-D. A notification can cite the specific statutory basis while fees and general cancellation authority remain outside scope. The assistant proposed linking 04-D to acquisition of ownership and treating expiration of 30 days alone as insufficient for cancellation. Separate approval remained pending. |
| D27 | Open | For art. 20/A, the thesis distinguishes a final decision not to prosecute for investigation-stage annotations from the two-year period and absence of a civil court order for court-ordered annotations. The assistant reported that a TKGM instruction dated 13 October 2017 applies the two-year period to both groups. The instruction itself and its current status remained unverified. The automated rule remained open. |
| D28 | Proposal | Use AI to check the type and filing of court documents for special statutory annotations. This was suggested as a second substantive use of AI. It would use simulated filings. Design and implementation were still pending. |

## Corrections and verification limits

- **Anti-Terror Law art. 20/A.** An earlier assistant summary used the abbreviation “TMK art. 20/A”. The intended reference was Anti-Terror Law art. 20/A. TMK denotes the Turkish Civil Code in the project.
- **Condominium servitudes.** The shorthand “condominium servitude annotation” referred to an annotation of a promise of sale or a promise to establish a condominium servitude. The paragraph number cited as Land Registry Law art. 26(9) and the exact conditions remained for verification.
- **Building right example B.** The user used wording to the effect that the parties “did not intend to establish it as a personal easement”. Its relationship to possible exclusion of inheritance was terminologically unclear. The user's subsequent express decision provides the rule for example B, a general Review Alert only.
- **Annotations and personal rights.** The system assesses the legal effect of the register entry. Cancellation of the entry and termination of the underlying personal right are distinct.
- **Co-ownership.** An identity match in co-ownership with defined shares or joint ownership without defined shares is insufficient to trigger a Cancellation Alert.
- **Maximum term.** The cited maximum concerns an independent building right. Application to another type of building right requires its own basis.
- **General cancellation provisions.** The discussion recorded the owner's request under TST arts. 69(3) and 69(4). Distinguish those general provisions, the thesis proposals, and the special *ex officio* provisions in force.

## Earlier claims awaiting verification

Earlier assistant responses reported that certain statutory provisions had been checked online, that TKGM offered an e-Terkin service, and that the 13 October 2017 instruction and certain job postings existed. The handover was prepared without reopening the full sources behind those claims. The project brief preserves the article numbers and doctrinal references as they appeared in the discussion. The assessment of insufficient *ex officio* cancellation in practice comes from the thesis. Current practice data were unavailable.

Final source review was to confirm the current wording, paragraph numbers, and scope of TMK arts. 796(2), 797, 823(3), 826(2), 836, 837(2), 838(2)–(3), 735(2), and 736(2). TBK art. 238, Land Registry Law art. 26, TST arts. 51(1) and 69(3)–(4), and the special statutory provisions also required review. Each reference still needed to be checked against the legal consequence attributed to it.

This log records the decisions and their status at the handover. The labels, filenames, and IDs D01–D28 organise that record.
