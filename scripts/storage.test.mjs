// Käivita: node --test scripts/storage.test.mjs (server: npm start, vaikimisi http://127.0.0.1:3000)
// Kontrollib, et pangaandmeid ei saa ID järgi pärida ja raportilink töötab.
import assert from "node:assert/strict";
import { test } from "node:test";

const BASE = process.env.TARGET_URL || "http://127.0.0.1:3000";
const ID = "3f0c1b5e-8d1a-4c55-9b6e-2f6d1c7a9e10";

test("pangaväljavõtet ega profiili ei saa pärida", async () => {
  for (const p of ["parse-statement", "normalize"]) {
    const r = await fetch(`${BASE}/api/${p}?blob_id=${ID}`);
    assert.equal(r.status, 405, p);
  }
});

test("normalize ei anna salvestise ID-d", async () => {
  const r = await fetch(`${BASE}/api/normalize`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      bank: "seb", account_number: null, currency: "EUR", period_start: null, period_end: null, warnings: [],
      transactions: [{ date: "2026-01-05", amount: 100, description: "Test", balance: 100 }],
    }),
  });
  assert.equal(r.status, 200);
  assert.ok(!("profile_blob_id" in (await r.json())));
});

test("tundmatu või vigane raporti ID annab 404", async () => {
  for (const id of [ID, "..%2F..%2Fpackage", "abc"]) {
    assert.equal((await fetch(`${BASE}/api/report?id=${id}`)).status, 404, id);
  }
});

test("raport salvestub ja avaneb lingiga", async () => {
  const input = {
    profile: { entity_name: "Test OÜ", segment: "vke", period_analyzed: "2026" },
    scoringResult: { score: 70, risk_level: "keskmine", strengths: [], weaknesses: [], breakdown: [] },
    actionPlan: [], matchedGrants: [],
  };
  const r = await fetch(`${BASE}/api/report`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input),
  });
  assert.equal(r.status, 200);
  const { report_id } = await r.json();
  assert.ok(report_id, "raport ei salvestunud");
  const saved = await fetch(`${BASE}/api/report?id=${report_id}`);
  assert.equal(saved.status, 200);
  assert.equal((await saved.json()).profile.entity_name, "Test OÜ");
});
