import { text, type Check } from "./registry";

const civilCode = "https://mevzuat.adalet.gov.tr/mevzuat/103249";
const landRegistryRegulation = "https://mevzuat.adalet.gov.tr/mevzuat/102953";
const expropriationLaw = "https://mevzuat.adalet.gov.tr/mevzuat/102999?query=Madde+12";

const provisions = {
  usufructCancellation: {
    citation: text("Turkish Civil Code art. 796(2)", "Türk Medeni Kanunu m. 796/2"),
    wording: text(
      "Other grounds for termination, such as expiry of the term or the holder’s renunciation or death, entitle the owner to request cancellation in the case of immovable property.",
      "Sürenin dolması veya hak sahibinin vazgeçmesi ya da ölümü gibi diğer sona erme sebepleri, taşınmazlarda malike terkini isteme yetkisi verir.",
    ),
    url: civilCode,
  },
  usufructDeath: {
    citation: text("Turkish Civil Code art. 797(1)", "Türk Medeni Kanunu m. 797/1"),
    wording: text(
      "A usufruct ends, for a natural person, on the death of the holder. For a legal person, it ends on expiry of the agreed term or, if no term was agreed, when the legal person ceases to exist.",
      "İntifa hakkı, gerçek kişilerde hak sahibinin ölümü; tüzel kişilerde kararlaştırılan sürenin dolması, süre kararlaştırılmamışsa kişiliğin ortadan kalkmasıyla sona erer.",
    ),
    url: civilCode,
  },
  inheritance: {
    citation: text("Turkish Civil Code art. 826(2)", "Türk Medeni Kanunu m. 826/2"),
    wording: text(
      "Unless otherwise agreed, this right may be transferred and passes to the heirs.",
      "Aksi kararlaştırılmış olmadıkça bu hak, devredilebilir ve mirasçılara geçer.",
    ),
    url: civilCode,
  },
  rightCancellation: {
    citation: text("Turkish Civil Code art. 1026(1)", "Türk Medeni Kanunu m. 1026/1"),
    wording: text(
      "If the registration loses all legal effect after a right in rem ends, the owner of the burdened property may request cancellation.",
      "Bir aynî hakkın sona ermesiyle tescil her türlü hukukî değerini kaybettiği takdirde, yüklü taşınmaz maliki, terkini isteyebilir.",
    ),
    url: civilCode,
  },
  term: {
    citation: text("Land Registry Regulation art. 69(3)", "Tapu Sicili Tüzüğü m. 69/3"),
    wording: text(
      "In cases expressly provided by law and where a fixed term applies to annotated personal rights or registered servitudes in favour of land or a person, cancellation is carried out at the request of the property owner upon expiry of that term.",
      "Kanunda açıkça gösterilen hâller ile şerhedilmiş kişisel haklarda ve tescil edilmiş taşınmaz lehine veya kişisel irtifak haklarında belli bir süre söz konusu ise, bu sürenin dolması hâlinde taşınmaz malikinin istemi üzerine terkin işlemi yapılır.",
    ),
    url: landRegistryRegulation,
  },
  annotation: {
    citation: text("Land Registry Regulation art. 69(4)", "Tapu Sicili Tüzüğü m. 69/4"),
    wording: text(
      "If the entry loses legal effect because a right in rem or an annotated personal right ends on other grounds, the owner of the burdened property may request cancellation. If the directorate grants that request, any interested party may bring an action against cancellation within thirty days of being notified of the action.",
      "Bir aynî hakkın veya şerhedilmiş kişisel hakkın diğer sebeplere dayalı olarak sona ermesiyle kayıt hukukî değerini kaybettiği takdirde, yüklü taşınmaz maliki, terkini isteyebilir. Müdürlük, bu istemi yerine getirirse her ilgili, bu işlemin kendisine tebliğ tarihinden başlayarak otuz gün içinde terkine karşı dava açabilir.",
    ),
    url: landRegistryRegulation,
  },
  expropriation: {
    citation: text("Expropriation Law No. 2942 art. 7(3)", "2942 sayılı Kamulaştırma Kanunu m. 7/3"),
    wording: text(
      "After deciding to expropriate, the authority notifies the land registry office holding the property’s record so that an expropriation annotation can be entered. If the owner changes after notification, the land registry office must inform the expropriating authority of any changes in ownership or rights in rem other than ownership. (Sentence amended on 24 April 2001 by Article 2 of Law No. 4650.) If, within six months of the annotation date, the authority fails to submit to the land registry office a court document showing that it applied under Article 10 for the determination of compensation and registration in its name, the registry office removes the annotation ex officio.",
      "İdare kamulaştırma kararı verdikten sonra kamulaştırmanın tapu siciline şerh verilmesini kamulaştırmaya konu taşınmaz malın kayıtlı bulunduğu tapu idaresine bildirir. Bildirim tarihinden itibaren malik değiştiği takdirde, mülkiyette veya mülkiyetten gayri ayni haklarda meydana gelecek değişiklikleri tapu idaresi kamulaştırmayı yapan idareye bildirmek zorundadır. (Değişik cümle: 24/4/2001 - 4650/2 md.) İdare tarafından, şerh tarihinden itibaren altı ay içinde 10 uncu maddeye göre kamulaştırma bedelinin tespitiyle idare adına tescili isteğinde bulunulduğuna dair mahkemeden alınacak belge tapu idaresine ibraz edilmediği takdirde, bu şerh tapu idaresince resen sicilden silinir.",
    ),
    url: expropriationLaw,
  },
};

export function legalBasis(check: Check) {
  switch (check.rule) {
    case "death":
      return check.right === "usufruct"
        ? { provisions: [provisions.usufructDeath, provisions.usufructCancellation] }
        : { provisions: [provisions.inheritance, provisions.rightCancellation] };
    case "term":
      return { provisions: [provisions.usufructCancellation, provisions.term] };
    case "ownership":
      return {
        provisions: [provisions.annotation],
        note: text(
          "The requirement that the beneficiary become sole owner of the entire property follows the thesis’s interpretation of this provision.",
          "Lehtarın taşınmazın tamamının tek maliki olması koşulu, bu fıkraya ilişkin tez yorumuna dayanır.",
        ),
      };
    case "expropriation":
      return { provisions: [provisions.expropriation] };
  }
}
