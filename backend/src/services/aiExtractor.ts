import OpenAI from "openai";
import { z } from "zod";
import {
  CRM_STATUSES,
  DATA_SOURCES,
  type CrmRecord,
  type CsvRow,
  type ImportResult,
  type SkippedRecord,
} from "../types.js";

const BATCH_SIZE = Number(process.env.BATCH_SIZE ?? 15);
const MAX_RETRIES = Number(process.env.MAX_RETRIES ?? 3);

const crmRecordSchema = z.object({
  created_at: z.string().default(""),
  name: z.string().default(""),
  email: z.string().default(""),
  country_code: z.string().default(""),
  mobile_without_country_code: z.string().default(""),
  company: z.string().default(""),
  city: z.string().default(""),
  state: z.string().default(""),
  country: z.string().default(""),
  lead_owner: z.string().default(""),
  crm_status: z.string().default(""),
  crm_note: z.string().default(""),
  data_source: z.string().default(""),
  possession_time: z.string().default(""),
  description: z.string().default(""),
  skip: z.boolean().default(false),
  skip_reason: z.string().default(""),
});

const batchResponseSchema = z.object({
  records: z.array(crmRecordSchema),
});

const SYSTEM_PROMPT = `You are a CRM data extraction specialist for GrowEasy.
Map arbitrary CSV rows into standardized CRM lead records.

ALLOWED crm_status values (use exactly one or leave blank):
${CRM_STATUSES.join(", ")}

ALLOWED data_source values (use exactly one or leave blank if none match confidently):
${DATA_SOURCES.join(", ")}

RULES:
1. created_at must be a date string parseable by JavaScript new Date().
2. Use crm_note for remarks, follow-ups, extra emails, extra phone numbers, and any info that doesn't fit other fields.
3. If multiple emails exist: use the first for email, append others to crm_note.
4. If multiple mobiles exist: use the first for mobile_without_country_code, append others to crm_note.
5. country_code should include + prefix when available (e.g. +91).
6. mobile_without_country_code should NOT include country code.
7. Set skip=true if the record has NEITHER a valid email NOR a valid mobile number.
8. Intelligently map columns regardless of naming (e.g. "Phone", "Mobile No", "Contact" -> mobile).
9. Infer status from context when possible; map to allowed values only.
10. Return one output record per input record, in the same order.`;

function buildUserPrompt(rows: CsvRow[], startIndex: number): string {
  const payload = rows.map((row, i) => ({
    rowIndex: startIndex + i,
    data: row,
  }));

  return `Extract CRM records from these CSV rows. Return JSON with shape:
{"records":[{"created_at":"","name":"","email":"","country_code":"","mobile_without_country_code":"","company":"","city":"","state":"","country":"","lead_owner":"","crm_status":"","crm_note":"","data_source":"","possession_time":"","description":"","skip":false,"skip_reason":""}]}

Input rows:
${JSON.stringify(payload, null, 2)}`;
}

function normalizeStatus(status: string): CrmRecord["crm_status"] {
  const upper = status.trim().toUpperCase().replace(/[\s-]+/g, "_");
  if ((CRM_STATUSES as readonly string[]).includes(upper)) {
    return upper as CrmRecord["crm_status"];
  }

  const aliases: Record<string, CrmRecord["crm_status"]> = {
    GOOD_LEAD: "GOOD_LEAD_FOLLOW_UP",
    FOLLOW_UP: "GOOD_LEAD_FOLLOW_UP",
    NOT_DIALED: "DID_NOT_CONNECT",
    DID_NOT_PICK: "DID_NOT_CONNECT",
    SALE: "SALE_DONE",
    CLOSED: "SALE_DONE",
    REJECTED: "BAD_LEAD",
    NOT_INTERESTED: "BAD_LEAD",
  };

  return aliases[upper] ?? "";
}

function normalizeDataSource(source: string): CrmRecord["data_source"] {
  const normalized = source.trim().toLowerCase().replace(/[\s-]+/g, "_");
  if ((DATA_SOURCES as readonly string[]).includes(normalized)) {
    return normalized as CrmRecord["data_source"];
  }
  return "";
}

function hasContactInfo(record: z.infer<typeof crmRecordSchema>): boolean {
  const email = record.email.trim();
  const mobile = record.mobile_without_country_code.trim();
  return email.length > 0 || mobile.length > 0;
}

