// Peetri vestluse loogika. Küsimused tulevad koodist, mitte tehisarult: korraga üks küsimus,
// vastatud küsimust ei küsita uuesti ja iga vastust saab muuta. Failil pole impordisid,
// et seda saaks testida otse Node'iga.

export type Answers = Record<string, string>;
export const UNKNOWN = "?";

export interface Option {
  value: string;
  label: string;
  match?: RegExp; // vaba teksti äratundmiseks
}

export interface Question {
  id: string;
  label: string; // lühinimi toimikus
  text: string;
  help?: string;
  options?: Option[];
  number?: { unit: string; max?: number };
  unknown?: string; // nupu "ei tea" tekst
}

const YES_NO = (yes: string, no: string): Option[] => [
  { value: "yes", label: yes, match: /^(jah|jaa|on\b|olemas|kaasatud)/i },
  { value: "no", label: no, match: /^(ei|pole|puudub)/i },
];

const TOPIC: Question = {
  id: "topic",
  label: "Teema",
  text: "Millega saan aidata?",
  options: [
    { value: "vke", label: "Ettevõtte rahastus", match: /ettevõt|firma|\boü\b|laen|äri/i },
    { value: "ky", label: "Korteriühistu remont", match: /ühistu|\bkü\b|korter|maja|katus|fassaad|renov/i },
    { value: "grant", label: "Otsin toetust", match: /toetus|grant|\beis\b|pria|\brtk\b|\bkik\b/i },
    { value: "unsure", label: "Ma ei tea veel", match: /ei tea|pole kindel|segane|aita/i },
  ],
};

