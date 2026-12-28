# ESP32 Firmware API, CORS & Networking Guide

SolarSync connects directly to your existing **Arduino-ESP32 Core 3.x** HTTP server (`WebServer.h`, port 80).

## Existing Endpoints

| Method | Path | Behavior |
|--------|------|----------|
| `GET` | `/` | Built-in HTML page served by the ESP32 |
| `GET` | `/json` | Returns telemetry JSON (`voltage`, `current`, `power`, `temp1`, `temp2`, `servoX`, `servoY`, `pump`) |
| `GET` | `/pump/on` | Drives GPIO 13 HIGH via MOSFET driver (follow up with `GET /json` to verify) |
| `GET` | `/pump/off` | Drives GPIO 13 LOW (follow up with `GET /json` to verify) |

Example `/json` response shape (example numbers only):

```json
{
  "voltage": 0,
  "current": 0,
  "power": 0,
  "temp1": 0,
  "temp2": 0,
  "servoX": 90,
  "servoY": 90,
  "pump": 0
}
```

## Adding Required CORS Headers

When the SolarSync web app runs at `http://localhost:5173` and requests `http://<ESP32_IP>/json`, the browser treats them as **different origins** and blocks the response unless the ESP32 sends CORS headers.

Add this helper to your Arduino-ESP32 sketch:

```cpp
void sendCorsHeaders() {
  // For tighter security, replace "*" with your dashboard origin
  // e.g. "http://localhost:5173" or your local dashboard host.
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "Content-Type");
}

void handleOptions() {
  sendCorsHeaders();
  server.send(204);
}
```

Register `OPTIONS` handlers and call `sendCorsHeaders()` before `server.send(...)` in `/json`, `/pump/on`, and `/pump/off`:

```cpp
server.on("/json", HTTP_OPTIONS, handleOptions);
server.on("/pump/on", HTTP_OPTIONS, handleOptions);
server.on("/pump/off", HTTP_OPTIONS, handleOptions);

server.on("/json", HTTP_GET, []() {
  sendCorsHeaders();
  // ... build JSON string ...
  server.send(200, "application/json", json);
});

server.on("/pump/on", HTTP_GET, []() {
  sendCorsHeaders();
  digitalWrite(13, HIGH);
  pumpState = 1;
  server.send(200, "text/plain", "ON");
});

server.on("/pump/off", HTTP_GET, []() {
  sendCorsHeaders();
  digitalWrite(13, LOW);
  pumpState = 0;
  server.send(200, "text/plain", "OFF");
});
```

## Deployment & Network Scenarios

### A. Local Development (`http://localhost:5173`)
Your development computer and ESP32 are on the same reachable LAN. Direct HTTP calls work once CORS headers are configured.

### B. Locally Hosted Production Build
Build with `npm run build` and serve `dist/` over HTTP from a device on the same LAN. Direct browser-to-ESP32 requests continue to work without relying on Vite's dev proxy.

### C. Public HTTPS Website
Browsers generally block `https://your-site.example` from calling `http://192.168.x.x` due to **mixed-content** and **Private Network Access** policies. Do **not** assume direct local-IP HTTP requests will work from a public HTTPS deployment.

**Recommended Architecture for Remote Access:**
1. Keep the ESP32 inside your private LAN (no port forwarding!).
2. Run a local gateway/bridge (e.g. Raspberry Pi or local server) that communicates with the ESP32 locally.
3. Have the bridge publish telemetry and receive authenticated commands over **TLS** (HTTPS/MQTT) to a secured cloud backend.
4. Authenticate dashboard users before authorizing any pump command.

> **Security Warning:** Never expose the ESP32's unauthenticated `/pump/on` or `/pump/off` endpoints directly to the public internet.

## Sensor Validation Notes

- **DS18B20 (`-127°C`)**: Standard `DallasTemperature` disconnected-device error code. SolarSync marks this as unavailable rather than plotting `-127`.
- **DS18B20 (`85°C`)**: Power-on reset value if read before a conversion completes. SolarSync flags this with a caution indicator.
- **ACS712 (`GPIO 36`)**: Configured for ACS712-20A (`100 mV/A`). Verify zero-current offset and ADC input voltage safety (3.3V max on ESP32).
- **Voltage Divider (`GPIO 39`)**: Configured divider factor `11`. Verify resistor ratios against maximum panel `Voc`.
- **Four LDR Sensors (`GPIO 32–35`)**: Active inside firmware `trackingStep()` but not exposed in `/json` yet.
