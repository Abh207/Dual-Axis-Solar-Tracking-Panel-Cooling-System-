import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Line, LineChart, ResponsiveContainer } from 'recharts';
import {
  Activity,
  ArrowRight,
  Clock,
  Compass,
  Cpu,
  Droplets,
  LayoutDashboard,
  Radio,
  Thermometer,
  Wifi,
  Zap,
} from 'lucide-react';
import { useDevice } from '../context/DeviceContext';
import { formatNumber, formatRelativeAge, formatTempValue } from '../utils/formatters';
import { PublicLayout } from '../components/layout/PublicLayout';
import { ConnectionBadge } from '../components/common/ConnectionBadge';
import heroSolarRig from '../assets/hero-solar-rig.jpg';

const HOME_FEATURES = [
  {
    icon: Compass,
    title: 'Dual-Axis Solar Tracking',
    text: 'Monitors X-axis (GPIO 18) and Y-axis (GPIO 19) servo angles updated automatically by the ESP32 tracking loop.',
  },
  {
    icon: Thermometer,
    title: 'Real-Time Temperature Monitoring',
    text: 'Tracks two DS18B20 OneWire sensors on GPIO 4 with automatic disconnect (-127°C) detection and configurable app alerts.',
  },
  {
    icon: Droplets,
    title: 'Smart Cooling Control',
    text: 'Safe manual ON/OFF commands to the MOSFET-switched water pump (GPIO 13) with confirmation dialogs and /json verification.',
  },
  {
    icon: Zap,
    title: 'Electrical Performance',
    text: 'Measures panel voltage (GPIO 39 divider ×11) and ACS712 current (GPIO 36), computing power strictly when both are valid.',
  },
  {
    icon: LayoutDashboard,
    title: 'Live IoT Dashboard',
    text: 'Non-overlapping polling, readable Recharts trends, beginner-friendly Simple View, stale-data warnings, and CSV export.',
  },
  {
    icon: Cpu,
    title: 'Connected Hardware Reference',
    text: 'Documents every GPIO mapping, sensor limitation, CORS requirement, and firmware endpoint with zero fabricated values.',
  },
];

const HERO_PILLS = [
  { icon: Compass, label: 'Dual-Axis Tracking' },
  { icon: Activity, label: 'Real-Time Monitoring' },
  { icon: Droplets, label: 'Smart Cooling Control' },
];

