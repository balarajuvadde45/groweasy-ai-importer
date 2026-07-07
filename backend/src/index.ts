import "dotenv/config";
import cors from "cors";
import express from "express";
import { historyRouter } from "./routes/history.js";
import { importRouter } from "./routes/import.js";

const app = express();
const PORT = Number(process.env.PORT ?? 4000);
const CORS_ORIGIN = process.env.CORS_ORIGIN ?? "http://localhost:3000";

app.use(
  cors({
    origin: CORS_ORIGIN.split(",").map((o) => o.trim()),
    credentials: true,
  }),
);

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    aiConfigured: Boolean(
      process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== "your_openai_api_key_here",
    ),
  });
});

app.use("/api/import", importRouter);
app.use("/api/history", historyRouter);

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error("Unhandled error:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
  },
);

app.listen(PORT, () => {
  console.log(`GrowEasy AI Importer API running on http://localhost:${PORT}`);
});