const Q = {
  who: {
    id: "who", label: "Kelle asi", text: "Kelle asjaga on tegu?",
    options: [
      { value: "company", label: "Ettevõtte", match: /ettevõt|firma|\boü\b|\bfie\b/i },
      { value: "ky", label: "Korteriühistu", match: /ühistu|\bkü\b|korter|maja/i },
      { value: "idea", label: "Mul on alles idee", match: /idee|mõte|plaan|alusta/i },
    ],
  },
  problem: {
    id: "problem", label: "Peamine mure", text: "Mis on praegu kõige suurem mure?",
    options: [
      { value: "cash", label: "Raha saab otsa", match: /raha|otsas|kassa|palk|arve/i },
      { value: "invest", label: "Vaja on investeerida", match: /invest|seade|masin|laien|ostmi/i },
      { value: "tax", label: "Maksuvõlg", match: /maks|võlg|emta/i },
    ],
  },
  tax: { id: "tax", label: "Maksuvõlg", text: "Kas ettevõttel on praegu maksuvõlg?", options: YES_NO("Jah, on", "Ei ole") },
  tax_amount: { id: "tax_amount", label: "Maksuvõla summa", text: "Kui suur see võlg on?", number: { unit: "€" } },
  age: {
    id: "company_age", label: "Vanus", text: "Kui vana ettevõte on?",
    options: [
      { value: "0m_6m", label: "Kuni 6 kuud" },
      { value: "6m_12m", label: "6–12 kuud" },
      { value: "1y_3y", label: "1–3 aastat" },
      { value: "3y_plus", label: "Üle 3 aasta" },
    ],
  },
  stability: {
    id: "revenue_stability", label: "Käive", text: "Kuidas on käive viimastel kuudel käitunud?",
    options: [
      { value: "cv_low_trend_up", label: "Ühtlane ja kasvab", match: /kasva|tõus/i },
      { value: "cv_low_trend_flat", label: "Ühtlane, ei kasva", match: /sama|stabiil|ühtlane/i },
      { value: "cv_mid_trend_flat", label: "Kõigub mõõdukalt", match: /mõõdu|natuke|veidi/i },
      { value: "cv_high_trend_down", label: "Kõigub palju ja väheneb", match: /palju|lange|vähene|kukku/i },
    ],
  },
  accounting: {
    id: "accounting_quality", label: "Arved ja raamatupidamine", text: "Kas raamatupidamine on korras ja arved makstud õigel ajal?",
    options: [
      { value: "consistent_no_arrears", label: "Korras, viiviseid pole" },
      { value: "consistent_minor_arrears", label: "Korras, väikesed viivised" },
      { value: "inconsistent_no_arrears", label: "Ebaühtlane, viiviseid pole" },
      { value: "inconsistent_with_arrears", label: "Ebaühtlane, viivistega" },
    ],
  },
  dscr: {
    id: "dscr", label: "DSCR", text: "Mitu korda katab vaba raha laenumaksed (DSCR)?",
    help: "Näide: 14 000 € vaba raha ja 10 000 € laenumakseid aastas annab 1,4.",
    number: { unit: "korda", max: 1000 }, unknown: "Ma ei tea, arvutame",
  },
  cash: { id: "cash", label: "Vaba raha aastas", text: "Kui palju raha jääb aastas laenumakseteks?", number: { unit: "€" } },
  payments: {
    id: "payments", label: "Laenumaksed aastas", text: "Kui suured on laenu- ja liisingumaksed aastas?",
    help: "Kui laenu veel pole, pane planeeritava laenu aastamaksed.", number: { unit: "€" },
  },
  cost: {
    id: "cost_percent", label: "Püsikulude osakaal", text: "Mitu protsenti kuludest on püsikulud?",
    help: "Püsikulud on näiteks üür, liising, kindlustus ja kommunaalid.",
    number: { unit: "%", max: 100 }, unknown: "Ma ei tea, arvutame",
  },
  fixed: { id: "fixed", label: "Püsikulud kuus", text: "Kui suured on püsikulud kuus?", number: { unit: "€" } },
  total: { id: "total", label: "Kõik kulud kuus", text: "Kui suured on kõik kulud kokku kuus?", number: { unit: "€" } },
  meeting: {
    id: "general_meeting_decision", label: "Üldkoosoleku otsus", text: "Kas üldkoosolek on remondi või laenu otsustanud?",
    options: [
      { value: "two_thirds_majority", label: "Jah, vähemalt 2/3 poolt", match: /2\/3|kaks kolmand/i },
      { value: "simple_majority", label: "Jah, üle poole poolt", match: /üle poole|lihthääl|^jah/i },
      { value: "missing", label: "Otsust veel pole", match: /^(ei|pole|puudub)|veel ei/i },
    ],
  },
  debt: {
    id: "debt_percent", label: "Liikmete võlad", text: "Mitu protsenti majanduskuludest on liikmetel võlgu?",
    number: { unit: "%", max: 100 }, unknown: "Ma ei tea",
  },
  fund: {
    id: "maintenance_fund_coverage", label: "Hooldusfondi kate", text: "Kui suur on hooldusfondi kate kuus eurodes ruutmeetri kohta?",
    number: { unit: "€/m² kuus" }, unknown: "Ma ei tea",
  },
  energy: {
    id: "energy_label", label: "Energiamärgis", text: "Mis energiaklass on majal?",
    options: ["A", "B", "C", "D", "E", "F", "G"]
      .map((l) => ({ value: l, label: l, match: new RegExp(`^${l}$`, "i") }))
      .concat({ value: "none", label: "Märgist pole", match: /pole|puudub|ei ole/i }),
  },
  consultant: { id: "technical_consultant", label: "Tehniline konsultant", text: "Kas tehniline konsultant on kaasatud?", options: YES_NO("Jah", "Ei") },
  grantWho: {
    id: "grant_who", label: "Toetuse taotleja", text: "Kellele toetust otsid?",
    options: [
      { value: "vke", label: "Ettevõttele", match: /ettevõt|firma|\boü\b/i },
      { value: "ky", label: "Korteriühistule", match: /ühistu|\bkü\b|korter|maja/i },
    ],
  },
} satisfies Record<string, Question>;

/** Milline haru vastuste põhjal käib. */
export function branchOf(a: Answers): "vke" | "ky" | "grant" | "idea" | null {
  if (a.topic !== "unsure") return (a.topic as "vke" | "ky" | "grant") ?? null;
  if (a.who === "ky") return "ky";
  if (a.who === "idea") return "idea";
  if (a.who === "company" && a.problem) return "vke";
  return null;
}

/** Kõik küsimused, mis praeguste vastuste põhjal asja puutuvad, õiges järjekorras. */
export function questions(a: Answers): Question[] {
  const list: Question[] = [TOPIC];
  if (a.topic === "unsure") {
    list.push(Q.who);
    if (a.who === "company") list.push(Q.problem);
  }
  const branch = branchOf(a);
  if (branch === "vke") {
    list.push(Q.tax);
    if (a.tax === "yes") list.push(Q.tax_amount);
    list.push(Q.age, Q.stability, Q.accounting, Q.dscr);
    if (a.dscr === UNKNOWN) list.push(Q.cash, Q.payments);
    list.push(Q.cost);
    if (a.cost_percent === UNKNOWN) list.push(Q.fixed, Q.total);
  }
  if (branch === "ky") list.push(Q.meeting, Q.debt, Q.fund, Q.energy, Q.consultant);
  if (branch === "grant") list.push(Q.grantWho);
  return list;
}

