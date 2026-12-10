"use client";

import {
  ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check, ChevronDown, ChevronRight,
  ClipboardCheck, Columns2, FileText, Globe2, LayoutList, ListFilter, ScanLine, Search, X,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { cases } from "../lib/cases";
import { outcomes, reasons, rules } from "../lib/copy";
import { classifications, documentRun, getRecordedResult, reviewTasks } from "../lib/document-review";
import {
  caseOutcome, evaluateCase, MAX_REVIEW_DATE, MIN_REVIEW_DATE, REVIEW_DATE, validReviewDate,
  type Evidence, type Finding, type Language, type RegistryCase,
} from "../lib/registry";
import { Evaluation } from "./evaluation";
import { Badge, formatDate, outcomeIcons } from "./ui";

const filterKeys = ["all", "review", "cancellation", "none"] as const;
type Filter = (typeof filterKeys)[number];

function Mark({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 4h16v16H4zM4 11h16M11 11v9m3-16v7" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>;
}

function searchable(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/ı/g, "i");
}

function QuotedText({ original, quote }: { original: string; quote?: string }) {
  const index = quote ? original.indexOf(quote) : -1;
  if (!quote || index < 0) return original;
  return <>{original.slice(0, index)}<mark>{quote}</mark>{original.slice(index + quote.length)}</>;
}

function EvidenceCard({ item, evidence, language, expanded }: {
  item: RegistryCase; evidence: Evidence; language: Language; expanded: boolean;
}) {
  const tr = language === "tr";
  const model = getRecordedResult(item.id, evidence);
  const verifiedQuote = model?.quote && evidence.original.includes(model.quote) ? model.quote : undefined;
  const expectedLabel = reviewTasks.find((task) => task.item.id === item.id)?.expected;
  const labelMismatch = model && expectedLabel && model.classification !== expectedLabel;

  return <details className="evidence-card" open={expanded || undefined}>
    <summary>
      <FileText size={17} aria-hidden />
      <span><strong>{evidence.title[language]}</strong><small>{evidence.id}</small></span>
      <ChevronDown className="evidence-chevron" size={16} aria-hidden />
    </summary>
    <div className="evidence-body">
      <span className="micro-label">{tr ? "Türkçe özgün metin" : "Turkish original"}</span>
      <blockquote lang="tr"><QuotedText original={evidence.original} quote={evidence.quote} /></blockquote>
      {!tr && <p className="translation"><span className="micro-label">English translation</span>{evidence.translation}</p>}
      {model && <div className={`model-note${labelMismatch ? " model-note-mismatch" : ""}`}>
        <span className="model-note-title"><ScanLine size={15} aria-hidden />{tr ? "Kaydedilmiş model çıktısı" : "Recorded model output"}</span>
        <strong>{classifications[model.classification][language]}</strong>
        {labelMismatch && <p className="model-review-flag">
          {tr ? "Model sınıfı referans değerlendirmeden farklı." : "The model label differs from the reference assessment."}
        </p>}
        {verifiedQuote && verifiedQuote === evidence.quote
          ? <p>{tr ? "Alıntı, işaretlenen kaynak cümlesiyle eşleşiyor." : "The quotation matches the highlighted source wording."}</p>
          : verifiedQuote
            ? <q lang="tr">{verifiedQuote}</q>
            : <p>{tr ? "Model alıntısı kaynak metinde doğrulanamadı." : "The model’s quotation could not be verified in the source."}</p>}
        <small>{documentRun?.model} · {tr ? "Belge inceleme desteği" : "Document review support"}</small>
      </div>}
    </div>
  </details>;
}

function Findings({ findings, language }: { findings: Finding[]; language: Language }) {
  const tr = language === "tr";
  return <div className="findings">
    {findings.map((finding) => <div className={`finding finding-${finding.outcome}`}
      key={`${finding.rule}-${finding.reason}-${finding.target?.id ?? "entry"}`}>
      <Badge outcome={finding.outcome} language={language} />
      {finding.target && <strong className="finding-person">{finding.target.name}</strong>}
      <p>{reasons[finding.reason][language]}</p>
      {finding.date && <time className="finding-date" dateTime={finding.date}>
        <CalendarDays size={13} aria-hidden />{formatDate(finding.date, language)}
      </time>}
    </div>)}
    {findings.length > 1 && findings.every(({ target }) => target) && <p className="scope-note">
      {tr ? "Her bildirim, yanında adı yazan hak sahibine ilişkindir." : "Each alert applies to the holder named in that finding."}
    </p>}
  </div>;
}

function CaseDetail({ item, findings, date, language }: {
  item: RegistryCase; findings: Finding[]; date: string; language: Language;
}) {
  const [comparing, setComparing] = useState(false);
  const tr = language === "tr";
  const comparison = cases.find((entry) => entry.id === item.compareWith);
  const appliedRules = [...new Set(item.checks.map(({ rule }) => rule))];
  const fields = [
    [tr ? "Ada / parsel" : "Block / parcel", item.parcel],
    [tr ? "Tescil / yevmiye" : "Filed / journal no.", `${formatDate(item.registeredOn, language)} · ${item.journal}`],
    [tr ? "Hak sahibi / lehtar" : "Holder / beneficiary", item.holders.map(({ name }) => name).join(" · ")],
    [tr ? "Senaryodaki malik" : "Scenario owner", item.owner],
  ];

  return <article className="case-detail" aria-labelledby="case-title">
    <div className="case-detail-heading">
      <div><div className="case-reference"><span>{item.id}</span><span>{item.type[language]}</span></div>
        <h2 id="case-title">{item.title[language]}</h2>
      </div>
      {comparison && <button type="button" className="secondary-button compare-button"
        aria-pressed={comparing} onClick={() => setComparing(!comparing)}>
        {comparing ? <X size={16} aria-hidden /> : <Columns2 size={16} aria-hidden />}
        {comparing ? (tr ? "Karşılaştırmayı kapat" : "Close comparison") : (tr ? "Benzer vakayla karşılaştır" : "Compare related case")}
      </button>}
    </div>
    {comparing && comparison && <section className="comparison" aria-label={tr ? "Vaka karşılaştırması" : "Case comparison"}>
      {[item, comparison].map((entry) => <section key={entry.id} className="comparison-case">
        <span className="micro-label">{entry.id}</span>
        <h3>{entry.title[language]}</h3>
        <p className="comparison-source" lang={entry.evidence[0].quote || tr ? "tr" : "en"}>
          {entry.evidence[0].quote ?? (tr ? entry.evidence[0].original : entry.evidence[0].translation)}
        </p>
        <Findings findings={evaluateCase(entry, date)} language={language} />
      </section>)}
    </section>}
    <dl className="registry-fields">{fields.map(([label, value]) =>
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>,
    )}</dl>
    <div className="detail-columns">
      <section className="result-column" aria-labelledby="result-heading">
        <h3 id="result-heading" className="detail-section-title"><ClipboardCheck size={17} aria-hidden />{tr ? "İnceleme sonucu" : "Review finding"}</h3>
        <Findings findings={findings} language={language} />
        <section className="rule-block" aria-labelledby="rule-heading">
          <h4 id="rule-heading" className="detail-section-title"><BookOpen size={16} aria-hidden />{tr ? "Hukuki dayanak" : "Legal basis"}</h4>
          {appliedRules.map((ruleKey) => {
            const rule = rules[ruleKey];
            const usufructDeath = item.checks.some((check) => check.rule === "death" && check.right === "usufruct") &&
              ruleKey === "death";
            return <div className="rule-source" key={ruleKey}>
              <strong>{rule.title[language]}</strong>
              <a href={rule.url} target="_blank" rel="noreferrer">{usufructDeath
                ? (tr ? "TMK m. 796–797" : "Civil Code arts. 796–797") : rule.basis[language]}<ArrowUpRight size={13} aria-hidden /></a>
              <p>{usufructDeath
                ? (tr ? "Bildirimler, doğrulanan ölüm kaydı ve sicildeki hak sahipleri üzerinden kişi bazında üretilir."
                  : "Findings are scoped to individual holders using the verified death event and registry entry.")
                : rule.note[language]}</p>
            </div>;
          })}
        </section>
      </section>
      <section className="evidence-column" aria-labelledby="evidence-heading">
        <h3 id="evidence-heading" className="detail-section-title"><FileText size={17} aria-hidden />{tr ? "Dayanak belgeler" : "Supporting evidence"}</h3>
        {item.evidence.map((evidence, index) =>
          <EvidenceCard key={evidence.id} item={item} evidence={evidence} language={language} expanded={index === 0} />,
        )}
      </section>
    </div>
  </article>;
}

export function Workbench() {
  const [language, setLanguage] = useState<Language>("en");
  const [view, setView] = useState<"workbench" | "evaluation">("workbench");
  const [draftDate, setDraftDate] = useState(REVIEW_DATE);
  const [date, setDate] = useState(REVIEW_DATE);
  const [runNumber, setRunNumber] = useState(0);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(cases[0].id);
  const tr = language === "tr";

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const entries = cases.map((item) => {
    const findings = evaluateCase(item, date);
    return { item, findings, outcome: caseOutcome(findings) };
  });
  const normalizedQuery = searchable(query.trim());
  const visible = entries.filter(({ item, outcome, findings }) =>
    (filter === "all" || findings.some((finding) => finding.outcome === filter)) &&
    searchable([item.id, item.title[language], item.type[language], item.parcel, item.owner,
      outcomes[outcome][language], ...item.holders.map(({ name }) => name)].join(" ")).includes(normalizedQuery),
  );
  const selected = visible.find(({ item }) => item.id === selectedId) ?? visible[0];
  const counts = {
    all: entries.length,
    review: entries.filter(({ findings }) => findings.some(({ outcome }) => outcome === "review")).length,
    cancellation: entries.filter(({ findings }) => findings.some(({ outcome }) => outcome === "cancellation")).length,
    none: entries.filter(({ outcome }) => outcome === "none").length,
  };

  function runReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validReviewDate(draftDate)) return;
    setDate(draftDate);
    setRunNumber((number) => number + 1);
  }

  function openCase(id: string) {
    setSelectedId(id);
    setDate(REVIEW_DATE);
    setDraftDate(REVIEW_DATE);
    setQuery("");
    setFilter("all");
    setView("workbench");
  }

  return <div className="app-shell">
    <a href="#main" className="skip-link">{tr ? "İçeriğe geç" : "Skip to content"}</a>
    <header className="topbar">
      <div className="topbar-inner">
        <button className="brand" type="button" onClick={() => setView("workbench")} aria-label="RegistrAI">
          <span className="brand-mark"><Mark size={22} /></span><span>Registr<span className="brand-ai">AI</span></span>
        </button>
        <nav aria-label={tr ? "Gezinme" : "Main navigation"} className="main-nav">
          <button type="button" aria-current={view === "workbench" ? "page" : undefined} onClick={() => setView("workbench")}>
            <LayoutList size={16} aria-hidden />{tr ? "İnceleme" : "Workbench"}
          </button>
          <button type="button" aria-current={view === "evaluation" ? "page" : undefined} onClick={() => setView("evaluation")}>
            <ClipboardCheck size={16} aria-hidden />{tr ? "Değerlendirme" : "Evaluation"}
          </button>
        </nav>
        <div className="language" role="group" aria-label={tr ? "Dil" : "Language"}>
          <Globe2 size={15} aria-hidden />
          <button type="button" lang="en" aria-label="English" aria-pressed={!tr} onClick={() => setLanguage("en")}>EN</button>
          <button type="button" lang="tr" aria-label="Türkçe" aria-pressed={tr} onClick={() => setLanguage("tr")}>TR</button>
        </div>
      </div>
    </header>
    <main className="main" id="main">
      {view === "workbench" ? <>
        <div className="hero">
          <div>
            <p className="eyebrow"><span />{tr ? "Türkiye · Kurgusal sicil" : "Türkiye · Simulated registry"}</p>
            <h1>{tr ? "Tapu sicili incelemesi" : "Land registry review"}</h1>
            <p className="hero-description">{tr ? "Hukuki değerini yitirmiş olabilecek kayıtları tara ve dayanaklarını incele."
              : "Screen registry entries for potential loss of legal effect and inspect the evidence behind each finding."}</p>
          </div>
          <form className="review-controls" onSubmit={runReview}>
            <label htmlFor="review-date" className="micro-label">{tr ? "İnceleme tarihi" : "Review as of"}</label>
            <div>
              <input id="review-date" type="date" required min={MIN_REVIEW_DATE} max={MAX_REVIEW_DATE}
                value={draftDate} onChange={(event) => setDraftDate(event.target.value)} />
              <button type="submit" className="primary-button">{tr ? "Taramayı çalıştır" : "Run review"}<ArrowRight size={17} aria-hidden /></button>
            </div>
          </form>
        </div>
        <div className="snapshot-caption">
          <span><CalendarDays size={15} aria-hidden /><time dateTime={date}>{formatDate(date, language)}</time></span>
          <span>{tr ? "Bir vaka birden fazla bildirim içerebilir." : "A case can contain more than one alert."}</span>
        </div>
        <div className="stats" aria-label={tr ? "Sonuca göre filtrele" : "Filter by outcome"}>
          {filterKeys.map((key) => {
            const Icon = key === "all" ? ListFilter : outcomeIcons[key];
            const label = key === "all" ? (tr ? "Tüm vakalar" : "All cases") : outcomes[key][language];
            return <button key={key} type="button" aria-pressed={filter === key}
              className={`stat stat-${key}`} onClick={() => setFilter(key)}>
              <span className="stat-icon"><Icon size={17} aria-hidden /></span>
              <span><strong>{counts[key]}</strong><small>{label}</small></span>
              {filter === key && <Check className="stat-check" size={15} aria-hidden />}
            </button>;
          })}
        </div>
        <span className="sr-only" role="status" key={runNumber}>{runNumber > 0 &&
          (tr ? `Tarama tamamlandı. ${entries.length} vaka değerlendirildi.` : `Review complete. ${entries.length} cases evaluated.`)}</span>
        <div className="workbench">
          <aside className="case-list" aria-labelledby="case-list-title">
            <div className="list-header">
              <div><h2 id="case-list-title">{tr ? "Vaka dosyaları" : "Case files"}</h2><span>{visible.length} / {entries.length}</span></div>
              <label className="search"><Search size={16} aria-hidden />
                <input type="search" aria-label={tr ? "Vakalarda ara" : "Search cases"} placeholder={tr ? "Vakalarda ara" : "Search cases"}
                  value={query} onChange={(event) => setQuery(event.target.value)} />
              </label>
            </div>
            <ul>{visible.map(({ item, outcome, findings }) => <li key={item.id}>
              <button type="button" className="case-row" aria-current={item.id === selected?.item.id ? "true" : undefined}
                onClick={() => setSelectedId(item.id)}>
                <span className="case-row-content">
                  <span className="case-row-meta">{item.id} <span>·</span> {item.type[language]}</span>
                  <strong>{item.title[language]}</strong>
                  <span className="case-row-state"><span className={`dot dot-${outcome}`} />{findings.length > 1
                    ? (tr ? `${findings.length} bulgu` : `${findings.length} findings`) : outcomes[outcome][language]}</span>
                </span>
                <ChevronRight size={15} aria-hidden />
              </button>
            </li>)}</ul>
            {visible.length === 0 && <p className="empty-list">{tr ? "Aramana uyan vaka yok." : "No matching cases."}</p>}
          </aside>
          {selected ? <CaseDetail key={selected.item.id} item={selected.item} findings={selected.findings} date={date} language={language} />
            : <div className="empty-detail"><Search size={23} aria-hidden />
              <h2>{tr ? "Vaka bulunamadı" : "No cases found"}</h2>
              <button className="secondary-button" type="button" onClick={() => { setQuery(""); setFilter("all"); }}>
                {tr ? "Filtreleri temizle" : "Clear filters"}
              </button>
            </div>}
        </div>
      </> : <Evaluation language={language} openCase={openCase} />}
    </main>
    <footer className="footer"><span><Mark size={16} />RegistrAI</span>
      <p>{tr ? "Kurgusal kayıtlarla karar desteği. Sicil işlemi yetkili memura aittir."
        : "Decision support with synthetic records. The authorised registrar makes any registry decision."}</p>
    </footer>
  </div>;
}
