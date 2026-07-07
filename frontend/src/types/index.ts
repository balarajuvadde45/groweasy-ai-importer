export interface CrmRecord {
  created_at: string;
  name: string;
  email: string;
  country_code: string;
  mobile_without_country_code: string;
  company: string;
  city: string;
  state: string;
  country: string;
  lead_owner: string;
  crm_status: string;
  crm_note: string;
  data_source: string;
  possession_time: string;
  description: string;
}

export interface SkippedRecord {
  rowIndex: number;
  originalData: Record<string, string>;
  reason: string;
}

export interface ImportResult {
  success: boolean;
  historyId?: string;
  fileName?: string;
  createdAt?: string;
  imported: CrmRecord[];
  skipped: SkippedRecord[];
  totalImported: number;
  totalSkipped: number;
  totalProcessed: number;
}

export interface ImportHistorySummary {
  id: string;
  fileName: string;
  createdAt: string;
  totalImported: number;
  totalSkipped: number;
  totalProcessed: number;
}

export interface ImportHistoryEntry extends ImportHistorySummary {
  imported: CrmRecord[];
  skipped: SkippedRecord[];
}

export type CsvRow = Record<string, string>;

export type AppStep = "upload" | "preview" | "processing" | "results";
export type AppView = "import" | "history";