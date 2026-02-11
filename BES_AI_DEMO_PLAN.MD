# plan.md — Explainable Anomaly Detection Demo App (BSE / Market Surveillance)

## 0) Role & Output
You are a senior frontend + fullstack engineer building a production-ready demo web app.
Deliver a complete working React application with:
- ReactJS (Vite)
- Tailwind CSS
- lucide-react icons
- Material UI (MUI) for UI components + theming
- Charts: use a production chart library (prefer Recharts; acceptable: MUI X Charts). Must include line, bar, and pie/donut.
- Animations: use Framer Motion (preferred) or MUI transitions; include subtle loading/skeleton states.
- Data: JSON files + localStorage only (NO backend, NO API). Must simulate real-time streaming.

The app must look enterprise-grade: clean layout, accessible, responsive, and consistent spacing/typography.
Implement functional flows end-to-end; do not stub screens without wiring.

## 1) Demo Objective (What the app proves)
A simple, explainable anomaly detection flow that:
1) learns normal behavior from historical window per symbol
2) flags anomalies in near-real-time (simulated streaming)
3) explains why an alert was raised with reason codes + driver contributions
4) provides two persona views: Business vs Tech/Risk
5) shows adoption readiness: export JSON + simulated webhook log
6) includes auditability: model version, thresholds, baseline window, event replay

Keep it concept-level but credible and regulation-friendly.

## 2) Target User Story (Demo storyline)
Scenario: “Market Activity Monitoring for Unusual Trading Behavior”
- Monitoring a universe of 5–10 symbols
- Stream minute-level ticks and compute anomaly score
- Example anomaly: at 11:12 volume spikes ~4x and price jumps ~2.8% in 10 minutes
- Alert raised with explainability showing top drivers and contributions

## 3) App Screens & Navigation
Use a left sidebar layout (desktop) + bottom nav or drawer (mobile). Routes:

1) /dashboard (Monitoring)
2) /alerts (Alerts list)
3) /alerts/:id (Alert detail & explainability)
4) /settings (Sensitivity, windows, demo controls, reset)
Optional: /audit (Event replay & audit log viewer) if time allows.

### 3.1 Dashboard (Monitoring)
Components:
- Header: Title + “Streaming mode” indicator + Last Updated timestamp
- Controls: Symbol selector (All + single), Time window selector (Last 30m/2h/1d), Streaming controls (Play/Pause/Step), Sensitivity (Low/Med/High)
- KPI cards:
  - Alerts Today
  - Symbols Monitored
  - Highest Anomaly Score (current window)
  - False-positive reducer status (“Peer filter ON”)
- Main chart: Line chart (price) + bar chart (volume) on shared X-axis; anomaly markers (red) overlay.
- Right panel: “Top active alerts” list with quick open.

### 3.2 Alerts List
- Table with sorting + filtering + status chips:
  - Time, Symbol, Score, Severity, Type, Status (New/Ack/Closed), Assigned (optional), View
- Bulk actions optional: Acknowledge selected, Export selected JSON
- Search box: symbol/alert id
- Status lifecycle buttons:
  - Ack
  - Close
- Analyst notes icon to open drawer/modal.

### 3.3 Alert Detail & Explainability
Must feel like a real case page.
Sections:
- Alert summary card: id, time, symbol, severity, score, status, SLA timer (mock)
- Reason Panel (Explainability):
  - Top 2–3 drivers sorted by contribution:
    - “Volume is 4.2× above 60-min baseline (Z=3.8)”
    - “Price moved 2.7% in 10 mins (Z=2.9)”
    - “Volatility increased 2.1× baseline (Z=2.1)”
  - Contribution bars / donut
  - “Primary driver: Volume spike (62%)”
- “What changed?” comparison tiles: Baseline vs Current (volume, return, volatility)
- Peer comparison (credibility booster):
  - “Peers median return: 0.4% | ABC return: 2.7%”
  - This reduces “market-wide move” false positives.
- Persona toggle:
  - Business View: plain-language summary + impact + recommended action
  - Tech/Risk View: z-scores, thresholds, baseline window, feature caps, audit trail
- Actions:
  - Export Alert JSON
  - “Send to webhook” (simulated) → adds entry to a local “Webhook Logs” panel
  - Acknowledge / Close
  - Add analyst notes (saved to localStorage)

### 3.4 Settings (Demo Controls)
- Sensitivity (Low/Med/High) sets thresholds
- Baseline window (e.g., 60m rolling)
- Detection window (e.g., 10m)
- Z-score cap (winsorize) default 6
- Peer filter toggle ON/OFF
- Reset demo data button (clear localStorage)
- Data mode: “Realistic simulation” (default)

## 4) Data Requirements (Realistic “streaming” without APIs)
Generate and ship JSON seed datasets (or generate in code on first run and persist).
Universe: 5–10 symbols, 2–3 days minute-level or 1-day 1-minute (enough for demo).
Fields per tick:
- timestamp (ISO)
- symbol
- price
- volume
- bidAskSpread (optional)
Derived at runtime:
- return (1m)
- rollingMeanVolume_60m
- rollingStdVolume_60m
- rollingVolatility_60m (std of returns)

Inject exactly 3 anomaly events across symbols:
1) Volume spike event
2) Price jump/drop event
3) Volatility burst event