function normalizeRecord(
  raw: z.infer<typeof crmRecordSchema>,
  rowIndex: number,
  originalData: CsvRow,
): { record?: CrmRecord; skipped?: SkippedRecord } {
  if (raw.skip || !hasContactInfo(raw)) {
    return {
      skipped: {
        rowIndex,
        originalData,
        reason: raw.skip_reason || "Record has neither email nor mobile number",
      },
    };
  }

  let createdAt = raw.created_at.trim();
  if (!createdAt || Number.isNaN(Date.parse(createdAt))) {
    createdAt = new Date().toISOString();
  }

  const record: CrmRecord = {
    created_at: createdAt,
    name: raw.name.trim(),
    email: raw.email.trim(),
    country_code: raw.country_code.trim(),
    mobile_without_country_code: raw.mobile_without_country_code.trim(),
    company: raw.company.trim(),
    city: raw.city.trim(),
    state: raw.state.trim(),
    country: raw.country.trim(),
    lead_owner: raw.lead_owner.trim(),
    crm_status: normalizeStatus(raw.crm_status),
    crm_note: raw.crm_note.trim(),
    data_source: normalizeDataSource(raw.data_source),
    possession_time: raw.possession_time.trim(),
    description: raw.description.trim(),
  };

  return { record };
}

function createOpenAIClient(): OpenAI | null {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey === "your_openai_api_key_here") {
    return null;
  }
  return new OpenAI({ apiKey });
}

async function extractBatchWithAI(
  client: OpenAI,
  rows: CsvRow[],
  startIndex: number,
): Promise<z.infer<typeof batchResponseSchema>> {
  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

  const response = await client.chat.completions.create({
    model,
    temperature: 0.1,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: buildUserPrompt(rows, startIndex) },
    ],
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("Empty response from AI model");
  }

  const parsed = JSON.parse(content);
  return batchResponseSchema.parse(parsed);
}

const FIELD_MAPPINGS: { field: string; patterns: RegExp[] }[] = [
  { field: "created_at", patterns: [/^created(_at|_time)?$/i, /^date(\s+added)?$/i, /^lead\s*date$/i] },
  { field: "name", patterns: [/^(full_)?name$/i, /^client\s*name$/i, /^contact\s*name$/i, /^lead\s*name$/i] },
  { field: "email", patterns: [/^e-?mail(\s*address)?$/i, /^primary\s*email$/i] },
  { field: "country_code", patterns: [/^country[_\s]?code$/i, /^dial(\s*code)?$/i] },
  { field: "mobile_without_country_code", patterns: [/^mobile(\s*\d+)?$/i, /^phone(\s*number)?$/i, /^contact$/i] },
  { field: "company", patterns: [/^company(\s*name)?$/i, /^organization$/i, /^builder$/i] },
  { field: "city", patterns: [/^city(\s*name)?$/i, /^location$/i] },
  { field: "state", patterns: [/^state(\s*name)?$/i, /^region$/i] },
  { field: "country", patterns: [/^country(\s*name)?$/i, /^nation$/i] },
  { field: "lead_owner", patterns: [/^lead\s*owner$/i, /^assigned(\s*to)?$/i, /^agent(\s*email)?$/i] },
  { field: "crm_status", patterns: [/^crm[_\s]?status$/i, /^lead\s*(stage|status)$/i, /^status$/i] },
  { field: "crm_note", patterns: [/^crm[_\s]?note$/i, /^notes?$/i, /^remarks?$/i, /^comments?$/i] },
  { field: "data_source", patterns: [/^data[_\s]?source$/i, /^source$/i, /^project$/i] },
  { field: "possession_time", patterns: [/^possession(\s*time)?$/i] },
  { field: "description", patterns: [/^description$/i, /^job\s*title$/i] },
];

function findFieldValue(row: CsvRow, field: string): string {
  const mapping = FIELD_MAPPINGS.find((m) => m.field === field);
  if (!mapping) return "";

  for (const pattern of mapping.patterns) {
    for (const [key, value] of Object.entries(row)) {
      if (pattern.test(key.trim()) && value) {
        return value;
      }
    }
  }

  if (field === "email") {
    for (const value of Object.values(row)) {
      if (value.includes("@")) return value;
    }
  }

  if (field === "mobile_without_country_code") {
    for (const [key, value] of Object.entries(row)) {
      if (/phone|mobile|contact|whatsapp/i.test(key) && value) {
        return value;
      }
    }
  }

  return "";
}

