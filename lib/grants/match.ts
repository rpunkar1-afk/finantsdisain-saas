// Sobivuse eelkontroll. Reeglid on käsitsi kirja pandud toetuse tingimuste põhjal
// (api/grants/data.json allikad). Puuduv info annab "täpsusta", mitte oletuse.
// Failil pole impordisid, et seda saaks testida otse Node'iga.

export interface Profile {
  who: "vke" | "ky";
  county?: string;
  kov?: string;
  settlement?: string;
  sector?: string;
  age?: number; // aastat
  employees?: number;
  revenue?: number; // väiksem kahe viimase aasta müügitulust, €
  parking?: number;
  builtBefore2000?: boolean;
  mostlyPrivate?: boolean; // vähemalt 80% korteritest eraisikute omandis
  netArea?: number; // m²
  newPermit?: boolean; // ehitusluba või -teatis pärast 10.03.2021
}

export type Verdict = "sobib" | "täpsusta" | "ei sobi";
export interface Match {
  verdict: Verdict;
  reasons: string[]; // miks ei sobi
  missing: string[]; // mida on veel vaja teada või kontrollida
}

export const SECTORS = [
  { value: "forest", label: "Metsandus, põllumajandus või kalandus" },
  { value: "industry", label: "Tööstus või tootmine" },
  { value: "construction", label: "Ehitus" },
  { value: "trade", label: "Kaubandus" },
  { value: "hospitality", label: "Majutus või toitlustus" },
  { value: "it", label: "IT ja side" },
  { value: "finance", label: "Finants või kindlustus" },
  { value: "realestate", label: "Kinnisvara" },
  { value: "advisory", label: "Õigus- või nõustamisteenus" },
  { value: "gambling", label: "Hasartmängud" },
  { value: "other", label: "Muu" },
];

const PRIA_EXCLUDED = ["forest", "finance", "realestate", "advisory", "gambling"];
const TALLINN_NEIGHBOURS = ["Harku vald", "Saue vald", "Saku vald", "Rae vald", "Jõelähtme vald", "Viimsi vald"];
const SOUTHEAST = ["Põlva maakond", "Võru maakond", "Valga maakond"];

type Check = (p: Profile, fail: (r: string) => void, ask: (m: string) => void) => void;

/** Kontrollib väärtust: puudumisel küsib, mittesobivusel põhjendab. */
function need<T>(value: T | undefined, ok: (v: T) => boolean, missing: string, reason: string, fail: (r: string) => void, ask: (m: string) => void) {
  if (value === undefined) ask(missing);
  else if (!ok(value)) fail(reason);
}

const RULES: Record<string, Check> = {
  "eis-starditoetus": (p, fail, ask) => {
    need(p.age, (v) => v <= 3, "Ettevõtte vanus", "Ettevõte on vanem kui 3 aastat.", fail, ask);
    ask("Maakondliku arenduskeskuse eelhinnang");
  },
  "eis-tootearendustootaja-toetus": (p, fail, ask) => {
    need(p.employees, (v) => v >= 1, "Töötajate arv", "Toetus eeldab teadus- ja arendustöötajat.", fail, ask);
    ask("Kas ettevõttes on teadus- või arendustöötaja");
  },
  "pria-konkurentsivoime-investeering": (p, fail, ask) => {
    need(p.sector, (v) => !PRIA_EXCLUDED.includes(v), "Projekti tegevusala", "Selle tegevusala projekte (näiteks metsandus) see meede ei toeta.", fail, ask);
    if (!p.kov) ask("Asukoht");
    else if (p.kov === "Tallinn" || p.settlement === "Tartu linn") fail("Tegevuskoht peab olema maal või väikelinnas.");
    else if (TALLINN_NEIGHBOURS.includes(p.kov)) fail("Tallinnaga piirnevad vallad on välja arvatud.");
    else if (p.kov.endsWith(" linn")) ask("Kas asukoht loetakse väikelinnaliseks piirkonnaks");
    need(p.age, (v) => v >= 2, "Ettevõtte vanus", "Vaja on vähemalt 2 majandusaastat.", fail, ask);
    need(p.revenue, (v) => v >= 40_000, "Müügitulu kahel viimasel aastal", "Müügitulu peab olema kummalgi aastal vähemalt 40 000 €.", fail, ask);
    need(p.employees, (v) => v >= 1 && v <= 49, "Töötajate arv", "Toetus on 1–49 töötajaga ettevõtetele.", fail, ask);
  },
  "rtk-kagu-eesti-ettevotlus-2021-2027": (p, fail, ask) => {
    need(p.county, (v) => SOUTHEAST.includes(v), "Asukoht", "Toetus on ainult Põlva, Võru ja Valga maakonna ettevõtetele.", fail, ask);
    if (p.county === "Võru maakond") fail("Võru maakonna voor on suletud.");
    need(p.age, (v) => v >= 3, "Ettevõtte vanus", "Vaja on vähemalt 36 kuud tegutsemist.", fail, ask);
    need(p.employees, (v) => v >= 1 && v <= 49, "Töötajate arv", "Toetus on 1–49 töötajaga ettevõtetele.", fail, ask);
  },
  "kik-toostussumbioos": (_p, _fail, ask) => {
    ask("Kas projekt kasutab teise ettevõtte jääke või kõrvalsaadust");
  },
  "kik-elektriauto-laadimistaristu": (p, fail, ask) => {
    if (!p.kov) ask("Asukoht");
    else if (p.kov === "Tallinn" || p.settlement === "Tartu linn") fail("Tallinna ja Tartu linna kinnistud on välja arvatud.");
    need(p.parking, (v) => v >= 10, "Parkimiskohtade arv", "Vaja on vähemalt 10 parkimiskohta.", fail, ask);
    need(p.newPermit, (v) => !v, "Kas ehitusluba või -teatis on antud pärast 10.03.2021", "Pärast 10.03.2021 loa või teatise saanud hoone ei sobi.", fail, ask);
  },
  "eis-ky-rekonstrueerimistoetus": (p, fail, ask) => {
    need(p.builtBefore2000, (v) => v, "Maja ehitusaasta", "Maja peab olema ehitatud enne 2000. aastat.", fail, ask);
    need(p.mostlyPrivate, (v) => v, "Eraisikutele kuuluvate korterite osakaal", "Vähemalt 80% korteritest peab kuuluma eraisikutele.", fail, ask);
    ask("Üldkoosoleku otsus");
  },
  "rtk-ky-varjumiskoht-2026": (p, fail, ask) => {
    need(p.netArea, (v) => v >= 1200, "Maja suletud netopind", "Netopind peab olema vähemalt 1200 m².", fail, ask);
    need(p.mostlyPrivate, (v) => v, "Eraisikutele kuuluvate korterite osakaal", "Vähemalt 80% korteritest peab kuuluma eraisikutele.", fail, ask);
  },
  "rtk-ky-kriisivalmidus-2026": () => {},
};

export function matchGrant(grant: { id: string; target_segment: string }, profile: Profile): Match {
  const reasons: string[] = [];
  const missing: string[] = [];
  if (grant.target_segment !== "both" && grant.target_segment !== profile.who) {
    reasons.push(profile.who === "vke" ? "Toetus on korteriühistutele." : "Toetus on ettevõtetele.");
  } else {
    const rule = RULES[grant.id];
    if (rule) rule(profile, (r) => reasons.push(r), (m) => missing.push(m));
    else missing.push("Tingimused tuleb allika lehelt üle vaadata");
  }
  return { verdict: reasons.length ? "ei sobi" : missing.length ? "täpsusta" : "sobib", reasons, missing };
}