export const nextQuestion = (a: Answers) => questions(a).find((q) => !(q.id in a)) ?? null;

export function display(q: Question, value: string): string {
  if (value === UNKNOWN) return "ei tea";
  const option = q.options?.find((o) => o.value === value);
  if (option) return option.label;
  return `${Number(value).toLocaleString("et-EE")} ${q.number?.unit ?? ""}`.trim();
}

/** Teisendab vaba teksti vastuseks. Tagastab veateate, kui aru ei saa: midagi ei oletata. */
export function parse(q: Question, raw: string): { value: string } | { error: string } {
  const text = raw.trim();
  if (!text) return { error: "Kirjuta vastus või vajuta nupule." };

  if (q.number) {
    if (q.unknown && /ei tea|pole kindel|ei oska/i.test(text)) return { value: UNKNOWN };
    const compact = text.toLowerCase().replace(/(\d)\s+(?=\d{3}\b)/g, "$1");
    const found = [...compact.matchAll(/(\d+(?:[.,]\d+)?)\s*(tuhat|tuh\b|k\b|miljon\w*|mln\b)?/g)];
    if (found.length !== 1 || /-\s*\d/.test(compact)) return { error: "Kirjuta üks arv, näiteks 1,4 või 45 000." };
    const scale = found[0][2] ? (/^m/.test(found[0][2]) ? 1e6 : 1e3) : 1;
    const n = Number(found[0][1].replace(",", ".")) * scale;
    if (q.number.max !== undefined && n > q.number.max) return { error: `Arv saab olla kuni ${q.number.max}.` };
    return { value: String(n) };
  }

  const exact = q.options!.find((o) => o.label.toLowerCase() === text.toLowerCase());
  if (exact) return { value: exact.value };
  if (/ei tea|ei oska|ei saa aru/i.test(text) && q.id === "topic") return { value: "unsure" };
  const hits = q.options!.filter((o) => o.match?.test(text));
  if (hits.length === 1) return { value: hits[0].value };
  return { error: "Ma ei saanud sellest aru. Vali palun üks nupp." };
}

export interface Result {
  title: string;
  text: string;
  score?: number;
  risk?: string;
  steps: string[];
  links: { href: string; label: string; external?: boolean }[];
  vke?: { form: Record<string, string>; score: unknown; actions: unknown; grants: unknown };
  ky?: { form: Record<string, string>; result: unknown };
}

/** Kutsub serverit. Antakse sisse, et testid saaksid kasutada sama loogikat. */
export type Call = (url: string, body?: unknown) => Promise<any>;
export type StatusOf = (grant: any) => string;

