import express from "express";
import { insertEvent, getUsage, getTopTools } from "./db.js";

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3456;

app.use(express.json());
app.use(express.static("public"));

app.post("/api/usage", (req, res) => {
  const { session_id, tokens_in, tokens_out, model, event, timestamp } = req.body;

  if (!session_id || !event) {
    return res.status(400).json({ error: "session_id and event are required" });
  }

  const id = insertEvent({ session_id, tokens_in, tokens_out, model, event, timestamp });
  res.status(201).json({ id: Number(id) });
});

app.get("/api/usage", (req, res) => {
  const hours = parseInt(req.query.hours, 10) || 24;
  const usage = getUsage(hours);
  res.json(usage);
});

app.get("/api/top-tools", (req, res) => {
  const hours = parseInt(req.query.hours, 10) || 24;
  res.json(getTopTools(hours));
});

app.listen(PORT, () => {
  console.log(`Usage server running on http://localhost:${PORT}`);
});
