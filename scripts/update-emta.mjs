// Laadib EMTA avaandmete faili (jooksev ja eelmine aasta, u 66 MB) kausta .data/emta.
// EMTA uuendab seda kord kvartalis. Käivita: node scripts/update-emta.mjs
import { mkdir, rename, writeFile } from "node:fs/promises";

const URL_CSV = "https://ncfailid.emta.ee/s/e4DneiWeKFfje6d/download/tasutud_maksud_kaesolev_aasta_eng.csv";
const res = await fetch(URL_CSV);
if (!res.ok) throw new Error(`Allalaadimine ebaõnnestus: ${res.status}`);
const text = await res.text();
if (!text.startsWith('"Data date","Registry code"')) throw new Error("Faili kuju on muutunud, vana fail jääb alles.");
await mkdir(".data/emta", { recursive: true });
await writeFile(".data/emta/tasutud_maksud.tmp", text);
await rename(".data/emta/tasutud_maksud.tmp", ".data/emta/tasutud_maksud.csv");
console.log(`OK: ${text.split("\n").length - 1} rida, andmete seis ${text.split("\n")[1].split(",")[0]}`);
