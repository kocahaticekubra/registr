"use client";

import {
  ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check, ChevronDown, ChevronRight,
  ClipboardCheck, FileText, Globe2, LayoutList, ListFilter, ScanLine, Search,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { cases } from "../lib/cases";
import { eventLabels, findingSummary, formatDate, outcomes } from "../lib/copy";
import { classifications, documentRun, getRecordedResult, reviewTasks } from "../lib/document-review";
import { legalBasis } from "../lib/legal-basis";
import {
  caseOutcome, evaluateCase, MAX_REVIEW_DATE, MIN_REVIEW_DATE, registryEvents, REVIEW_DATE, validReviewDate,
  type Evidence, type Finding, type Language, type RegistryCase,
} from "../lib/registry";
import { Evaluation } from "./evaluation";
import { Badge, outcomeIcons } from "./ui";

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

function QuotedText({ content, quote }: { content: string; quote?: string }) {
  const index = quote ? content.indexOf(quote) : -1;
  if (!quote || index < 0) return content;
  return <>{content.slice(0, index)}<mark>{quote}</mark>{content.slice(index + quote.length)}</>;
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
      <blockquote><QuotedText content={tr ? evidence.original : evidence.translation} quote={evidence.quote?.[language]} /></blockquote>
      {model && <div className={`model-note${labelMismatch ? " model-note-mismatch" : ""}`}>
        <span className="model-note-title"><ScanLine size={15} aria-hidden />{tr ? "Kaydedilmiş model çıktısı" : "Recorded model output"}</span>
        <strong>{classifications[model.classification][language]}</strong>
        {labelMismatch && <p className="model-review-flag">
          {tr ? "Model sınıfı referans değerlendirmeden farklı." : "The model label differs from the reference assessment."}
        </p>}
        {verifiedQuote && verifiedQuote === evidence.quote?.tr
          ? <p>{tr ? "Alıntı, işaretlenen kaynak cümlesiyle eşleşiyor." : "The model identified the highlighted clause."}</p>
          : verifiedQuote
            ? tr ? <q>{verifiedQuote}</q> : <p>The model’s quotation was verified against the source.</p>
            : <p>{tr ? "Model alıntısı kaynak metinde doğrulanamadı." : "The model’s quotation could not be verified in the source."}</p>}
        <small>{documentRun?.model} · {tr ? "Belge inceleme desteği" : "Document review support"}</small>
      </div>}
    </div>
  </details>;
}

function Findings({ findings, entryType, language }: { findings: Finding[]; entryType: RegistryCase["type"]; language: Language }) {
  return <div className="findings">
    {findings.map((finding) => <div className={`finding finding-${finding.outcome}`}
      key={`${finding.rule}-${finding.reason}-${finding.target?.id ?? "entry"}`}>
      <div className="finding-heading">
        <Badge outcome={finding.outcome} language={language} />
        {findings.length > 1 && finding.target && <strong className="finding-person">{finding.target.name[language]}</strong>}
      </div>
      <p>{findingSummary(finding, entryType, language)}</p>
    </div>)}
  </div>;
}

function Events({ item, findings, date, language }: {
  item: RegistryCase; findings: Finding[]; date: string; language: Language;
}) {
  const tr = language === "tr";
  const events = date < item.registeredOn ? [] : registryEvents(item).filter((event) => event.on <= date || "lastDay" in event);

  return <section className="case-section case-events" aria-labelledby="events-heading">
    <h3 id="events-heading" className="detail-section-title"><CalendarDays size={17} aria-hidden />{tr ? "Olaylar" : "Events"}</h3>
    {events.length === 0 ? <p className="no-events">
      {tr ? "Bu inceleme tarihi itibarıyla doğrulanmış tetikleyici olay bulunmuyor."
        : "No verified triggering event as of the review date."}
    </p> : <ul className="events-list">{events.map((event) => {
      const occurred = event.on <= date;
      const triggered = findings.some(({ event: source, outcome }) => outcome !== "none" &&
        source?.type === event.type && source.on === event.on &&
        (!("person" in event) || ("person" in source && source.person.id === event.person.id)));
      return <li key={`${event.type}-${event.on}-${"person" in event ? event.person.id : "entry"}`}
        data-event-state={triggered ? "triggered" : occurred ? "recorded" : "scheduled"}>
        <div>
          <strong>{eventLabels[event.type][language]}</strong>
          {"person" in event && <span>{event.person.name[language]}</span>}
          {"lastDay" in event && <span>{tr ? "Son gün" : "Last day"} · <time dateTime={event.lastDay}>{formatDate(event.lastDay, language)}</time></span>}
        </div>
        <div className="event-status">
          <time dateTime={event.on}>{formatDate(event.on, language)}</time>
          <small>{triggered ? (tr ? "Bildirimi tetikledi" : "Triggered an alert") : occurred
            ? (tr ? "Gerçekleşti" : "Occurred") : (tr ? "Bekleniyor" : "Scheduled")}</small>
        </div>
      </li>;
    })}</ul>}
  </section>;
}

function CaseDetail({ item, findings, date, language }: {
  item: RegistryCase; findings: Finding[]; date: string; language: Language;
}) {
  const tr = language === "tr";
  const sources = item.checks.map(legalBasis);
  const provisions = new Map(sources.flatMap(({ provisions }) =>
    provisions.map((provision) => [provision.citation.tr, provision] as const),
  ));
  const documents = item.evidence.filter(({ availableOn }) => !availableOn || availableOn <= date);
  const fields = [
    [tr ? "Ada / parsel" : "Block / parcel", item.parcel],
    [tr ? "Tescil / yevmiye" : "Filed / journal no.", `${formatDate(item.registeredOn, language)} · ${item.journal}`],
    [tr ? "Hak sahibi / lehtar" : "Holder / beneficiary", item.holders.map(({ name }) => name[language]).join(" · ")],
    [tr ? "Senaryodaki malik" : "Scenario owner", item.owner[language]],
  ];

  return <article className="case-detail" aria-labelledby="case-title">
    <div className="case-detail-heading">
      <span className="case-reference">{item.id}</span>
      <h2 id="case-title">{item.type[language]}</h2>
    </div>
    <div className="case-body">
      <Events item={item} findings={findings} date={date} language={language} />
      <section className="case-section" aria-labelledby="result-heading">
        <h3 id="result-heading" className="detail-section-title"><ClipboardCheck size={17} aria-hidden />{tr ? "İnceleme sonucu" : "Review result"}</h3>
        <Findings findings={findings} entryType={item.type} language={language} />
      </section>
      <section className="case-section" aria-labelledby="rule-heading">
        <h3 id="rule-heading" className="detail-section-title"><BookOpen size={17} aria-hidden />{tr ? "Hukuki dayanak" : "Legal basis"}</h3>
        {[...provisions].map(([key, { citation, wording, url }]) => <div className="rule-source" key={key}>
          <h4>{citation[language]}</h4>
          <blockquote>{wording[language]}</blockquote>
          <a href={url} target="_blank" rel="noreferrer">{tr ? "Resmî kaynak" : "Official source"}<ArrowUpRight size={13} aria-hidden /></a>
        </div>)}
        {sources.flatMap(({ note }) => note ? [<p className="rule-note" key={note.tr}>{note[language]}</p>] : [])}
      </section>
      <section className="case-section" aria-labelledby="evidence-heading">
        <h3 id="evidence-heading" className="detail-section-title"><FileText size={17} aria-hidden />{tr ? "Dayanak belgeler" : "Supporting evidence"}</h3>
        <dl className="registry-fields">{fields.map(([label, value]) =>
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>,
        )}</dl>
        {documents.map((evidence, index) =>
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
  const mainRef = useRef<HTMLElement>(null);
  const previousView = useRef(view);
  const tr = language === "tr";

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (previousView.current === view) return;
    previousView.current = view;
    window.scrollTo(0, 0);
    mainRef.current?.querySelector("h1")?.focus({ preventScroll: true });
  }, [view]);

  const entries = cases.map((item) => {
    const findings = evaluateCase(item, date);
    return { item, findings, outcome: caseOutcome(findings) };
  });
  const normalizedQuery = searchable(query.trim());
  const visible = entries.filter(({ item, findings }) =>
    (filter === "all" || findings.some((finding) => finding.outcome === filter)) &&
    searchable([item.id, item.type[language], item.parcel, item.journal, item.owner[language],
      ...findings.map(({ outcome }) => outcomes[outcome][language]), ...item.holders.map(({ name }) => name[language])]
      .join(" ")).includes(normalizedQuery),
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
        <button className="brand" type="button" onClick={() => setView("workbench")} aria-label="registr">
          <span className="brand-mark"><Mark size={22} /></span><span>registr</span>
        </button>
        <nav aria-label={tr ? "Gezinme" : "Main navigation"} className="main-nav">
          <button type="button" aria-current={view === "workbench" ? "page" : undefined} onClick={() => setView("workbench")}>
            <LayoutList size={16} aria-hidden />{tr ? "İnceleme" : "Workbench"}
          </button>
        </nav>
        <div className="language" role="group" aria-label={tr ? "Dil" : "Language"}>
          <Globe2 size={15} aria-hidden />
          <button type="button" aria-label={tr ? "İngilizce" : "English"} aria-pressed={!tr} onClick={() => setLanguage("en")}>EN</button>
          <button type="button" aria-label={tr ? "Türkçe" : "Turkish"} aria-pressed={tr} onClick={() => setLanguage("tr")}>TR</button>
        </div>
      </div>
    </header>
    <main className="main" id="main" ref={mainRef}>
      {view === "workbench" ? <>
        <div className="hero">
          <div>
            <p className="eyebrow"><span />{tr ? "Türkiye · Kurgusal sicil" : "Turkey · Simulated registry"}</p>
            <h1 tabIndex={-1}>{tr ? "Tapu sicili incelemesi" : "Land registry review"}</h1>
            <p className="hero-description">{tr ? "Hukuki değerini yitirmiş olabilecek kayıtları tara ve dayanaklarını incele."
              : "Screen registry entries for potential loss of legal effect and inspect the evidence behind each finding."}</p>
          </div>
          <form className="review-controls" onSubmit={runReview}>
            <label htmlFor="review-date" className="micro-label">{tr ? "İnceleme tarihi" : "Review as of"}</label>
            <div>
              <input id="review-date" type="date" lang={language} required min={MIN_REVIEW_DATE} max={MAX_REVIEW_DATE}
                value={draftDate} onChange={(event) => setDraftDate(event.target.value)} />
              <button type="submit" className="primary-button">{tr ? "Taramayı çalıştır" : "Run review"}<ArrowRight size={17} aria-hidden /></button>
            </div>
          </form>
        </div>
        <div className="snapshot-caption">
          <span><CalendarDays size={15} aria-hidden /><time dateTime={date}>{formatDate(date, language)}</time></span>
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
            <ul>{visible.map(({ item, findings }) => <li key={item.id}>
              <button type="button" className="case-row" aria-current={item.id === selected?.item.id ? "true" : undefined}
                onClick={() => setSelectedId(item.id)}>
                <strong className="case-number">{item.id}</strong>
                <span className="case-statuses">{[...new Set(findings.map(({ outcome }) => outcome))].map((outcome) =>
                  <Badge key={outcome} outcome={outcome} language={language} />,
                )}</span>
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
    <footer className="footer"><span><Mark size={16} />registr</span>
      <p>{tr ? "Kurgusal kayıtlarla karar desteği. Sicil işlemi yetkili memura aittir."
        : "Decision support with synthetic records. The authorised registrar makes any registry decision."}</p>
      {view === "workbench"
        ? <button className="footer-button" type="button" onClick={() => setView("evaluation")}>
            {tr ? "Nasıl test edildi?" : "How it was tested"}
          </button>
        : <button className="footer-button" type="button" onClick={() => setView("workbench")}>
            {tr ? "İncelemeye dön" : "Back to workbench"}
          </button>}
    </footer>
  </div>;
}
