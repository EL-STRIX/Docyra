import { useState } from 'react';
import { Mail, Phone, MapPin, Building2, AlertTriangle, Send, CheckCircle2 } from 'lucide-react';
import AnimatedSelect from '../../components/common/AnimatedSelect.jsx';

const TOPIC_OPTIONS = [
  { value: 'General Inquiry', label: 'General Inquiry' },
  { value: 'Booking Assistance', label: 'Booking Assistance' },
  { value: 'Clinic Partnership', label: 'Clinic Partnership / Onboarding' },
  { value: 'Data & Privacy Request', label: 'Data & Privacy Request' },
  { value: 'Technical Feedback', label: 'Technical Feedback' },
];

export function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General Inquiry',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="bg-neutral-bg text-neutral-text-primary space-y-10 pb-20">
      {/* Header */}
      <section className="pt-12 pb-14 hero-gradient border-b border-neutral-border/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-neutral-text-primary tracking-tight">
            Contact Docyra Support
          </h1>
          <p className="text-base sm:text-lg text-neutral-text-secondary leading-relaxed max-w-2xl mx-auto">
            Have questions about booking appointments, clinic onboarding, or data management? Our support team is here to assist.
          </p>
        </div>
      </section>

      {/* Emergency Notice */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-4 rounded-xl bg-brand-accent-light border border-amber-200 flex items-start gap-3 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" strokeWidth={1.5} />
          <p className="leading-5">
            <span className="font-semibold">Emergency notice:</span> Docyra is an appointment booking platform and does not handle emergency triage. In a medical emergency, call{' '}
            <span className="font-medium tabular-nums">112</span> or{' '}
            <span className="font-medium tabular-nums">911</span> or visit the nearest emergency department immediately.
          </p>
        </div>
      </div>

      {/* Main Grid: Contact Info + Form */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Details Card */}
          <div className="lg:col-span-4 bg-brand-primary rounded-2xl p-6 sm:p-8 text-white space-y-6">
            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-white">Get in touch</h2>
              <p className="text-xs text-teal-100/90 leading-5">
                Platform and clinic partner inquiries are answered within one business day.
              </p>
            </div>

            <div className="space-y-4 pt-2 text-xs">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-teal-200 shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <span className="text-teal-200/80 block">General support</span>
                  <span className="font-medium text-white">support@docyra.test</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Building2 className="w-4 h-4 text-teal-200 shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <span className="text-teal-200/80 block">Clinic partnerships</span>
                  <span className="font-medium text-white">partnerships@docyra.test</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-teal-200 shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <span className="text-teal-200/80 block">Help desk</span>
                  <span className="font-medium text-white tabular-nums">+91 (080) 4567-8900</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-teal-200 shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <span className="text-teal-200/80 block">Office</span>
                  <span className="font-medium text-white">Indiranagar, Bengaluru</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/15 text-xs text-teal-100/85 space-y-1 tabular-nums">
              <p className="font-medium text-white">Support hours</p>
              <p>Mon – Sat, 08:00 – 20:00 IST</p>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 shadow-[0_1px_2px_rgba(26,46,46,0.04)]">
            {submitted ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 text-semantic-success flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <div className="space-y-1">
                  <h2 className="text-xl font-semibold text-neutral-text-primary">
                    Message received
                  </h2>
                  <p className="text-sm text-neutral-text-secondary max-w-sm mx-auto leading-6">
                    Thank you for reaching out. Our support desk will reply to{' '}
                    <span className="font-medium text-neutral-text-primary">{formData.email}</span> shortly.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setFormData((prev) => ({ ...prev, message: '' }));
                  }}
                  className="h-9 px-4 rounded-lg border border-neutral-border bg-neutral-bg hover:border-brand-primary text-xs font-medium text-neutral-text-primary transition-colors duration-150 cursor-pointer"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h2 className="text-lg font-semibold text-neutral-text-primary border-b border-neutral-border pb-3">
                  Send a message
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-neutral-text-primary block">
                      Your name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Aarav Patel"
                      className="w-full h-11 px-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary transition-colors duration-150"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-neutral-text-primary block">
                      Your email *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="aarav@example.in"
                      className="w-full h-11 px-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary transition-colors duration-150"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-neutral-text-primary block">
                      Phone number
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full h-11 px-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary tabular-nums transition-colors duration-150"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-neutral-text-primary block">
                      Inquiry topic
                    </label>
                    <AnimatedSelect
                      value={formData.subject}
                      onChange={(val) => setFormData({ ...formData, subject: val })}
                      ariaLabel="Inquiry topic"
                      options={TOPIC_OPTIONS}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-neutral-text-primary block">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Describe how our team can help"
                    className="w-full p-3 rounded-lg border border-neutral-border text-sm text-neutral-text-primary placeholder:text-[#748282] focus:outline-none focus:border-brand-primary transition-colors duration-150"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full h-11 rounded-lg bg-brand-accent hover:bg-brand-accent-hover text-neutral-text-primary font-medium text-sm inline-flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.985] cursor-pointer"
                >
                  <Send className="w-4 h-4" strokeWidth={1.5} />
                  <span>Send message</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default ContactPage;
