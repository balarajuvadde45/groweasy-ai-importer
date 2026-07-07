import { Router, type Request, type Response } from "express";
import multer from "multer";
import { parseCsv } from "../services/csvParser.js";
import { extractCrmRecords } from "../services/aiExtractor.js";
import { saveImportHistory } from "../services/historyStore.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === "text/csv" || file.originalname.toLowerCase().endsWith(".csv")) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV files are allowed"));
    }
  },
});

export const importRouter = Router();

importRouter.post("/", upload.single("file"), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: "No CSV file uploaded" });
      return;
    }

    const rows = parseCsv(req.file.buffer);

    if (rows.length === 0) {
      res.status(400).json({ error: "CSV file is empty or has no data rows" });
      return;
    }

    const result = await extractCrmRecords(rows);
    const historyEntry = await saveImportHistory({
      fileName: req.file.originalname,
      result,
    });

    res.json({
      success: true,
      historyId: historyEntry.id,
      fileName: historyEntry.fileName,
      createdAt: historyEntry.createdAt,
      ...result,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Import failed";
    console.error("Import error:", error);
    res.status(500).json({ error: message });
  }
});