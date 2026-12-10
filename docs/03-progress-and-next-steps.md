# RegistrAI Progress and Next Steps

Project handover and priorities as of 8 December 2026

This English version preserves the original handover from the design stage, when **RegistryAI** was the working name. See the [project README](../README.md) for the current prototype.

## 1. Where the work paused

The user identified three additional statutes providing for *ex officio* cancellation, Expropriation Law art. 7(3), Anti-Terror Law art. 20/A, and Law on Land Production and Development art. 10. The user asked to group them with the provision on annotations of promises of sale and promises to establish condominium servitudes. The assistant proposed subrules 04-A through 04-D and noted two points to clarify. One was how to interpret art. 20/A, and the other was how to distinguish verified non-submission from unavailable filing records. The assistant then returned to the outstanding joint usufruct question.

**Question at the handover**

> Suppose a usufruct over a property was established jointly in favour of Ayşe and Mehmet. Ayşe dies and Mehmet is alive. The usufruct remains registered. Can we conclude that Ayşe's right has ended, or must we also review the official deed to understand how the joint usufruct was established?

The question concerned the risk of issuing an incorrect Cancellation Alert for the entire entry when only one holder had died. It was unanswered at the handover and was the first decision to take up in the next discussion.

## 2. Work completed

| Area | Status at handover |
| --- | --- |
| Problem and purpose | The thesis identified a detection problem. The prototype would support the portfolio and a two-week career experiment. |
| Scope and data model | The design used a land register entry, supporting documents, and external official records. Access was simulated and the model had three alert outcomes. |
| Legal rule design | Rule 01 covered expiry, rule 02 death, rule 03 acquisition of sole ownership of the entire property, and rule 04 special statutory grounds. The [project brief](01-project-brief.md) recorded sources. Some exceptions had been defined. |
| Safeguards | Doubt calls for review and the registrar retains control of the final action. The system assesses the entry and leaves the existence of the underlying personal right outside the register beyond its scope. A share in co-ownership or participation in joint ownership without defined shares is insufficient for a Cancellation Alert under the ownership rule. |
| Sample cases | The discussion developed cases for fixed-term usufruct, building right examples A–D, pre-emption and ownership, co-ownership, and filing of court documents. Test execution was still pending. |

**Project status.** By 8 December, the legal design was well advanced and the technical prototype, code, interface, dataset files, and test runs were still pending. The earlier 43% figure represented the assistant's estimate of three out of seven stages.

## 3. Examples and open issues

### Sample cases from the discussion

These examples were the starting point for a test set.

| Example | Facts and expected assessment |
| --- | --- |
| First fixed-term usufruct case | Block 125, parcel 8. Mehmet Yılmaz owns the property and Ayşe Kaya holds the usufruct. The registration date is 1 December 2020 and the review date is 8 December 2026. The official instrument provides a five-year term from registration, with no amendments. Confirmed expiry produces a Cancellation Alert. |
| Term wording A–C | “Until 1 December 2025”, “five years from registration”, and “ends on the death of the holder”. The first two require date calculations. The third requires a death record and runs through a separate rule. |
| First easement and death case | Ayşe Kaya's entry was registered on 1 December 2020 with no specified term. She died on 15 June 2026. The entry remains in the register. Check the easement type and whether it passes to heirs. |
| Building right clauses A–D | **A**, express exclusion of inheritance, produces a Cancellation Alert. **B**, a third-party transfer restriction, produces a Review Alert. **C**, a personal-needs clause, is insufficient on its own for a Cancellation Alert. **D**, where no clause governs inheritance, applies the statutory default in the assistant's example. |
| Pre-emption and acquisition | A pre-emption right in Ayşe's favour was annotated on Mehmet's property on 10 May 2021. Ali bought the property on 15 March 2024. Ayşe exercised pre-emption and acquired ownership on 20 September 2025. The annotation remains. Sole ownership of the entire property triggers a Cancellation Alert. |
| Co-owner or joint owner | Ayşe inherits half the property or participates in joint ownership without defined shares. The ownership rule produces No Alert. |
| Expropriation and filing | In the assistant's proposed outcomes, confirmed non-submission after six months produces a Cancellation Alert. An incomplete or inaccessible record produces a Review Alert. A timely filing or a period that is still running produces No Alert. |

### Open legal and technical issues

- Joint usufruct and the effect of the official deed. The interpretation of Anti-Terror Law art. 20/A at the investigation and prosecution stages and the related TKGM instruction. The effect of the 30-day TOKİ period and the meaning of the statutory authorisation. The exact wording and paragraph number of Land Registry Law art. 26.
- Expiry of a lease annotation and continuation of the lease relationship. The prototype would assess the effect of the annotation. The duration rule still needed confirmation. The proposed exclusion of declarations in the land register awaited express approval.
- Dissolution of a legal person, multiple holders, and other boundary cases. The discussion had yet to establish priority or how to handle repeated alerts when general and special rules apply to a single entry.

## 4. Priorities at the handover

The table records the proposed work sequence. The user preferred to proceed step by step and address one narrow question at a time.

| Step | Work |
| --- | --- |
| 1. Legal boundaries | Resolve the multi-holder usufruct case with the user. Clarify the open statutory interpretations and scope questions. Complete the existing rules before taking on a new subject. |
| 2. Source review | Check the current full text of the legislation cited in the project brief. Distinguish the user's expert interpretations from the statutory wording. Verify the art. 20/A instruction and the conditions in the special provisions. Clearly identify thesis footnotes as supplied references pending independent verification. |
| 3. Rules and test set | Turn the rules into implementable instructions. Create fictional register entries and supporting documents. Pair ordinary cases, exceptions, and incomplete or contradictory data with the expert's expected answers as ground truth. Retain the existing examples. |
| 4. Prototype | The earlier proposal was a small proof of concept using Claude, with separate roles for conventional software and AI. The design called for simulated data sources. Technology and interface choices were still open. |
| 5. Evaluation | Compare model outputs with expert answers. Examine false positives, classify errors, and improve rules and prompts. Metrics and thresholds still needed to be defined. |
| 6. Portfolio | Prepare an English demo and documentation and a CV and application narrative showing legal expertise and transferable skills. The proposal was to send ready applications while the project was underway. |
| 7. Career experiment review | At the end of the 8–21 December experiment, review interest in the work, pace of learning, technical aptitude, and market signals. Use those observations to decide whether to invest further. The experiment carried no guarantee of employment. |

## 5. Original handover instructions

The [project brief](01-project-brief.md) is the legal and technical reference. The [decision log](02-decision-log.md) records status and reasoning. This document records where to resume. The original instructions were to start with the joint usufruct question, wait for the user's answer, use the existing answers, and obtain approval before adopting an open proposal as a definite rule. They also called for updating the relevant sections of all three documents when new decisions were made.

**Source limits.** The handover drew on the discussion available at the time. The full thesis, the TKGM decision and instruction, the full earlier web results, and the actual electronic register infrastructure were outside the verified material. Private details from the physical register sample were omitted. The legal rule set and prototype were still in development.
