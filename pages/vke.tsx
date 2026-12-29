import { useEffect, useState } from "react";
import Head from "next/head";
import UploadPDF from "../components/UploadPDF";
import VKEResults from "../components/VKEResults";
import { computeCostStructure, type NormalizedStatement } from "../lib/normalization";
import { demoStatement } from "../lib/demoStatement";
import type { ScoringResult } from "../lib/scoring";
import type { ActionItem } from "../lib/opportunities";
import type { GrantProgram } from "../api/grants";

const STORAGE_KEY = "finantsdisain_vke_v1";

const SELECTS = {
  revenue_stability: {
    label: "Käive viimastel kuudel",
    options: [
      ["cv_low_trend_up", "Ühtlane ja kasvab"],
      ["cv_low_trend_flat", "Ühtlane, ei kasva"],
      ["cv_mid_trend_flat", "Kõigub mõõdukalt"],
      ["cv_high_trend_down", "Kõigub palju ja väheneb"],
    ],
  },
  company_age: {
    label: "Ettevõtte vanus",
    options: [
      ["0m_6m", "Kuni 6 kuud"],
      ["6m_12m", "6–12 kuud"],
      ["1y_3y", "1–3 aastat"],
      ["3y_plus", "Üle 3 aasta"],
    ],
  },
  accounting_quality: {
    label: "Raamatupidamine ja arvete maksmine",
    options: [
      ["consistent_no_arrears", "Korras, viiviseid pole"],
      ["consistent_minor_arrears", "Korras, väikesed viivised"],
      ["inconsistent_no_arrears", "Ebaühtlane, viiviseid pole"],
      ["inconsistent_with_arrears", "Ebaühtlane, viivistega"],
    ],
  },
} as const;

const EMPTY = {
  entity_name: "",
  dscr: "",
  cost_percent: "",
  tax_debt: "",
  revenue_stability: "",
  company_age: "",
  accounting_quality: "",
  cash: "",
  payments: "",
};
type Form = typeof EMPTY;

export interface VKEResult {
  score: ScoringResult;
  actions: ActionItem[];
  grants: GrantProgram[] | null;
}

// Eesti kirjaviis: "45 000,50" -> 45000.5. Tühi või vigane -> NaN.
const num = (v: string) => (v.trim() === "" ? NaN : Number(v.replace(/\s/g, "").replace(",", ".")));

function validate(f: Form): Partial<Record<keyof Form, string>> {
  const errors: Partial<Record<keyof Form, string>> = {};
  if (!(num(f.dscr) >= 0 && num(f.dscr) <= 1000)) errors.dscr = "Sisesta arv, näiteks 1,4. Kui sa ei tea, kasuta arvutajat.";
  if (!(num(f.cost_percent) >= 0 && num(f.cost_percent) <= 100)) errors.cost_percent = "Sisesta protsent vahemikus 0–100.";
  if (!(num(f.tax_debt) >= 0)) errors.tax_debt = "Sisesta summa eurodes. Kui võlga pole, kirjuta 0.";
  for (const key of ["revenue_stability", "company_age", "accounting_quality"] as const) {
    if (!f[key]) errors[key] = "Vali üks vastus.";
  }
  return errors;
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || `Päring ebaõnnestus (${res.status})`);
  }
  return res.json();
}

