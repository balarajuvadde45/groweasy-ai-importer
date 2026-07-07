import { Router, type Request, type Response } from "express";
import {
  deleteImportHistory,
  getImportHistory,
  listImportHistory,
} from "../services/historyStore.js";

export const historyRouter = Router();

historyRouter.get("/", async (_req: Request, res: Response) => {
  try {
    const entries = await listImportHistory();
    res.json({
      success: true,
      history: entries.map((entry) => ({
        id: entry.id,
        fileName: entry.fileName,
        createdAt: entry.createdAt,
        totalImported: entry.totalImported,
        totalSkipped: entry.totalSkipped,
        totalProcessed: entry.totalProcessed,
      })),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load history";
    res.status(500).json({ error: message });
  }
});

historyRouter.get("/:id", async (req: Request, res: Response) => {
  try {
    const entry = await getImportHistory(req.params.id);

    if (!entry) {
      res.status(404).json({ error: "Import history not found" });
      return;
    }

    res.json({ success: true, entry });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load history entry";
    res.status(500).json({ error: message });
  }
});

historyRouter.delete("/:id", async (req: Request, res: Response) => {
  try {
    const deleted = await deleteImportHistory(req.params.id);

    if (!deleted) {
      res.status(404).json({ error: "Import history not found" });
      return;
    }

    res.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete history entry";
    res.status(500).json({ error: message });
  }
});