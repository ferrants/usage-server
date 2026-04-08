# usage-server

An Express server with SQLite storage and a single-page HTML dashboard for tracking Claude Code token usage.

## Install

```bash
npm install
```

## Usage

```bash
node seed.js    # populate with fake data
node server.js  # starts on :3456
```

Open `http://localhost:3456` to view the dashboard.

## API

### `POST /api/usage`

Store a usage event.

```json
{
  "session_id": "abc-123",
  "tokens_in": 500,
  "tokens_out": 1000,
  "model": "claude-sonnet-4-6",
  "event": "tool_use",
  "timestamp": "2026-04-07T12:00:00Z"
}
```

Returns `201` with `{ "id": 1 }`.

### `GET /api/usage?hours=24`

Returns aggregated usage for the given time window.

```json
{
  "total_tokens_in": 45000,
  "total_tokens_out": 82000,
  "total_tokens": 127000,
  "event_count": 340,
  "hours": 24
}
```

## Dashboard

Single HTML page at `/` with:

- Total tokens used (last 24 hours)
- Visual bar showing input vs output tokens
- Auto-refreshes every 30 seconds
- Dark theme, monospace font
