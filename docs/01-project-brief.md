# RegistrAI Project Brief

Legal and technical design as of 8 December 2026

This is the English version of the original project brief. The working name at the time was **RegistryAI**. For the current prototype and its implemented scope, see the [project README](../README.md).

## 1. Purpose and context

Hatice's private law PhD thesis, *Cancellation of Entries in Land Registry Law* (*Tapu Sicili Hukukunda Terkin*), identified a problem in land registry practice. The project proposed a prototype that proactively identifies entries that have lost their legal effect, issues reasoned alerts, and helps a registrar review the evidence. It also serves as an original portfolio project and a way to assess fit for Legal Engineer, Legal AI Evaluator, and similar roles. The proposed English description was **AI-Assisted Land Registry Review and Cancellation System**, a legal decision support tool with human oversight.

The thesis cited a decision attributed to the General Directorate of Land Registry and Cadastre (TKGM). According to the excerpt, even where the law provides for *ex officio* cancellation, the inability to track deadlines and the fee collection requirement under Fees Law No. 492 can mean that an owner or beneficiary must request cancellation and pay a fee in practice. The discussion supplied neither a date nor a reference number for that decision. The thesis proposed software that monitors deadlines and events such as death in the electronic register and alerts the registrar. The thesis proposed separate solutions for fees and cancellation authority.

## 2. Objective and scope

The objective was a tested proof of concept for job interviews, using fictional but legally realistic records. An English interface and English documentation had been proposed by the date of this brief. The project was intended to demonstrate legal expertise through rule design, automation, AI evaluation, human oversight, and document analysis.

| In scope | Outside scope or deferred |
| --- | --- |
| Rule 01, expiry of term. Rule 02, death and equivalent events. Rule 03, acquisition of sole ownership of the entire property. Rule 04, statutory grounds for *ex officio* cancellation. | Automated cancellation, fee collection, a general assessment of cancellation authority, and live integration with TAKBİS or other government systems. |
| Proactive monitoring, three alert outcomes, AI-assisted contract and document analysis, and human oversight. | Destruction of the property or the subject of the right, and satellite imagery analysis. The assistant also proposed excluding declarations in the register. A final decision on declarations was open. |

## 3. Decision status and sources

**User decision** identifies a position the user expressly stated or approved. **Assistant proposal** identifies a design suggestion awaiting express approval. **Open** identifies an unresolved or unverified matter.

The legal quotations and doctrinal views come from the thesis excerpts supplied by the user. The handover recorded earlier claims that legislation had been checked and left their verification outstanding. It introduced no new legal conclusions. See the [decision log](02-decision-log.md) for the reasoning behind the decisions and [progress and next steps](03-progress-and-next-steps.md) for the original work sequence.

## 4. Method and system design

### Working method

The user provides legal expertise. The assistant asks narrow, concrete questions and translates legal rules into system logic. The user verifies new legal issues as they arise. The proposed sequence starts with scope, data, and rules, then moves through exceptions and test cases to prototyping and evaluation.

The proposed system combines conventional software with AI. Software handles date calculations, identity matching, and defined conditions. AI extracts legally relevant clauses from unstructured text and explains them. The legal rules and sources come from the domain expert and the legislation.

A cancellation alert for an entry whose legal effect continues counts as a serious false positive. Doubt, incomplete information, and contradictions call for review. The assistant proposed treating an inaccessible document as an information gap. The registrar retains authority over the final registry action and can use AI while conducting a manual review.

### Data sources and assumptions

| Source | Information |
| --- | --- |
| Electronic land register entry | Property identifiers such as block and parcel numbers, the current owner and ownership history, the type of right, the holder's or beneficiary's identity, the registration or annotation date, any term, the journal number, and the form and shares of ownership. |
| Supporting documents | The agreement creating the right, the official deed, the registration or annotation application, later amendments, and relevant court or filing documents. Distinguish the transaction creating an obligation from the instrument establishing the right in rem. |
| External records | Civil register records, death information, declarations of absence and death, and official filing records for specific statutory scenarios. These sources are simulated. |
| Design assumptions | The user shared an example of a physical land register page and assumed a similar electronic layout. Online access to documents from the register entry, including access for AI, was a design choice. The actual TAKBİS data model remained unverified. |

