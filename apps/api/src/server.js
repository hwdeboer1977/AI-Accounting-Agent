// apps/api/src/server.js
import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { router } from "./routes.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/api", router);

// JSON error handler (e.g. multer file-size errors).
app.use((err, _req, res, _next) => {
  console.error("💥", err.message);
  res.status(err.status || 500).json({ error: err.message });
});

app.listen(config.port, () => {
  console.log(`🚀 Accounting API listening on http://localhost:${config.port}`);
  if (!config.openaiApiKey) {
    console.warn("⚠️  OPENAI_API_KEY not set — image/PDF extraction will fail.");
  }
});
