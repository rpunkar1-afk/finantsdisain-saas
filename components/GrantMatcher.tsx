import { useEffect, useState } from "react";
import type { GrantProgram } from "../api/grants";
import type { Company } from "../lib/company/emta";
import { matchGrant, SECTORS, type Profile, type Verdict } from "../lib/grants/match";
import { shownStatus } from "../lib/grants/status";

const KEY = "finantsdisain_grant_profile_v1";
type Fields = Record<string, string>;
type Place = { label: string; county: string; kov: string; settlement: string };

const VERDICT: Record<Verdict, { title: string; badge: string }> = {
  sobib: { title: "Sobib tõenäoliselt", badge: "status-ok" },
  täpsusta: { title: "Vaja täpsustada", badge: "status-warning" },
  "ei sobi": { title: "Ei sobi", badge: "status-blocked" },
};
const ROUND = {
  avatud: "voor on avatud",
  peagi: "voor avaneb peagi",
  suletud: "voor on praegu suletud",
  "vajab kontrolli": "vooru seis vajab kontrolli",
};

const toNumber = (v?: string) => (v && /^\d[\d\s]*([.,]\d+)?$/.test(v.trim()) ? Number(v.replace(/\s/g, "").replace(",", ".")) : undefined);
const toBool = (v?: string) => (v === "yes" ? true : v === "no" ? false : undefined);

