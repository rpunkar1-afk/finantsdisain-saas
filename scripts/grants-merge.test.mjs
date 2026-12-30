// node scripts/grants-merge.test.mjs
import assert from "node:assert/strict";
import { splitUpdate } from "./grants-merge.mjs";
import { shownStatus } from "../lib/grants/status.ts";

const g = (id, extra) => ({ id, source_url: "u/" + id, status: "open", own_contribution: "30%", last_verified: "2026-01-01", ...extra });
const current = [g("sama"), g("muutus"), g("viga")];
const { safe, proposed, changed } = splitUpdate(current, [
  { id: "sama", status: "open", last_verified: "2026-02-01" },
  { id: "muutus", status: "closed", last_verified: "2026-02-01" },
  null,
]);
assert.equal(safe[0].last_verified, "2026-02-01"); // muutusteta: kuupäev kohe
assert.deepEqual(safe[1], current[1]); // muutusega: ootab PR-i
assert.equal(safe[2].last_verified, "2026-01-01"); // kontrollimata: vana kuupäev
assert.equal(proposed[1].status, "closed");
assert.equal(proposed[1].own_contribution, "30%");
assert.deepEqual(changed.map((c) => c.keys), [["status"]]);

const now = new Date("2026-03-01");
assert.equal(shownStatus({ status: "open", round_opens: null, round_closes: null, last_verified: "" }, now), "vajab kontrolli");
assert.equal(shownStatus({ status: "open", round_opens: null, round_closes: null, last_verified: "2026-02-20" }, now), "avatud");
assert.equal(shownStatus({ status: "open", round_opens: null, round_closes: null, last_verified: "2026-02-01" }, now), "vajab kontrolli");
assert.equal(shownStatus({ status: "open", round_opens: null, round_closes: "2026-02-28", last_verified: "2026-02-20" }, now), "suletud");
console.log("OK");
