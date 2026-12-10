export type Language = "en" | "tr";
export type Translation = Record<Language, string>;
export const text = (en: string, tr: string): Translation => ({ en, tr });

export type Outcome = "cancellation" | "review" | "none";
export type Rule = "term" | "death" | "ownership" | "expropriation";
export type EvidenceKind = "deed" | "registry" | "event" | "filing";

export type Person = { id: string; name: Translation };
export type Evidence = {
  id: string;
  title: Translation;
  kind: EvidenceKind;
  original: string;
  translation: string;
  quote?: Translation;
  availableOn?: string;
};

export type SuccessionClause = "excludes-heirs" | "transfer-restriction" | "personal-purpose";
type DeathEventType = "death" | "absence-declaration" | "death-declaration";

export type RegistryEvent =
  | { type: DeathEventType; on: string; person: Person }
  | { type: "term-ended" | "filing-window-ended"; on: string; lastDay: string }
  | { type: "ownership-change"; on: string; beneficiaryShare?: string }
  | { type: "qualifying-filing"; on: string };

export type Check =
  | { rule: "term"; termEvidence: "conflicting" }
  | { rule: "term"; termEvidence: "verified"; term: { endsOn: string } | { monthsFromRegistration: number } }
  | {
      rule: "death";
      right: "usufruct" | "building";
      events: { personId: string; on: string; type?: DeathEventType }[];
      clause?: SuccessionClause;
    }
  | {
      rule: "ownership";
      acquisitionOn: string;
      title: { form: "sole" | "co-owned" | "joint"; ownerIds: string[]; beneficiaryShare?: string } | null;
    }
  | {
      rule: "expropriation";
      filingLog: "verified" | "unavailable" | "conflicting";
      checkedThrough?: string;
      qualifyingFilings: string[];
    };

export type RegistryCase = {
  id: string;
  type: Translation;
  parcel: string;
  journal: string;
  registeredOn: string;
  holders: Person[];
  owner: Translation;
  evidence: Evidence[];
  checks: Check[];
};

export type Reason =
  | "notRegistered" | "termPending" | "termConflict" | "termEnded"
  | "noDeathEvent" | "holderDeath" | "remainingHolder" | "inheritanceExcluded"
  | "ambiguousTransfer" | "purposeOnly" | "deedMissing"
  | "ownershipPending" | "titleMissing" | "soleOwnerMatches" | "soleOwnerDiffers" | "sharedOwnership"
  | "timelyFiling" | "filingWindowOpen" | "filingLogUnverified" | "noTimelyFiling";

export type Finding = {
  rule: Rule;
  outcome: Outcome;
  reason: Reason;
  target?: Person;
  event?: RegistryEvent;
};

export const REVIEW_DATE = "2026-12-08";
export const MIN_REVIEW_DATE = "1900-01-01";
export const MAX_REVIEW_DATE = "2100-12-31";

export function validReviewDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < MIN_REVIEW_DATE || value > MAX_REVIEW_DATE) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function addCalendarMonths(value: string, months: number) {
  const [year, month, day] = value.split("-").map(Number);
  const last = new Date(Date.UTC(year, month - 1 + months + 1, 0));
  return new Date(Date.UTC(last.getUTCFullYear(), last.getUTCMonth(), Math.min(day, last.getUTCDate())))
    .toISOString().slice(0, 10);
}

