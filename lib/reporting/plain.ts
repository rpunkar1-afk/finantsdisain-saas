// Raport ilma tehisaruta: ainult arvutatud andmed, kindlad laused. Kasutatakse, kui
// ANTHROPIC_API_KEY puudub või API kutse ebaõnnestub.
import type { Report, ReportInput } from "./index";

const list = (items: string[], empty: string) => (items.length ? items.map((i) => `• ${i}`).join("\n") : empty);

export function buildPlainReport(input: ReportInput): Report {
  const { profile, scoringResult: s, actionPlan, kyReadiness, matchedGrants } = input;
  const section = (heading: string, narrative: string) => ({ heading, narrative });

  return {
    generated_at: new Date().toISOString(),
    profile,
    sections: {
      finantsprofiil: section("Finantsprofiil", `${profile.entity_name}. Analüüsitud periood: ${profile.period_analyzed}.`),
      skoorid: section(
        "Skoor",
        `Koondskoor ${s.score}/100, riskitase ${s.risk_level}.\n` +
          list(s.breakdown.map((b) => `${b.label}: ${b.bandLabel} (${b.points}/${b.weight})`), ""),
      ),
      riskid: section("Riskid", list(s.weaknesses, "Üksikutes näitajates selget nõrkust ei leitud.")),
      voimalused: section("Tugevused", list(s.strengths, "Selgeid tugevusi ei leitud.")),
      tegevuskava: section(
        "Tegevuskava",
        list(
          actionPlan?.map((a) => `${a.title} (${a.priority === "high" ? "kõrge" : "keskmine"} prioriteet): ${a.description}`) ??
            kyReadiness?.next_steps ??
            [],
          "Lisategevusi ei ole.",
        ),
      ),
      toetused: section(
        "Toetused",
        matchedGrants.length
          ? "Tingimused ja tähtajad kontrolli enne taotlemist ametlikult lehelt.\n" +
              list(matchedGrants.map((g) => `${g.name} (${g.provider})`), "")
          : "Praeguste andmete põhjal sobivat toetust ei leitud.",
      ),
      ky_valmisolek: kyReadiness ? section("KÜ valmisolek", kyReadiness.checklist_summary) : null,
    },
    raw_data: {
      score: s.score,
      risk_level: s.risk_level,
      breakdown: s.breakdown,
      action_plan: actionPlan ?? null,
      matched_grants: matchedGrants,
      ky_readiness: kyReadiness ?? null,
    },
  };
}
