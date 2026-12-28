import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Droplets, Radio } from 'lucide-react';
import { useDevice } from '../context/DeviceContext';
import { PublicLayout } from '../components/layout/PublicLayout';
import { OpenTelemetryHero } from '../components/instruments/OpenTelemetryHero';
import {
  CurrentFlowMotif,
  ThermalScaleMotif,
  VoltageSignalMotif,
} from '../components/ui/TechnicalMotifs';

import heroSolarRig from '../assets/hero-solar-rig.jpg';
import esp32Img from '../assets/showcase-esp32.jpg';
import ds18b20Img from '../assets/showcase-ds18b20.jpg';
import acs712Img from '../assets/showcase-acs712.jpg';
import servosImg from '../assets/showcase-servos.jpg';
import pumpImg from '../assets/showcase-pump.jpg';

export default function Home() {
  const { connectionStatus, mode, telemetry, lastUpdateAt, now, settings } = useDevice();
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

  const trackingLabel =
    telemetry?.servoXValid && telemetry?.servoYValid
      ? isDemo
        ? 'Simulated'
        : `X ${Math.round(telemetry.servoX)}° / Y ${Math.round(telemetry.servoY)}°`
      : 'Unverified';

  return (
    <PublicLayout>
      {/* ─── OPEN HERO (Seamless dark canvas, NO outer rectangle) ─── */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-tech-grid bg-grid opacity-20"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 sm:pb-12 sm:pt-14 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Editorial intro */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-5"
            >
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-solar-green">
                SolarSync · ESP32 IoT Platform
              </p>

              <h1 className="mt-4 font-display text-4xl font-bold leading-[1.06] tracking-tight text-solar-white sm:text-5xl xl:text-[56px]">
                Intelligent Solar Energy.
                <br />
                <span className="text-solar-green">Precisely Controlled.</span>
              </h1>

              <p className="mt-5 max-w-lg text-base leading-relaxed text-solar-muted">
                Dual-axis sunlight tracking, live electrical instrumentation, and verified cooling
                pump control — connected directly to your ESP32 controller.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/dashboard" className="btn-primary px-6 py-3">
                  Open Dashboard <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link to="/features" className="btn-secondary px-6 py-3">
                  Explore Features
                </Link>
              </div>

              {/* Open inline status markers — no cards */}
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-solar-border/70 pt-5 text-xs">
                <div>
                  <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-solar-muted">
                    ESP32
                  </span>
                  <span
                    className={`font-semibold ${
                      isLiveConnected
                        ? 'text-solar-green'
                        : isDemo || connectionStatus === 'stale'
                        ? 'text-solar-amber'
                        : connectionStatus === 'disconnected'
                        ? 'text-solar-red'
                        : 'text-solar-white'
                    }`}
                  >
                    {espStatusLabel}
                  </span>
                </div>
                <span className="h-6 w-px bg-solar-border" aria-hidden="true" />
                <div>
                  <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-solar-muted">
                    Monitoring
                  </span>
                  <span className={`font-semibold ${isLiveConnected ? 'text-solar-green' : 'text-solar-white'}`}>
                    {isLiveConnected ? 'Active' : isDemo ? 'Simulated' : 'Idle'}
                  </span>
                </div>
                <span className="h-6 w-px bg-solar-border" aria-hidden="true" />
                <div>
                  <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-solar-muted">
                    Tracking
                  </span>
                  <span className="font-mono font-semibold text-solar-cyan">{trackingLabel}</span>
                </div>
              </div>
            </motion.div>

            {/* Seamlessly blended hardware visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="relative lg:col-span-7"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <img
                  src={heroSolarRig}
                  alt="Smart dual-axis solar tracking panel mounted on a precision gimbal with an ESP32 controller enclosure"
                  className="h-full w-full object-cover object-center"
                />
                {/* Feather all four edges softly into #080B0A */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(ellipse 75% 75% at 50% 50%, transparent 45%, #080B0A 100%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#080B0A] to-transparent"
                />
                <span className="pointer-events-none absolute bottom-5 left-5 font-mono text-[10px] uppercase tracking-[0.16em] text-solar-muted">
                  2-AXIS PV TRACKER · ESP32 HTTP API
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── OPEN LIVE TELEMETRY INSTRUMENT (Replaces the 4-card grid!) ─── */}
      <OpenTelemetryHero
        telemetry={telemetry}
        connectionStatus={connectionStatus}
        mode={mode}
        settings={settings}
        lastUpdateAt={lastUpdateAt}
        now={now}
        rightAction={
          <Link to="/dashboard" className="font-mono text-[11px] font-semibold text-solar-green hover:underline">
            Full Dashboard →
          </Link>
        }
      />

      {/* ─── ALTERNATING OPEN EDITORIAL FEATURES (No box soup!) ─── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="space-y-16 lg:space-y-24">
          {/* 01 Tracking */}
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
            <div className="relative overflow-hidden lg:col-span-6">
              <div className="aspect-[16/10] w-full overflow-hidden">
                <img
                  src={servosImg}
                  alt="Metal-gear dual-axis servo motors"
                  className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
                />
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-[#080B0A]/60"
              />
            </div>
            <div className="lg:col-span-6">
              <span className="font-mono text-xs text-solar-green">01 · DUAL-AXIS TRACKING</span>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-solar-white">
                Follow Sunlight Across Azimuth &amp; Elevation
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-solar-muted sm:text-base">
                Four LDR sensors guide the ESP32 <code className="font-mono text-solar-cyan">trackingStep()</code> loop,
                positioning horizontal (GPIO 18) and vertical (GPIO 19) servos via PWM between 0°
                and 180°.
              </p>
              <div className="mt-6 flex items-center gap-6 border-t border-solar-border/70 pt-4 font-mono text-[11px] text-solar-muted">
                <span className="flex items-center gap-1.5 text-solar-white">
                  <Compass className="h-3.5 w-3.5 text-solar-green" aria-hidden="true" />
                  GPIO 18 / 19 PWM
                </span>
                <span>LDR telemetry not in /json yet</span>
              </div>
            </div>
          </div>

          {/* 02 Electrical — Open waveform motifs instead of cards */}
          <div className="grid items-center gap-8 border-y border-solar-border/70 py-14 lg:grid-cols-12 lg:gap-14">
            <div className="order-2 lg:order-1 lg:col-span-6">
              <span className="font-mono text-xs text-solar-cyan">02 · ELECTRICAL INSTRUMENTATION</span>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-solar-white">
                Honest Voltage, Current &amp; Power Readouts
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-solar-muted sm:text-base">
                Samples panel voltage (GPIO 39 divider ×11) and ACS712 current (GPIO 36, 100 mV/A
                config). Power is calculated strictly when both readings are valid — never faked.
              </p>
              <Link
                to="/monitoring"
                className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-solar-green hover:underline"
              >
                Open Live Monitoring <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="order-1 space-y-6 lg:order-2 lg:col-span-6">
              <div className="space-y-2 border-b border-solar-border/60 pb-5">
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-solar-muted">
                    Voltage Signal · GPIO 39
                  </span>
                  <span className="font-mono text-xs text-solar-greenDark">×11 Divider</span>
                </div>
                <VoltageSignalMotif active={isLiveConnected || isDemo} />
              </div>
              <div className="space-y-2 border-b border-solar-border/60 pb-5">
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-solar-muted">
                    Current Flow · GPIO 36
                  </span>
                  <span className="font-mono text-xs text-solar-cyan">ACS712-20A</span>
                </div>
                <CurrentFlowMotif active={isLiveConnected || isDemo} />
              </div>
              <div className="space-y-2">
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-solar-muted">
                    Thermal Scale · GPIO 4
                  </span>
                  <span className="font-mono text-xs text-solar-amber">2× DS18B20</span>
                </div>
                <ThermalScaleMotif
                  valueC={telemetry?.temp1Valid ? telemetry.temp1 : null}
                  warnC={settings.tempWarningC}
                  critC={settings.tempCriticalC}
                />
              </div>
            </div>
          </div>

          {/* 03 Cooling */}
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
            <div className="relative overflow-hidden lg:col-span-6">
              <div className="aspect-[16/10] w-full overflow-hidden">
                <img
                  src={pumpImg}
                  alt="Water cooling pump and silicone tubing"
                  className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
                />
              </div>
            </div>
            <div className="lg:col-span-6">
              <span className="font-mono text-xs text-solar-amber">03 · THERMAL &amp; COOLING</span>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-solar-white">
                Verified Manual Pump Control
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-solar-muted sm:text-base">
                Every <code className="font-mono text-solar-cyan">/pump/on</code> or{' '}
                <code className="font-mono text-solar-cyan">/pump/off</code> request passes through
                a confirmation step and immediately re-queries{' '}
                <code className="font-mono text-solar-green">/json</code> to confirm GPIO 13 state.
              </p>
              <div className="mt-6 flex items-center gap-6 border-t border-solar-border/70 pt-4 font-mono text-[11px] text-solar-muted">
                <span className="flex items-center gap-1.5 text-solar-white">
                  <Droplets className="h-3.5 w-3.5 text-solar-cyan" aria-hidden="true" />
                  MOSFET GPIO 13
                </span>
                <span>Automatic hysteresis cooling planned</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── VARIED OPEN HARDWARE STRIP (Edge-to-edge editorial composition) ─── */}
      <section className="border-t border-solar-border bg-[#0b100d] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-8">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-solar-green">
                Hardware Stack
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-solar-white sm:text-3xl">
                Built on Proven Components
              </h2>
            </div>
            <Link
              to="/components"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-solar-green hover:underline"
            >
              Inspect All 10 Components <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-12">
            <Link
              to="/components"
              className="group relative h-72 overflow-hidden md:col-span-6 lg:h-80"
            >
              <img
                src={esp32Img}
                alt="ESP32 development board"
                className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080B0A] via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-solar-green">
                    Controller · Port 80
                  </span>
                  <h3 className="font-display text-xl font-semibold text-solar-white">
                    ESP32 Dev Board
                  </h3>
                </div>
                <ArrowRight className="h-5 w-5 text-solar-green transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            <Link
              to="/components"
              className="group relative h-72 overflow-hidden md:col-span-3 lg:h-80"
            >
              <img
                src={ds18b20Img}
                alt="DS18B20 temperature probes"
                className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080B0A] via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4">
                <span className="font-mono text-[10px] text-solar-cyan">GPIO 4 · OneWire</span>
                <h3 className="font-display text-base font-semibold text-solar-white">
                  2× DS18B20
                </h3>
              </div>
            </Link>

            <Link
              to="/components"
              className="group relative h-72 overflow-hidden md:col-span-3 lg:h-80"
            >
              <img
                src={acs712Img}
                alt="ACS712 current sensor"
                className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080B0A] via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4">
                <span className="font-mono text-[10px] text-solar-amber">GPIO 36 · ADC</span>
                <h3 className="font-display text-base font-semibold text-solar-white">
                  ACS712-20A
                </h3>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── OPEN HIGH-CONTRAST CALL TO ACTION ─── */}
      <section className="relative overflow-hidden border-t border-solar-green/30 bg-[#080B0A]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_center,rgba(57,255,136,0.09),transparent_60%)]"
        />
        <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-4 py-16 text-center sm:px-6 lg:py-20">
          <Radio className="h-6 w-6 text-solar-green" aria-hidden="true" />
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-solar-white sm:text-4xl">
            Step Inside the SolarSync Instrument
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-solar-muted sm:text-base">
            Connect your ESP32&apos;s local IP address for live telemetry, or switch to the
            explicitly labelled DEMO mode to experience the full interface.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/dashboard" className="btn-primary px-7 py-3">
              Open Dashboard <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/devices" className="btn-secondary px-7 py-3">
              Device Setup
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
