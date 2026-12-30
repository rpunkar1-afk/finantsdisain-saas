import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import ReportView from "../components/ReportView";
import type { Report, ReportInput } from "../lib/reporting";

export default function ReportPage() {
  const router = useRouter();
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!router.isReady) return;

    const reportId = router.query.id;
    if (typeof reportId === "string") {
      // Samm 12: salvestatud raporti taastamine Netlify Blobs-ist ID järgi
      fetch(`/api/report?id=${encodeURIComponent(reportId)}`)
        .then(async (res) => {
          if (!res.ok) {
            const body = await res.json().catch(() => ({}));
            throw new Error(body.error || `Raporti laadimine ebaõnnestus (${res.status})`);
          }
          return res.json();
        })
        .then((data: Report) => setReport(data))
        .catch((err) => setError(err instanceof Error ? err.message : String(err)))
        .finally(() => setLoading(false));
      return;
    }

    const raw = sessionStorage.getItem("finantsdisain_report_input");
    if (!raw) {
      setError("Raporti sisendandmeid ei leitud. Alusta ettevõtte või ühistu lehelt.");
      setLoading(false);
      return;
    }

    let input: ReportInput;
    try {
      input = JSON.parse(raw);
    } catch {
      setError("Salvestatud raporti sisend on vigane.");
      setLoading(false);
      return;
    }

    fetch("/api/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    })
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || `Raporti genereerimine ebaõnnestus (${res.status})`);
        }
        return res.json();
      })
      .then((data: Report) => setReport(data))
      .catch((err) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false));
  }, [router.isReady, router.query.id]);

  return (
    <div className="page">
      <Head>
        <title>Raport – Finantsdisain</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      {loading && <p className="text-soft">Genereerin raportit…</p>}
      {error && (
        <div className="error-box" role="alert">
          <p>{error}</p>
          <button type="button" className="button" onClick={() => window.location.reload()}>Proovi uuesti</button>{" "}
          <a href="/vke">Tagasi andmete juurde</a>
        </div>
      )}
      {report && (
        <>
          <ReportView report={report} />
          {report.report_id && (
            <p className="text-soft mono" style={{ fontSize: "0.8rem", marginTop: "1rem" }}>
              Raporti link kehtib 30 päeva. Igaüks, kellel on link, näeb raportit:{" "}
              <a className="report-link" href={`/report?id=${report.report_id}`}>/report?id={report.report_id}</a>
            </p>
          )}
        </>
      )}
    </div>
  );
}
