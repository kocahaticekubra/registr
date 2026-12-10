import { text, type Finding, type Language, type Outcome, type Reason, type RegistryEvent, type Translation } from "./registry";

export function formatDate(date: string, language: Language, dateStyle: "medium" | "long" = "medium") {
  return new Intl.DateTimeFormat(language === "tr" ? "tr-TR" : "en-GB", { dateStyle, timeZone: "UTC" })
    .format(new Date(date + "T00:00:00Z"));
}

export const outcomes = {
  cancellation: text("Cancellation Alert", "Terkin bildirimi"),
  review: text("Review Alert", "İnceleme bildirimi"),
  none: text("No Alert", "Bildirim yok"),
} satisfies Record<Outcome, { en: string; tr: string }>;

export const eventLabels = {
  death: text("Death of the rights holder", "Hak sahibinin ölümü"),
  "absence-declaration": text("Declaration of absence", "Gaiplik kararı"),
  "death-declaration": text("Declaration of death", "Ölüm kararı"),
  "term-ended": text("Expiry of the registered term", "Tapudaki sürenin sona ermesi"),
  "ownership-change": text("Change of registered ownership", "Tapuda mülkiyet değişikliği"),
  "filing-window-ended": text("End of the statutory filing window", "Kanuni ibraz süresinin sona ermesi"),
  "qualifying-filing": text("Court document submitted", "Mahkeme belgesinin ibrazı"),
} satisfies Record<RegistryEvent["type"], ReturnType<typeof text>>;

const reasons = {
  notRegistered: text("This entry was registered after the selected review date.", "Kayıt, seçilen inceleme tarihinden sonra oluşturulmuş."),
  termPending: text("The usufruct term shown in the land register is still running, so no cancellation alert was issued.", "Tapuda belirtilen intifa hakkı süresi henüz dolmadığı için terkin bildirimi oluşmadı."),
  termConflict: text("The private agreement sets a term for the usufruct. The official deed gives no term, so the registrar should review how the right was established.", "Borçlandırıcı sözleşmede intifa hakkı için süre öngörülüyor. Resmî senette süre yer almadığı için memur hakkın nasıl tesis edildiğini incelemeli."),
  termEnded: text("The usufruct term shown in the land register and confirmed by the official deed has ended. The usufruct entry should therefore be cancelled.", "Tapuda belirtilen ve resmî senetle doğrulanan intifa hakkı süresi sona erdi. Bu nedenle intifa hakkı kaydının terkini gerekir."),
  noDeathEvent: text("There is no verified event for a registered holder as of the review date.", "İnceleme tarihi itibarıyla kayıtlı bir hak sahibi için doğrulanmış olay bulunmuyor."),
  holderDeath: text("The death ended the holder’s usufruct. The usufruct entry should therefore be cancelled.", "Ölümle birlikte hak sahibinin intifa hakkı sona erdi. Bu nedenle intifa hakkı kaydının terkini gerekir."),
  remainingHolder: text("Review the official deed to establish how the surviving holder’s usufruct was constituted.", "Sağ kalan hak sahibinin intifasının nasıl tesis edildiğini belirlemek için resmî senet incelenmeli."),
  inheritanceExcluded: text("The official deed expressly bars inheritance of the building right. The right has ended and its entry should be cancelled.", "Resmî senet üst hakkının mirasçılara intikalini açıkça yasaklıyor. Bu nedenle üst hakkı sona erdi ve kaydın terkini gerekir."),
  ambiguousTransfer: text("The official deed restricts transfer of the building right to third parties. The registrar should review whether that restriction also covers inheritance.", "Resmî senet üst hakkının üçüncü kişilere devrini sınırlıyor. Bu sınırlamanın mirasçılara intikali de kapsayıp kapsamadığını memur incelemeli."),
  purposeOnly: text("The official deed describes the building right as being for personal use. The default inheritance rule still applies, so no cancellation alert was issued.", "Resmî senet üst hakkının şahsi kullanım amacını belirtiyor. Mirasla intikale ilişkin kanuni kural geçerliliğini koruduğundan terkin bildirimi oluşmadı."),
  deedMissing: text("The available evidence does not establish the official deed’s succession terms.", "Mevcut belgeler, intikale ilişkin resmî senet hükümlerini doğrulamaya yetmiyor."),
  ownershipPending: text("The change in ownership took place after the selected review date.", "Mülkiyet değişimi, seçilen inceleme tarihinden sonra gerçekleşmiş."),
  titleMissing: text("The ownership or beneficiary information needs to be verified.", "Mülkiyet veya lehtar bilgilerinin doğrulanması gerekiyor."),
  soleOwnerMatches: text("The annotation beneficiary became sole owner of the entire property. The pre-emption annotation has lost its legal effect under the applied rule and should be cancelled.", "Şerh lehtarı taşınmazın tamamının tek maliki oldu. Uygulanan kurala göre önalım şerhi hukuki etkisini yitirdi ve terkini gerekir."),
  soleOwnerDiffers: text("The annotation beneficiary and the sole owner are different parties.", "Şerh lehtarı ile taşınmazın tamamının tek maliki farklı kişiler."),
  sharedOwnership: text("The title shows shared ownership. This check requires sole ownership of the entire property by the beneficiary.", "Sicilde birlikte mülkiyet görülüyor. Bu kural, şerh lehtarının taşınmazın tamamının tek maliki olmasını gerektirir."),
  timelyFiling: text("The required court document was filed within six months of the expropriation annotation. No cancellation alert was issued.", "Aranan mahkeme belgesi kamulaştırma şerhinden itibaren altı ay içinde ibraz edildi. Bu nedenle terkin bildirimi oluşmadı."),
  filingWindowOpen: text("The six-month period for filing the court document for the expropriation annotation is still open.", "Kamulaştırma şerhine ilişkin mahkeme belgesinin altı aylık ibraz süresi henüz dolmadı."),
  filingLogUnverified: text("The six-month filing period for the expropriation annotation has ended. The registrar should verify whether the required court document was filed in time.", "Kamulaştırma şerhine ilişkin altı aylık ibraz süresi doldu. Memur, aranan mahkeme belgesinin süresinde ibraz edilip edilmediğini doğrulamalı."),
  noTimelyFiling: text("The six-month filing period for the expropriation annotation has ended. The complete filing record shows that the required court document was not filed in time, so the annotation should be cancelled.", "Kamulaştırma şerhine ilişkin altı aylık ibraz süresi doldu. Eksiksiz ibraz kaydı, aranan mahkeme belgesinin süresinde ibraz edilmediğini gösteriyor. Bu nedenle şerhin terkini gerekir."),
} satisfies Record<Reason, ReturnType<typeof text>>;