function dayAfter(value: string) {
  const date = new Date(value + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

function getTermEvent(item: RegistryCase, check: Extract<Check, { rule: "term"; termEvidence: "verified" }>) {
  const lastDay = "endsOn" in check.term
    ? check.term.endsOn
    : addCalendarMonths(item.registeredOn, check.term.monthsFromRegistration);
  return { type: "term-ended" as const, on: dayAfter(lastDay), lastDay };
}

function getDeathEvents(item: RegistryCase, check: Extract<Check, { rule: "death" }>) {
  return check.events.flatMap(({ personId, on, type = "death" }) => {
    const person = item.holders.find(({ id }) => id === personId);
    return person ? [{ type, on, person }] : [];
  });
}

function getFilingEvents(item: RegistryCase, check: Extract<Check, { rule: "expropriation" }>) {
  if (check.filingLog !== "verified") return [];
  return check.qualifyingFilings.filter((on) => on >= item.registeredOn).map((on) => ({ type: "qualifying-filing" as const, on }));
}

function getFilingDeadline(item: RegistryCase) {
  const lastDay = addCalendarMonths(item.registeredOn, 6);
  return { type: "filing-window-ended" as const, lastDay, on: dayAfter(lastDay) };
}

function getOwnershipEvent(check: Extract<Check, { rule: "ownership" }>) {
  return { type: "ownership-change" as const, on: check.acquisitionOn, beneficiaryShare: check.title?.beneficiaryShare };
}

export function registryEvents(item: RegistryCase): RegistryEvent[] {
  return item.checks.flatMap((check): RegistryEvent[] => {
    switch (check.rule) {
      case "term": return check.termEvidence === "verified" ? [getTermEvent(item, check)] : [];
      case "death": return getDeathEvents(item, check);
      case "ownership": return [getOwnershipEvent(check)];
      case "expropriation": return [getFilingDeadline(item), ...getFilingEvents(item, check)];
    }
  }).sort((first, second) => first.on.localeCompare(second.on));
}

function evaluateCheck(item: RegistryCase, check: Check, asOf: string): Finding[] {
  const finding = (outcome: Outcome, reason: Reason, details: Pick<Finding, "event" | "target"> = {}): Finding =>
    ({ rule: check.rule, outcome, reason, ...details });

  if (asOf < item.registeredOn) return [finding("none", "notRegistered")];

  switch (check.rule) {
    case "term": {
      if (check.termEvidence === "conflicting") return [finding("review", "termConflict")];
      const event = getTermEvent(item, check);
      return [asOf >= event.on ? finding("cancellation", "termEnded", { event }) : finding("none", "termPending", { event })];
    }
    case "death": {
      const events = getDeathEvents(item, check).filter((event) => event.on <= asOf);
      const eventFor = (holder: Person) => events.find(({ person }) => person.id === holder.id);
      if (!item.holders.some(eventFor)) return [finding("none", "noDeathEvent")];

      return item.holders.map((holder) => {
        const event = eventFor(holder);
        if (!event) return finding("review", "remainingHolder", { target: holder, event: events[0] });
        const details = { target: holder, event };
        if (check.right === "usufruct") return finding("cancellation", "holderDeath", details);
        switch (check.clause) {
          case "excludes-heirs": return finding("cancellation", "inheritanceExcluded", details);
          case "transfer-restriction": return finding("review", "ambiguousTransfer", details);
          case "personal-purpose": return finding("none", "purposeOnly", details);
          default: return finding("review", "deedMissing", details);
        }
      });
    }
    case "ownership": {
      const target = item.holders[0];
      if (asOf < check.acquisitionOn) return [finding("none", "ownershipPending")];
      if (!check.title || !target || check.title.ownerIds.length === 0 ||
        (check.title.form === "sole" && check.title.ownerIds.length !== 1)) return [finding("review", "titleMissing")];
      const event = getOwnershipEvent(check);
      if (check.title.form !== "sole") return [finding("none", "sharedOwnership", { target, event })];
      return [check.title.ownerIds[0] === target.id
        ? finding("cancellation", "soleOwnerMatches", { target, event })
        : finding("none", "soleOwnerDiffers", { target })];
    }
    case "expropriation": {
      const deadline = getFilingDeadline(item);
      const timelyFiling = getFilingEvents(item, check).find(({ on }) => on < deadline.on && on <= asOf);
      if (timelyFiling) {
        return [finding("none", "timelyFiling", { event: timelyFiling })];
      }
      if (asOf < deadline.on) return [finding("none", "filingWindowOpen", { event: deadline })];
      if (check.filingLog !== "verified" || !check.checkedThrough || check.checkedThrough < deadline.lastDay) {
        return [finding("review", "filingLogUnverified", { event: deadline })];
      }
      return [finding("cancellation", "noTimelyFiling", { event: deadline })];
    }
  }
}

export function evaluateCase(item: RegistryCase, asOf: string): Finding[] {
  if (!validReviewDate(asOf)) throw new Error("Invalid registry review date");
  return item.checks.flatMap((check) => evaluateCheck(item, check, asOf));
}

export function caseOutcome(findings: Finding[]): Outcome {
  if (findings.some((finding) => finding.outcome === "review")) return "review";
  if (findings.some((finding) => finding.outcome === "cancellation")) return "cancellation";
  return "none";
}