### Alert outcomes

| Outcome | Meaning |
| --- | --- |
| **Cancellation Alert** | The evidence establishes that the entry has lost its legal effect. The system alerts the registrar for action. |
| **Review Alert** | A reviewer needs to resolve uncertainty, interpret a clause, or obtain missing or consistent information. AI can point to the relevant document and explain the issue. |
| **No Alert** | The check identifies no ground for termination on the event under review. Other rules continue to run independently. |

## 5. Rule 01 · Expiry of term

**User decision.** The start and end of the term must be clear from the land register. Once expiry is established, the right loses its legal effect in full and the rule requires no additional condition. The validity of a right in rem and the application to register it cannot be made conditional. Scenarios in which the term depends on a future event such as marriage or completion of construction fall outside scope. Rule 02 handles death as a separate ground for termination of personal rights such as usufruct.

**User decision.** For all easements, a term written only in the agreement creating an obligation is insufficient for the right in rem to terminate by operation of law. The term must also appear in the official deed. The user expressly approved this extension of the doctrinal reasoning in the thesis footnote on building rights. The assistant proposed a Review Alert where the data are incomplete or inconsistent and No Alert where a fixed term is still running.

| Right or entry | Legal basis and notes |
| --- | --- |
| Appurtenant easement | Turkish Civil Code (TMK) art. 1026 and Land Registry Regulation (TST) art. 69(3). The user reported that the rules on appurtenant easements apply to the termination of spring rights and building rights. |
| Usufruct and right of residence | TMK arts. 796(2) and 1026. For the right of residence, see the cross-reference in art. 823(3). The assistant added art. 797 and the 100-year limit for usufruct held by a legal person. The statutory wording was due for review. |
| Building right (superficies) | TMK arts. 836 and 1026 and TST art. 69(3). An independent building right has a maximum term of 100 years. The thesis reports that, where the parties set no term, it ends by operation of law after 100 years. The assistant proposed checking for a valid extension. |
| Spring rights and other easements | A spring right has no specific termination provision. The rules on appurtenant easements apply. For other irregular easements, see TMK art. 838(3). |
| Annotations | TST arts. 51(1) and 69(3). An annotation loses effect at the end of its statutory or agreed term. An agreed term is subject to the statutory maximum. The thesis takes the view that the statutory maximum applies where no term is specified and a maximum exists. |
| Pre-emption, purchase option, and repurchase | TMK arts. 735(2) and 736(2) and Turkish Code of Obligations (TBK) art. 238, as added by the assistant. Consider the 10-year duration of the right and the 10-year effect of the annotation independently. The start date and conditions of application remained for final review. |
| Promise of sale, lease, and declarations | Land Registry Law art. 26(9) was recorded as a separate statutory subrule. The agreed term of a lease annotation and the application of TST art. 69(3) still needed confirmation. Provisions specific to declarations had yet to be collected. |

**Terminology.** The end of an annotation's effect does not necessarily end the underlying personal right. Conversely, when the underlying right ends, its annotation loses legal effect. The system reports on the annotation. The continued existence of the personal right outside the register falls outside the assessment.

## 6. Rule 02 · Death and equivalent events

**User decision.** Death, a declaration of absence, and a declaration of death trigger the same mechanism. Usufruct and the right of residence are strictly personal. For other personal easements, the contract can depart from the statutory default. The assistant noted the need to distinguish appurtenant easements from personal easements.

