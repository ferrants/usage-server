import { insertEvent } from "./db.js";

const models = ["claude-sonnet-4-6", "claude-opus-4-6", "claude-haiku-4-5-20251001"];
const events = ["tool_use", "tool_use", "tool_use", "tool_use", "stop"];
const sessionIds = ["sess_a1b2c3", "sess_d4e5f6", "sess_g7h8i9", "sess_j0k1l2", "sess_m3n4o5", "sess_p6q7r8"];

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

  insertEvent({
    session_id: pick(sessionIds),
    tokens_in: rand(100, 2000),
    tokens_out: rand(200, 4000),
    model: pick(models),
    event: pick(events),
    timestamp,
  });
}

console.log("Done. 500 events inserted.");
