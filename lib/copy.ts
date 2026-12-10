import { text, type Outcome, type Reason, type Rule } from "./registry";

const landRegistryRegulation = "https://www.tkgm.gov.tr/sites/default/files/2020-12/tapu_sicil_tuzugu.pdf#page=17";
const civilCode = "https://mevzuat.adalet.gov.tr/mevzuat/103249";

export const outcomes = {
  cancellation: text("Cancellation Alert", "Terkin bildirimi"),
  review: text("Review Alert", "İnceleme bildirimi"),
  none: text("No Alert", "Bildirim yok"),
} satisfies Record<Outcome, { en: string; tr: string }>;

export const rules = {
  death: {
    title: text("Death & succession", "Ölüm ve intikal"),
    basis: text("Civil Code arts. 796–797 & 826(2)", "TMK m. 796–797 ve 826/2"),
    note: text("The deed can alter the default succession rule for a right of superficies. The case applies the expert-reviewed reading of its clause.", "Üst hakkının mirasçılara intikaline ilişkin kanuni varsayım resmî senetle değiştirilebilir. Vaka, hükme ilişkin uzman değerlendirmesini kullanır."),
    url: civilCode,
  },
  term: {
    title: text("Expiry of term", "Sürenin sona ermesi"),
    basis: text("Land Registry Regulation art. 69(3)", "Tapu Sicili Tüzüğü m. 69/3"),
    note: text("A fixed term is checked against the official deed. For the demo, the recorded final day is included in the term.", "Belirli süre resmî senetten kontrol edilir. Demoda kayıttaki son gün süreye dahildir."),
    url: landRegistryRegulation,
  },
  ownership: {
    title: text("Acquisition of sole ownership", "Taşınmazın tamamının edinilmesi"),
    basis: text("Thesis interpretation · Land Registry Regulation art. 69(4)", "Tez yorumu · Tapu Sicili Tüzüğü m. 69/4"),
    note: text("The requirement that the beneficiary become sole owner of the entire property comes from the thesis. The review concerns the registry annotation.", "Lehtarın taşınmazın tamamının tek maliki olması koşulu tezdeki yoruma dayanır. İnceleme sicildeki şerhe ilişkindir."),
    url: landRegistryRegulation,
  },
  expropriation: {
    title: text("Statutory filing deadline", "Kanuni ibraz süresi"),
    basis: text("Expropriation Law no. 2942, art. 7(3)", "2942 sayılı Kamulaştırma Kanunu m. 7/3"),
    note: text("This special provision gives the registry authority an ex officio basis. The demo checks the six-month filing window and the completeness of the filing history.", "Bu özel hüküm tapu idaresine re’sen terkin dayanağı sağlar. Demo altı aylık ibraz süresini ve ibraz geçmişinin eksiksizliğini kontrol eder."),
    url: "https://mevzuat.adalet.gov.tr/mevzuat/102999?query=Madde+12",
  },
} satisfies Record<Rule, { title: ReturnType<typeof text>; basis: ReturnType<typeof text>; note: ReturnType<typeof text>; url: string }>;

export const reasons = {
  notRegistered: text("This entry was registered after the selected review date.", "Kayıt, seçilen inceleme tarihinden sonra oluşturulmuş."),
  termPending: text("The verified fixed term is still running on the review date.", "Doğrulanan belirli süre inceleme tarihinde devam ediyor."),
  termConflict: text("The private agreement sets a term, while the official deed records none. A reviewer should check the instrument establishing the right.", "Borçlandırıcı sözleşmede süre öngörülmüş, resmî senette süre yer almıyor. Hakkı tesis eden belge memur tarafından incelenmeli."),
  termEnded: text("The fixed term confirmed in the official deed has expired.", "Resmî senette doğrulanan belirli süre dolmuş."),
  noDeathEvent: text("There is no verified event for a registered holder as of the review date.", "İnceleme tarihi itibarıyla kayıtlı bir hak sahibi için doğrulanmış olay bulunmuyor."),
  holderDeath: text("The verified event ends this holder’s usufruct. This finding applies only to the named holder.", "Doğrulanan olay bu hak sahibinin intifa hakkını sona erdirir. Bildirim yalnızca adı belirtilen hak sahibine ilişkindir."),
  remainingHolder: text("Review the official deed to establish how the remaining holder’s usufruct was constituted.", "Kalan hak sahibinin intifa hakkının nasıl tesis edildiğini belirlemek için resmî senet incelenmeli."),
  inheritanceExcluded: text("The official deed expressly excludes succession by the named holder’s heirs.", "Resmî senet, adı belirtilen hak sahibinin mirasçılarına intikali açıkça dışlıyor."),
  ambiguousTransfer: text("The official deed restricts transfers to third parties. Whether the restriction also covers inheritance requires human review.", "Resmî senet üçüncü kişilere devri sınırlıyor. Sınırlamanın mirasçılara intikali de kapsayıp kapsamadığını memur incelemeli."),
  purposeOnly: text("The personal-use wording alone leaves the default succession rule in place.", "Şahsi ihtiyaç ifadesi tek başına mirasçılara intikale ilişkin kanuni varsayımı değiştirmiyor."),
  deedMissing: text("The available evidence does not establish the official deed’s succession terms.", "Mevcut belgeler, intikale ilişkin resmî senet hükümlerini doğrulamaya yetmiyor."),
  ownershipPending: text("The change in ownership took place after the selected review date.", "Mülkiyet değişimi, seçilen inceleme tarihinden sonra gerçekleşmiş."),
  titleMissing: text("The ownership or beneficiary information needs to be verified.", "Mülkiyet veya lehtar bilgilerinin doğrulanması gerekiyor."),
  soleOwnerMatches: text("The annotation beneficiary’s identifier matches the sole owner of the entire property. The finding concerns the annotation.", "Şerh lehtarının kimliği taşınmazın tamamının tek malikiyle eşleşiyor. Bildirim şerhe ilişkin."),
  soleOwnerDiffers: text("The annotation beneficiary and the sole owner are different parties.", "Şerh lehtarı ile taşınmazın tamamının tek maliki farklı kişiler."),
  sharedOwnership: text("The title shows shared ownership. This check requires sole ownership of the entire property by the beneficiary.", "Sicilde birlikte mülkiyet görülüyor. Bu kural, şerh lehtarının taşınmazın tamamının tek maliki olmasını gerektirir."),
  timelyFiling: text("The required court document was recorded within the six-month window.", "Aranan mahkeme belgesi altı aylık süre içinde ibraz edilmiş."),
  filingWindowOpen: text("The six-month filing window is still open on the review date.", "Altı aylık ibraz süresi inceleme tarihinde devam ediyor."),
  filingLogUnverified: text("The six-month window has elapsed. A reviewer should verify whether the required document was filed in time.", "Altı aylık süre geçmiş. Aranan belgenin süresinde ibraz edilip edilmediği memur tarafından doğrulanmalı."),
  noTimelyFiling: text("The complete filing history confirms that the required document was not filed within six months.", "Eksiksiz ibraz geçmişi, aranan belgenin altı ay içinde ibraz edilmediğini doğruluyor."),
} satisfies Record<Reason, ReturnType<typeof text>>;
