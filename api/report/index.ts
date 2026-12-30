// Netlify Function (v2, Web API handler)
// Samm 10: Raportigeneraatori endpoint
// Sisend: ReportInput (profile, scoringResult, actionPlan?, kyReadiness?, matchedGrants)
// Väljund: Report (narratiivsed sektsioonid + raw_data)

import { generateReport, type ReportInput, type Report } from "../../lib/reporting";
import { buildPlainReport } from "../../lib/reporting/plain";
import { getStore } from "../../lib/storage";
import { randomUUID } from "crypto";

export const config = {
  path: "/api/report",
};

export default async function handler(req: Request): Promise<Response> {
  if (req.method === "GET") {
    const url = new URL(req.url);
    const reportId = url.searchParams.get("id");
    if (!reportId) {
      return jsonResponse({ error: "Query param 'id' on kohustuslik GET päringul" }, 400);
    }
    try {
      const reportsStore = getStore("reports");
      const data = await reportsStore.getJSON(reportId);
      if (!data) {
        return jsonResponse({ error: `Raportit id="${reportId}" ei leitud või on aegunud` }, 404);
      }
      return jsonResponse(data, 200);
    } catch (err) {
      return jsonResponse({ error: "Raporti taastamine ebaõnnestus" }, 500);
    }
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  let input: ReportInput;
  try {
    input = (await req.json()) as ReportInput;
  } catch (err) {
    return jsonResponse({ error: "Vigane JSON sisend" }, 400);
  }

  if (!input.profile || !input.scoringResult || !Array.isArray(input.matchedGrants)) {
    return jsonResponse(
      { error: "Sisend peab sisaldama 'profile', 'scoringResult' ja 'matchedGrants' väljasid" },
      400,
    );
  }

  try {
    // Ilma võtmeta või API tõrke korral koostatakse raport ainult arvutatud andmetest.
    const apiKey = process.env.ANTHROPIC_API_KEY;
    let report: Report;
    try {
      report = apiKey ? await generateReport(input, apiKey) : buildPlainReport(input);
    } catch (err) {
      console.error("Tehisaru raport ebaõnnestus:", err);
      report = buildPlainReport(input);
    }
    const reportId = randomUUID();
    report.report_id = reportId;

    try {
      const reportsStore = getStore("reports");
      await reportsStore.setJSON(reportId, report);
    } catch (err) {
      console.error("Raporti salvestus ebaõnnestus:", err);
      // Ilma salvestiseta oleks link katki, seega ei anna seda välja.
      delete report.report_id;
    }

    return jsonResponse(report, 200);
  } catch (err) {
    return jsonResponse({ error: "Raporti genereerimine ebaõnnestus" }, 502);
  }
}

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" },
  });
}
