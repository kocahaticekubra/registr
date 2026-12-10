import { ArrowUpRight, Check, CircleAlert } from "lucide-react";
import { formatDate } from "../lib/copy";
import { classifications, documentRun, getAIResults, reviewTasks } from "../lib/document-review";
import { evaluateFixtures } from "../lib/evaluation";
import { REVIEW_DATE, type Language, type Outcome } from "../lib/registry";
import { Badge } from "./ui";

export function Evaluation({ language, openCase }: { language: Language; openCase: (id: string) => void }) {
  const tr = language === "tr";
  const fixtures = evaluateFixtures();
  const ai = getAIResults();
  const scores = [
    { value: `${fixtures.filter(({ matches }) => matches).length}/${fixtures.length}`,
      label: tr ? "Beklenen vaka sonucuyla eşleşme" : "Cases matching expected findings" },
    { value: fixtures.reduce((sum, { falseCancellations }) => sum + falseCancellations, 0),
      label: tr ? "Hatalı terkin bildirimi" : "False cancellation alerts" },
    { value: ai.length ? `${ai.filter(({ labelMatches }) => labelMatches).length}/${ai.length}` : "—",
      label: tr ? "Doğru model sınıflandırması" : "Correct model classifications" },
    { value: ai.length ? `${ai.filter(({ quoteMatches }) => quoteMatches).length}/${ai.length}` : "—",
      label: tr ? "Beklenen alıntıyla birebir eşleşme" : "Exact match to reference excerpt" },
  ];

  function statusList(entries: { outcome: Outcome; name?: string }[]) {
    return <div className="status-list">{entries.map(({ outcome, name }, index) => <div key={index}>
      <Badge outcome={outcome} language={language} />{name && <small>{name}</small>}
    </div>)}</div>;
  }

  return <div className="evaluation">
    <div className="hero">
      <div><p className="eyebrow"><span />{tr ? "Kurgusal vaka seti" : "Synthetic benchmark"}</p>
        <h1>{tr ? "Sistem değerlendirmesi" : "System evaluation"}</h1>
        <p className="hero-description">{tr
          ? "Sicil kurallarının sonuçlarını ve modelin belge çıkarımlarını referans cevaplarla karşılaştır."
          : "Compare registry rule findings and model evidence extraction against reference answers."}</p>
      </div>
    </div>
    <div className="evaluation-scores" aria-label={tr ? "Özet ölçümler" : "Summary metrics"}>{scores.map(({ value, label }) =>
      <div key={label}><strong>{value}</strong><span>{label}</span></div>,
    )}</div>
    <section className="evaluation-panel" aria-labelledby="rule-evaluation">
      <div className="evaluation-panel-heading">
        <h2 id="rule-evaluation">{tr ? "Sicil kuralları" : "Registry rules"}</h2>
        <p>{tr ? "Referans vakalar · " : "Reference cases · "}{formatDate(REVIEW_DATE, language)}</p>
      </div>
      <div className="table-wrap" tabIndex={0}><table>
        <thead><tr><th scope="col">{tr ? "Vaka" : "Case"}</th><th scope="col">{tr ? "Beklenen" : "Expected"}</th>
          <th scope="col">{tr ? "Uygulama sonucu" : "Actual finding"}</th><th scope="col">{tr ? "Eşleşme" : "Match"}</th>
        </tr></thead>
        <tbody>{fixtures.map(({ item, expected, findings, matches }) => <tr key={item.id}>
          <th scope="row"><button type="button" className="table-link" onClick={() => openCase(item.id)}>
            <span><small>{item.id}</small>{item.type[language]}</span><ArrowUpRight size={14} aria-hidden />
          </button></th>
          <td>{statusList(expected.map(({ outcome, targetId }) => ({ outcome, name: item.holders.find(({ id }) => id === targetId)?.name[language] })))}</td>
          <td>{statusList(findings.map(({ outcome, target }) => ({ outcome, name: target?.name[language] })))}</td>
          <td className={matches ? "match" : "mismatch"}>{matches ? <Check size={15} aria-hidden /> : <CircleAlert size={15} aria-hidden />}
            {matches ? (tr ? "Evet" : "Yes") : (tr ? "Hayır" : "No")}</td>
        </tr>)}</tbody>
      </table></div>
    </section>
    <section className="evaluation-panel" aria-labelledby="model-evaluation">
      <div className="evaluation-panel-heading">
        <h2 id="model-evaluation">{tr ? "Modelin belge analizi" : "Model document analysis"}</h2>
        <p>{documentRun
          ? `${documentRun.model} · ${tr ? "Kaydedilmiş çalışma" : "Recorded run"} · ${ai.length}/${reviewTasks.length} ${tr ? "belge" : "documents"}`
          : (tr ? "Kaydedilmiş model çalışması bekleniyor." : "A recorded model run is pending.")}</p>
      </div>
      {ai.length > 0 && <div className="table-wrap" tabIndex={0}><table>
        <thead><tr><th scope="col">{tr ? "Vaka" : "Case"}</th><th scope="col">{tr ? "Referans sınıf" : "Reference label"}</th>
          <th scope="col">{tr ? "Model sınıfı" : "Model label"}</th><th scope="col">{tr ? "Alıntı kontrolü" : "Quote check"}</th></tr></thead>
        <tbody>{ai.map(({ item, expected, result, labelMatches, quoteMatches, quoteInSource }) => <tr key={item.id}>
          <th scope="row"><button type="button" className="table-link" onClick={() => openCase(item.id)}>
            <span><small>{item.id}</small>{item.type[language]}</span><ArrowUpRight size={14} aria-hidden />
          </button></th>
          <td>{classifications[expected][language]}</td>
          <td className={labelMatches ? "match" : "mismatch"}>{classifications[result.classification][language]}</td>
          <td>{quoteMatches ? (tr ? "Birebir eşleşme" : "Exact match") : quoteInSource
            ? (tr ? "Kaynakta var, farklı kapsam" : "In source, different span")
            : (tr ? "Kaynakta bulunamadı" : "Missing from source")}</td>
        </tr>)}</tbody>
      </table></div>}
      <p className="evaluation-note">{tr
        ? "Sonuçlar bu vaka setine aittir. Model çıkarımı, memurun belge incelemesine destek verir. Sicil bildirimleri denetlenebilir kurallardan üretilir."
        : "Scores apply to this fixture set. Model extraction supports evidence review. Traceable rules generate the registry alerts."}</p>
    </section>
  </div>;
}
