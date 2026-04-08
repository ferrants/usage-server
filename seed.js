import { insertEvent } from "./db.js";

const models = ["claude-sonnet-4-6", "claude-opus-4-6", "claude-haiku-4-5-20251001"];
const events = ["tool_use", "tool_use", "tool_use", "tool_use", "stop"];
const toolNames = ["Read", "Edit", "Write", "Bash", "Grep", "Glob", "WebSearch", "WebFetch"];
const skillNames = ["commit-helper", "code-reviewer", "chrome-devtools", "use-docs", "simplify"];
const sessions = [
  { id: "sess_a1b2c3", name: "fix-auth-bug" },
  { id: "sess_d4e5f6", name: "add-dashboard-charts" },
  { id: "sess_g7h8i9", name: "refactor-api-routes" },
  { id: "sess_j0k1l2", name: null },
  { id: "sess_m3n4o5", name: "setup-ci-pipeline" },
  { id: "sess_p6q7r8", name: null },
];

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

const now = Date.now();
const fortyEightHoursMs = 48 * 60 * 60 * 1000;

console.log("Seeding ~500 events...");

for (let i = 0; i < 500; i++) {
  const offsetMs = Math.random() * fortyEightHoursMs;
  const timestamp = new Date(now - offsetMs).toISOString();

  const ev = pick(events);
  const session = pick(sessions);
  const isSkill = ev === "tool_use" && Math.random() < 0.15;
  insertEvent({
    session_id: session.id,
    session_name: session.name,
    tokens_in: rand(100, 2000),
    tokens_out: rand(200, 4000),
    model: pick(models),
    event: ev,
    timestamp,
    tool_name: ev === "tool_use" ? (isSkill ? "Skill" : pick(toolNames)) : null,
    skill_name: isSkill ? pick(skillNames) : null,
  });
}

console.log("Done. 500 events inserted.");