Important: The UI must *feel* real-time:
- Streaming engine replays ticks every 0.5–1.5 seconds (configurable), advancing timestamps.
- Show “Last updated HH:MM:SS”
- Provide Play/Pause/Step.
- All numbers must be realistic ranges (avoid cartoonish values).

DO NOT label anything as “synthetic” in UI text. Use “sample telemetry”.

## 5) Detection Engine (Explainable & demo-perfect)
Implement an explainable scoring approach (no heavy ML).
Per symbol, maintain rolling baseline (window = 60 minutes default):

Compute:
- volume_z = (volume - meanVol) / stdVol
- price_z = (abs(return_10m) - meanAbsRet) / stdAbsRet
- vol_z = (volatility - meanVolatility) / stdVolatility

Cap z-scores at zCap=6 to avoid outliers dominating.

Score:
- anomalyScore = 0.5*volume_z + 0.3*price_z + 0.2*vol_z

Trigger:
- anomalyScore > threshold (default 3.0) OR (volume_z > 3.0 OR price_z > 3.0 OR vol_z > 3.0)

Severity mapping:
- 3.0–3.9 = Medium
- 4.0–4.9 = High
- >=5.0 = Critical

Alert type inferred from top driver:
- Volume Spike / Price Move / Volatility Burst

Explainability:
- compute contributions = weighted component / total (normalized)
- show top 2–3 drivers and numbers

Peer filter:
- maintain peer median return for selected peer group (all symbols or same sector mocked)
- if peer median also large, reduce severity or add “Market-wide move likely” note

## 6) Persistence & State
Use localStorage for:
- current playback position / last timestamp
- alerts list + statuses
- analyst notes
- settings (thresholds, windows, toggles)
- webhook logs
Provide “Reset demo” to clear.

Use a state solution:
- Prefer Zustand or React Context + useReducer (choose one; keep clean).
Must be stable and well-structured.

## 7) UX / UI Requirements (must-haves)
- Enterprise look: MUI theme + Tailwind layout utilities
- Responsive design (mobile-friendly)
- Skeleton loading states
- Empty states (no alerts)
- Toast notifications (e.g., snackbar)
- Accessibility: keyboard nav, aria labels for controls, contrast-safe
- Smooth micro-animations (Framer Motion) for panels, alert chips, charts

## 8) Components & File Structure
Suggested structure:
- src/
  - app/ (routes, layout)
  - components/ (cards, tables, charts, toggles)
  - features/
    - streaming/
    - detection/
    - alerts/
    - audit/
  - data/ (seed json)
  - store/
  - utils/
  - types/

Use TypeScript if possible; otherwise JS with strict prop validation.

## 9) Integration Readiness (simulated)
Implement:
- Export JSON button (downloads alert JSON)
- Webhook send button:
  - Simulate POST by pushing a log entry to webhookLogs in localStorage
  - Show payload preview and timestamp

Alert JSON schema example:
{
  "alert_id": "ALT-1029",
  "timestamp": "2026-02-10T11:12:00",
  "symbol": "ABC",
  "anomaly_score": 4.6,
  "drivers": [
    {"feature":"volume","z":3.8,"contribution":0.62},
    {"feature":"price_move","z":2.9,"contribution":0.28},
    {"feature":"volatility","z":2.1,"contribution":0.10}
  ],
  "severity":"high",
  "status":"new",
  "model": {"version":"v0.1","type":"baseline+zscore","window":"60m","z_cap":6,"threshold":3.0},
  "recommended_actions":["Check news/corporate action","Review order book depth"]
}

## 10) Demo Script Support (in-app)
Add a small “Demo Tips” collapsible panel on Dashboard that lists:
1) Start streaming
2) Open top alert
3) Toggle Business vs Tech view
4) Export JSON + Send webhook
Keep it subtle.

## 11) Quality Bar (Non-negotiable)
- App runs without errors
- No broken routing
- No dead buttons: all flows must work
- Reason panel numbers must match computed metrics
- Charts must update as streaming progresses
- Alerts must be created deterministically (anomalies appear during playback)
- Code must be clean, documented, and production-ish (lint, formatting)

## 12) Deliverables
- Vite React app with all above features
- Seed dataset(s) in /src/data or generated on first run
- README with:
  - install steps
  - how to run
  - how to reset demo
  - where to change anomaly injection time

## 13) Implementation Steps (agent should follow)
1) Scaffold Vite app + Tailwind + MUI theme + routing
2) Build layout + navigation + responsive shell
3) Build data engine: load/generate ticks + streaming playback controls
4) Build detection engine + alert creation + persistence
5) Build Dashboard charts + KPIs + top alerts
6) Build Alerts table + lifecycle actions + notes
7) Build Alert detail page with explainability + persona views + peer comparison
8) Build export JSON + webhook logs
9) Build Settings page + reset
10) Polish: skeletons, toasts, animations, accessibility
11) Final QA: deterministic run-through for demo

## 14) Constraints
- No backend, no external APIs
- No authentication needed
- Keep datasets small enough to run smoothly in browser
- Do not overcomplicate ML; prioritize explainability and credibility

## 15) Done Definition
App looks like a real surveillance prototype:
- streaming mode convincingly mimics real-time
- alerts generated with explainability
- persona toggle works
- JSON export + webhook logs work
- demo can be executed in <3 minutes with predictable results