| Right | Statutory default | Contract |
| --- | --- | --- |
| Usufruct and right of residence | The right does not pass to heirs. | The parties cannot agree otherwise. Inheritance alone requires no contract review. |
| Building rights and spring rights | The right can pass to heirs. | The parties may agree otherwise, so review the contract. |
| Other personal easements, such as rights of way, utility easements, or restrictions on obstructing a view | The right does not ordinarily pass to heirs. | The parties may agree otherwise, so review the contract. |

### Contract interpretation examples

| Building right clause | Expert assessment and outcome |
| --- | --- |
| **A.** “The right is granted exclusively to Ahmet Yılmaz and does not pass to his heirs.” | The clause expressly excludes inheritance. Issue a Cancellation Alert if the holder dies. |
| **B.** “The right may not be transferred to third parties.” | The restriction points towards possible exclusion of inheritance and requires interpretation. The user expressly chose a general Review Alert. The registrar can consult AI during the review. |
| **C.** “The right is established to meet the holder's personal needs.” | This wording alone leaves the statutory default in place. Absent another impediment, issue no Cancellation Alert. |
| **D.** The contract says nothing about inheritance. | In this assistant-proposed test, access to the complete contract allows the statutory default to apply and the building right passes to heirs. This aligns with the user's general rule and had no separate express approval. |

**Legal basis.** The user identified TMK art. 796(2), the cross-reference in art. 823(3), and art. 838(3). The assistant added arts. 797, 826(2), 837(2), and 838(2), as well as art. 30 on proof of death, arts. 31 and 44 on the presumption of death, and arts. 32 and 35 on declarations of absence. The group of provisions was due for verification. The assistant also proposed handling the dissolution of a legal person through a separate mechanism analogous to death. That proposal was deferred.

**Open case at the handover.** Where a usufruct was created for several people and only one dies, the method of creation and the effect of the official deed require consideration. The user had yet to answer the question. The system should avoid assuming that the entire entry qualifies for a Cancellation Alert.

## 7. Rule 03 · Acquisition of sole ownership

**User decision.** This check is satisfied when the beneficiary of an annotation becomes the sole owner of the entire property. The system does not investigate whether ownership passed by inheritance, a sale, exercise of the right, enforcement proceedings, or another cause. A defined share in co-ownership and participation in joint ownership without defined shares fall below the prototype's threshold for a Cancellation Alert.

| Annotations covered | Condition |
| --- | --- |
| Pre-emption, purchase option, and repurchase | The beneficiary of the annotation becomes sole owner of the entire property. |
| Promise to sell immovable property and a gift subject to reversion to the donor | The beneficiary of the annotation becomes sole owner of the entire property. |
| Lease | The tenant becomes sole owner of the entire property. |

**Outcome.** A confirmed sole ownership match produces a Cancellation Alert. A share in co-ownership, participation in joint ownership without defined shares, or a different owner produces No Alert under this rule. Incomplete or inconsistent data produce a Review Alert. The assistant proposed matching parties by unique identifiers. Special statutory subrules are assessed separately.

**Legal basis.** The thesis cites the general cancellation provision in TST art. 69(4) and TMK art. 1026. Present the sole ownership test as the thesis's doctrinal interpretation of the general provisions. The reasoning treats pre-emption, purchase options, and repurchase rights as formative rights exhausted by exercise. For a promise of sale or a gift subject to reversion, exercising the right leaves the annotation's reinforcing effect without a purpose. The thesis takes the same view when ownership passes by another route. It applies the same result to a lease annotation where the tenant becomes the owner, based on the cited doctrinal view.

## 8. General provisions supplied by the user

**TST art. 51(1)**

> Annotations shall be entered in the designated column of the register page, stating their subject, term, date, journal number, and value where applicable. The next line shall be left blank for cancellation.

**TST art. 69(3)**

> In cases expressly provided for by law and where a fixed term applies to an annotated personal right or a registered appurtenant or personal easement, cancellation shall be carried out at the property owner's request upon expiry of that term.

**TST art. 69(4)**

