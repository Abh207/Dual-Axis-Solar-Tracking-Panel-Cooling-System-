import { ArrowRight, Compass, Cpu, Droplets, Thermometer, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../components/layout/PublicLayout';

const TOPICS = [
  {
    icon: Compass,
    title: 'Why Solar Orientation Matters',
    body: 'A fixed photovoltaic panel captures peak irradiance only when sunlight strikes near normal incidence. Tracking across azimuth and elevation axes keeps the panel surface better aligned as the sun moves across the sky.',
  },
  {
    icon: Zap,
    title: 'How Dual-Axis Tracking Works',
    body: 'Four LDR sensors (GPIO 32–35) sense relative light intensity across opposing quadrants. The ESP32 firmware runs a trackingStep() loop comparing quadrant signals and driving X-axis (GPIO 18) and Y-axis (GPIO 19) servos via PWM.',
  },
  {
    icon: Thermometer,
    title: 'Why Panel Temperature Matters',
    body: 'Photovoltaic cell output characteristics depend on operating temperature. Monitoring two DS18B20 sensors on OneWire GPIO 4 lets operators observe thermal conditions before switching on the cooling pump.',
  },
  {
    icon: Droplets,
    title: 'Electrical Performance Measurement',
    body: 'A voltage divider (configured factor 11) feeds GPIO 39 to estimate terminal voltage, while an ACS712 Hall-effect current sensor feeds GPIO 36 (100 mV/A config). Instantaneous power is computed strictly when both measurements are valid.',
  },
  {
    icon: Cpu,
    title: 'ESP32 Monitoring & Browser Control',
    body: 'Running Arduino-ESP32 Core 3.x with WiFi.h and WebServer.h on port 80, the controller exposes JSON telemetry at /json and manual pump endpoints at /pump/on and /pump/off that the React dashboard queries with timeouts and state verification.',
  },
];

export default function About() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <header className="max-w-3xl space-y-3">
          <span className="inline-block rounded-full border border-solar-green/35 bg-solar-green/10 px-3 py-1 text-xs font-medium text-solar-green">
            ECE Engineering Project
          </span>
          <h1 className="font-display text-3xl font-bold text-solar-white sm:text-5xl">
            Engineering a Smarter Solar Future
          </h1>
          <p className="text-sm leading-relaxed text-solar-muted sm:text-base">
            SolarSync combines embedded ESP32 sensing, two-axis servo actuation, water-pump
            cooling control, and a modern browser telemetry interface into a single documented
            prototype.
          </p>
        </header>

        {/* Architecture Diagram */}
        <section id="architecture" className="panel space-y-4 p-6">
          <h2 className="font-display text-xl font-semibold text-solar-white">
            System Architecture Diagram
          </h2>
          <div className="overflow-x-auto rounded-xl border border-solar-border bg-solar-bgSecondary p-4">
            <svg viewBox="0 0 860 230" className="mx-auto w-full min-w-[680px]" role="img" aria-label="SolarSync ESP32 system architecture diagram">
              {/* Sensors Column */}
              <rect x="20" y="20" width="180" height="44" rx="10" fill="#141C17" stroke="#29352D" />
              <text x="110" y="39" textAnchor="middle" fill="#F5F7F5" fontSize="12" fontWeight="600">4× LDR Sensors</text>
              <text x="110" y="55" textAnchor="middle" fill="#38D9FF" fontSize="10" fontFamily="monospace">GPIO 32, 33, 34, 35</text>

              <rect x="20" y="74" width="180" height="44" rx="10" fill="#141C17" stroke="#29352D" />
              <text x="110" y="93" textAnchor="middle" fill="#F5F7F5" fontSize="12" fontWeight="600">2× DS18B20 Temp</text>
              <text x="110" y="109" textAnchor="middle" fill="#38D9FF" fontSize="10" fontFamily="monospace">OneWire GPIO 4</text>

              <rect x="20" y="128" width="180" height="44" rx="10" fill="#141C17" stroke="#29352D" />
              <text x="110" y="147" textAnchor="middle" fill="#F5F7F5" fontSize="12" fontWeight="600">ACS712 Current</text>
              <text x="110" y="163" textAnchor="middle" fill="#38D9FF" fontSize="10" fontFamily="monospace">ADC GPIO 36</text>

              <rect x="20" y="180" width="180" height="40" rx="10" fill="#141C17" stroke="#29352D" />
              <text x="110" y="198" textAnchor="middle" fill="#F5F7F5" fontSize="12" fontWeight="600">Voltage Divider (×11)</text>
              <text x="110" y="212" textAnchor="middle" fill="#38D9FF" fontSize="10" fontFamily="monospace">ADC GPIO 39</text>

              {/* Lines to ESP32 */}
              <path d="M200 42 L290 92 M200 96 L290 108 M200 150 L290 124 M200 200 L290 140" stroke="#39FF88" strokeOpacity="0.65" strokeWidth="1.8" />

              {/* ESP32 Node */}
              <rect x="290" y="64" width="210" height="104" rx="16" fill="#19231C" stroke="#39FF88" strokeWidth="2" />
              <text x="395" y="96" textAnchor="middle" fill="#39FF88" fontSize="14" fontWeight="700">ESP32 Controller</text>
              <text x="395" y="116" textAnchor="middle" fill="#F5F7F5" fontSize="11">Arduino-ESP32 Core 3.x</text>
              <text x="395" y="134" textAnchor="middle" fill="#9CA8A0" fontSize="10" fontFamily="monospace">trackingStep() • WebServer:80</text>
              <text x="395" y="151" textAnchor="middle" fill="#9CA8A0" fontSize="10" fontFamily="monospace">/json • /pump/on • /pump/off</text>

              {/* Actuators underneath / right */}
              <path d="M500 88 L590 52 M500 116 L590 116 M500 144 L590 180" stroke="#38D9FF" strokeOpacity="0.65" strokeWidth="1.8" />

              <rect x="590" y="26" width="250" height="50" rx="12" fill="#141C17" stroke="#29352D" />
              <text x="715" y="47" textAnchor="middle" fill="#F5F7F5" fontSize="12" fontWeight="600">Dual-Axis Servo Motors</text>
              <text x="715" y="64" textAnchor="middle" fill="#FFB020" fontSize="10" fontFamily="monospace">X: GPIO 18 • Y: GPIO 19 (PWM)</text>

              <rect x="590" y="90" width="250" height="52" rx="12" fill="#141C17" stroke="#29352D" />
              <text x="715" y="112" textAnchor="middle" fill="#F5F7F5" fontSize="12" fontWeight="600">MOSFET + Water Pump</text>
              <text x="715" y="129" textAnchor="middle" fill="#39FF88" fontSize="10" fontFamily="monospace">GPIO 13 (Manual ON/OFF)</text>

              <rect x="590" y="156" width="250" height="52" rx="12" fill="#141C17" stroke="#39FF88" strokeDasharray="4 3" />
              <text x="715" y="178" textAnchor="middle" fill="#F5F7F5" fontSize="12" fontWeight="600">SolarSync React Dashboard</text>
              <text x="715" y="195" textAnchor="middle" fill="#38D9FF" fontSize="10" fontFamily="monospace">HTTP JSON + CORS (Optional DB)</text>
            </svg>
          </div>
        </section>

        {/* Core Engineering Explanations */}
        <section className="grid gap-5 md:grid-cols-2">
          {TOPICS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="panel p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-solar-green/25 bg-solar-green/10 text-solar-green">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-solar-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-solar-muted">{item.body}</p>
              </div>
            );
          })}
        </section>

        {/* Objectives, Limitations, Future Work */}
        <section className="grid gap-6 md:grid-cols-3">
          <div className="panel p-6">
            <h2 className="font-display text-base font-semibold text-solar-green">
              Project Objectives
            </h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-solar-muted">
              <li>• Implement closed-loop two-axis tracking using four LDR inputs.</li>
              <li>• Measure solar panel voltage, current, power, and two temperature channels.</li>
              <li>• Provide safe, verifiable manual water pump switching over Wi-Fi.</li>
              <li>• Expose a trustworthy web interface that reports hardware state honestly.</li>
            </ul>
          </div>

          <div className="panel p-6">
            <h2 className="font-display text-base font-semibold text-solar-amber">
              Current Limitations
            </h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-solar-muted">
              <li>• Individual LDR readings and tracking-enabled flags are not in /json yet.</li>
              <li>• Cooling pump switching is manual only (no firmware hysteresis loop yet).</li>
              <li>• No independent cooling fan GPIO or endpoint is implemented.</li>
              <li>• Direct HTTP control requires local-network reachability and CORS headers.</li>
            </ul>
          </div>

          <div className="panel p-6">
            <h2 className="font-display text-base font-semibold text-solar-cyan">
              Future Improvements
            </h2>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-solar-muted">
              <li>• Extend /json to expose raw LDR readings and tracking mode.</li>
              <li>• Add temperature-based automatic cooling with hysteresis and fail-safes.</li>
              <li>• Add independent fan PWM control if hardware is fitted.</li>
              <li>• Route remote cloud access through an authenticated TLS/MQTT gateway.</li>
            </ul>
          </div>
        </section>

        <div className="flex flex-wrap gap-3">
          <Link to="/dashboard" className="btn-primary">
            Open Live Dashboard <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/components" className="btn-secondary">
            Explore Hardware Components
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}