function extractMobile(raw: string): { countryCode: string; mobile: string } {
  const digits = raw.replace(/\D/g, "");
  if (digits.length > 10 && digits.startsWith("91")) {
    return { countryCode: "+91", mobile: digits.slice(-10) };
  }
  if (digits.length >= 10) {
    return { countryCode: "+91", mobile: digits.slice(-10) };
  }
  return { countryCode: "", mobile: digits };
}

function heuristicExtract(rows: CsvRow[], startIndex: number): z.infer<typeof batchResponseSchema> {
  const records = rows.map((row, i) => {
    const email = findFieldValue(row, "email");
    const altEmail = Object.entries(row).find(
      ([k, v]) => /alt\s*email/i.test(k) && v,
    )?.[1];
    const mobileRaw =
      findFieldValue(row, "mobile_without_country_code") ||
      Object.entries(row).find(([k, v]) => /mobile\s*2/i.test(k) && v)?.[1] ||
      "";
    const { countryCode, mobile } = extractMobile(mobileRaw);

    const crmNoteParts: string[] = [];
    const note = findFieldValue(row, "crm_note");
    if (note) crmNoteParts.push(note);
    if (altEmail && altEmail !== email) crmNoteParts.push(`Alt email: ${altEmail}`);

    const extraMobiles = Object.entries(row)
      .filter(([k, v]) => /mobile\s*2|alt\s*phone|secondary/i.test(k) && v)
      .map(([, v]) => v);
    if (extraMobiles.length) {
      crmNoteParts.push(`Extra phones: ${extraMobiles.join(", ")}`);
    }

    const status = normalizeStatus(findFieldValue(row, "crm_status"));
    const dataSource = normalizeDataSource(findFieldValue(row, "data_source"));

    return {
      created_at: findFieldValue(row, "created_at") || new Date().toISOString(),
      name: findFieldValue(row, "name"),
      email,
      country_code: findFieldValue(row, "country_code") || countryCode,
      mobile_without_country_code: mobile,
      company: findFieldValue(row, "company"),
      city: findFieldValue(row, "city"),
      state: findFieldValue(row, "state"),
      country: findFieldValue(row, "country"),
      lead_owner: findFieldValue(row, "lead_owner"),
      crm_status: status,
      crm_note: crmNoteParts.join(" | "),
      data_source: dataSource,
      possession_time: findFieldValue(row, "possession_time"),
      description: findFieldValue(row, "description"),
      skip: !email && !mobile,
      skip_reason: !email && !mobile ? "No email or mobile found" : "",
      rowIndex: startIndex + i,
    };
  });

  return { records };
}

async function processBatch(
  client: OpenAI | null,
  rows: CsvRow[],
  startIndex: number,
): Promise<z.infer<typeof batchResponseSchema>> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      if (client) {
        return await extractBatchWithAI(client, rows, startIndex);
      }
      return heuristicExtract(rows, startIndex);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      if (attempt < MAX_RETRIES) {
        await new Promise((r) => setTimeout(r, attempt * 500));
      }
    }
  }

  throw lastError ?? new Error("Batch processing failed");
}

export async function extractCrmRecords(
  rows: CsvRow[],
  onProgress?: (processed: number, total: number) => void,
): Promise<ImportResult> {
  const client = createOpenAIClient();
  const imported: CrmRecord[] = [];
  const skipped: SkippedRecord[] = [];
  const total = rows.length;

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);
    const result = await processBatch(client, batch, i);

    result.records.forEach((raw, batchIndex) => {
      const rowIndex = i + batchIndex;
      const originalData = rows[rowIndex] ?? batch[batchIndex] ?? {};
      const normalized = normalizeRecord(raw, rowIndex, originalData);

      if (normalized.skipped) {
        skipped.push(normalized.skipped);
      } else if (normalized.record) {
        imported.push(normalized.record);
      }
    });

    onProgress?.(Math.min(i + BATCH_SIZE, total), total);
  }

  return {
    imported,
    skipped,
    totalImported: imported.length,
    totalSkipped: skipped.length,
    totalProcessed: total,
  };
}