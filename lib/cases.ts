import { text, type Evidence, type Outcome, type RegistryCase, type SuccessionClause } from "./registry";

const ayse = { id: "P-016", name: "Ayşe Kaya" };
const mehmet = { id: "P-028", name: "Mehmet Yılmaz" };
const entitlementEvent: Evidence = {
  id: "EVENT-041",
  kind: "event",
  title: text("Civil register extract", "Nüfus kayıt örneği"),
  original: "P-016 numaralı Ayşe Kaya'nın ölüm tarihi 15.06.2026 olarak nüfus kütüğüne işlenmiştir.",
  translation: "The civil register records 15 June 2026 as the date of death of Ayşe Kaya (P-016).",
};
const rightOfBuilding = text("Right of superficies", "Üst hakkı");
const usufruct = text("Usufruct", "İntifa hakkı");
const preEmption = text("Pre-emption annotation", "Önalım şerhi");
const expropriation = text("Expropriation annotation", "Kamulaştırma şerhi");

const superficiesFacts = {
  type: rightOfBuilding,
  parcel: "184 / 6",
  journal: "2020/4719",
  registeredOn: "2020-12-01",
  holders: [ayse],
  owner: "Deniz Arslan",
};

function superficiesCase(
  id: string, title: RegistryCase["title"], clause: SuccessionClause, quote: string, english: string,
  compareWith?: string,
): RegistryCase {
  return {
    ...superficiesFacts,
    id,
    title,
    compareWith,
    evidence: [{
      id: "DEED-184",
      kind: "deed",
      title: text("Official deed · Article 4", "Resmî senet · Madde 4"),
      original: `Madde 4. Üst hakkı 184 ada, 6 parsel üzerinde Ayşe Kaya lehine kurulmuştur. ${quote} Tescil tarihi 01.12.2020, yevmiye numarası 2020/4719'dur.`,
      translation: `Article 4. The right of superficies is established in favour of Ayşe Kaya on block 184, parcel 6. ${english} It was registered on 1 December 2020 under journal number 2020/4719.`,
      quote,
    }, entitlementEvent],
    checks: [{ rule: "death", right: "building", events: [{ personId: ayse.id, on: "2026-06-15" }], clause }],
  };
}

const termFacts = {
  type: usufruct,
  parcel: "125 / 8",
  journal: "2020/1182",
  registeredOn: "2020-12-01",
  holders: [ayse],
  owner: mehmet.name,
};
const ownershipFacts = {
  type: preEmption,
  parcel: "92 / 14",
  journal: "2021/2298",
  registeredOn: "2021-05-10",
  holders: [ayse],
};

const specialFacts = {
  type: expropriation,
  parcel: "231 / 5",
  journal: "2026/1567",
  registeredOn: "2026-03-31",
  holders: [{ id: "A-002", name: "Maviova Belediyesi" }],
  owner: "Emre Akın",
};

