// Netlify Function (v2, Web API handler)
// Samm 2: PDF parser (v2 — parandatud pärast live 413 viga)
// Voog: PDF tekstiekstraktsioon toimub NÜÜD BRAUSERIS (pdfjs-dist, components/UploadPDF.tsx),
// see endpoint saab ainult ekstraheeritud teksti JSON-ina -> Claude API -> struktureeritud JSON.
// Muudatuse põhjus: originaalne multipart/form-data PDF üleslaadimine ületas Netlify
// Functions'i sünkroonse päringu payload piiri (~6MB, base64 kodeeringuga ~4.5MB
// kasutatavat) reaalsete pangaväljavõtetega (testitud fail: 6.8MB). Tekst on
// tavaliselt <1% PDF-faili suurusest, mistõttu see probleem kaob täielikult.
// Toetab: Nordea, Swedbank, SEB pangaväljavõtted

import Anthropic from "@anthropic-ai/sdk";

export const config = {
  path: "/api/parse-statement",
};

export interface ParsedTransaction {
  date: string; // ISO 8601 (YYYY-MM-DD)
  amount: number; // positiivne = sissetulek, negatiivne = väljaminek
  description: string;
  balance: number | null;
}

export interface ParseStatementResult {
  bank: "nordea" | "swedbank" | "seb" | "unknown";
  account_number: string | null;
  currency: string;
  period_start: string | null;
  period_end: string | null;
  transactions: ParsedTransaction[];
  warnings: string[];
}

interface ParseStatementRequestBody {
  text: string;
  filename?: string;
}

const SUPPORTED_BANKS = ["nordea", "swedbank", "seb"] as const;

const EXTRACTION_SYSTEM_PROMPT = `Sa oled pangaväljavõtete struktureeritud andmete ekstraheerija.
Sisend on Eesti panga (Nordea, Swedbank või SEB) kontoväljavõtte toorest PDF-tekstist.
MÄRKUS: sisend võib olla ainult OSA pikemast dokumendist (üks tükk mitmest, jaotatud tehnilistel põhjustel) —
ära hoiata "dokument on puudulik" ainult seetõttu, et konto/pangainfo ei kordu igal tükil;
kui konkreetne tükk ei sisalda päiseinfot (pank, konto, periood), kasuta lihtsalt null nende väljade jaoks.
Tuvasta pank teksti formaadi/päise järgi, kui see on selles tükis nähtaval.

Tagasta AINULT JSON, ilma preambulita, ilma markdown-koodiplokkideta, täpselt selle skeemi järgi:
{
  "bank": "nordea" | "swedbank" | "seb" | "unknown",
  "account_number": string | null,
  "currency": string,
  "period_start": "YYYY-MM-DD" | null,
  "period_end": "YYYY-MM-DD" | null,
  "transactions": [
    { "date": "YYYY-MM-DD", "amount": number, "description": string, "balance": number | null }
  ],
  "warnings": string[]
}

Reeglid:
- amount: positiivne sissetuleku korral, negatiivne väljamineku korral
- date: alati ISO 8601 formaadis (YYYY-MM-DD), teisenda panga formaadist (nt DD.MM.YYYY)
- Kui panka ei tuvastata, kasuta "unknown" ja lisa warnings kirje
- Kui väljad puuduvad, kasuta null (mitte tühja stringi)
- Kui tekst on liiga hägune/mittetäielik, ekstraheeri mis võimalik ja lisa warnings kirje probleemi kohta
- Ära leiuta tehinguid, mida tekstis ei ole
- Vasta ainult JSON objektiga, mitte millegi muuga`;

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return jsonResponse(
      { error: "Server misconfiguration: ANTHROPIC_API_KEY puudub" },
      500,
    );
  }

  let body: ParseStatementRequestBody;
  try {
    body = (await req.json()) as ParseStatementRequestBody;
  } catch (err) {
    return jsonResponse({ error: "Vigane JSON sisend" }, 400);
  }

  const rawText = body.text;
  if (!rawText || typeof rawText !== "string" || rawText.trim().length === 0) {
    return jsonResponse({ error: "Väli 'text' puudub või on tühi" }, 400);
  }

  // Leht saadab kuni 20 000 märgi kaupa; piir kaitseb Claude API kulu kuritarvitamise eest.
  if (rawText.length > 40_000) {
    return jsonResponse({ error: "Tekst on ühe päringu jaoks liiga pikk." }, 413);
  }

  // Väljavõtte teksti ei salvestata: see on tundlik ja leht seda hiljem ei vaja.
  const anthropic = new Anthropic({ apiKey });

  let result: ParseStatementResult;
  try {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 8000,
      system: EXTRACTION_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Pangaväljavõtte toores tekst:\n\n${rawText}`,
        },
      ],
    });

    const textBlock = message.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      return jsonResponse(
        { error: "Claude API ei tagastanud tekstivastust" },
        502,
      );
    }

    const cleaned = textBlock.text
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    result = JSON.parse(cleaned) as ParseStatementResult;
  } catch (err) {
    return jsonResponse(
      { error: "Struktureeritud andmete ekstraheerimine ebaõnnestus" },
      502,
    );
  }

  if (!SUPPORTED_BANKS.includes(result.bank as typeof SUPPORTED_BANKS[number])) {
    result.warnings = result.warnings || [];
    result.warnings.push(
      `Panka ei tuvastatud toetatud loendist (${SUPPORTED_BANKS.join(", ")}); tuvastatud väärtus: ${result.bank}`,
    );
  }

  return jsonResponse(result, 200);
}

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" },
  });
}
