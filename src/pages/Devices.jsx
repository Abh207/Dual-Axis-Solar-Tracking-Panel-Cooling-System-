import { CheckCircle2, Code2, Copy, Globe, Server, ShieldAlert, Wifi } from 'lucide-react';
import { useDevice } from '../context/DeviceContext';
import { useToast } from '../context/ToastContext';
import { ESP32_ENDPOINTS } from '../data/hardwareData';
import { formatDateTime } from '../utils/formatters';
import { PublicLayout } from '../components/layout/PublicLayout';
import { ConnectionBadge } from '../components/common/ConnectionBadge';
import { ConnectionConfigForm } from '../components/forms/ConnectionConfigForm';

const CORS_SNIPPET = `// Arduino-ESP32 Core 3.x (WebServer.h)
void sendCorsHeaders() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "Content-Type");
}

// Call inside /json, /pump/on, and /pump/off handlers:
server.on("/json", HTTP_GET, []() {
  sendCorsHeaders();
  String payload = buildTelemetryJson();
  server.send(200, "application/json", payload);
});

server.on("/json", HTTP_OPTIONS, []() {
  sendCorsHeaders();
  server.send(204);
});`;

export default function Devices() {
  const { settings, updateSettings, connectionStatus, lastLiveSuccessAt, liveTelemetry } =
    useDevice();
  const { addToast } = useToast();

  const handleSave = (next) => {
    updateSettings(next);
    addToast({
      title: 'Device Configuration Saved',
      message: next.baseUrl
        ? `Polling target updated to ${next.baseUrl}.`
        : 'ESP32 URL cleared. LIVE polling paused.',
      type: 'success',
    });
  };

  const copySnippet = async () => {
    try {
      await navigator.clipboard.writeText(CORS_SNIPPET);
      addToast({ title: 'Copied', message: 'CORS firmware snippet copied to clipboard.', type: 'success' });
    } catch {
      addToast({ title: 'Copy Failed', message: 'Please copy the snippet manually.', type: 'error' });
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full border border-solar-green/35 bg-solar-green/10 px-3 py-1 text-xs font-medium text-solar-green">
              Device Management
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold text-solar-white sm:text-4xl">
              Connected ESP32 Device
            </h1>
            <p className="mt-2 text-sm text-solar-muted">
              Configure your local ESP32 IP address, verify real HTTP API connectivity, and review
              CORS and deployment networking requirements.
            </p>
          </div>
          <ConnectionBadge status={connectionStatus} />
        </header>

        {/* Primary device summary */}
        <section className="panel grid gap-6 p-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-solar-green/30 bg-solar-green/10 text-solar-green">
                <Server className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-solar-white">
                  {settings.deviceName}
                </h2>
                <p className="text-xs text-solar-muted">Arduino-ESP32 HTTP WebServer (Port 80)</p>
              </div>
            </div>

            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-2 rounded-lg border border-solar-border bg-solar-bgSecondary px-3 py-2">
                <dt className="text-solar-muted">Configured URL</dt>
                <dd className="font-mono text-solar-cyan">
                  {settings.baseUrl || 'Not configured'}
                </dd>
              </div>
              <div className="flex justify-between gap-2 rounded-lg border border-solar-border bg-solar-bgSecondary px-3 py-2">
                <dt className="text-solar-muted">HTTP API Status</dt>
                <dd className="font-medium capitalize text-solar-white">{connectionStatus}</dd>
              </div>
              <div className="flex justify-between gap-2 rounded-lg border border-solar-border bg-solar-bgSecondary px-3 py-2">
                <dt className="text-solar-muted">Last Successful Response</dt>
                <dd className="font-mono text-solar-white">
                  {lastLiveSuccessAt ? formatDateTime(lastLiveSuccessAt) : 'None yet'}
                </dd>
              </div>
              <div className="flex justify-between gap-2 rounded-lg border border-solar-border bg-solar-bgSecondary px-3 py-2">
                <dt className="text-solar-muted">Capabilities</dt>
                <dd className="text-right text-solar-white">Telemetry JSON, Manual Pump ON/OFF</dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7">
            <h3 className="mb-4 font-display text-base font-semibold text-solar-white">
              Connection Configuration
            </h3>
            <ConnectionConfigForm initialSettings={settings} onSave={handleSave} />
          </div>
        </section>

        {/* Endpoints & last telemetry */}
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="panel space-y-4 p-6 lg:col-span-7">
            <h2 className="font-display text-base font-semibold text-solar-white">
              Available Firmware API Endpoints
            </h2>
            <div className="space-y-2.5">
              {ESP32_ENDPOINTS.map((ep) => (
                <div
                  key={ep.path}
                  className="rounded-xl border border-solar-border bg-solar-bgSecondary p-3.5"
                >
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="rounded bg-solar-green/15 px-1.5 py-0.5 font-semibold text-solar-green">
                      {ep.method}
                    </span>
                    <span className="text-solar-cyan">{ep.path}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-solar-muted">{ep.purpose}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="panel space-y-3 p-6 lg:col-span-5">
            <h2 className="font-display text-base font-semibold text-solar-white">
              Last Received Live Telemetry
            </h2>
            {liveTelemetry?.raw ? (
              <pre className="overflow-x-auto rounded-xl border border-solar-border bg-solar-bg p-4 font-mono text-xs text-solar-green">
                {JSON.stringify(liveTelemetry.raw, null, 2)}
              </pre>
            ) : (
              <div className="rounded-xl border border-dashed border-solar-border bg-solar-bgSecondary p-6 text-center text-xs text-solar-muted">
                No verified live telemetry payload received yet. Save your ESP32 address and run
                <strong className="text-solar-white"> Test Connection</strong>.
              </div>
            )}
          </section>
        </div>

        {/* CORS & Network Scenarios */}
        <section id="cors-guide" className="panel space-y-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Code2 className="h-5 w-5 text-solar-green" aria-hidden="true" />
              <h2 className="font-display text-xl font-semibold text-solar-white">
                CORS Configuration &amp; Network Scenarios
              </h2>
            </div>
            <button type="button" onClick={copySnippet} className="btn-secondary px-3.5 py-1.5 text-xs">
              <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy Snippet
            </button>
          </div>

          <p className="text-sm leading-relaxed text-solar-muted">
            When the React app runs on a different origin (e.g.{' '}
            <code className="font-mono text-solar-white">http://localhost:5173</code>) than the ESP32
            (e.g. <code className="font-mono text-solar-white">http://ESP32_IP_ADDRESS</code>),
            browsers enforce Cross-Origin Resource Sharing (CORS). Add these response headers in
            your Arduino-ESP32 firmware:
          </p>

          <pre className="overflow-x-auto rounded-xl border border-solar-border bg-solar-bg p-4 font-mono text-xs leading-relaxed text-solar-green">
            {CORS_SNIPPET}
          </pre>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-solar-white">
                <Wifi className="h-4 w-4 text-solar-green" aria-hidden="true" />
                A. Local Development
              </div>
              <p className="mt-2 text-xs leading-relaxed text-solar-muted">
                Your computer and ESP32 share a reachable LAN. Direct HTTP requests from{' '}
                <code className="font-mono">localhost:5173</code> work once CORS headers are sent.
              </p>
            </div>
            <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-solar-white">
                <CheckCircle2 className="h-4 w-4 text-solar-cyan" aria-hidden="true" />
                B. Locally Hosted Build
              </div>
              <p className="mt-2 text-xs leading-relaxed text-solar-muted">
                Serving the production <code className="font-mono">dist/</code> bundle from a local
                HTTP server inside the same network allows reliable browser-to-ESP32 polling.
              </p>
            </div>
            <div className="rounded-xl border border-solar-border bg-solar-bgSecondary p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-solar-white">
                <Globe className="h-4 w-4 text-solar-amber" aria-hidden="true" />
                C. Public HTTPS Website
              </div>
              <p className="mt-2 text-xs leading-relaxed text-solar-muted">
                Browsers may block insecure HTTP requests to a local IP as mixed content or private
                network access violations. Use an authenticated TLS gateway or MQTT bridge instead.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-solar-red/35 bg-solar-red/5 p-4 text-xs leading-relaxed text-solar-muted">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-solar-red" aria-hidden="true" />
            <p>
              <strong className="text-solar-white">Security Advisory:</strong> Never port-forward or
              expose unauthenticated <code className="font-mono">/pump/on</code> or{' '}
              <code className="font-mono">/pump/off</code> ESP32 endpoints directly to the public
              internet. Restrict direct access to a trusted LAN or place the controller behind an
              authenticated backend gateway.
            </p>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
