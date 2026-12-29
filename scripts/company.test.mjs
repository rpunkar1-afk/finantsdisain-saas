// node scripts/company.test.mjs  (väljamõeldud read EMTA faili kujul)
import assert from "node:assert/strict";
import { parseLine, toCompany } from "../lib/company/emta.ts";

const row = (year, turnover, employees) =>
  parseLine(`10.10.2026,12345678,"Näidis, OÜ",Company,Harju ( Kose vald ),"AGRICULTURE, FORESTRY AND FISHING",${year},,,,,,,,,${turnover},${employees}`);
const c = toCompany([row(2026, "10,20,30,", "5,6,7,"), row(2025, "100,200,300,400", "4,4,4,4")]);
assert.equal(c.name, "Näidis, OÜ");
assert.equal(c.county, "Harju maakond");
assert.equal(c.kov, "Kose vald");
assert.equal(c.sector, "forest");
assert.equal(c.employees, 7);
assert.deepEqual(c.turnover, { year: 2025, amount: 1000, quarters: 4 });
assert.equal(toCompany([]), null);
console.log("OK");