export function findingSummary(finding: Finding, entryType: Translation, language: Language) {
  const event = finding.event;
  const reason = reasons[finding.reason][language];
  const tr = language === "tr";

  if (event?.type === "ownership-change" && finding.target) {
    const name = finding.target.name[language];
    const day = formatDate(event.on, language, "long");
    if (finding.reason === "soleOwnerMatches") {
      return tr
        ? `${entryType.tr} lehtarı ${name}, ${day} tarihinde taşınmazın tamamının tek maliki oldu. Bu nedenle şerh hukuki etkisini yitirdi ve terkini gerekir.`
        : `${name}, the beneficiary of the ${entryType.en.toLowerCase()}, became sole owner of the entire property on ${day}. The annotation has lost its legal effect and should be cancelled.`;
    }
    if (finding.reason === "sharedOwnership" && event.beneficiaryShare) {
      return tr
        ? `${entryType.tr} lehtarı ${name}, ${day} tarihinde taşınmazın ${event.beneficiaryShare} payını edindi. Terkin bildirimi, lehtarın taşınmazın tamamının tek maliki olmasını gerektirdiği için bu vakada bildirim oluşmadı.`
        : `${name}, the beneficiary of the ${entryType.en.toLowerCase()}, acquired a ${event.beneficiaryShare} share in the property on ${day}. A cancellation alert requires sole ownership of the entire property, so no alert was issued.`;
    }
  }

  if (!event || !("person" in event)) return reason;

  const name = event.person.name[language];
  switch (event.type) {
    case "death":
      return tr ? `${entryType.tr} sahibi ${name} öldü. ${reason}`
        : `${name}, the holder of the ${entryType.en.toLowerCase()}, died. ${reason}`;
    case "absence-declaration":
      return tr ? `${entryType.tr} sahibi ${name} hakkında gaiplik kararı verildi. ${reason}`
        : `A declaration of absence was issued for ${name}, the holder of the ${entryType.en.toLowerCase()}. ${reason}`;
    case "death-declaration":
      return tr ? `${entryType.tr} sahibi ${name} hakkında ölüm kararı verildi. ${reason}`
        : `A declaration of death was issued for ${name}, the holder of the ${entryType.en.toLowerCase()}. ${reason}`;
  }
}
