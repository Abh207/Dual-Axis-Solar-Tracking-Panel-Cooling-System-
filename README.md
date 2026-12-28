# SolarSync — Smart Dual-Axis Solar Tracking & Adaptive Cooling System

A responsive, multi-page IoT web application built for an ECE engineering project powered by an **ESP32** controller. SolarSync connects directly to the ESP32 HTTP web server (`GET /json`, `GET /pump/on`, `GET /pump/off`) with honest hardware state reporting, timeout-guarded polling, post-command pump state verification, and an explicitly labelled optional DEMO mode.

## GitHub Repository

- **Repository:** [Abh207/Dual-Axis-Solar-Tracking-Panel-Cooling-System-](https://github.com/Abh207/Dual-Axis-Solar-Tracking-Panel-Cooling-System-)
- **Clone URL:** `https://github.com/Abh207/Dual-Axis-Solar-Tracking-Panel-Cooling-System-.git`

## Main Website Features

- **16 Complete Routes**: Home (`/`), Dashboard (`/dashboard`), Live Monitoring (`/monitoring`), Solar Tracking Monitor (`/tracking`), Cooling Control (`/cooling`), Device Components (`/components`), Connected Devices (`/devices`), Features Matrix (`/features`), Historical Analytics (`/analytics`), Sign In (`/signin`), Sign Up (`/signup`), User Profile (`/profile`), Settings (`/settings`), Contact (`/contact`), About (`/about`), and 404 (`*`).
- **Simple View / Technical View**: Toggle between a beginner-friendly overview (large metrics, plain-language explanations, essential controls) and full technical diagnostics (GPIO notes, servo visualization, system health panel). Preference persists locally.
- **Honest ESP32 Integration**:
  - Zero fabricated readings in `LIVE` mode.
  - Non-overlapping HTTP JSON polling with `AbortController` timeouts and configurable 1–10s refresh interval.
  - Validates payloads, detects stale readings, unreachable devices, invalid JSON, and DS18B20 `-127°C` disconnect codes.
  - Calculates electrical power (`V × I`) strictly when both voltage and current are valid.
  - Manual pump controls (`GET /pump/on`, `GET /pump/off`) require confirmation dialogs, disable repeated clicks while pending, and re-query `/json` to verify the actual pump state.
- **Explicit DEMO Mode**: Switch between `LIVE` and `DEMO` in the dashboard top bar. `DEMO` mode generates simulated telemetry locally and **never** sends commands to the physical ESP32.
- **Split-Screen Auth Pages**: Desktop two-panel Sign In and Sign Up pages with a locally bundled, rotating electronics showcase (pauses on hover, respects `prefers-reduced-motion`).
- **Dual-Scale Charts & CSV Export**: Electrical performance chart separates `V / W` and `A` axes with `1 min`, `5 min`, and `15 min` filters, plus CSV export for session and Supabase records.
- **Optional Supabase Integration**: Supports Supabase Auth, user profiles, and persistent `telemetry_history` analytics with Row Level Security. Live ESP32 monitoring works fully without Supabase.

## Technology Stack

- **Frontend:** React 18, Vite 6, JavaScript (JSX)
- **Styling:** Tailwind CSS 3 (`#080B0A` dark surface, `#39FF88` primary green accent)
- **Routing:** React Router DOM 6
- **Charts & UI:** Recharts, Lucide React, Framer Motion (`reducedMotion="user"`)
- **State:** React Context API (`ToastContext`, `AuthContext`, `DeviceContext`)
- **Optional Backend:** `@supabase/supabase-js` (Auth, Profiles, Historical Telemetry)

## Installation & Commands

```bash
git clone https://github.com/Abh207/Dual-Axis-Solar-Tracking-Panel-Cooling-System-.git
cd Dual-Axis-Solar-Tracking-Panel-Cooling-System-
npm install
```

Start the local development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Required Environment Variables (Optional)

Copy `.env.example` to `.env` and fill in only the values you need. **Never** commit `.env` or place a Supabase `service_role` key in any `VITE_` variable (all `VITE_` variables are bundled into client-side JavaScript).

```env
# Optional Supabase (client-side anon key ONLY)
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=

# Optional default ESP32 URL (example format: http://192.168.1.105)
VITE_DEFAULT_ESP32_URL=

# Optional Contact page metadata
VITE_CONTACT_EMAIL=
VITE_CONTACT_LOCATION=
VITE_PROJECT_REPO_URL=
VITE_PROJECT_TEAM=
```

## ESP32 Integration Overview

The dashboard communicates with an **Arduino-ESP32 Core 3.x** `WebServer` on port `80`:

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `GET` | `/` | Built-in ESP32 HTML page |
| `GET` | `/json` | Telemetry JSON (`voltage`, `current`, `power`, `temp1`, `temp2`, `servoX`, `servoY`, `pump`) |
| `GET` | `/pump/on` | Drives GPIO 13 HIGH via MOSFET driver (verified afterwards via `/json`) |
| `GET` | `/pump/off` | Drives GPIO 13 LOW (verified afterwards via `/json`) |

- Full CORS header snippet and network architecture guide: [docs/ESP32_FIRMWARE_CORS.md](docs/ESP32_FIRMWARE_CORS.md)
- Optional PostgreSQL schema & RLS policies: [supabase/schema.sql](supabase/schema.sql)

## Important Hardware & Network Limitations

- **Browser Connectivity & CORS:** Live monitoring requires the ESP32 to be reachable from your browser (same LAN) with `Access-Control-Allow-Origin` headers enabled, or bridged through a secure backend/gateway. Public HTTPS deployments typically block direct HTTP calls to local IPs as mixed content or private-network access violations.
- **LDR Readings & Tracking Flag:** The current firmware `/json` payload does not expose individual LDR sensor values (`GPIO 32–35`) or a tracking-enabled flag. The UI displays `"Not available from firmware"` in `LIVE` mode.
- **Manual Cooling Only:** Current firmware exposes manual pump endpoints (`GPIO 13`) only. Automatic temperature-based cooling with hysteresis and independent cooling fan control are documented as planned enhancements.
- **Calibration & Safety:** Always verify voltage-divider ratios (`GPIO 39`, factor `11`), ACS712 signal scaling (`GPIO 36`), and ESP32 `3.3V` GPIO input limits before connecting hardware. Never expose unauthenticated pump endpoints directly to the public internet.

## Project Structure

```text
src/
  assets/         # Locally bundled hero & hardware showcase images
  components/
    auth/         # AuthShowcasePanel
    charts/       # TelemetryChart, TemperatureChart
    common/       # Badges, banners, tooltips, dialogs, toasts, states, logo
    dashboard/    # Metric cards, 2-axis panel visual, system health
    devices/      # DeviceComponentCard, PinMappingTable
    forms/        # FormField, ConnectionConfigForm
    layout/       # AppHeader, AppFooter, DashboardSidebar, Layouts
  context/        # ToastContext, AuthContext, DeviceContext
  data/           # Hardware pin map & feature matrix metadata
  hooks/          # useSolarTelemetry (non-overlapping polling)
  pages/          # All 16 application routes
  services/       # esp32Api.js, supabase.js
  utils/          # formatters.js, validators.js, csv.js
docs/
  ESP32_FIRMWARE_CORS.md
supabase/
  schema.sql
```
