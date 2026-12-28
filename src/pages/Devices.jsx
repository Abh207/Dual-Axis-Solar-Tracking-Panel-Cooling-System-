import { Code2, Copy, Server } from 'lucide-react';
import { useDevice } from '../context/DeviceContext';
import { useToast } from '../context/ToastContext';
import { ESP32_ENDPOINTS } from '../data/hardwareData';
import { formatDateTime } from '../utils/formatters';
import { PublicLayout } from '../components/layout/PublicLayout';
import { ConnectionBadge } from '../components/common/ConnectionBadge';
import { ConnectionConfigForm } from '../components/forms/ConnectionConfigForm';
import { SectionHeader } from '../components/ui/SectionHeader';
import { InfoPanel } from '../components/ui/InfoPanel';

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
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-solar-border pb-8">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-solar-green">
              Device Management
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-solar-white sm:text-5xl">
              Connected ESP32 Device
            </h1>
            <p className="mt-3 text-sm text-solar-muted sm:text-base">
              Configure your local ESP32 address, verify real HTTP connectivity, and review CORS
              and deployment networking requirements.
            </p>
          </div>
          <ConnectionBadge status={connectionStatus} />
        </header>

        {/* Split device summary & config form */}
        <section className="grid overflow-hidden rounded-lg border border-solar-border bg-solar-card lg:grid-cols-12">
          <div className="flex flex-col justify-between border-b border-solar-border bg-solar-bgSecondary p-6 lg:col-span-5 lg:border-b-0 lg:border-r">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-md border border-solar-green/35 bg-solar-green/10 text-solar-green">
                <Server className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold text-solar-white">
                  {settings.deviceName}
                </h2>
                <p className="font-mono text-[11px] text-solar-muted">Arduino-ESP32 HTTP :80</p>
              </div>
            </div>

            <dl className="mt-6 divide-y divide-solar-border/70 text-xs">
              <div className="flex justify-between gap-2 py-2.5">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-solar-muted">Base URL</dt>
                <dd className="font-mono text-solar-cyan">{settings.baseUrl || 'Not configured'}</dd>
              </div>
              <div className="flex justify-between gap-2 py-2.5">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-solar-muted">API Status</dt>
                <dd className="font-medium capitalize text-solar-white">{connectionStatus}</dd>
              </div>
              <div className="flex justify-between gap-2 py-2.5">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-solar-muted">Last Response</dt>
                <dd className="font-mono text-solar-white">
                  {lastLiveSuccessAt ? formatDateTime(lastLiveSuccessAt) : 'None yet'}
                </dd>
              </div>
              <div className="flex justify-between gap-2 py-2.5">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-solar-muted">Capabilities</dt>
                <dd className="text-right text-solar-white">Telemetry JSON, Manual Pump</dd>
              </div>
            </dl>
          </div>

          <div className="p-6 lg:col-span-7">
            <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-solar-white">
              Connection Configuration
            </h3>
            <ConnectionConfigForm initialSettings={settings} onSave={handleSave} />
          </div>
        </section>

        {/* Endpoints ledger + Raw JSON payload */}
        <section className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <SectionHeader index="API" eyebrow="Contract" title="Firmware Endpoints" />
            <div className="divide-y divide-solar-border border-b border-solar-border">
              {ESP32_ENDPOINTS.map((ep) => (
                <div key={ep.path} className="py-3.5">
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="border border-solar-green/40 bg-solar-green/10 px-1.5 py-0.5 text-[10px] font-semibold text-solar-green">
                      {ep.method}
                    </span>
                    <span className="text-solar-cyan">{ep.path}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-solar-muted">{ep.purpose}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <SectionHeader index="RAW" eyebrow="Verification" title="Last Live Payload" />
            {liveTelemetry?.raw ? (
              <pre className="overflow-x-auto rounded-md border border-solar-border bg-solar-bg p-4 font-mono text-xs text-solar-green">
                {JSON.stringify(liveTelemetry.raw, null, 2)}
              </pre>
            ) : (
              <div className="border border-dashed border-solar-border bg-solar-bgSecondary p-6 text-center text-xs text-solar-muted">
                No verified live telemetry received yet. Configure your ESP32 address and run{' '}
                <strong className="text-solar-white">Test Connection</strong>.
              </div>
            )}
          </div>
        </section>

        {/* CORS & Network Scenarios */}
        <section id="cors-guide" className="space-y-6">
          <SectionHeader
            index="NET"
            eyebrow="Cross-Origin Access"
            title="CORS Configuration & Deployment Scenarios"
            action={
              <button type="button" onClick={copySnippet} className="btn-secondary px-3.5 py-1.5 text-xs">
                <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy Snippet
              </button>
            }
          />

          <div className="overflow-hidden rounded-lg border border-solar-border bg-solar-bg">
            <div className="flex items-center gap-2 border-b border-solar-border bg-solar-bgSecondary px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-solar-muted">
              <Code2 className="h-3.5 w-3.5 text-solar-green" aria-hidden="true" />
              Arduino-ESP32 Core 3.x (WebServer.h)
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-solar-green">
              {CORS_SNIPPET}
            </pre>
          </div>

          <div className="grid divide-y divide-solar-border border-y border-solar-border md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="py-5 md:pr-5">
              <h3 className="font-mono text-xs font-semibold text-solar-green">A. Local Development</h3>
              <p className="mt-2 text-xs leading-relaxed text-solar-muted">
                Computer and ESP32 share a reachable LAN. Direct HTTP calls from{' '}
                <code className="font-mono">localhost:5173</code> work once CORS headers are sent.
              </p>
            </div>
            <div className="py-5 md:px-5">
              <h3 className="font-mono text-xs font-semibold text-solar-cyan">B. Locally Hosted Build</h3>
              <p className="mt-2 text-xs leading-relaxed text-solar-muted">
                Serving the production <code className="font-mono">dist/</code> bundle from a local
                HTTP server inside the same network keeps browser-to-ESP32 polling reliable.
              </p>
            </div>
            <div className="py-5 md:pl-5">
              <h3 className="font-mono text-xs font-semibold text-solar-amber">C. Public HTTPS Website</h3>
              <p className="mt-2 text-xs leading-relaxed text-solar-muted">
                Browsers may block insecure HTTP requests to a local IP as mixed content. Use an
                authenticated TLS gateway or MQTT bridge instead.
              </p>
            </div>
          </div>

          <InfoPanel tone="error" title="Security Advisory">
            Never port-forward or expose unauthenticated{' '}
            <code className="font-mono">/pump/on</code> or{' '}
            <code className="font-mono">/pump/off</code> ESP32 endpoints directly to the public
            internet.
          </InfoPanel>
        </section>
      </div>
    </PublicLayout>
  );
}
