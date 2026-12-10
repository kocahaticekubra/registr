export type Language = "en" | "tr";
export type Translation = Record<Language, string>;
export const text = (en: string, tr: string): Translation => ({ en, tr });

export type Outcome = "cancellation" | "review" | "none";
export type Rule = "term" | "death" | "ownership" | "expropriation";
export type EvidenceKind = "deed" | "registry" | "event" | "filing";

export type Person = { id: string; name: string };
export type Evidence = {
  id: string;
  title: Translation;
  kind: EvidenceKind;
  original: string;
  translation: string;
  quote?: string;
};

export type SuccessionClause = "excludes-heirs" | "transfer-restriction" | "personal-purpose";

export type Check =
  | { rule: "term"; termEvidence: "conflicting" }
  | { rule: "term"; termEvidence: "verified"; term: { endsOn: string } | { monthsFromRegistration: number } }
  | {
      rule: "death";
      right: "usufruct" | "building";
      events: { personId: string; on: string; type?: "death" | "absence-declaration" | "death-declaration" }[];
      clause?: SuccessionClause;
    }
  | {
      rule: "ownership";
      acquisitionOn: string;
      title: { form: "sole" | "co-owned" | "joint"; ownerIds: string[] } | null;
    }
  | {
      rule: "expropriation";
      filingLog: "verified" | "unavailable" | "conflicting";
      checkedThrough?: string;
      qualifyingFilings: string[];
    };

export type RegistryCase = {
  id: string;
  title: Translation;
  type: Translation;
  parcel: string;
  journal: string;
  registeredOn: string;
  holders: Person[];
  owner: string;
  evidence: Evidence[];
  checks: Check[];
  compareWith?: string;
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
  date?: string;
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

function evaluateCheck(item: RegistryCase, check: Check, asOf: string): Finding[] {
  const finding = (outcome: Outcome, reason: Reason, details: Pick<Finding, "date" | "target"> = {}): Finding =>
    ({ rule: check.rule, outcome, reason, ...details });

  if (asOf < item.registeredOn) return [finding("none", "notRegistered", { date: item.registeredOn })];

  switch (check.rule) {
    case "term": {
      if (check.termEvidence === "conflicting") return [finding("review", "termConflict")];
      const expiresOn = "endsOn" in check.term
        ? check.term.endsOn
        : addCalendarMonths(item.registeredOn, check.term.monthsFromRegistration);
      return [asOf > expiresOn
        ? finding("cancellation", "termEnded", { date: expiresOn })
        : finding("none", "termPending", { date: expiresOn })];
    }
    case "death": {
      const events = check.events.filter((event) => event.on <= asOf);
      const eventFor = (holder: Person) => events.find((event) => event.personId === holder.id);
      if (!item.holders.some(eventFor)) return [finding("none", "noDeathEvent")];

      return item.holders.map((holder) => {
        const event = eventFor(holder);
        if (!event) return finding("review", "remainingHolder", { target: holder });
        const details = { target: holder, date: event.on };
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
      if (asOf < check.acquisitionOn) return [finding("none", "ownershipPending", { date: check.acquisitionOn })];
      if (!check.title || !target || check.title.ownerIds.length === 0 ||
        (check.title.form === "sole" && check.title.ownerIds.length !== 1)) return [finding("review", "titleMissing")];
      if (check.title.form !== "sole") return [finding("none", "sharedOwnership", { target })];
      return [check.title.ownerIds[0] === target.id
        ? finding("cancellation", "soleOwnerMatches", { target, date: check.acquisitionOn })
        : finding("none", "soleOwnerDiffers", { target })];
    }
    case "expropriation": {
      const deadline = addCalendarMonths(item.registeredOn, 6);
      if (check.filingLog === "verified" &&
        check.qualifyingFilings.some((date) => date >= item.registeredOn && date <= deadline && date <= asOf)) {
        return [finding("none", "timelyFiling", { date: deadline })];
      }
      if (asOf <= deadline) return [finding("none", "filingWindowOpen", { date: deadline })];
      if (check.filingLog !== "verified" || !check.checkedThrough || check.checkedThrough < deadline) {
        return [finding("review", "filingLogUnverified", { date: deadline })];
      }
      return [finding("cancellation", "noTimelyFiling", { date: deadline })];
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
