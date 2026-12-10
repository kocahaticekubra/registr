import { cases, expectedFindings } from "./cases";
import { evaluateCase, REVIEW_DATE } from "./registry";

export function evaluateFixtures() {
  return cases.map((item) => {
    const expected = expectedFindings[item.id];
    const findings = evaluateCase(item, REVIEW_DATE);
    const signature = (outcome: string, targetId?: string) => `${outcome}:${targetId ?? "entry"}`;
    const expectedKeys = expected.map(({ outcome, targetId }) => signature(outcome, targetId)).sort();
    const actualKeys = findings.map(({ outcome, target }) => signature(outcome, target?.id)).sort();
    return {
      item,
      expected,
      findings,
      matches: JSON.stringify(expectedKeys) === JSON.stringify(actualKeys),
      falseCancellations: findings.filter(({ outcome, target }) =>
        outcome === "cancellation" && !expectedKeys.includes(signature(outcome, target?.id))
      ).length,
    };
  });
}
