// node scripts/grants-match.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { matchGrant } from "../lib/grants/match.ts";

const grants = JSON.parse(readFileSync(new URL("../api/grants/data.json", import.meta.url)));
const run = (id, profile) => matchGrant(grants.find((g) => g.id === id), profile);
const PRIA = "pria-konkurentsivoime-investeering";
const ardu = { who: "vke", county: "Harju maakond", kov: "Kose vald", settlement: "Ardu alevik", age: 5, employees: 6, revenue: 200000 };

// Kasutaja näide: Ardu metsandusettevõte ei sobi tegevusala tõttu.
assert.equal(run(PRIA, { ...ardu, sector: "forest" }).verdict, "ei sobi");
assert.match(run(PRIA, { ...ardu, sector: "forest" }).reasons.join(), /metsandus/);
assert.equal(run(PRIA, { ...ardu, sector: "industry" }).verdict, "sobib");
assert.equal(run(PRIA, { ...ardu, sector: "industry", kov: "Rae vald" }).verdict, "ei sobi");
assert.equal(run(PRIA, { ...ardu, sector: "industry", revenue: undefined }).verdict, "täpsusta");
assert.equal(run(PRIA, { who: "vke" }).verdict, "täpsusta"); // midagi ei oletata
assert.equal(run("rtk-kagu-eesti-ettevotlus-2021-2027", { ...ardu }).verdict, "ei sobi");
const ky = { who: "ky", county: "Harju maakond", kov: "Kose vald", parking: 24, newPermit: false };
assert.equal(run("kik-elektriauto-laadimistaristu", ky).verdict, "sobib");
assert.equal(run("kik-elektriauto-laadimistaristu", { ...ky, parking: 6 }).verdict, "ei sobi");
assert.equal(run("kik-elektriauto-laadimistaristu", { ...ky, kov: "Tallinn" }).verdict, "ei sobi");
assert.equal(run(PRIA, ky).verdict, "ei sobi"); // vale taotleja
for (const g of grants) assert.ok(run(g.id, { who: g.target_segment === "ky" ? "ky" : "vke" }).verdict, g.id);
console.log("OK");
