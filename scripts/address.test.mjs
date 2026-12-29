// node scripts/address.test.mjs  (vajab käivitatud npm run dev)
import assert from "node:assert/strict";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const search = async (q) => (await (await fetch(`${BASE}/api/address?q=${encodeURIComponent(q)}`)).json()).places.map((p) => p.label);

for (const q of ["Ardu", "ardu alevus", "ardu alevikus", "Kose vallas, ardu alevus", "Kose vallas Ardu", "Ardu alevik, Kose vald", "Ardu, Tallinna mnt 1"]) {
  const found = await search(q);
  assert.ok(found.includes("Ardu alevik, Kose vald, Harju maakond"), `${q}: ${found.join(" | ") || "tühi"}`);
  console.log("OK", q);
}
