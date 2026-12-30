// Viis näidisvestlust päris vestlusloogika ja kohaliku serveriga.
// Käivita: npm run dev (teises aknas), siis: node scripts/chat/conversations.mjs
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { display, nextQuestion, parse, questions, resolveResult } from "../../lib/chat/flow.ts";
import { shownStatus } from "../../lib/grants/status.ts";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const call = async (url, body) => {
  const res = await fetch(BASE + url, body === undefined ? undefined : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`${url} ${res.status} ${await res.text()}`);
  return res.json();
};

// Iga rida: mida kasutaja kirjutab. { muuda: id } tähendab vajutust "Muuda" juures.
const SCENARIOS = [
  ["1. Väike ettevõte", ["Mul on väike OÜ ja tahan laenu", "Ei ole", "1–3 aastat", "kasvab", "Korras, viiviseid pole", "1,4", "40"]],
  ["2. Maksuvõlaga ettevõte", ["Ettevõtte rahastus", "jah", "2 500", "Üle 3 aasta", "kõigub mõõdukalt", "Korras, väikesed viivised", "ma ei tea", "12 tuhat", "10000", "ei tea", "1500", "5000"]],
  ["3. KÜ renoveerimine", ["meie ühistu katus vajab remonti", "jah, üle poole", "4%", "0,8", "E", "ei"]],
  ["4. Toetuse otsija", ["otsin toetust", "ettevõttele"]],
  ["5. Segane kasutaja", ["eee ma ei tea", "mis mõttes", "meil on firma", "raha on otsas", "ei", "1–3 aastat", "nii ja naa", "Kõigub palju ja väheneb", "Ebaühtlane, viivistega", "umbes palju", "1 või 2", "0,9", "70", { muuda: "tax" }, "jah", "800"]],
];

let out = "# Peetri näidisvestlused\n\nKoostatud skriptiga `scripts/chat/conversations.mjs` päris vestlusloogikaga. Ettevõtted ja arvud on väljamõeldud.\n";

for (const [name, inputs] of SCENARIOS) {
  const answers = {};
  let editing = null;
  const asked = [];
  out += `\n## ${name}\n\n`;
  for (const input of inputs) {
    if (typeof input === "object") {
      editing = input.muuda;
      out += `*(Kasutaja vajutab „Muuda“ vastuse „${questions(answers).find((q) => q.id === editing).label}“ juures.)*\n\n`;
      continue;
    }
    const q = questions(answers).find((x) => x.id === editing) ?? nextQuestion(answers);
    assert.ok(q, `${name}: küsimused said otsa enne sisendit "${input}"`);
    const buttons = [...(q.options?.map((o) => o.label) ?? []), ...(q.unknown ? [q.unknown] : [])];
    out += `**Peeter:** ${q.text}${buttons.length ? `  \n_Nupud: ${buttons.join(" · ")}_` : ""}\n\n**Kasutaja:** ${input}\n\n`;
    const parsed = parse(q, input);
    if (parsed.error) {
      out += `**Peeter:** ${parsed.error}\n\n`;
      continue;
    }
    if (!editing) {
      assert.ok(!asked.includes(q.id), `${name}: sama küsimus kaks korda (${q.id})`);
      asked.push(q.id);
    }
    answers[q.id] = parsed.value;
    editing = null;
  }
  assert.equal(nextQuestion(answers), null, `${name}: vestlus jäi pooleli`);
  const r = await resolveResult(answers, call, shownStatus);
  out += `**Tulemus: ${r.title}**${r.score === undefined ? "" : ` · skoor ${r.score}/100, ${r.risk} risk`}\n\n${r.text}\n\n`;
  out += r.steps.map((s) => `- ${s}`).join("\n") + "\n\n";
  out += `Kogutud: ${questions(answers).map((q) => `${q.label}: ${display(q, answers[q.id])}`).join("; ")}\n`;
  console.log(`OK ${name}: ${r.title} ${r.score ?? ""} (${asked.length} küsimust)`);
}
writeFileSync(new URL("../../docs/peetri-naidisvestlused.md", import.meta.url), out);
