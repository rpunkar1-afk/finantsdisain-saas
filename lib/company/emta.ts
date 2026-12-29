// EMTA avaandmete fail "tasutud maksud, käive ja töötajate arv" (vt scripts/update-emta.mjs).
// Failil pole impordisid, et seda saaks testida otse Node'iga.

export interface Company {
  code: string;
  name: string;
  type: string;
  county?: string; // "Harju maakond"
  kov?: string; // "Rae vald", "Tallinn"
  activity?: string; // EMTA põhitegevusala
  sector?: string; // GrantMatcheri valik, ainult kui see on üheselt määratav
  employees?: number; // viimane teadaolev kvartal
  turnover?: { year: number; amount: number; quarters: number };
  dataDate: string;
}

// Teadus- ja nõustamistegevus ning meelelahutus jäävad tühjaks: PRIA välistab ainult osa neist.
const SECTOR_BY_ACTIVITY: Record<string, string> = {
  "AGRICULTURE, FORESTRY AND FISHING": "forest",
  MANUFACTURING: "industry",
  CONSTRUCTION: "construction",
  "WHOLESALE AND RETAIL TRADE; REPAIR OF MOTOR VEHICLES AND MOTORCYCLES": "trade",
  "ACCOMMODATION AND FOOD SERVICE ACTIVITIES": "hospitality",
  "INFORMATION AND COMMUNICATION": "it",
  "FINANCIAL AND INSURANCE ACTIVITIES": "finance",
  "REAL ESTATE ACTIVITIES": "realestate",
  "TRANSPORTATION AND STORAGE": "other",
  EDUCATION: "other",
  "HUMAN HEALTH AND SOCIAL WORK ACTIVITIES": "other",
};

export const parseLine = (line: string) =>
  [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)].map((m) => m[1].replace(/^"|"$/g, "").replace(/""/g, '"'));

const num = (v?: string) => (v ? Number(v) : undefined);

/** Ühe ettevõtte read (üks rida aasta kohta) üheks kirjeks. Veerud nagu EMTA failis. */
export function toCompany(rows: string[][]): Company | null {
  if (!rows.length) return null;
  const sorted = [...rows].sort((a, b) => Number(a[6]) - Number(b[6]));
  const last = sorted[sorted.length - 1];
  const [dataDate, code, name, type, location, activity] = last;
  const place = location?.match(/^(.+?) \( (.+?) \)$/);

  let employees: number | undefined;
  for (const row of sorted) for (const v of row.slice(19, 23)) employees = num(v) ?? employees;

  // Viimane aasta, mille kõigi nelja kvartali käive on olemas; muidu viimane olemasolev.
  const years = sorted
    .map((row) => {
      const q = row.slice(15, 19).filter(Boolean).map(Number);
      return { year: Number(row[6]), amount: q.reduce((s, x) => s + x, 0), quarters: q.length };
    })
    .filter((y) => y.quarters > 0)
    .reverse();

  return {
    code,
    name,
    type,
    county: place ? `${place[1]} maakond` : undefined,
    kov: place?.[2],
    activity: activity || undefined,
    sector: SECTOR_BY_ACTIVITY[activity],
    employees,
    turnover: years.find((y) => y.quarters === 4) ?? years[0],
    dataDate,
  };
}
