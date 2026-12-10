import { strict as assert } from "node:assert";
import { test } from "node:test";
import { cases } from "../lib/cases";
import { findingSummary } from "../lib/copy";
import { getAIResults, reviewTasks } from "../lib/document-review";
import { evaluateFixtures } from "../lib/evaluation";
import { addCalendarMonths, evaluateCase, registryEvents, REVIEW_DATE, validReviewDate, type RegistryCase } from "../lib/registry";

function getCase(id: string): RegistryCase {
  const item = cases.find((entry) => entry.id === id);
  assert.ok(item);
  return item;
}

test("all reference cases match their expected outcomes and scopes", () => {
  for (const row of evaluateFixtures()) {
    assert.equal(row.matches, true, row.item.id);
    assert.equal(row.falseCancellations, 0, row.item.id);
  }
});

test("case files use distinct people, dates, record numbers and evidence", () => {
  for (const language of ["en", "tr"] as const) {
    const values = cases.flatMap((item) => [...new Set([
      item.id, item.parcel, item.journal, item.registeredOn,
      ...item.owner[language].split(" · ").map((name) => name.replace(/ \(½\)$/, "")),
      ...item.holders.flatMap(({ name, id }) => [name[language], id]),
      ...item.evidence.map(({ id }) => id),
      ...registryEvents(item).map(({ on }) => on),
    ])]);
    assert.equal(new Set(values).size, values.length);
  }
});

test("the sole usufruct holder’s death produces a single cancellation alert", () => {
  const item = getCase("RA-04");
  const [finding, ...others] = evaluateCase(item, REVIEW_DATE);
  assert.equal(item.holders.length, 1);
  assert.equal(finding.outcome, "cancellation");
  assert.deepEqual(finding.target?.name, { en: "Alice Taylor", tr: "Ayşe Kaya" });
  assert.deepEqual(others, []);
  assert.deepEqual(finding.event, registryEvents(item)[0]);
  assert.equal(evaluateCase(item, "2026-06-14")[0].reason, "noDeathEvent");
});

test("the verified term expiry event triggers cancellation after its recorded final day", () => {
  const item = getCase("RA-05");
  const [event] = registryEvents(item);
  assert.deepEqual(event, { type: "term-ended", on: "2025-03-13", lastDay: "2025-03-12" });
  assert.equal(evaluateCase(item, "2020-03-11")[0].reason, "notRegistered");
  assert.equal(evaluateCase(item, "2025-03-12")[0].outcome, "none");
  const [finding] = evaluateCase(item, "2025-03-13");
  assert.equal(finding.outcome, "cancellation");
  assert.deepEqual(finding.event, event);
  assert.equal(evaluateCase(getCase("RA-06"), "2030-09-25")[0].outcome, "cancellation");
  assert.deepEqual(registryEvents(getCase("RA-07")), []);
});

test("a verified complete filing history is necessary once the deadline passes", () => {
  assert.equal(addCalendarMonths("2026-03-31", 6), "2026-09-30");
  assert.equal(addCalendarMonths("2023-08-31", 6), "2024-02-29");
  assert.equal(evaluateCase(getCase("RA-10"), "2026-09-30")[0].outcome, "none");
  assert.equal(evaluateCase(getCase("RA-10"), "2026-10-01")[0].outcome, "cancellation");
  assert.equal(evaluateCase(getCase("RA-11"), "2026-10-01")[0].outcome, "review");
  const [timely] = evaluateCase(getCase("RA-12"), "2026-11-15");
  assert.equal(timely.outcome, "none");
  assert.equal(timely.reason, "timelyFiling");
});

test("a different sole owner and a matching beneficiary who owns only a share give no alert", () => {
  const item = getCase("RA-08");
  const differentOwner: RegistryCase = {
    ...item,
    checks: [{ rule: "ownership", acquisitionOn: "2025-09-20", title: { form: "sole", ownerIds: ["P-051"] } }],
  };
  assert.equal(evaluateCase(differentOwner, REVIEW_DATE)[0].reason, "soleOwnerDiffers");
  const shared = getCase("RA-09");
  const [finding] = evaluateCase(shared, REVIEW_DATE);
  assert.equal(finding.outcome, "none");
  assert.equal(finding.reason, "sharedOwnership");
  assert.match(findingSummary(finding, shared.type, "en"), /Henry Scott.*1\/2 share.*27 January 2026.*no alert was issued/);
  assert.match(findingSummary(finding, shared.type, "tr"), /Cem Tan.*27 Ocak 2026.*1\/2 payını edindi.*bildirim oluşmadı/);
});

test("both document views highlight a clause and the recordings bind to the retained source", () => {
  assert.equal(getAIResults().length, reviewTasks.length);
  for (const { evidence } of reviewTasks) {
    assert.ok(evidence.quote);
    assert.ok(evidence.original.includes(evidence.quote.tr));
    assert.ok(evidence.translation.includes(evidence.quote.en));
  }
});

test("review dates reject non-calendar values", () => {
  assert.equal(validReviewDate("2025-02-29"), false);
  assert.equal(validReviewDate("2024-02-29"), true);
  assert.throws(() => evaluateCase(getCase("RA-01"), "bad date"), /Invalid registry review date/);
});