export const cases: RegistryCase[] = [
  superficiesCase(
    "RA-01", text("Restriction on transfer", "Devir yasağı"), "transfer-restriction",
    "Üst hakkı üçüncü kişilere devredilemez.", "The right of superficies may not be transferred to third parties.", "RA-02",
  ),
  superficiesCase(
    "RA-02", text("Express exclusion of heirs", "Mirasçılara intikal açıkça yasak"), "excludes-heirs",
    "Üst hakkı münhasıran Ayşe Kaya lehine olup mirasçılarına intikal etmez.",
    "The right of superficies is exclusively in favour of Ayşe Kaya and does not pass to her heirs.", "RA-01",
  ),
  superficiesCase(
    "RA-03", text("Personal use clause", "Şahsi ihtiyaç hükmü"), "personal-purpose",
    "Üst hakkı, hak sahibinin şahsi ihtiyaçlarının karşılanması amacıyla kurulmuştur.",
    "The right of superficies is established to meet the holder's personal needs.",
  ),
  {
    ...termFacts,
    id: "RA-04",
    title: text("Joint usufruct", "Birlikte intifa"),
    parcel: "128 / 3",
    journal: "2020/1291",
    holders: [ayse, mehmet],
    owner: "Ece Demir",
    evidence: [entitlementEvent, {
      id: "TITLE-128", kind: "registry", title: text("Registry extract", "Tapu kayıt örneği"),
      original: "128 ada, 3 parsel üzerinde Ayşe Kaya ve Mehmet Yılmaz lehine intifa hakkı tescil edilmiştir.",
      translation: "A usufruct is registered over block 128, parcel 3, in favour of Ayşe Kaya and Mehmet Yılmaz.",
    }],
    checks: [{ rule: "death", right: "usufruct", events: [{ personId: ayse.id, on: "2026-06-15" }] }],
  },
  {
    ...termFacts,
    id: "RA-05",
    title: text("Expired fixed-term usufruct", "Süresi dolan intifa"),
    evidence: [{
      id: "DEED-125", kind: "deed", title: text("Official deed · Term", "Resmî senet · Süre"),
      original: "İntifa hakkı 01.12.2020 tarihli tescilden itibaren beş yıl süreyle kurulmuştur.",
      translation: "The usufruct is established for five years beginning on registration on 1 December 2020.",
    }],
    checks: [{ rule: "term", term: { monthsFromRegistration: 60 }, termEvidence: "verified" }],
  },
  {
    ...termFacts,
    id: "RA-06",
    title: text("Usufruct within term", "Süresi devam eden intifa"),
    journal: "2020/1183",
    evidence: [{
      id: "DEED-126", kind: "deed", title: text("Official deed · Term", "Resmî senet · Süre"),
      original: "İntifa hakkı 01.12.2030 tarihine kadar geçerli olmak üzere kurulmuştur.",
      translation: "The usufruct is established to remain in effect through 1 December 2030.",
    }],
    checks: [{ rule: "term", term: { endsOn: "2030-12-01" }, termEvidence: "verified" }],
  },
  {
    ...termFacts,
    id: "RA-07",
    title: text("Term in private agreement only", "Süre yalnızca borçlandırıcı işlemde"),
    journal: "2020/1184",
    evidence: [
      {
        id: "AGREEMENT-128", kind: "deed", title: text("Private agreement", "Borçlandırıcı sözleşme"),
        original: "Taraflar intifa hakkının beş yıllık bir süre için tesis edilmesi konusunda anlaşmıştır.",
        translation: "The parties agreed to establish the usufruct for five years.",
      },
      {
        id: "DEED-128", kind: "deed", title: text("Official deed", "Resmî senet"),
        original: "İntifa hakkı Ayşe Kaya lehine tesis edilmiş ve tescil edilmiştir.",
        translation: "The usufruct was established and registered in favour of Ayşe Kaya.",
      },
    ],
    checks: [{ rule: "term", termEvidence: "conflicting" }],
  },
  {
    ...ownershipFacts,
    id: "RA-08",
    title: text("Beneficiary becomes sole owner", "Şerh lehtarı tek malik"),
    owner: ayse.name,
    evidence: [{
      id: "TITLE-092A", kind: "registry", title: text("Ownership history", "Mülkiyet geçmişi"),
      original: "20.09.2025 tarihinde mülkiyetin tamamı Ayşe Kaya (P-016) adına tescil edilmiştir. Önalım şerhinin lehtarı P-016'dır.",
      translation: "On 20 September 2025, full ownership was registered to Ayşe Kaya (P-016). P-016 is the beneficiary of the pre-emption annotation.",
    }],
    checks: [{ rule: "ownership", acquisitionOn: "2025-09-20", title: { form: "sole", ownerIds: [ayse.id] } }],
    compareWith: "RA-09",
  },
  {
    ...ownershipFacts,
    id: "RA-09",
    title: text("Beneficiary acquires half share", "Şerh lehtarı yarı payı ediniyor"),
    owner: "Ayşe Kaya (½) · Ali Yıldız (½)",
    evidence: [{
      id: "TITLE-092B", kind: "registry", title: text("Ownership history", "Mülkiyet geçmişi"),
      original: "20.09.2025 tarihinde Ayşe Kaya (P-016) adına 1/2 pay tescil edilmiştir. Kalan 1/2 pay Ali Yıldız'a aittir.",
      translation: "On 20 September 2025, a ½ share was registered to Ayşe Kaya (P-016). Ali Yıldız holds the other ½ share.",
    }],
    checks: [{ rule: "ownership", acquisitionOn: "2025-09-20", title: { form: "co-owned", ownerIds: [ayse.id, "P-051"] } }],
    compareWith: "RA-08",
  },
  {
    ...specialFacts,
    id: "RA-10",
    title: text("Verified absence of timely filing", "Süresinde ibraz edilmediği doğrulandı"),
    evidence: [{
      id: "LOG-231A", kind: "filing", title: text("Complete filing log", "Tam ibraz kaydı"),
      original: "31.03.2026–30.09.2026 dönemi için ibraz kayıtları eksiksizdir. Kanunun 7 nci maddesinde aranan mahkeme belgesine ilişkin ibraz kaydı bulunmamaktadır.",
      translation: "The filing log is complete from 31 March to 30 September 2026. It contains no filing for the court document required by Article 7.",
    }],
    checks: [{ rule: "expropriation", filingLog: "verified", checkedThrough: "2026-09-30", qualifyingFilings: [] }],
    compareWith: "RA-11",
  },
  {
    ...specialFacts,
    id: "RA-11",
    title: text("Filing log unavailable", "İbraz kayıtlarına erişilemiyor"),
    evidence: [{
      id: "LOG-231B", kind: "filing", title: text("Filing log access report", "İbraz kaydı erişim raporu"),
      original: "Sicil birimi ibraz geçmişine erişememiştir. Süresinde belge ibraz edilip edilmediği doğrulanamamıştır.",
      translation: "The registry team could not access the filing history. Timely submission could not be verified.",
    }],
    checks: [{ rule: "expropriation", filingLog: "unavailable", qualifyingFilings: [] }],
    compareWith: "RA-10",
  },
  {
    ...specialFacts,
    id: "RA-12",
    title: text("Qualifying document filed in time", "Aranan belge süresinde ibraz edildi"),
    evidence: [{
      id: "LOG-231C", kind: "filing", title: text("Court document & filing receipt", "Mahkeme belgesi ve ibraz kaydı"),
      original: "Kamulaştırma bedelinin tespiti ve taşınmazın idare adına tescili istemine ilişkin mahkeme belgesi 07.08.2026 tarihinde tapu idaresine ibraz edilmiştir.",
      translation: "The court document concerning determination of compensation and registration in the authority’s name was submitted to the registry on 7 August 2026.",
      quote: "Kamulaştırma bedelinin tespiti ve taşınmazın idare adına tescili istemine ilişkin mahkeme belgesi",
    }],
    checks: [{ rule: "expropriation", filingLog: "verified", checkedThrough: "2026-09-30", qualifyingFilings: ["2026-08-07"] }],
  },
];

type ExpectedFinding = { outcome: Outcome; targetId?: string };
export const expectedFindings: Record<string, ExpectedFinding[]> = {
  "RA-01": [{ outcome: "review", targetId: ayse.id }],
  "RA-02": [{ outcome: "cancellation", targetId: ayse.id }],
  "RA-03": [{ outcome: "none", targetId: ayse.id }],
  "RA-04": [{ outcome: "cancellation", targetId: ayse.id }, { outcome: "review", targetId: mehmet.id }],
  "RA-05": [{ outcome: "cancellation" }],
  "RA-06": [{ outcome: "none" }],
  "RA-07": [{ outcome: "review" }],
  "RA-08": [{ outcome: "cancellation", targetId: ayse.id }],
  "RA-09": [{ outcome: "none", targetId: ayse.id }],
  "RA-10": [{ outcome: "cancellation" }],
  "RA-11": [{ outcome: "review" }],
  "RA-12": [{ outcome: "none" }],
};