export default function Home() {
  const { connectionStatus, mode, telemetry, history, lastUpdateAt, now, settings } = useDevice();
  const isLiveConnected = connectionStatus === 'connected';
  const isDemo = mode === 'demo';

  const espStatusLabel =
    connectionStatus === 'connected'
      ? 'Connected'
      : connectionStatus === 'stale'
      ? 'Data Stale'
      : connectionStatus === 'connecting'
      ? 'Connecting…'
      : connectionStatus === 'unconfigured'
      ? 'Not configured'
      : connectionStatus === 'demo'
      ? 'Demo (Simulated)'
      : 'Disconnected';

  const monitoringLabel = isLiveConnected
    ? 'Active'
    : isDemo
    ? 'Simulated'
    : connectionStatus === 'unconfigured'
    ? 'Not configured'
    : 'Disconnected';

  const trackingLabel =
    telemetry?.servoXValid && telemetry?.servoYValid
      ? isDemo
        ? 'Simulated'
        : `X ${Math.round(telemetry.servoX)}° / Y ${Math.round(telemetry.servoY)}°`
      : 'Unverified';

  const previewCards = [
    {
      label: 'Panel Voltage',
      value:
        telemetry?.voltage !== null && telemetry?.voltage !== undefined
          ? formatNumber(telemetry.voltage, 2)
          : null,
      unit: 'V',
      icon: Zap,
      accentBorder: 'border-t-solar-greenDark',
      iconClass: 'border-solar-greenDark/30 bg-solar-greenDark/10 text-solar-greenDark',
      stroke: '#00C875',
      sparkData: history
        .slice(-24)
        .filter((p) => p.voltage !== null)
        .map((p) => ({ v: p.voltage })),
      sparkKey: 'v',
      sub: isLiveConnected
        ? 'GPIO 39 • Divider ×11'
        : isDemo
        ? 'Simulated voltage reading'
        : 'Waiting for device connection',
    },
    {
      label: 'Panel Current',
      value:
        telemetry?.current !== null && telemetry?.current !== undefined
          ? formatNumber(telemetry.current, 2)
          : null,
      unit: 'A',
      icon: Activity,
      accentBorder: 'border-t-solar-cyan',
      iconClass: 'border-solar-cyan/30 bg-solar-cyan/10 text-solar-cyan',
      stroke: '#38D9FF',
      sparkData: history
        .slice(-24)
        .filter((p) => p.current !== null)
        .map((p) => ({ v: p.current })),
      sparkKey: 'v',
      sub: isLiveConnected
        ? 'GPIO 36 • ACS712-20A'
        : isDemo
        ? 'Simulated current reading'
        : 'Waiting for device connection',
    },
    {
      label: 'Panel Power',
      value:
        telemetry?.power !== null && telemetry?.power !== undefined
          ? formatNumber(telemetry.power, 2)
          : null,
      unit: 'W',
      icon: Radio,
      accentBorder: 'border-t-solar-green',
      iconClass: 'border-solar-green/30 bg-solar-green/10 text-solar-green',
      stroke: '#39FF88',
      sparkData: history
        .slice(-24)
        .filter((p) => p.power !== null)
        .map((p) => ({ v: p.power })),
      sparkKey: 'v',
      sub: isLiveConnected
        ? 'Calculated (V × I)'
        : isDemo
        ? 'Simulated power output'
        : 'Waiting for device connection',
    },
    {
      label: 'Panel Temperature',
      value: telemetry?.temp1Valid
        ? formatTempValue(telemetry.temp1, settings.tempUnit, 1)
        : null,
      unit: `°${settings.tempUnit}`,
      icon: Thermometer,
      accentBorder: 'border-t-solar-amber',
      iconClass: 'border-solar-amber/30 bg-solar-amber/10 text-solar-amber',
      stroke: '#FFB020',
      sparkData: history
        .slice(-24)
        .filter((p) => p.temp1Valid)
        .map((p) => ({ v: p.temp1 })),
      sparkKey: 'v',
      sub: telemetry?.temp1Valid
        ? `${settings.temp1Label}${isDemo ? ' (Demo)' : ''}`
        : isLiveConnected
        ? `${settings.temp1Label} unavailable`
        : 'Waiting for device connection',
    },
  ];

  return (
    <PublicLayout>
      {/* Hero section — tighter, balanced two-column composition */}
      <section className="relative overflow-hidden border-b border-solar-border/80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-tech-grid bg-grid opacity-30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_25%,rgba(57,255,136,0.07),transparent_52%)]"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left column */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-6"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-solar-green/30 bg-solar-green/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-solar-green">
                <span className="h-1.5 w-1.5 rounded-full bg-solar-green" aria-hidden="true" />
                Smart Solar Monitoring Platform
              </span>

              <h1 className="mt-5 font-display text-3xl font-bold leading-[1.1] tracking-tight text-solar-white sm:text-5xl">
                Intelligent Solar Energy.
                <br />
                <span className="text-solar-green">Precisely Controlled.</span>
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-solar-muted">
                Track sunlight across two axes, monitor real-time electrical performance, and manage
                your solar cooling system through one connected platform.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/dashboard" className="btn-primary px-6 py-3">
                  Open Dashboard <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link to="/features" className="btn-secondary px-6 py-3">
                  Explore Features
                </Link>
              </div>

              {/* Three compact feature indicators */}
              <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2.5 border-t border-solar-border/80 pt-5">
                {HERO_PILLS.map((pill) => {
                  const Icon = pill.icon;
                  return (
                    <span
                      key={pill.label}
                      className="inline-flex items-center gap-2 text-xs font-medium text-solar-white/90"
                    >
                      <Icon className="h-4 w-4 text-solar-green" aria-hidden="true" />
                      {pill.label}
                    </span>
                  );
                })}
              </div>
            </motion.div>

            {/* Right column — Realistic hardware visual + honest status strip */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.06 }}
              className="lg:col-span-6"
            >
              <div className="overflow-hidden rounded-2xl border border-solar-border bg-solar-bgSecondary shadow-card">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#080B0A]">
                  <img
                    src={heroSolarRig}
                    alt="Smart dual-axis solar tracking panel mounted on a precision gimbal with an ESP32 controller enclosure"
                    className="h-full w-full object-cover object-center"
                  />
                  {/* Subtle edge blend */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D120F] via-transparent to-[#080B0A]/30"
                  />

                  {/* Subtle animated energy-flow accent along the lower edge */}
                  <svg
                    viewBox="0 0 640 20"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-5 w-full"
                    aria-hidden="true"
                  >
                    <line
                      x1="0"
                      y1="18"
                      x2="640"
                      y2="18"
                      stroke="#39FF88"
                      strokeWidth="1.5"
                      strokeOpacity="0.6"
                      className="energy-flow-line"
                    />
                  </svg>

                  {/* Minimal hardware labels */}
                  <span className="pointer-events-none absolute left-3 top-3 rounded-md border border-solar-border/80 bg-solar-bg/80 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-solar-cyan backdrop-blur-sm">
                    2-Axis PV Tracker
                  </span>
                  <span className="pointer-events-none absolute right-3 top-3 rounded-md border border-solar-border/80 bg-solar-bg/80 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-solar-green backdrop-blur-sm">
                    ESP32 • /json
                  </span>
                </div>

                {/* Truthful compact system-status panel */}
                <div className="grid grid-cols-3 divide-x divide-solar-border border-t border-solar-border bg-solar-card">
                  <div className="px-3.5 py-3">
                    <span className="block text-[10px] font-medium uppercase tracking-wider text-solar-muted">
                      ESP32 Connection
                    </span>
                    <span
                      className={`mt-1 block truncate text-xs font-semibold ${
                        connectionStatus === 'connected'
                          ? 'text-solar-green'
                          : connectionStatus === 'demo' || connectionStatus === 'stale'
                          ? 'text-solar-amber'
                          : connectionStatus === 'disconnected'
                          ? 'text-solar-red'
                          : 'text-solar-white/85'
                      }`}
                    >
                      {espStatusLabel}
                    </span>
                  </div>
                  <div className="px-3.5 py-3">
                    <span className="block text-[10px] font-medium uppercase tracking-wider text-solar-muted">
                      Solar Monitoring
                    </span>
                    <span
                      className={`mt-1 block truncate text-xs font-semibold ${
                        isLiveConnected
                          ? 'text-solar-green'
                          : isDemo
                          ? 'text-solar-amber'
                          : 'text-solar-white/85'
                      }`}
                    >
                      {monitoringLabel}
                    </span>
                  </div>
                  <div className="px-3.5 py-3">
                    <span className="block text-[10px] font-medium uppercase tracking-wider text-solar-muted">
                      Tracking Status
                    </span>
                    <span className="mt-1 block truncate font-mono text-xs font-semibold text-solar-cyan">
                      {trackingLabel}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Live Telemetry Snapshot — pulled right below hero */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-xl font-bold text-solar-white sm:text-2xl">
                Live Telemetry Snapshot
              </h2>
              <ConnectionBadge status={connectionStatus} />
            </div>
            <p className="mt-1 text-sm text-solar-muted">
              Real-time measurements from your ESP32 controller. No fabricated readings are shown in
              LIVE mode.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {lastUpdateAt && (
              <span className="hidden items-center gap-1.5 text-xs text-solar-muted sm:inline-flex">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {formatRelativeAge(lastUpdateAt, now)}
              </span>
            )}
            <Link to="/dashboard" className="btn-secondary px-4 py-2 text-xs sm:text-sm">
              View Full Dashboard <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {previewCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className={`panel flex flex-col justify-between border-t-2 p-5 transition-colors hover:border-solar-green/40 ${card.accentBorder}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-solar-muted">
                      {card.label}
                    </p>
                    <div className="mt-2 flex items-baseline gap-1.5">
                      <span className="font-display text-3xl font-bold text-solar-white tabular-nums">
                        {card.value ?? '—'}
                      </span>
                      {card.value !== null && (
                        <span className="text-sm font-medium text-solar-muted">{card.unit}</span>
                      )}
                    </div>
                  </div>
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${card.iconClass}`}
                  >
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </div>
                </div>

                {card.sparkData.length > 1 && (
                  <div className="mt-3 h-9 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={card.sparkData}>
                        <Line
                          type="monotone"
                          dataKey={card.sparkKey}
                          stroke={card.stroke}
                          strokeWidth={1.75}
                          dot={false}
                          isAnimationActive={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}

                <p className="mt-3 border-t border-solar-border/60 pt-2.5 text-xs text-solar-muted">
                  {card.sub}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Capabilities grid */}
      <section className="border-y border-solar-border/80 bg-solar-bgSecondary py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold text-solar-white sm:text-3xl">
                Built for Real Hardware Visibility
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-solar-muted">
                Every card, chart, and control reflects the actual capabilities of your
                Arduino-ESP32 firmware.
              </p>
            </div>
            <Link to="/features" className="text-sm font-medium text-solar-green hover:underline">
              View Feature Matrix →
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {HOME_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="panel p-5 transition-colors duration-200 hover:border-solar-green/35"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-solar-green/25 bg-solar-green/10 text-solar-green">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold text-solar-white">
                    {feat.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-solar-muted">{feat.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Compact CTA strip */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="panel-elevated flex flex-col items-start justify-between gap-6 p-7 sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-solar-green">
              <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
              Ready to Connect
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-solar-white">
              Connect Your ESP32 Node or Explore in Demo Mode
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-solar-muted">
              Enter your local controller IP address to stream real telemetry, or switch to the
              clearly labelled demonstration mode to preview the complete interface.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link to="/dashboard" className="btn-primary px-6 py-3">
              Open Dashboard <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/devices" className="btn-secondary px-6 py-3">
              Configure ESP32
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
