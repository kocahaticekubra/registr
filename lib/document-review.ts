import { cases } from "./cases";
import { text, type Evidence } from "./registry";
import recorded from "../data/document-review.json";

export const classifications = {
  explicitExclusion: text("Explicit inheritance exclusion", "İntikal açıkça dışlanıyor"),
  transferOnly: text("Restriction on third-party transfer", "Üçüncü kişilere devir kısıtlaması"),
  purposeOnly: text("Personal use only", "Yalnızca şahsi kullanım amacı"),
  qualifyingDocument: text("Qualifying court document", "Aranan mahkeme belgesi"),
  unclear: text("Unclear from the document", "Belgeden anlaşılamıyor"),
};
export type Classification = keyof typeof classifications;
export type ModelResult = { caseId: string; source: string; classification: Classification; quote: string };
export type ModelRun = { model: string; promptVersion: string; results: ModelResult[] };
export const documentRun: ModelRun | null = recorded.run as ModelRun | null;

const rubric: Record<string, Classification> = {
  "RA-01": "transferOnly",
  "RA-02": "explicitExclusion",
  "RA-03": "purposeOnly",
  "RA-12": "qualifyingDocument",
};

export const reviewTasks = Object.entries(rubric).map(([caseId, expected]) => {
  const item = cases.find((entry) => entry.id === caseId);
  const evidence = item?.evidence.find((document) => document.quote);
  if (!item || !evidence?.quote) throw new Error(`Missing document review fixture for ${caseId}`);
  return { item, evidence, expected, expectedQuote: evidence.quote.tr };
});

export function getRecordedResult(caseId: string, evidence: Evidence) {
  return documentRun?.results.find((result) => result.caseId === caseId && result.source === evidence.original);
}

export function getAIResults() {
  return reviewTasks.flatMap(({ item, evidence, expected, expectedQuote }) => {
    const result = getRecordedResult(item.id, evidence);
    if (!result) return [];
    return [{
      item, expected, result,
      labelMatches: result.classification === expected,
      quoteMatches: result.quote === expectedQuote,
      quoteInSource: result.quote.length > 0 && evidence.original.includes(result.quote),
    }];
  });
}
