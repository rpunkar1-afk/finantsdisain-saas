import { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import ReadinessCard, { CHECK_LABEL } from "../components/ReadinessCard";
import type { KYReadinessResult } from "../lib/ky/readiness";

const KEY = "finantsdisain_ky_v1";
type Form = Record<string, string>;

const NUMBERS = [
  { id: "debt_percent", label: "Liikmete võlad, % majanduskuludest", help: "Küsi raamatupidajalt. Näiteks 4.", max: 100 },
  { id: "maintenance_fund_coverage", label: "Hooldusfondi kate, €/m² kuus", help: "Küsi raamatupidajalt. Näiteks 0,8.", max: 1000 },
];
const SELECTS = [
  { id: "general_meeting_decision", label: "Kas üldkoosolek on otsustanud?", options: [["two_thirds_majority", "Jah, vähemalt 2/3 poolt"], ["simple_majority", "Jah, üle poole poolt"], ["missing", "Otsust veel pole"]] },
  { id: "energy_label", label: "Energiamärgis", options: [...["A", "B", "C", "D", "E", "F", "G"].map((l) => [l, l]), ["none", "Märgist pole"]] },
  { id: "technical_consultant", label: "Kas tehniline konsultant on kaasatud?", options: [["engaged", "Jah"], ["not_engaged", "Ei"]] },
];

const parse = (v?: string) => (v && /^\d+([.,]\d+)?$/.test(v.trim()) ? Number(v.trim().replace(",", ".")) : NaN);

export default function KY() {
  const router = useRouter();
  const [form, setForm] = useState<Form>({});
  const [errors, setErrors] = useState<Form>({});
  const [result, setResult] = useState<KYReadinessResult | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved) {
        setForm(saved.form);
        setResult(saved.result);
      }
    } catch {}
    setRestored(true);
  }, []);
  useEffect(() => {
    if (!restored) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ form, result }));
    } catch {}
  }, [form, result, restored]);

  function set(id: string, v: string) {
    setForm((f) => ({ ...f, [id]: v }));
    setErrors((e) => ({ ...e, [id]: "" }));
    setResult(null); // muudetud andmetega ei tohi vana tulemus alles jääda
  }

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    const found: Form = {};
    for (const n of NUMBERS) {
      const v = parse(form[n.id]);
      if (Number.isNaN(v)) found[n.id] = "Kirjuta number.";
      else if (v > n.max) found[n.id] = `Arv saab olla kuni ${n.max}.`;
    }
    for (const s of SELECTS) if (!form[s.id]) found[s.id] = "Vali vastus.";
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }

    setFailure(null);
    setLoading(true);
    try {
      const res = await fetch("/api/ky-readiness", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ky_debt_ratio: parse(form.debt_percent) / 100,
          maintenance_fund_coverage: parse(form.maintenance_fund_coverage),
          general_meeting_decision: form.general_meeting_decision,
          energy_label: form.energy_label,
          technical_consultant: form.technical_consultant,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (err) {
      setFailure(err instanceof TypeError ? "Ühendus puudub." : err instanceof Error && err.message ? err.message : "Kontroll ebaõnnestus.");
    } finally {
      setLoading(false);
    }
  }

  function report() {
    if (!result) return;
    sessionStorage.setItem(
      "finantsdisain_report_input",
      JSON.stringify({
        profile: { entity_name: form.entity_name || "Nimetu korteriühistu", segment: "ky", period_analyzed: "Käsitsi sisestatud andmed" },
        scoringResult: {
          score: result.score,
          risk_level: result.risk_level,
          strengths: result.checklist.filter((c) => c.status === "ok").map((c) => `${c.label}: ${c.detail}`),
          weaknesses: result.checklist.filter((c) => c.status !== "ok").map((c) => `${c.label}: ${c.detail}`),
          breakdown: [],
        },
        kyReadiness: {
          overall_ready: result.overall_ready,
          checklist_summary: result.checklist.map((c) => `${c.label}: ${CHECK_LABEL[c.status]}`).join("; "),
          next_steps: result.next_steps,
        },
        matchedGrants: [],
      }),
    );
    router.push("/report");
  }

  function reset() {
    if (!window.confirm("Kustutan sisestatud andmed ja tulemuse?")) return;
    setForm({});
    setErrors({});
    setResult(null);
  }

  const problem = (id: string) => errors[id] && <p className="field-error">{errors[id]}</p>;

  return (
    <div className="page">
      <Head>
        <title>Korteriühistu valmisolek – Finantsdisain</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <h1>Kas ühistu on remondilaenuks valmis?</h1>
      <p className="text-soft">Viis küsimust. Vastused jäävad sinu brauserisse.</p>

      <form onSubmit={submit} className="card" noValidate>
        <div className="field">
          <label htmlFor="entity_name">Ühistu nimi (pole kohustuslik)</label>
          <input id="entity_name" type="text" value={form.entity_name ?? ""} onChange={(e) => setForm({ ...form, entity_name: e.target.value })} />
        </div>
        {NUMBERS.map((n) => (
          <div className="field" key={n.id}>
            <label htmlFor={n.id}>{n.label}</label>
            <input id={n.id} inputMode="decimal" value={form[n.id] ?? ""} onChange={(e) => set(n.id, e.target.value)} aria-invalid={!!errors[n.id]} />
            <p className="text-soft hint">{n.help}</p>
            {problem(n.id)}
          </div>
        ))}
        {SELECTS.map((s) => (
          <div className="field" key={s.id}>
            <label htmlFor={s.id}>{s.label}</label>
            <select id={s.id} value={form[s.id] ?? ""} onChange={(e) => set(s.id, e.target.value)} aria-invalid={!!errors[s.id]}>
              <option value="">Vali</option>
              {s.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            {problem(s.id)}
          </div>
        ))}
        <button className="button" type="submit" disabled={loading}>
          {loading ? "Kontrollin…" : "Kontrolli valmisolekut"}
        </button>
      </form>

      {failure && (
        <div className="error-box" role="alert">
          <p>{failure} Sinu andmed on alles.</p>
          <button type="button" className="button" onClick={() => submit()}>Proovi uuesti</button>
        </div>
      )}

      {result && (
        <div aria-live="polite">
          <ReadinessCard result={result} />
          <div className="hero-actions">
            <button type="button" className="button" onClick={report}>Koosta raport</button>
            <Link className="button secondary" href="/grants">Vaata ühistu toetusi</Link>
            <button type="button" className="button secondary" onClick={reset}>Alusta uuesti</button>
          </div>
        </div>
      )}

      <p className="text-soft">
        Ei tea veel vastuseid?{" "}
        <a href="https://tally.so/r/9q0pgQ" target="_blank" rel="noopener noreferrer">Täida lühike kiirvorm</a>
      </p>
    </div>
  );
}