> Where an entry loses legal effect because a right in rem or an annotated personal right ends on other grounds, the owner of the burdened property may request cancellation. If the directorate grants the request, any interested party may bring an action against the cancellation within thirty days of being notified.

**TMK art. 1026.** The discussion cited this article as a general basis and did not include its full text. The thesis takes the view that the owner must request cancellation when a building right expires. The project treats identification of a loss of legal effect and legal authority to cancel as separate questions. The general provisions were not to be presented as granting the registrar a direct general power of *ex officio* cancellation.

## 9. Rule 04 · Special statutory grounds for ex officio cancellation

**User decision.** Include *ex officio* cancellation provisions in existing statutes. The user reported that these provisions also go unimplemented in practice. Independent verification of that practice was outstanding. The assistant proposed using a common alert mechanism for subrules 04-A through 04-D while treating each special statutory basis separately from the general loss of legal effect.

| Subrule and legal basis | Trigger and information required |
| --- | --- |
| **04-A.** Land Registry Law art. 26(9), as cited in the discussion | Five years have passed since an annotation of a promise of sale or a promise to establish a condominium servitude (*kat irtifakı*), and the relevant sale or registration of the servitude has not taken place. The wording, paragraph number, and scope of the conditions remained for final verification. |
| **04-B.** Expropriation Law No. 2942 art. 7(3) | Within six months of the expropriation annotation, the authority has not submitted a court document to the land registry showing its application for determination of compensation and registration in its name. Check the date of submission and the document type. |
| **04-C.** Anti-Terror Law No. 3713 art. 20/A | A decision not to prosecute (KYOK) has become final, or a civil court order for provisional attachment or an interim measure continuing the restriction has not been submitted within two years of the annotation. The distinction between the investigation and prosecution stages remained open. |
| **04-D.** Law on Land Production and Development art. 10 | Pre-emption in favour of the Land Office or the Housing Development Administration (TOKİ). The right is deemed waived if the steps for notifying and exercising it are left incomplete during the 30-day period after notification. The provision authorises *ex officio* removal once the price and costs have been paid, the original sale cancelled, and the property registered to TOKİ. The 30-day period on its own remained outside the stated grounds for cancellation. |

### Details retained for subrules 04-C and 04-D

**04-C.** Decree-Law No. 671 art. 31 of 15 August 2016 introduced art. 20/A. Law No. 6757 art. 27 of 9 November 2016 adopted it without changes. For specified offences, the provision enables an annotation restricting transfers, the creation of rights, and other dispositions over a suspect's or defendant's immovable property to secure compensation. At the investigation stage, a criminal judgeship of peace acts on the prosecutor's application. At the prosecution stage, the court acts. The thesis records the interpretation of Badur and Turan Başara (p. 296) that the final decision not to prosecute applies to investigation-stage annotations, while the absence of a civil court order within two years concerns court-ordered annotations. The previous assistant reported that a TKGM instruction dated 13 October 2017 applied the two-year period to both groups. The instruction text was unavailable and the conflict remained unresolved.

**04-D.** The assistant took the view that the 30-day period alone does not end the TOKİ annotation and proposed linking this subrule to the acquisition of ownership mechanism. Both points awaited separate user approval. Preserve the distinction between statutory authority to remove an annotation and a duty to cancel it *ex officio*.

## 10. Thesis sources and verification notes

The following references come from thesis footnotes shared by the user in the discussion. Where the source used the abbreviated references *a.g.e.* or *a.g.m.* without giving a title, the abbreviation is retained.

### Termination of building rights and general easement principles