export default function GrantMatcher({ grants }: { grants: GrantProgram[] }) {
  const [f, setF] = useState<Fields>({ who: "vke" });
  const [places, setPlaces] = useState<Place[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [show, setShow] = useState(false);
  const [restored, setRestored] = useState(false);
  const [company, setCompany] = useState<Company | null>(null);
  const [companyNote, setCompanyNote] = useState<string | null>(null);
  const [loadingCompany, setLoadingCompany] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      // Vestluses juba öeldut uuesti ei küsita.
      const chat = JSON.parse(localStorage.getItem("finantsdisain_chat_v1") || "{}");
      const who = chat.topic === "ky" || chat.who === "ky" || chat.grant_who === "ky" ? "ky" : "vke";
      setF(saved ?? { who });
    } catch {}
    setRestored(true);
  }, []);
  useEffect(() => {
    if (!restored) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(f));
    } catch {}
  }, [f, restored]);

  const set = (k: string, v: string) => setF((old) => ({ ...old, [k]: v }));

  async function findPlace() {
    setError(null);
    setPlaces(null);
    setSearching(true);
    try {
      const res = await fetch(`/api/address?q=${encodeURIComponent(f.place ?? "")}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (data.places.length === 1) choose(data.places[0]);
      else setPlaces(data.places);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Otsing ebaõnnestus. Proovi uuesti.");
    } finally {
      setSearching(false);
    }
  }

  function choose(p: Place) {
    setF((old) => ({ ...old, place: p.label, county: p.county, kov: p.kov, settlement: p.settlement }));
    setPlaces(null);
  }

  async function findCompany() {
    setCompany(null);
    setCompanyNote(null);
    setLoadingCompany(true);
    try {
      const res = await fetch(`/api/company?code=${encodeURIComponent((f.code ?? "").trim())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const c: Company = data.company;
      setCompany(c);
      // Varasema ettevõtte andmed ei tohi alles jääda.
      setF((old) => ({
        ...old,
        county: c.county ?? "",
        kov: c.kov ?? "",
        settlement: "",
        place: [c.kov, c.county].filter(Boolean).join(", "),
        sector: c.sector ?? "",
        employees: c.employees === undefined ? "" : String(c.employees),
        age: "",
        revenue: "",
      }));
    } catch (err) {
      setCompanyNote(err instanceof Error && err.message ? err.message : "Otsing ebaõnnestus. Proovi uuesti.");
    } finally {
      setLoadingCompany(false);
    }
  }

  const profile: Profile = {
    who: f.who === "ky" ? "ky" : "vke",
    county: f.county || undefined,
    kov: f.kov || undefined,
    settlement: f.settlement || undefined,
    sector: f.sector || undefined,
    age: toNumber(f.age),
    employees: toNumber(f.employees),
    revenue: toNumber(f.revenue),
    parking: toNumber(f.parking),
    netArea: toNumber(f.netArea),
    builtBefore2000: toBool(f.builtBefore2000),
    mostlyPrivate: toBool(f.mostlyPrivate),
    newPermit: toBool(f.newPermit),
  };
  const results = grants
    .map((g) => ({ g, match: matchGrant(g, profile), round: shownStatus(g) }))
    .filter((r) => r.g.target_segment === "both" || r.g.target_segment === profile.who);

  const numberField = (key: string, label: string) => {
    const bad = !!f[key] && toNumber(f[key]) === undefined;
    return (
      <div className="field">
        <label htmlFor={key}>{label}</label>
        <input id={key} inputMode="decimal" value={f[key] ?? ""} onChange={(e) => set(key, e.target.value)} aria-invalid={bad} />
        {bad && <p className="field-error">Kirjuta number.</p>}
      </div>
    );
  };
  const yesNo = (key: string, label: string) => (
    <div className="field">
      <label htmlFor={key}>{label}</label>
      <select id={key} value={f[key] ?? ""} onChange={(e) => set(key, e.target.value)}>
        <option value="">Ma ei tea</option>
        <option value="yes">Jah</option>
        <option value="no">Ei</option>
      </select>
    </div>
  );

  return (
    <section className="card matcher">
      <h2>Kas mõni toetus sobib sulle?</h2>
      <p className="text-soft">Täida, mida tead. Tühjaks võib jätta. See on eelkontroll, otsuse teeb toetuse andja.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setShow(true);
          if (f.place?.trim() && !f.kov) findPlace();
        }}
        noValidate
      >
        <div className="chips" role="group" aria-label="Kellele toetust otsid">
          {[["vke", "Ettevõte"], ["ky", "Korteriühistu"]].map(([k, label]) => (
            <button type="button" key={k} className="chip" aria-pressed={profile.who === k} onClick={() => set("who", k)}>
              {label}
            </button>
          ))}
        </div>

        {profile.who === "vke" && (
          <div className="field">
            <label htmlFor="code">Registrikood (täidab osa välju ise)</label>
            <div className="place-row">
              <input
                id="code"
                inputMode="numeric"
                autoComplete="off"
                value={f.code ?? ""}
                onChange={(e) => set("code", e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    findCompany();
                  }
                }}
              />
              <button type="button" className="button secondary" onClick={findCompany} disabled={loadingCompany}>
                {loadingCompany ? "Otsin…" : "Täida"}
              </button>
            </div>
            {companyNote && <p className="field-error" role="alert">{companyNote}</p>}
            {company && (
              <div className="found" role="status">
                <p><strong>{company.name}</strong></p>
                <p>
                  EMTA avaandmed seisuga {company.dataDate}. Asukoht on registreeritud aadress ja tegevusala
                  põhitegevus. Kontrolli, et need käiksid ka projekti kohta.
                </p>
                {company.turnover && (
                  <p>
                    Käive {company.turnover.year}. aastal
                    {company.turnover.quarters < 4 && ` (${company.turnover.quarters} kvartalit)`}:{" "}
                    {company.turnover.amount.toLocaleString("et-EE")} €. See ei ole sama mis müügitulu aruandes.
                  </p>
                )}
                <p>Ettevõtte vanus ja müügitulu lisa ise.</p>
              </div>
            )}
          </div>
        )}

        <div className="field">
          <label htmlFor="place">Asukoht (alevik, küla, linn või aadress)</label>
          <div className="place-row">
            <input
              id="place"
              value={f.place ?? ""}
              autoComplete="off"
              onChange={(e) => setF((old) => ({ ...old, place: e.target.value, county: "", kov: "", settlement: "" }))}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  findPlace();
                }
              }}
            />
            <button type="button" className="button secondary" onClick={findPlace} disabled={searching}>
              {searching ? "Otsin…" : "Leia"}
            </button>
          </div>
          <p className="text-soft hint">{f.kov ? `Valitud: ${f.county}, ${f.kov}` : "Otsing käib Maa-ameti aadressiteenusest."}</p>
          {error && <p className="field-error" role="alert">{error}</p>}
          {places && places.length === 0 && <p className="field-error">Sellist kohta ei leidnud. Proovi ainult küla, aleviku või linna nime.</p>}
          {places?.map((p) => (
            <button type="button" className="answer" key={p.label} onClick={() => choose(p)}>
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid-2">
          {profile.who === "vke" ? (
            <>
              <div className="field">
                <label htmlFor="sector">Projekti tegevusala</label>
                <select id="sector" value={f.sector ?? ""} onChange={(e) => set("sector", e.target.value)}>
                  <option value="">Vali</option>
                  {SECTORS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
              {numberField("age", "Ettevõtte vanus aastates")}
              {numberField("employees", "Töötajate arv")}
              {numberField("revenue", "Väiksem müügitulu kahel viimasel aastal, €")}
            </>
          ) : (
            <>
              {numberField("parking", "Parkimiskohtade arv")}
              {numberField("netArea", "Maja suletud netopind, m²")}
              {yesNo("builtBefore2000", "Kas maja on ehitatud enne 2000. aastat?")}
              {yesNo("mostlyPrivate", "Kas vähemalt 80% korteritest kuulub eraisikutele?")}
              {yesNo("newPermit", "Kas ehitusluba või -teatis on antud pärast 10.03.2021?")}
            </>
          )}
        </div>
        <button type="submit" className="button">Näita sobivaid toetusi</button>
      </form>

      {show && (
        <div aria-live="polite">
          {(["sobib", "täpsusta", "ei sobi"] as Verdict[]).map((v) => {
            const list = results.filter((r) => r.match.verdict === v);
            if (!list.length) return null;
            return (
              <div key={v}>
                <h3>{VERDICT[v].title} ({list.length})</h3>
                {list.map(({ g, match, round }) => (
                  <div className="match" key={g.id}>
                    <p>
                      <span className={`badge ${VERDICT[v].badge}`}>{v}</span> <strong>{g.name}</strong>
                      <span className="text-soft">, {ROUND[round]}</span>
                    </p>
                    {match.reasons.map((r) => <p key={r}>{r}</p>)}
                    {match.missing.length > 0 && v !== "ei sobi" && <p>Vaja teada: {match.missing.join("; ")}.</p>}
                    <a href={g.source_url} target="_blank" rel="noreferrer">{g.provider} leht</a>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
