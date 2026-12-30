import { useState } from 'react';
import { Send, CheckCircle2, Mail } from 'lucide-react';
import { contactApi } from '../services/api';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    category: 'general',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await contactApi.submit(form);
      setSubmitted(true);
      setForm({ name: '', email: '', category: 'general', subject: '', message: '' });
    } catch (err) {
      setError(err.message || 'Unable to send message right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-civic-saffron-dark dark:text-civic-saffron mb-2">
          <Mail className="w-4 h-4" aria-hidden="true" />
          Get in Touch
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mb-2">
          Contact the Portal Team
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Share feedback, suggest a plain-language translation improvement, report an accessibility issue, or inquire about Educator/Legal Expert onboarding. Submissions are saved directly to our MongoDB messages inbox.
        </p>
      </div>

      {submitted ? (
        <div
          role="status"
          className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-8 text-center"
        >
          <CheckCircle2 className="w-12 h-12 text-[#138808] dark:text-emerald-400 mx-auto mb-3" />
          <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white mb-2">
            Message Received
          </h2>
          <p className="text-sm text-slate-700 dark:text-slate-200 mb-6">
            Thank you for writing to Know Your Constitution. Our team will review your message shortly.
          </p>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="px-5 py-2 rounded-xl bg-civic-navy text-white text-sm font-semibold"
          >
            Send Another Message
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-5"
        >
          {error && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 px-4 py-3 text-sm text-red-700 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                placeholder="Aarav Patel"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="contact-category"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Topic
              </label>
              <select
                id="contact-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
              >
                <option value="general">General Question</option>
                <option value="feedback">Portal Feedback</option>
                <option value="correction">Constitutional Accuracy Suggestion</option>
                <option value="educator-inquiry">Educator / School Partnership</option>
                <option value="accessibility">Accessibility Support</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
              >
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                minLength={3}
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                placeholder="Suggestion for Hindi Article 21 example"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              rows={5}
              required
              minLength={10}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
              placeholder="Write your message here (at least 10 characters)..."
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-civic-navy dark:bg-civic-saffron text-white dark:text-civic-navy font-bold text-sm hover:opacity-95 disabled:opacity-60 transition-opacity"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>{submitting ? 'Sending...' : 'Send Message'}</span>
          </button>
        </form>
      )}
    </div>
  );
}
