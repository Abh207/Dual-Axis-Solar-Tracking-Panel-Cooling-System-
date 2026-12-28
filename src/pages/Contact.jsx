import { useState } from 'react';
import { CheckCircle2, LifeBuoy, Mail, MapPin, Send } from 'lucide-react';
import { isValidEmail } from '../utils/validators';
import { PublicLayout } from '../components/layout/PublicLayout';
import { FormField } from '../components/forms/FormField';
import { InfoPanel } from '../components/ui/InfoPanel';

export default function Contact() {
  const contactEmail = import.meta.env.VITE_CONTACT_EMAIL?.trim() || '';
  const contactLocation = import.meta.env.VITE_CONTACT_LOCATION?.trim() || '';
  const projectTeam = import.meta.env.VITE_PROJECT_TEAM?.trim() || '';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [demoSubmitted, setDemoSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (name.trim().length < 2) next.name = 'Please enter your name.';
    if (!isValidEmail(email)) next.email = 'Please enter a valid email address.';
    if (subject.trim().length < 3) next.subject = 'Please enter a brief subject.';
    if (message.trim().length < 10) next.message = 'Please enter at least 10 characters.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setDemoSubmitted(true);
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Open editorial left column */}
          <div className="space-y-8 lg:col-span-5">
            <header className="space-y-3 border-b border-solar-border pb-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-solar-green">
                Project Contact
              </p>
              <h1 className="font-display text-3xl font-bold tracking-tight text-solar-white sm:text-4xl">
                Contact &amp; Technical Support
              </h1>
              <p className="text-sm leading-relaxed text-solar-muted">
                Questions about the SolarSync ECE project, ESP32 API setup, or hardware calibration?
              </p>
            </header>

            <div className="space-y-3 text-sm">
              <p className="text-solar-white">
                <strong>SolarSync</strong> — Smart Dual-Axis Solar Tracking &amp; Adaptive Cooling
                System using ESP32.
              </p>
              {projectTeam && <p className="text-xs text-solar-muted">Team: {projectTeam}</p>}
              <p className="flex items-center gap-2 text-xs text-solar-muted">
                <Mail className="h-4 w-4 text-solar-green" aria-hidden="true" />
                {contactEmail ? (
                  <a href={`mailto:${contactEmail}`} className="text-solar-green hover:underline">
                    {contactEmail}
                  </a>
                ) : (
                  <span>Email not configured (<code className="font-mono">VITE_CONTACT_EMAIL</code>)</span>
                )}
              </p>
              <p className="flex items-center gap-2 text-xs text-solar-muted">
                <MapPin className="h-4 w-4 text-solar-cyan" aria-hidden="true" />
                {contactLocation || (
                  <span>Location not configured (<code className="font-mono">VITE_CONTACT_LOCATION</code>)</span>
                )}
              </p>
            </div>

            <div className="space-y-2.5 border-t border-solar-border pt-6 text-xs leading-relaxed text-solar-muted">
              <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-solar-white">
                <LifeBuoy className="h-4 w-4 text-solar-cyan" aria-hidden="true" />
                Quick Troubleshooting
              </p>
              <p>• Ensure your computer and ESP32 can communicate over the local Wi-Fi network.</p>
              <p>
                • Confirm your firmware sends{' '}
                <code className="font-mono text-solar-green">Access-Control-Allow-Origin</code> on{' '}
                <code className="font-mono">/json</code>,{' '}
                <code className="font-mono">/pump/on</code>, and{' '}
                <code className="font-mono">/pump/off</code>.
              </p>
              <p>
                • Check DS18B20 wiring if temperature reports unavailable (<code className="font-mono">-127°C</code>).
              </p>
            </div>
          </div>

          {/* Open borderless form column — no giant wrapping card */}
          <div className="space-y-6 lg:col-span-7">
            <InfoPanel tone="warn" title="Demonstration Mode Form">
              No backend email submission service is configured in this build. Submitting validates
              your input locally without claiming the message was sent.
            </InfoPanel>

            {demoSubmitted ? (
              <div className="space-y-4 border-y border-solar-cyan/40 py-10 text-center">
                <CheckCircle2 className="mx-auto h-9 w-9 text-solar-cyan" aria-hidden="true" />
                <h2 className="font-display text-xl font-semibold text-solar-white">
                  Message Validated (Not Sent)
                </h2>
                <p className="mx-auto max-w-md text-xs leading-relaxed text-solar-muted">
                  Your form input passed validation in demonstration mode. Connect a backend email
                  service or set <code className="font-mono">VITE_CONTACT_EMAIL</code> to receive
                  live submissions.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDemoSubmitted(false);
                    setName('');
                    setEmail('');
                    setSubject('');
                    setMessage('');
                  }}
                  className="btn-secondary mt-2"
                >
                  Clear Form
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField id="ct-name" label="Name" error={errors.name}>
                    <input
                      id="ct-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="input-field rounded-none border-x-0 border-t-0 border-b bg-transparent px-0 focus:ring-0"
                    />
                  </FormField>
                  <FormField id="ct-email" label="Email" error={errors.email}>
                    <input
                      id="ct-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="input-field rounded-none border-x-0 border-t-0 border-b bg-transparent px-0 focus:ring-0"
                    />
                  </FormField>
                </div>

                <FormField id="ct-subject" label="Subject" error={errors.subject}>
                  <input
                    id="ct-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Hardware setup, firmware API, or project inquiry"
                    className="input-field rounded-none border-x-0 border-t-0 border-b bg-transparent px-0 focus:ring-0"
                  />
                </FormField>

                <FormField id="ct-message" label="Message" error={errors.message}>
                  <textarea
                    id="ct-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your question or feedback…"
                    className="input-field resize-y rounded-none border-x-0 border-t-0 border-b bg-transparent px-0 focus:ring-0"
                  />
                </FormField>

                <button type="submit" className="btn-primary px-7 py-3">
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Validate Message (Demo Mode)
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
