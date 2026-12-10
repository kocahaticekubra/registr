import { text, type Evidence, type Outcome, type Person, type RegistryCase, type SuccessionClause, type Translation } from "./registry";

function person(id: string, en: string, tr: string): Person {
  return { id, name: text(en, tr) };
}

const selin = person("P-011", "Sarah Paul", "Selin Yüce");
const bora = person("P-027", "Oliver Reed", "Bora Keskin");
const elif = person("P-033", "Julia Bennett", "Elif Sarı");
const ayse = person("P-041", "Alice Taylor", "Ayşe Kaya");
const melis = person("P-083", "Emily Foster", "Melis Koç");
const cem = person("P-094", "Henry Scott", "Cem Tan");
const coOwner = text("Liam Cooper", "Ali Toprak");
const rightOfBuilding = text("Building right", "Üst hakkı");
const usufruct = text("Usufruct", "İntifa hakkı");
const preEmption = text("Pre-emption annotation", "Önalım şerhi");
const expropriation = text("Expropriation annotation", "Kamulaştırma şerhi");

const longDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });
const englishDate = (day: string) => longDate.format(new Date(day + "T00:00:00Z"));
const turkishDate = (day: string) => day.split("-").reverse().join(".");

function civilRegister(id: string, person: Person, day: string): Evidence {
  return {
    id, kind: "event",
    availableOn: day,
    title: text("Civil register extract", "Nüfus kayıt örneği"),
    original: `Nüfus sicilinde ${person.name.tr} (${person.id}) için kayıtlı ölüm tarihi ${turkishDate(day)}.`,
    translation: `The civil register records ${englishDate(day)} as the date of death of ${person.name.en} (${person.id}).`,
  };
}

function superficiesCase(
  facts: Pick<RegistryCase, "id" | "parcel" | "journal" | "registeredOn" | "owner">,
  holder: Person, deathOn: string, article: number, clause: SuccessionClause, quote: Translation,
): RegistryCase {
  const [block, parcel] = facts.parcel.split(" / ");
  return {
    ...facts, type: rightOfBuilding, holders: [holder],
    evidence: [{
      id: `DEED-${block}`,
      kind: "deed",
      title: text(`Official deed · Article ${article}`, `Resmî senet · Madde ${article}`),
      original: `Madde ${article}. Üst hakkı ${block} ada, ${parcel} parsel üzerinde ${holder.name.tr} lehine kurulmuştur. ${quote.tr} Tescil tarihi ${turkishDate(facts.registeredOn)}, yevmiye numarası ${facts.journal}.`,
      translation: `Article ${article}. ${holder.name.en} holds a building right over block ${block}, parcel ${parcel}. ${quote.en} Registration date: ${englishDate(facts.registeredOn)}. Journal number: ${facts.journal}.`,
      quote,
    }, civilRegister(`EVENT-${block}`, holder, deathOn)],
    checks: [{ rule: "death", right: "building", events: [{ personId: holder.id, on: deathOn }], clause }],
  };
}

