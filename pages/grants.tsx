import { useCallback, useEffect, useState } from "react";
import Head from "next/head";
import GrantMatcher from "../components/GrantMatcher";
import type { GrantProgram } from "../api/grants";
import { shownStatus, type ShownStatus } from "../lib/grants/status";

const VIEWS: { key: string; label: string; statuses: ShownStatus[] }[] = [
  { key: "active", label: "Avatud ja peagi", statuses: ["avatud", "peagi"] },
  { key: "check", label: "Vajab kontrolli", statuses: ["vajab kontrolli"] },
  { key: "closed", label: "Suletud", statuses: ["suletud"] },
];
const SEGMENTS = [
  { key: "all", label: "Kõik" },
  { key: "vke", label: "Ettevõttele" },
  { key: "ky", label: "Korteriühistule" },
];
const AUDIENCE = { vke: "Ettevõttele", ky: "Korteriühistule", both: "Ettevõttele ja korteriühistule" };
const BADGE: Record<ShownStatus, string> = { avatud: "status-ok", peagi: "status-warning", "vajab kontrolli": "status-warning", suletud: "status-blocked" };
const UNKNOWN = "Allikas ei täpsusta";

const date = (value: string) => new Date(value).toLocaleDateString("et-EE", { day: "2-digit", month: "2-digit", year: "numeric" });

function deadline(g: GrantProgram) {
  if (g.round_closes) return [date(g.round_closes), g.deadline_note].filter(Boolean).join(" ");
  return g.deadline_note || UNKNOWN;
}

function amount(g: GrantProgram) {
  const max = g.max_amount_eur ? `kuni ${g.max_amount_eur.toLocaleString("et-EE")} €` : "";
  return [max, g.funding_rate].filter(Boolean).join(", ") || UNKNOWN;
}

export default function GrantsPage() {
  const [grants, setGrants] = useState<GrantProgram[] | null>(null);
  const [error, setError] = useState(false);
  const [view, setView] = useState("active");
  const [segment, setSegment] = useState("all");

  const load = useCallback(() => {
    setError(false);
    fetch("/api/grants")
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((d) => setGrants(d.grants))
      .catch(() => setError(true));
  }, []);
  useEffect(load, [load]);

  const inSegment = (grants ?? []).filter((g) => segment === "all" || g.target_segment === segment || g.target_segment === "both");
  const statusesOf = (key: string) => VIEWS.find((v) => v.key === key)!.statuses;
  const inView = (key: string) => inSegment.filter((g) => statusesOf(key).includes(shownStatus(g)));
  const shown = inView(view);

  return (
    <div className="page-wide">
      <Head>
        <title>Toetused – Finantsdisain</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <h1>Toetused</h1>
      <p className="text-soft">
        Ettevõtetele ja korteriühistutele. Enne taotlemist kontrolli tingimused alati allika lehelt.
        Üle 14 päeva vana infot me avatuks ei märgi.
      </p>

      {grants && <GrantMatcher grants={grants} />}

      <h2>Kõik toetused</h2>
      <div className="chips" role="group" aria-label="Kellele">
        {SEGMENTS.map((s) => (
          <button type="button" key={s.key} className="chip" aria-pressed={segment === s.key} onClick={() => setSegment(s.key)}>
            {s.label}
          </button>
        ))}
      </div>
      <div className="chips" role="group" aria-label="Staatus">
        {VIEWS.map((v) => (
          <button type="button" key={v.key} className="chip" aria-pressed={view === v.key} onClick={() => setView(v.key)}>
            {v.label}
            {grants && ` (${inView(v.key).length})`}
          </button>
        ))}
      </div>

      {error && (
        <div className="error-box" role="alert">
          <p>Toetusi ei õnnestunud laadida. Kontrolli ühendust.</p>
          <button type="button" className="button" onClick={load}>Proovi uuesti</button>
        </div>
      )}
      {!grants && !error && <p className="text-soft">Laen toetusi…</p>}
      {grants && shown.length === 0 && <p>Selles valikus praegu ühtegi toetust pole. Vaata ka teisi vaateid.</p>}

      <div className="grant-list">
        {shown.map((g) => {
          const status = shownStatus(g);
          return (
            <article className="card" key={g.id}>
              <span className={`badge ${BADGE[status]}`}>{status}</span>
              <h2>{g.name}</h2>
              <p>{g.description}</p>
              <dl>
                <dt>Kellele</dt>
                <dd>{AUDIENCE[g.target_segment]}</dd>
                <dt>Summa ja määr</dt>
                <dd>{amount(g)}</dd>
                <dt>Omaosalus</dt>
                <dd>{g.own_contribution || UNKNOWN}</dd>
                <dt>Tähtaeg</dt>
                <dd>{deadline(g)}</dd>
                {status === "peagi" && g.round_opens && (
                  <>
                    <dt>Avaneb</dt>
                    <dd>{date(g.round_opens)} (kavandatud)</dd>
                  </>
                )}
              </dl>
              <p className="text-soft">{g.round_notes}</p>
              {g.requirements.length > 0 && (
                <details>
                  <summary>Tingimused</summary>
                  <ul>{g.requirements.map((r) => <li key={r}>{r}</li>)}</ul>
                </details>
              )}
              <p>
                <a href={g.source_url} target="_blank" rel="noreferrer">{g.provider} ametlik leht</a>
              </p>
              <p className="text-soft grant-checked">
                {g.last_verified ? `Kontrollitud ${date(g.last_verified)}` : "Kontrollimata"}
                {g.checked_via === "otsing" && " otsingu kaudu, lehte ennast avamata"}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
