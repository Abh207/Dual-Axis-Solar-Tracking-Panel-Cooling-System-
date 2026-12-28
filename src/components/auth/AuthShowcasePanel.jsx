import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

import esp32Img from '../../assets/showcase-esp32.jpg';
import solarMountImg from '../../assets/showcase-solar-mount.jpg';
import servosImg from '../../assets/showcase-servos.jpg';
import ds18b20Img from '../../assets/showcase-ds18b20.jpg';
import acs712Img from '../../assets/showcase-acs712.jpg';
import pcbImg from '../../assets/showcase-pcb.jpg';
import pumpImg from '../../assets/showcase-pump.jpg';

const SLIDES = [
  {
    id: 'esp32',
    image: esp32Img,
    tag: 'CONTROLLER',
    title: 'ESP32 Development Board',
    description: 'Central Wi-Fi microcontroller running the HTTP JSON API and tracking loop.',
  },
  {
    id: 'solar-mount',
    image: solarMountImg,
    tag: 'TRACKING RIG',
    title: 'Solar Panel & Dual-Axis Mount',
    description: 'Positioned dynamically across azimuth and elevation to follow incident sunlight.',
  },
  {
    id: 'servos',
    image: servosImg,
    tag: 'ACTUATION',
    title: 'Dual-Axis Servo Motors',
    description: 'Metal-gear PWM actuators connected to GPIO 18 (X-axis) and GPIO 19 (Y-axis).',
  },
  {
    id: 'ds18b20',
    image: ds18b20Img,
    tag: 'THERMAL SENSING',
    title: 'DS18B20 Temperature Probes',
    description: 'Two digital OneWire sensors on GPIO 4 monitoring thermal conditions.',
  },
  {
    id: 'acs712',
    image: acs712Img,
    tag: 'CURRENT SENSING',
    title: 'ACS712 Current Sensor',
    description: 'Hall-effect sensor on ADC GPIO 36 measuring panel current output.',
  },
  {
    id: 'pcb',
    image: pcbImg,
    tag: 'ELECTRONICS',
    title: 'Signal Conditioning & PCB',
    description: 'Clean voltage scaling and low-noise sensor routing for stable ADC reads.',
  },
  {
    id: 'pump',
    image: pumpImg,
    tag: 'COOLING',
    title: 'Water Pump & Cooling Loop',
    description: 'Switched manually via a MOSFET stage on GPIO 13 with state verification.',
  },
];

export function AuthShowcasePanel({ compact = false }) {
  const prefersReducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || prefersReducedMotion) return undefined;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 4800);
    return () => clearInterval(timer);
  }, [paused, prefersReducedMotion]);

  const active = SLIDES[index];

  if (compact) {
    return (
      <div className="relative overflow-hidden rounded-xl border border-solar-border bg-solar-bgSecondary">
        <div className="relative h-44 w-full overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.img
              key={active.id}
              src={active.image}
              alt={active.title}
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="h-full w-full object-cover"
            />
          </AnimatePresence>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-solar-bg via-solar-bg/45 to-transparent"
          />
          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2">
            <div>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-solar-green">
                {active.tag}
              </span>
              <p className="font-display text-sm font-semibold text-solar-white">{active.title}</p>
            </div>
            <div className="flex items-center gap-1" aria-label="Showcase slides">
              {SLIDES.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show ${s.title}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === index ? 'w-4 bg-solar-green' : 'w-1.5 bg-solar-white/30'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <aside
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative hidden overflow-hidden border-l border-solar-border bg-[#070c09] lg:flex lg:flex-col lg:justify-between"
      aria-label="SolarSync hardware showcase"
    >
      {/* Background image layer with smooth fade/scale transition */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          <img
            src={active.image}
            alt={active.title}
            className="h-full w-full object-cover object-center opacity-80"
          />
        </motion.div>
      </AnimatePresence>

      {/* Dark emerald edge vignettes for effortless text legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#080B0A]/90 via-[#080B0A]/25 to-[#080B0A]/95"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(57,255,136,0.12),transparent_50%)]"
      />

      {/* Top overlay title */}
      <div className="relative z-10 p-10 xl:p-12">
        <span className="inline-flex items-center gap-2 rounded-full border border-solar-green/35 bg-solar-bg/70 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-solar-green backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-solar-green" aria-hidden="true" />
          Engineered for Smarter Energy
        </span>
        <p className="mt-4 max-w-md font-display text-2xl font-semibold leading-snug text-solar-white xl:text-3xl">
          Connecting sensing, automation, and renewable energy.
        </p>
      </div>

      {/* Bottom active hardware caption + progress controls */}
      <div className="relative z-10 p-10 xl:p-12">
        <div className="max-w-lg rounded-xl border border-solar-border/80 bg-solar-bg/75 p-5 backdrop-blur-md">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-solar-green">
                  {active.tag}
                </span>
                <span className="font-mono text-[11px] text-solar-muted tabular-nums">
                  {String(index + 1).padStart(2, '0')} / {String(SLIDES.length).padStart(2, '0')}
                </span>
              </div>
              <h2 className="mt-1.5 font-display text-lg font-semibold text-solar-white">
                {active.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-solar-muted">{active.description}</p>
            </motion.div>
          </AnimatePresence>

          {/* Slide indicators */}
          <div className="mt-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Hardware slides">
              {SLIDES.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`View ${s.title}`}
                  onClick={() => setIndex(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === index
                      ? 'w-7 bg-solar-green'
                      : 'w-2 bg-solar-border hover:bg-solar-muted'
                  }`}
                />
              ))}
            </div>
            <span className="text-[11px] text-solar-muted">
              {paused ? 'Paused' : 'Hover to pause'}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