- Mehmet Ünal, *Türk Medeni Hukukunda Yapı (Üst) Hakkı*, Ankara Üniversitesi Basımevi, 1988, p. 162.
- Osman Berat Gürzumar, *Türk Medeni Hukukunda Üst Hakkı*, 2nd ed., Beta, 2001, p. 183.
- Mustafa Alper Gümüş, “Yeni Türk Medeni Kanunu Hükümleri ile Karşılaştırmalı Olarak Eski Medeni Kanunun Üst Hakkına İlişkin Hükümlerinde Üst Hakkı İlişkisinin Tarafları ve İlgilileri İçin Kabul Edilmiş ‘Tazminat (Bedel) Alacakları’ ve ‘İpotek Hakları’”, in *Ünal Tekinalp’e Armağan*, vol. II, Beta, 2003, pp. 533–568, at p. 536.
- Burcu G. Özcan Büyüktanır, “Üst Hakkının Sona Ermesi”, Bahçeşehir Üniversitesi Hukuk Fakültesi, vol. 14, nos. 173–174, pp. 243–267, at p. 250.
- Kaya Kızılırmak, *a.g.m.*, p. 860. Gürsoy/Eren/Cansel, p. 957. Köprülü/Kaneti, p. 126. Ayan, vol. III, p. 131. Nomer/Ergüne, para. 1804, p. 635. Sirmen, p. 553. Endes Selvi, p. 67.
- Ayşegül Dörttepe Okutan, *Türk Medeni Kanunu Uyarınca Üst Hakkının Sona Ermesi ve Sonuçları*, Yetkin, 2022, p. 51.
- Court of Cassation (Yargıtay), 14th Civil Chamber, E. 2018/2545, K. 2019/101, 8 January 2019. The thesis records access on 11 March 2026.

### Building right terms and cancellation

- **Term.** Sirmen, p. 553. Ünal, pp. 164–165. Gürzumar, p. 185. Karauz, p. 115 and p. 117 n. 338, on a term appearing only in the agreement creating an obligation. Özcan Büyüktanır, p. 251. Endes Selvi, p. 148. İpek Yücer Aktürk, *Üst Hakkı Sözleşmesi*, Yetkin, 2022, p. 208. Dörttepe Okutan, p. 82.
- **Cancellation.** Ayan, vol. III, p. 132. Gürsoy/Eren/Cansel, p. 958 n. 44. Nomer/Ergüne, para. 1806, p. 637. Gürzumar, p. 186 n. 114. Karauz, p. 118. Endes Selvi, p. 149. Yücer Aktürk, p. 216. Dörttepe Okutan, p. 89.
- **Views supporting ex officio cancellation.** Esener/Güven, p. 735, and Özcan Büyüktanır, p. 251, concerning the statutory term. The thesis disagrees with both views.
- **Spring rights.** Yazman, p. 213.

### Duration of annotations

- İTST art. 77(1) and repealed TSN art. 77. Kocayusufpaşaoğlu, p. 192. Ayiter, p. 73, on applying the maximum where no term is specified. Deschenaux, § 18, p. 367. Sebük, p. 123.
- Mirjam Eggen, in Aebi-Müller/Müller (eds.), *Der Grundstückkauf, Art. 216–221 OR*, Berner Kommentar, Stämpfli, 2025, art. 216 para. 1, p. 76.

### Acquisition of ownership

- Brückner/Kuster, para. 2442, p. 594, para. 2482, p. 602, para. 2493, p. 604, para. 2440a, p. 615, and para. 2516, p. 611, on leases. Deschenaux, § 18, p. 368. Tekinay/Akman/Burcuoğlu/Altop, p. 388. For comparison, Hatemi/Serozan/Arpacı, p. 454. Deillon-Schegg, art. 959 para. 10, p. 1125, on Swiss law.
- Swiss law does not treat a promise of sale as a separate personal right capable of annotation, so Brückner/Kuster did not assess it separately.

### Anti-Terror Law art. 20/A

- Emel Badur and Gamze Turan Başara, “Terörle Mücadele Kanunu’nda Düzenlenen Bir Tasarruf Yetkisi Kısıtlaması Şerhi”, *TBB Dergisi*, 2017, no. 128, pp. 273–306, especially pp. 273 and 296.
