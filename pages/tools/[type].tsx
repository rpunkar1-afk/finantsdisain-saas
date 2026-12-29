import { useEffect, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { DOCUMENT_TYPES, getDocumentType } from "../../lib/documents/registry";
import type { GeneratedDocument } from "../../lib/documents/generate";
import DocumentResult from "../../components/DocumentResult";

type Values = Record<string, string>;

const storageKey = (id: string) => `finantsdisain_doc_${id}_v1`;
const parse = (v: string) => (/^-?\d[\d\s]*([.,]\d+)?$/.test(v.trim()) ? Number(v.replace(/\s/g, "").replace(",", ".")) : NaN);

/** VKE hindamises juba sisestatud andmed, et neid uuesti ei peaks kirjutama. */
function fromAssessment(): Values {
  try {
    const f = JSON.parse(localStorage.getItem("finantsdisain_vke_v1") || "null")?.form;
    if (!f) return {};
    return Object.fromEntries(
      Object.entries({
        company_name: f.entity_name,
        dscr: f.dscr,
        cost_structure: f.cost_percent, // lehel protsentides
        tax_debt: f.tax_debt,
        revenue_stability: f.revenue_stability,
        company_age: f.company_age,
        accounting_quality: f.accounting_quality,
      }).filter(([, v]) => typeof v === "string" && v),
    ) as Values;
  } catch {
    return {};
  }
}

export default function ToolPage() {
  const router = useRouter();
  const typeId = typeof router.query.type === "string" ? router.query.type : "";
  const config = getDocumentType(typeId);

  const [values, setValues] = useState<Values>({});
  const [errors, setErrors] = useState<Values>({});
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [result, setResult] = useState<GeneratedDocument | null>(null);
  const [restoredFor, setRestoredFor] = useState("");

  useEffect(() => {
    if (!config) return;
    let saved: Values | null = null;
    try {
      saved = JSON.parse(localStorage.getItem(storageKey(config.id)) || "null");
    } catch {}
    const known = new Set(config.fields.map((f) => f.id));
    setValues(saved ?? Object.fromEntries(Object.entries(fromAssessment()).filter(([k]) => known.has(k))));
    setErrors({});
    setFailure(null);
    setResult(null);
    setRestoredFor(config.id);
  }, [config]);
  useEffect(() => {
    if (!config || restoredFor !== config.id) return;
    try {
      localStorage.setItem(storageKey(config.id), JSON.stringify(values));
    } catch {}
  }, [values, config, restoredFor]);

  if (!router.isReady) return null;
  if (!config) {
    return (
      <div className="page">
        <div className="error-box">Sellist dokumenti pole: &quot;{typeId}&quot;.</div>
      </div>
    );
  }

  function setField(id: string, v: string) {
    setValues((prev) => ({ ...prev, [id]: v }));
    setErrors((prev) => ({ ...prev, [id]: "" }));
  }

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    const found: Values = {};
    const input: Record<string, string | number> = {};
    for (const field of config!.fields) {
      const raw = (values[field.id] ?? field.defaultValue ?? "").trim();
      if (!raw) {
        if (field.required) found[field.id] = "See väli on kohustuslik.";
        continue;
      }
      if (field.type !== "number") {
        input[field.id] = raw;
        continue;
      }
      const percent = field.unit === "0-1";
      const n = parse(raw);
      const min = field.min === undefined ? undefined : percent ? field.min * 100 : field.min;
      const max = field.max === undefined ? undefined : percent ? field.max * 100 : field.max;
      if (Number.isNaN(n)) found[field.id] = "Kirjuta number.";
      else if (min !== undefined && n < min) found[field.id] = `Väikseim lubatud arv on ${min}.`;
      else if (max !== undefined && n > max) found[field.id] = `Suurim lubatud arv on ${max}.`;
      else input[field.id] = percent ? n / 100 : n;
    }
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }

    setFailure(null);
    setLoading(true);
    try {
      const res = await fetch("/api/generate-document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ typeId: config!.id, input }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error([data.error, ...(data.errors ?? [])].filter(Boolean).join(" ") || `Viga ${res.status}`);
      setResult(data);
    } catch (err) {
      setFailure(err instanceof TypeError ? "Ühendus puudub." : err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <Head>
        <title>{`${config.title} – Finantsdisain`}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <h1>{config.title}</h1>
      <p className="text-soft">{config.description}</p>

      {!result && (
        <form onSubmit={submit} className="card doc-form" noValidate>
          {config.fields.map((field) => {
            const unit = field.unit === "0-1" ? "%" : field.unit;
            const common = {
              id: field.id,
              value: values[field.id] ?? field.defaultValue ?? "",
              "aria-invalid": !!errors[field.id],
              onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setField(field.id, e.target.value),
            };
            return (
              <div className="field" key={field.id}>
                <label htmlFor={field.id}>
                  {field.label}
                  {unit ? ` (${unit})` : ""}
                  {field.required ? "" : " (pole kohustuslik)"}
                </label>
                {field.type === "textarea" ? (
                  <textarea rows={4} placeholder={field.placeholder} {...common} />
                ) : field.type === "select" ? (
                  <select {...common}>
                    <option value="">Vali</option>
                    {(field.options ?? []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                ) : (
                  <input
                    type="text"
                    inputMode={field.type === "number" ? "decimal" : "text"}
                    placeholder={field.unit === "0-1" ? "nt 45" : field.placeholder}
                    {...common}
                  />
                )}
                {errors[field.id] && <p className="field-error">{errors[field.id]}</p>}
              </div>
            );
          })}
          <button type="submit" className="button" disabled={loading}>
            {loading ? "Koostan…" : "Koosta dokument"}
          </button>
        </form>
      )}

      {failure && (
        <div className="error-box" role="alert">
          <p>{failure} Sinu sisestatud andmed on alles.</p>
          <button type="button" className="button" onClick={() => submit()}>Proovi uuesti</button>
        </div>
      )}

      {result && <DocumentResult document={result} config={config} onReset={() => setResult(null)} />}
    </div>
  );
}

export async function getStaticPaths() {
  return { paths: DOCUMENT_TYPES.map((t) => ({ params: { type: t.id } })), fallback: false };
}

export async function getStaticProps() {
  return { props: {} };
}
