import { useState } from 'react';
import { CheckCircle2, Info, LifeBuoy, Mail, MapPin, Send } from 'lucide-react';
import { isValidEmail } from '../utils/validators';
import { PublicLayout } from '../components/layout/PublicLayout';
import { FormField } from '../components/forms/FormField';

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

    // No backend mail service configured: honestly show demonstration confirmation
    setDemoSubmitted(true);
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        <header className="max-w-2xl space-y-3">
          <span className="inline-block rounded-full border border-solar-green/35 bg-solar-green/10 px-3 py-1 text-xs font-medium text-solar-green">
            Project Contact
          </span>
          <h1 className="font-display text-3xl font-bold text-solar-white sm:text-4xl">
            Contact &amp; Technical Support
          </h1>
          <p className="text-sm leading-relaxed text-solar-muted sm:text-base">
            Questions about the SolarSync ECE project, ESP32 API setup, or hardware calibration?
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Contact Form */}
          <div className="panel p-6 lg:col-span-7">
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-solar-amber/35 bg-solar-amber/10 p-3.5 text-xs leading-relaxed text-solar-amber">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>
                <strong>Demonstration Mode Form:</strong> No backend email submission service is
                configured in this build. Submitting validates your message locally without
                claiming it was transmitted.
              </p>
            </div>

            {demoSubmitted ? (
              <div className="space-y-3 rounded-xl border border-solar-cyan/35 bg-solar-cyan/10 p-6 text-center">
                <CheckCircle2 className="mx-auto h-9 w-9 text-solar-cyan" aria-hidden="true" />
                <h2 className="font-display text-lg font-semibold text-solar-white">
                  Message Validated (Not Sent)
                </h2>
                <p className="text-xs leading-relaxed text-solar-muted">
                  Your form input passed validation in demonstration mode. Connect a backend email
                  API or configure <code className="font-mono">VITE_CONTACT_EMAIL</code> to accept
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
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField id="ct-name" label="Name" error={errors.name}>
                    <input
                      id="ct-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="input-field"
                    />
                  </FormField>
                  <FormField id="ct-email" label="Email" error={errors.email}>
                    <input
                      id="ct-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="input-field"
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
                    className="input-field"
                  />
                </FormField>

                <FormField id="ct-message" label="Message" error={errors.message}>
                  <textarea
                    id="ct-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your question or feedback…"
                    className="input-field resize-y"
                  />
                </FormField>

                <button type="submit" className="btn-primary">
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Validate Message (Demo Mode)
                </button>
              </form>
            )}
          </div>

          {/* Info column */}
          <div className="space-y-5 lg:col-span-5">
            <div className="panel space-y-4 p-6">
              <h2 className="font-display text-base font-semibold text-solar-white">
                Project Information
              </h2>
              <div className="space-y-3 text-sm">
                <p className="text-solar-white">
                  <strong>SolarSync</strong> — Smart Dual-Axis Solar Tracking &amp; Adaptive Cooling
                  System using ESP32.
                </p>
                {projectTeam && (
                  <p className="text-xs text-solar-muted">Team: {projectTeam}</p>
                )}
                {contactEmail ? (
                  <p className="flex items-center gap-2 text-xs text-solar-green">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <a href={`mailto:${contactEmail}`} className="hover:underline">
                      {contactEmail}
                    </a>
                  </p>
                ) : (
                  <p className="flex items-center gap-2 text-xs text-solar-muted">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    Email not configured (<code className="font-mono">VITE_CONTACT_EMAIL</code>)
                  </p>
                )}
                {contactLocation ? (
                  <p className="flex items-center gap-2 text-xs text-solar-muted">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    {contactLocation}
                  </p>
                ) : (
                  <p className="flex items-center gap-2 text-xs text-solar-muted">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    Location not configured (<code className="font-mono">VITE_CONTACT_LOCATION</code>)
                  </p>
                )}
              </div>
            </div>

            <div className="panel space-y-3 p-6">
              <div className="flex items-center gap-2">
                <LifeBuoy className="h-5 w-5 text-solar-cyan" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-solar-white">
                  Quick Troubleshooting
                </h2>
              </div>
              <ul className="space-y-2 text-xs leading-relaxed text-solar-muted">
                <li>
                  • Ensure your computer and ESP32 can communicate over the local Wi-Fi network.
                </li>
                <li>
                  • Confirm your firmware returns{' '}
                  <code className="font-mono text-solar-green">Access-Control-Allow-Origin</code>{' '}
                  headers on <code className="font-mono">/json</code>,{' '}
                  <code className="font-mono">/pump/on</code>, and{' '}
                  <code className="font-mono">/pump/off</code>.
                </li>
                <li>
                  • Verify DS18B20 wiring if temperature shows unavailable (<code className="font-mono">-127°C</code>).
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