export const cases: RegistryCase[] = [
  superficiesCase(
    { id: "RA-01", parcel: "184 / 6", journal: "2021/4719", registeredOn: "2021-02-11", owner: text("Daniel Brooks", "Efe Erdem") },
    selin, "2026-02-18", 4, "transfer-restriction",
    text("The building right may not be transferred to third parties.", "Üst hakkı üçüncü kişilere devredilemez."),
  ),
  superficiesCase(
    { id: "RA-02", parcel: "217 / 13", journal: "2019/2864", registeredOn: "2019-07-23", owner: text("Emma Hayes", "Derya Sönmez") },
    bora, "2026-04-09", 6, "excludes-heirs",
    text(`The building right is personal to ${bora.name.en} and does not pass to his heirs.`,
      `Üst hakkı münhasıran ${bora.name.tr} lehine olup mirasçılarına intikal etmez.`),
  ),
  superficiesCase(
    { id: "RA-03", parcel: "306 / 2", journal: "2022/7325", registeredOn: "2022-05-16", owner: text("Noah Collins", "Onur Aksoy") },
    elif, "2026-07-28", 3, "personal-purpose",
    text("The building right is granted for the holder’s personal use.",
      "Üst hakkı, hak sahibinin şahsi ihtiyaçlarının karşılanması amacıyla kurulmuştur."),
  ),
  {
    id: "RA-04", type: usufruct, parcel: "128 / 3", journal: "2020/1291", registeredOn: "2020-10-05",
    holders: [ayse], owner: text("Grace Morgan", "Ece Demir"),
    evidence: [civilRegister("EVENT-128", ayse, "2026-06-15"), {
      id: "TITLE-128", kind: "registry", title: text("Registry extract", "Tapu kayıt örneği"),
      original: `128 ada, 3 parsel üzerinde ${ayse.name.tr} lehine intifa hakkı tescil edilmiştir.`,
      translation: `${ayse.name.en} is the registered holder of a usufruct over block 128, parcel 3.`,
    }],
    checks: [{ rule: "death", right: "usufruct", events: [{ personId: ayse.id, on: "2026-06-15" }] }],
  },
  {
    id: "RA-05", type: usufruct, parcel: "411 / 9", journal: "2020/2847", registeredOn: "2020-03-12",
    holders: [person("P-053", "Claire Evans", "Zeynep Uslu")], owner: text("Jack Miller", "Murat Acar"),
    evidence: [{
      id: "TITLE-411", kind: "registry", title: text("Registry extract · Term", "Tapu kayıt örneği · Süre"),
      original: "Zeynep Uslu lehine 12.03.2020 tarihinde tescil edilen intifa hakkının süresi beş yıldır.",
      translation: "Claire Evans holds a registered usufruct for five years from 12 March 2020.",
    }, {
      id: "DEED-411", kind: "deed", title: text("Official deed · Term", "Resmî senet · Süre"),
      original: "İntifa hakkı 12.03.2020 tarihli tescilden itibaren beş yıl süreyle kurulmuştur.",
      translation: "The usufruct is established for five years beginning on registration on 12 March 2020.",
    }],
    checks: [{ rule: "term", term: { monthsFromRegistration: 60 }, termEvidence: "verified" }],
  },
  {
    id: "RA-06", type: usufruct, parcel: "509 / 7", journal: "2023/6178", registeredOn: "2023-01-19",
    holders: [person("P-065", "James Wilson", "Can Kılıç")], owner: text("Helen Clarke", "Nermin Şen"),
    evidence: [{
      id: "TITLE-509", kind: "registry", title: text("Registry extract · Term", "Tapu kayıt örneği · Süre"),
      original: "Can Kılıç lehine kayıtlı intifa hakkının son günü 24.09.2030 olarak gösterilmiştir.",
      translation: "The register lists 24 September 2030 as the last day of James Wilson’s usufruct.",
    }, {
      id: "DEED-509", kind: "deed", title: text("Official deed · Term", "Resmî senet · Süre"),
      original: "İntifa hakkı 24.09.2030 tarihine kadar geçerli olmak üzere kurulmuştur.",
      translation: "The usufruct is established to remain in effect through 24 September 2030.",
    }],
    checks: [{ rule: "term", term: { endsOn: "2030-09-24" }, termEvidence: "verified" }],
  },
  {
    id: "RA-07", type: usufruct, parcel: "614 / 4", journal: "2021/3952", registeredOn: "2021-11-08",
    holders: [person("P-073", "Sophie Parker", "Aslı Güner")], owner: text("Robert West", "Kerem Öztürk"),
    evidence: [{
      id: "AGREEMENT-614", kind: "deed", title: text("Private agreement", "Borçlandırıcı sözleşme"),
      original: "Taraflar intifa hakkının beş yıllık bir süre için tesis edilmesi konusunda anlaşmıştır.",
      translation: "The parties agreed to establish the usufruct for five years.",
    }, {
      id: "DEED-614", kind: "deed", title: text("Official deed", "Resmî senet"),
      original: "İntifa hakkı Aslı Güner lehine tesis edilmiş ve tescil edilmiştir.",
      translation: "The usufruct was granted and registered to Sophie Parker.",
    }],
    checks: [{ rule: "term", termEvidence: "conflicting" }],
  },
  {
    id: "RA-08", type: preEmption, parcel: "92 / 14", journal: "2021/2298", registeredOn: "2021-05-10",
    holders: [melis], owner: melis.name,
    evidence: [{
      id: "TITLE-092", kind: "registry", title: text("Ownership history", "Mülkiyet geçmişi"),
      availableOn: "2025-09-20",
      original: `20.09.2025 tarihinde mülkiyetin tamamı ${melis.name.tr} (${melis.id}) adına tescil edilmiştir. Önalım şerhinin lehtarı ${melis.id} numaralı kişidir.`,
      translation: `On 20 September 2025, ${melis.name.en} (${melis.id}) became the registered sole owner. She is also the beneficiary of the pre-emption annotation.`,
    }],
    checks: [{ rule: "ownership", acquisitionOn: "2025-09-20", title: { form: "sole", ownerIds: [melis.id] } }],
  },
  {
    id: "RA-09", type: preEmption, parcel: "756 / 11", journal: "2022/8093", registeredOn: "2022-08-17",
    holders: [cem], owner: text(`${cem.name.en} (½) · ${coOwner.en} (½)`, `${cem.name.tr} (½) · ${coOwner.tr} (½)`),
    evidence: [{
      id: "TITLE-756", kind: "registry", title: text("Ownership history", "Mülkiyet geçmişi"),
      availableOn: "2026-01-27",
      original: `27.01.2026 tarihinde ${cem.name.tr} (${cem.id}) adına 1/2 pay tescil edilmiştir. Kalan 1/2 pay ${coOwner.tr} adına kayıtlıdır.`,
      translation: `On 27 January 2026, ${cem.name.en} (${cem.id}) became the registered owner of a half share. ${coOwner.en} owns the other half.`,
    }],
    checks: [{ rule: "ownership", acquisitionOn: "2026-01-27", title: { form: "co-owned", ownerIds: [cem.id, "P-095"], beneficiaryShare: "1/2" } }],
  },
  {
    id: "RA-10", type: expropriation, parcel: "231 / 5", journal: "2026/1567", registeredOn: "2026-03-31",
    holders: [person("A-102", "Brookfield Municipality", "Maviova Belediyesi")], owner: text("Adam Wright", "Emre Akın"),
    evidence: [{
      id: "LOG-231", kind: "filing", title: text("Complete filing log", "Tam ibraz kaydı"),
      availableOn: "2026-09-30",
      original: "31.03.2026–30.09.2026 dönemi için ibraz kayıtları eksiksizdir. Kanunun 7 nci maddesinde aranan mahkeme belgesine ilişkin ibraz kaydı bulunmamaktadır.",
      translation: "The filing log is complete from 31 March to 30 September 2026. It contains no filing for the court document required by Article 7.",
    }],
    checks: [{ rule: "expropriation", filingLog: "verified", checkedThrough: "2026-09-30", qualifyingFilings: [] }],
  },
  {
    id: "RA-11", type: expropriation, parcel: "842 / 16", journal: "2026/2415", registeredOn: "2026-02-20",
    holders: [person("A-117", "Cedarfield Municipality", "Yelkovan Belediyesi")], owner: text("Laura Green", "Nil Duman"),
    evidence: [{
      id: "LOG-842", kind: "filing", title: text("Filing log access report", "İbraz kaydı erişim raporu"),
      original: "Sicil birimi 842 ada, 16 parsele ait ibraz geçmişine erişememiştir. Süresinde belge ibraz edilip edilmediği doğrulanamamıştır.",
      translation: "The registry team could not access the filing history for block 842, parcel 16. Timely submission could not be verified.",
    }],
    checks: [{ rule: "expropriation", filingLog: "unavailable", qualifyingFilings: [] }],
  },
  {
    id: "RA-12", type: expropriation, parcel: "934 / 21", journal: "2026/5528", registeredOn: "2026-05-14",
    holders: [person("A-128", "Hillcrest Municipality", "Gökpınar Belediyesi")], owner: text("Peter Hall", "Ozan Ekin"),
    evidence: [{
      id: "LOG-934", kind: "filing", title: text("Court document & filing receipt", "Mahkeme belgesi ve ibraz kaydı"),
      availableOn: "2026-10-06",
      original: "934 ada, 21 parsele ilişkin kamulaştırma bedelinin tespiti ve taşınmazın idare adına tescili istemine ilişkin mahkeme belgesi 06.10.2026 tarihinde tapu idaresine ibraz edilmiştir.",
      translation: "The registry received the court document on compensation and registration in the authority’s name for block 934, parcel 21, on 6 October 2026.",
      quote: text("court document on compensation and registration in the authority’s name",
        "kamulaştırma bedelinin tespiti ve taşınmazın idare adına tescili istemine ilişkin mahkeme belgesi"),
    }],
    checks: [{ rule: "expropriation", filingLog: "verified", checkedThrough: "2026-11-14", qualifyingFilings: ["2026-10-06"] }],
  },
];

type ExpectedFinding = { outcome: Outcome; targetId?: string };
export const expectedFindings: Record<string, ExpectedFinding[]> = {
  "RA-01": [{ outcome: "review", targetId: selin.id }],
  "RA-02": [{ outcome: "cancellation", targetId: bora.id }],
  "RA-03": [{ outcome: "none", targetId: elif.id }],
  "RA-04": [{ outcome: "cancellation", targetId: ayse.id }],
  "RA-05": [{ outcome: "cancellation" }],
  "RA-06": [{ outcome: "none" }],
  "RA-07": [{ outcome: "review" }],
  "RA-08": [{ outcome: "cancellation", targetId: melis.id }],
  "RA-09": [{ outcome: "none", targetId: cem.id }],
  "RA-10": [{ outcome: "cancellation" }],
  "RA-11": [{ outcome: "review" }],
  "RA-12": [{ outcome: "none" }],
};