export default function VKE() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<Form>(EMPTY);
  const [statement, setStatement] = useState<NormalizedStatement | null>(null);
  const [source, setSource] = useState<"väljavõte" | "näidis" | "käsitsi">("käsitsi");
  const [result, setResult] = useState<VKEResult | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [failure, setFailure] = useState<{ message: string; retry: () => void } | null>(null);
  const [busy, setBusy] = useState(false);
  const [restored, setRestored] = useState(false);

  // Lehe värskendamine ei tohi andmeid kustutada.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved) {
        setStep(saved.step);
        setForm({ ...EMPTY, ...saved.form });
        setStatement(saved.statement);
        setSource(saved.source);
        setResult(saved.result);
      }
    } catch {}
    setRestored(true);
  }, []);
  useEffect(() => {
    if (!restored) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ step, form, statement, source, result }));
    } catch {}
  }, [restored, step, form, statement, source, result]);

  const set = (key: keyof Form, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  function useStatement(norm: NormalizedStatement, from: "väljavõte" | "näidis") {
    const { ratio } = computeCostStructure(norm);
    setStatement(norm);
    setSource(from);
    if (ratio !== null) set("cost_percent", String(Math.round(ratio * 100)));
    setStep(2);
  }

  async function loadDemo() {
    setFailure(null);
    setBusy(true);
    try {
      useStatement(await postJson<NormalizedStatement>("/api/normalize", demoStatement()), "näidis");
    } catch (err) {
      setFailure({ message: (err as Error).message, retry: loadDemo });
    } finally {
      setBusy(false);
    }
  }

  async function calculate() {
    setFailure(null);
    setBusy(true);
    try {
      const score = await postJson<ScoringResult>("/api/score", {
        segment: "vke",
        input: {
          dscr: num(form.dscr),
          cost_structure: num(form.cost_percent) / 100,
          tax_debt: num(form.tax_debt),
          revenue_stability: form.revenue_stability,
          company_age: form.company_age,
          accounting_quality: form.accounting_quality,
        },
      });
      const { action_plan } = await postJson<{ action_plan: ActionItem[] }>("/api/opportunities", score);
      const grants = await fetch("/api/grants?segment=vke")
        .then((r) => (r.ok ? r.json().then((d) => d.grants as GrantProgram[]) : null))
        .catch(() => null);
      setResult({ score, actions: action_plan, grants });
      setStep(3);
      window.scrollTo(0, 0);
    } catch (err) {
      setFailure({ message: (err as Error).message, retry: calculate });
    } finally {
      setBusy(false);
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) document.getElementById(first)?.focus();
    else calculate();
  }

  function reset() {
    if (!window.confirm("Kustutan sisestatud andmed ja alustan uuesti?")) return;
    setForm(EMPTY);
    setStatement(null);
    setResult(null);
    setSource("käsitsi");
    setStep(1);
  }

  const dscrHelp = num(form.cash) >= 0 && num(form.payments) > 0 ? num(form.cash) / num(form.payments) : null;
  const summary = statement ? computeCostStructure(statement) : null;

  // Tavaline funktsioon (mitte komponent), et sisestamisel fookus ei kaoks.
  const input = (id: keyof Form, label: string, help?: string) => (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        inputMode={id === "entity_name" ? "text" : "decimal"}
        value={form[id]}
        onChange={(e) => set(id, e.target.value)}
        aria-invalid={!!errors[id]}
        aria-describedby={`${id}-note`}
      />
      <p id={`${id}-note`} className={errors[id] ? "field-error" : "field-help"}>
        {errors[id] ?? help}
      </p>
    </div>
  );

  return (
    <div className={step === 3 ? "page-wide" : "page"}>
      <Head>
        <title>Ettevõtte finantsvalmidus – Finantsdisain</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <h1>Ettevõtte finantsvalmidus</h1>
      <ol className="steps no-print">
        {["Andmed", "Näitajad", "Tulemus"].map((name, i) => (
          <li key={name} className={step > i + 1 ? "done" : ""} aria-current={step === i + 1 ? "step" : undefined}>
            {i + 1}. {name}
          </li>
        ))}
      </ol>

      {failure && (
        <div className="error-box" role="alert">
          <p>{failure.message}. Sinu andmed on alles.</p>
          <button type="button" className="button" onClick={failure.retry}>
            Proovi uuesti
          </button>
        </div>
      )}

      {step === 1 && (
        <>
          <div className="choices">
            <button type="button" className="choice" onClick={loadDemo} disabled={busy}>
              <strong>Proovi näidisega</strong>
              <span>Väljamõeldud väljavõte, sinu andmeid pole vaja.</span>
            </button>
            <button type="button" className="choice" onClick={() => { setStatement(null); setSource("käsitsi"); setStep(2); }}>
              <strong>Sisestan käsitsi</strong>
              <span>Vasta kuuele küsimusele.</span>
            </button>
          </div>
          <div className="card">
            <h2>Lisa pangaväljavõte</h2>
            <p className="text-soft">
              PDF, Swedbank, SEB või Nordea. Tehingute lugemiseks saadetakse väljavõtte tekst Anthropicu tehisaru teenusele.
            </p>
            <UploadPDF onComplete={(_parsed, norm) => useStatement(norm, "väljavõte")} />
          </div>
        </>
      )}

      {step === 2 && (
        <form onSubmit={submit} noValidate className="card">
          <h2>Kontrolli näitajaid</h2>
          {summary && (
            <p className="text-soft">
              {source === "näidis" ? "NÄIDISANDMED. " : ""}
              Väljavõttest: {summary.transactionCount} tehingut, {summary.periodStart} – {summary.periodEnd}. Püsikulude osakaal on
              ette täidetud, kontrolli see üle.
            </p>
          )}
          {input("entity_name", "Ettevõtte nimi (soovi korral)")}
          {input("dscr", "DSCR: mitu korda katab raha laenumakseid", "Näiteks 1,4. Laenuta ettevõttel arvesta planeeritava laenu makseid.")}
          <details>
            <summary>Ma ei tea DSCR-i, arvuta</summary>
            {input("cash", "Aastas laenumakseteks vaba raha (€)")}
            {input("payments", "Laenu- ja liisingumaksed aastas (€)")}
            <button
              type="button"
              className="button secondary"
              disabled={dscrHelp === null}
              onClick={() => set("dscr", dscrHelp!.toFixed(2).replace(".", ","))}
            >
              {dscrHelp === null ? "Täida mõlemad lahtrid" : `Kasuta väärtust ${dscrHelp.toFixed(2).replace(".", ",")}`}
            </button>
          </details>
          <div className="grid-2">
            {input("cost_percent", "Püsikulude osakaal kõigist kuludest (%)", "Üür, liising, kindlustus, kommunaalid.")}
            {input("tax_debt", "Maksuvõlg (€)", "Kui võlga pole, kirjuta 0.")}
          </div>
          {(Object.keys(SELECTS) as (keyof typeof SELECTS)[]).map((key) => (
            <div className="field" key={key}>
              <label htmlFor={key}>{SELECTS[key].label}</label>
              <select id={key} value={form[key]} onChange={(e) => set(key, e.target.value)} aria-invalid={!!errors[key]}>
                <option value="">Vali…</option>
                {SELECTS[key].options.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              {errors[key] && <p className="field-error">{errors[key]}</p>}
            </div>
          ))}
          <button className="button" type="submit" disabled={busy}>
            {busy ? "Arvutan…" : "Arvuta skoor"}
          </button>{" "}
          <button type="button" className="button secondary" onClick={() => setStep(1)}>
            Tagasi
          </button>
        </form>
      )}

      {step === 3 && result && (
        <VKEResults
          result={result}
          entityName={form.entity_name}
          statement={statement}
          isDemo={source === "näidis"}
          onEdit={() => setStep(2)}
          onReset={reset}
        />
      )}
    </div>
  );
}
