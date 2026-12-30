// Netlify Function (v2, Web API handler)
// Samm 3: Normaliseerija endpoint
// Sisend: Sammu 2 (parse-statement) JSON väljund
// Väljund: ühtne struktuur (date, amount, description, merchant, category, account, balance)

import { normalizeStatement, type RawParseResult } from "../../lib/normalization";

export const config = {
  path: "/api/normalize",
};

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  let raw: RawParseResult;
  try {
    raw = (await req.json()) as RawParseResult;
  } catch (err) {
    return jsonResponse({ error: "Vigane JSON sisend" }, 400);
  }

  if (!raw || !Array.isArray(raw.transactions)) {
    return jsonResponse(
      { error: "Sisend peab sisaldama 'transactions' massiivi (vt parse-statement väljund)" },
      400,
    );
  }

  try {
    const result = normalizeStatement(raw);
    // Profiili ei salvestata: see sisaldab kliendi tehinguid.
    return jsonResponse(result, 200);
  } catch (err) {
    return jsonResponse({ error: "Normaliseerimine ebaõnnestus" }, 500);
  }
}

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" },
  });
}