export async function resolveResult(a: Answers, call: Call, statusOf: StatusOf): Promise<Result> {
  const branch = branchOf(a);

  if (branch === "idea") {
    return {
      title: "Alusta äriplaanist",
      text: "Ilma tegutseva ettevõtteta finantsskoori arvutada ei saa.",
      steps: ["Pane kirja idee, kliendid ja vajalik raha.", "Koosta äriplaani mustand."],
      links: [{ href: "/tools/ariplaan", label: "Koosta äriplaan" }],
    };
  }

  if (branch === "grant") {
    const data = await call(`/api/grants?segment=${a.grant_who}`);
    const open = data.grants.map((g: any) => ({ g, s: statusOf(g) })).filter((x: any) => x.s !== "suletud");
    return {
      title: open.length ? `${open.length} programmi vaatamiseks` : "Nimekirjas pole praegu sobivat toetust",
      text: open.length
        ? "Kontrolli tingimused ja tähtajad ametlikult lehelt enne, kui midagi planeerid."
        : "See ei tähenda, et toetusi pole. Kontrolli EIS-i lehelt.",
      steps: open.map((x: any) => `${x.g.name} (${x.g.provider}): ${x.s}`),
      links: open.length
        ? open.map((x: any) => ({ href: x.g.source_url, label: x.g.name, external: true }))
        : [{ href: "https://eis.ee", label: "Ava eis.ee", external: true }],
    };
  }

  if (branch === "ky") {
    const need: Record<string, string> = {
      debt_percent: "Küsi raamatupidajalt liikmete võlgnevuse protsent.",
      maintenance_fund_coverage: "Küsi raamatupidajalt hooldusfondi kate eurodes ruutmeetri kohta.",
    };
    const missing = Object.keys(need).filter((k) => a[k] === UNKNOWN);
    if (missing.length) {
      return {
        title: "Hangi enne puuduvad andmed",
        text: "Ilma nendeta ma valmisolekut ei hinda. Kui arv käes, vajuta vastuse juures „Muuda“.",
        steps: missing.map((k) => need[k]),
        links: [],
      };
    }
    const r = await call("/api/ky-readiness", {
      general_meeting_decision: a.general_meeting_decision,
      ky_debt_ratio: Number(a.debt_percent) / 100,
      maintenance_fund_coverage: Number(a.maintenance_fund_coverage),
      energy_label: a.energy_label,
      technical_consultant: a.technical_consultant === "yes" ? "engaged" : "not_engaged",
    });
    return {
      title: r.overall_ready ? "Olulisi takistusi ei leitud" : "Ühistu pole veel taotluseks valmis",
      text: "See on eelhinnang. Otsuse teeb pank või toetuse andja.",
      score: r.score,
      risk: r.risk_level,
      steps: r.next_steps,
      links: [{ href: "/ky", label: "Ava täisvaade ja koosta raport" }],
      ky: {
        form: {
          debt_percent: a.debt_percent,
          maintenance_fund_coverage: a.maintenance_fund_coverage,
          general_meeting_decision: a.general_meeting_decision,
          energy_label: a.energy_label,
          technical_consultant: a.technical_consultant === "yes" ? "engaged" : "not_engaged",
        },
        result: r,
      },
    };
  }

  const dscr = a.dscr === UNKNOWN ? (Number(a.payments) > 0 ? Number(a.cash) / Number(a.payments) : null) : Number(a.dscr);
  const costs = a.cost_percent === UNKNOWN ? (Number(a.total) > 0 ? (Number(a.fixed) / Number(a.total)) * 100 : null) : Number(a.cost_percent);
  if (dscr === null || costs === null || costs > 100) {
    return {
      title: "Kontrolli kulude ja maksete arve",
      text: "Nendest arvudest ei saa skoori arvutada: laenumaksed ja kogukulud peavad olema üle nulli ning püsikulud ei saa ületada kõiki kulusid.",
      steps: ["Vajuta vale vastuse juures „Muuda“."],
      links: [],
    };
  }
  const taxDebt = a.tax === "yes" ? Number(a.tax_amount) : 0;
  const input = {
    dscr: Math.round(dscr * 100) / 100,
    cost_structure: Math.round(costs) / 100,
    tax_debt: taxDebt,
    revenue_stability: a.revenue_stability,
    company_age: a.company_age,
    accounting_quality: a.accounting_quality,
  };
  const score = await call("/api/score", { segment: "vke", input });
  const { action_plan } = await call("/api/opportunities", score);
  const grants = await call("/api/grants?segment=vke").then((d) => d.grants, () => null);
  const ordered = [...action_plan].sort((x: any, y: any) => Number(y.priority === "high") - Number(x.priority === "high"));
  return {
    title: taxDebt > 0 ? "Alusta maksuvõlast" : "Sinu eelhinnang on valmis",
    text:
      taxDebt > 0
        ? "Küsi Maksu- ja Tolliametilt, kas võlga saab ajatada. Laenu- ja toetuseandjad kontrollivad maksuvõlga."
        : "See on Finantsdisaini enda hinnang, mitte panga otsus.",
    score: score.score,
    risk: score.risk_level,
    steps: ordered.length ? ordered.slice(0, 3).map((x: any) => x.description) : ["Nõrku kohti ei leitud. Koosta raport."],
    links: [{ href: "/vke", label: "Ava täisvaade ja koosta raport" }],
    vke: {
      form: {
        dscr: String(input.dscr).replace(".", ","),
        cost_percent: String(Math.round(costs)),
        tax_debt: String(taxDebt),
        revenue_stability: a.revenue_stability,
        company_age: a.company_age,
        accounting_quality: a.accounting_quality,
      },
      score,
      actions: action_plan,
      grants,
    },
  };
}
