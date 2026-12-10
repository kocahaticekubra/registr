import { strict as assert } from "node:assert";
import { test } from "node:test";
import { cases } from "../lib/cases";
import { evaluateFixtures } from "../lib/evaluation";
import { addCalendarMonths, evaluateCase, REVIEW_DATE, validReviewDate, type RegistryCase } from "../lib/registry";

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

test("joint usufruct produces individual findings for Ayşe and Mehmet", () => {
  const item = getCase("RA-04");
  const findings = evaluateCase(item, REVIEW_DATE);
  assert.deepEqual(findings.map(({ outcome, target }) => [outcome, target?.name]), [
    ["cancellation", "Ayşe Kaya"],
    ["review", "Mehmet Yılmaz"],
  ]);
  assert.equal(evaluateCase(item, "2026-06-14")[0].reason, "noDeathEvent");
});

test("a verified term stays active on its recorded final day", () => {
  const item = getCase("RA-05");
  assert.equal(evaluateCase(item, "2020-11-30")[0].reason, "notRegistered");
  assert.equal(evaluateCase(item, "2025-12-01")[0].outcome, "none");
  assert.equal(evaluateCase(item, "2025-12-02")[0].outcome, "cancellation");
  assert.equal(evaluateCase(getCase("RA-06"), "2030-12-02")[0].outcome, "cancellation");
});

test("a verified complete filing history is necessary once the deadline passes", () => {
  assert.equal(addCalendarMonths("2026-03-31", 6), "2026-09-30");
  assert.equal(addCalendarMonths("2023-08-31", 6), "2024-02-29");
  assert.equal(evaluateCase(getCase("RA-10"), "2026-09-30")[0].outcome, "none");
  assert.equal(evaluateCase(getCase("RA-10"), "2026-10-01")[0].outcome, "cancellation");
  assert.equal(evaluateCase(getCase("RA-11"), "2026-10-01")[0].outcome, "review");
  assert.equal(evaluateCase(getCase("RA-12"), "2026-10-01")[0].outcome, "none");
});

test("a different sole owner and a matching beneficiary who owns only a share give no alert", () => {
  const item = getCase("RA-08");
  const differentOwner: RegistryCase = {
    ...item,
    checks: [{ rule: "ownership", acquisitionOn: "2025-09-20", title: { form: "sole", ownerIds: ["P-051"] } }],
  };
  assert.equal(evaluateCase(differentOwner, REVIEW_DATE)[0].reason, "soleOwnerDiffers");
  assert.equal(evaluateCase(getCase("RA-09"), REVIEW_DATE)[0].reason, "sharedOwnership");
});

test("review dates reject non-calendar values", () => {
  assert.equal(validReviewDate("2025-02-29"), false);
  assert.equal(validReviewDate("2024-02-29"), true);
  assert.throws(() => evaluateCase(getCase("RA-01"), "bad date"), /Invalid registry review date/);
});
