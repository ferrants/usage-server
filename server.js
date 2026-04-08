import express from "express";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { homedir } from "node:os";
import { insertEvent, getUsage, getTopTools, getTopSkills } from "./db.js";

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3456;
const SESSION_META_DIR = join(homedir(), ".claude", "usage-data", "session-meta");

app.use(express.json());
app.use(express.static("public"));

// Request logging
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.post("/api/usage", (req, res) => {
  const { session_id, tokens_in, tokens_out, model, event, tool_name, skill_name, timestamp } = req.body;

  console.log(`  -> session_id=${session_id} event=${event} tool_name=${tool_name || "-"} skill_name=${skill_name || "-"}`);

  if (!session_id || !event) {
    return res.status(400).json({ error: "session_id and event are required" });
  }

  const id = insertEvent({ session_id, tokens_in, tokens_out, model, event, tool_name, skill_name, timestamp });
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

app.get("/api/top-skills", (req, res) => {
  const hours = parseInt(req.query.hours, 10) || 24;
  res.json(getTopSkills(hours));
});

app.get("/api/top-sessions", async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);
  try {
    const files = await readdir(SESSION_META_DIR);
    const sessions = [];
    await Promise.all(
      files.filter(f => f.endsWith(".json")).map(async (f) => {
        try {
          const raw = await readFile(join(SESSION_META_DIR, f), "utf8");
          const s = JSON.parse(raw);
          const total = (s.input_tokens || 0) + (s.output_tokens || 0);
          if (total === 0) return;
          sessions.push({
            session_id: s.session_id,
            project: s.project_path?.split("/").pop() || "unknown",
            input_tokens: s.input_tokens || 0,
            output_tokens: s.output_tokens || 0,
            total_tokens: total,
            duration_minutes: s.duration_minutes || 0,
            start_time: s.start_time,
            first_prompt: (s.first_prompt || "").slice(0, 120),
          });
        } catch {}
      })
    );
    sessions.sort((a, b) => b.total_tokens - a.total_tokens);
    res.json(sessions.slice(0, limit));
  } catch (e) {
    res.status(500).json({ error: "Could not read session metadata" });
  }
});

app.listen(PORT, () => {
  console.log(`Usage server running on http://localhost:${PORT}`);
});
