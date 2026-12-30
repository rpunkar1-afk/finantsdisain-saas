import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { computeCostStructure, type NormalizedStatement } from "../lib/normalization";
import { shownStatus } from "../lib/grants/status";
import type { VKEResult } from "../pages/vke";

const RISK = { madal: "Madal risk", keskmine: "Keskmine risk", "kõrge": "Kõrge risk" } as const;
const NAMES: Record<string, string> = {
  dscr: "Laenumaksete kate (DSCR)",
  revenue_stability: "Käibe stabiilsus",
  cost_structure: "Püsikulude osakaal",
  tax_debt: "Maksuvõlg",
  company_age: "Ettevõtte vanus",
  accounting_quality: "Raamatupidamine",
};
const euro = (n: number) => `${Math.round(n).toLocaleString("et-EE")} €`;

interface Props {
  result: VKEResult;
  entityName: string;
  statement: NormalizedStatement | null;
  isDemo: boolean;
  onEdit: () => void;
  onReset: () => void;
}

export default function VKEResults({ result, entityName, statement, isDemo, onEdit, onReset }: Props) {
  const router = useRouter();
  const { score, actions } = result;
  const summary = statement ? computeCostStructure(statement) : null;
  const income = statement?.transactions.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0) ?? 0;
  // Salvestatud tulemuses olev toetuste nimekiri võib olla vananenud: küsi värske.
  const [fresh, setFresh] = useState(result.grants);
  useEffect(() => {
    fetch("/api/grants?segment=vke")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setFresh(d.grants))
      .catch(() => {});
  }, []);
  const grants = fresh?.map((g) => ({ ...g, shown: shownStatus(g) })).filter((g) => g.shown !== "suletud");

  function makeReport() {
    const name = entityName || (isDemo ? "Näidisettevõte (näidisandmed)" : "Nimetu ettevõte");
    sessionStorage.setItem(
      "finantsdisain_report_input",
      JSON.stringify({
        profile: {
          entity_name: name,
          segment: "vke",
          period_analyzed: summary ? `${summary.periodStart} – ${summary.periodEnd}` : "Käsitsi sisestatud andmed",
        },
        scoringResult: score,
        actionPlan: actions,
        matchedGrants: (grants ?? []).map((g) => ({
          id: g.id,
          name: g.shown === "vajab kontrolli" ? `${g.name} (vajab kontrolli)` : g.name,
          provider: g.provider,
          max_amount_eur: g.max_amount_eur,
          funding_rate: g.funding_rate,
        })),
      }),
    );
    router.push("/report");
  }

  return (
    <>
      {isDemo && <p><span className="stamp">NÄIDISANDMED</span></p>}
      <div className="dash">
        <div>
          <section className="card gauge" aria-label="Finantsskoor">
            <svg viewBox="0 0 200 112" role="img" aria-label={`Skoor ${score.score} punkti sajast`}>
              <path d="M15 100 A85 85 0 0 1 185 100" fill="none" stroke="var(--color-line)" strokeWidth="14" />
              <path d="M15 100 A85 85 0 0 1 185 100" fill="none" stroke="var(--color-accent)" strokeWidth="14"
                pathLength="100" strokeDasharray={`${score.score} 100`} />
              <text x="100" y="94" textAnchor="middle" fontSize="44" fontWeight="600" fill="var(--color-ink)">{score.score}</text>
              <text x="100" y="110" textAnchor="middle" fontSize="12" fill="var(--color-ink-soft)">punkti 100-st</text>
            </svg>
            <p><span className={`badge risk-${score.risk_level}`}>{RISK[score.risk_level]}</span></p>
            <p className="text-soft">See on Finantsdisaini enda hinnang, mitte panga otsus.</p>
          </section>
          <section className="card">
            <h2>Millest skoor koosneb</h2>
            <ul className="rows">
              {score.breakdown.map((b) => (
                <li key={b.id}>
                  <span>
                    {NAMES[b.id] ?? b.label}
                    <br />
                    <span className="text-soft">{b.bandLabel}</span>
                  </span>
                  <strong>{b.points}/{b.weight}</strong>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <div>
          <section className="card">
            <h2>Mida teha järgmisena</h2>
            {actions.length === 0 ? (
              <p>Nõrku kohti ei leitud. Koosta raport ja võta see panka kaasa.</p>
            ) : (
              <ol>
                {[...actions].sort((a, b) => Number(b.priority === "high") - Number(a.priority === "high")).map((a, i) => (
                  <li key={i}>
                    <strong>{a.title}</strong> {a.priority === "high" && <span className="badge status-blocked">esmajärjekorras</span>}
                    <p className="text-soft">{a.description}</p>
                  </li>
                ))}
              </ol>
            )}
            <button type="button" className="button" onClick={makeReport}>Koosta raport</button>
          </section>
          {summary && (
            <section className="card">
              <h2>Pangaväljavõte</h2>
              <ul className="rows">
                <li><span>Periood</span><strong>{summary.periodStart} – {summary.periodEnd}</strong></li>
                <li><span>Laekumised</span><strong>{euro(income)}</strong></li>
                <li><span>Väljaminekud</span><strong>{euro(summary.totalExpenses)}</strong></li>
                <li><span>sh püsikulud</span><strong>{euro(summary.fixedCosts)}</strong></li>
              </ul>
              <p className="text-soft">Kulude liigid on määratud automaatselt, kontrolli need üle.</p>
            </section>
          )}
          <section className="card">
            <h2>Toetused</h2>
            {!grants ? (
              <p>Toetuste nimekirja ei õnnestunud laadida.</p>
            ) : grants.length === 0 ? (
              <p>Praegu sobivaid toetusi nimekirjas pole.</p>
            ) : (
              <ul className="rows">
                {grants.map((g) => (
                  <li key={g.id}>
                    <a href={g.source_url} target="_blank" rel="noreferrer">{g.name}</a>
                    <span className={`badge status-${g.shown === "avatud" ? "ok" : "warning"}`}>{g.shown}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
      <p className="no-print">
        <button type="button" className="button secondary" onClick={onEdit}>Muuda andmeid</button>{" "}
        <button type="button" className="button secondary" onClick={onReset}>Alusta uuesti</button>
      </p>
    </>
  );
}
