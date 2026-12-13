import { useState, useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';

interface AccessModalProps {
  planLabel: string | null;
  onClose: () => void;
}

export function AccessModal({ planLabel, onClose }: AccessModalProps) {
  const [email, setEmail] = useState('');
  const [level, setLevel] = useState('BSc / Final-Year Capstone');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!planLabel) return;
    setSubmitted(false);
    setError('');
    setEmail('');

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [planLabel, onClose]);

  if (!planLabel) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid university or personal email address.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="access-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C1424]/45 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white border border-slate-200/90 shadow-[0_24px_60px_-20px_rgba(12,20,36,0.28)] p-7 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-semibold text-blue-700 mb-1.5">TopicPulse Access</p>
            <h3
              id="access-modal-title"
              className="text-xl font-semibold tracking-[-0.015em] text-[#0C1424] leading-snug"
            >
              {planLabel}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-9 h-9 inline-flex items-center justify-center rounded-xl text-slate-400 hover:text-[#0C1424] hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="pt-2">
            <div className="flex items-center gap-2.5 text-emerald-700 font-medium text-sm bg-emerald-50/70 border border-emerald-200/80 rounded-xl px-4 py-3 mb-4">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Access link queued for {email}</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed mb-7">
              We have reserved your {planLabel.toLowerCase()} onboarding link and included our
              one-page thesis proposal checklist for {level}.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full h-11 rounded-xl bg-[#0C1424] hover:bg-slate-800 active:scale-[0.99] text-white text-sm font-medium transition-all duration-150"
            >
              Return to TopicPulse
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed">
              Enter your email to activate your workspace, save shortlisted topics, and export
              proposal briefs with verified DOI anchor references.
            </p>

            <div>
              <label
                htmlFor="modal-email"
                className="block text-xs font-semibold text-slate-700 mb-2"
              >
                University or Personal Email
              </label>
              <input
                id="modal-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="you@university.edu"
                className="tp-input"
              />
              {error && (
                <p role="alert" className="text-xs text-red-600 mt-1.5">
                  {error}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="modal-level"
                className="block text-xs font-semibold text-slate-700 mb-2"
              >
                Academic Stage
              </label>
              <select
                id="modal-level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="tp-select h-11 text-sm"
              >
                <option value="BSc / Final-Year Capstone">BSc / Final-Year Capstone</option>
                <option value="MSc Thesis / Dissertation">MSc Thesis / Dissertation</option>
                <option value="Early-Stage PhD Proposal">Early-Stage PhD Proposal</option>
                <option value="Faculty / Lab Supervisor">Faculty / Lab Supervisor</option>
              </select>
            </div>

            <button
              type="submit"
              className="tp-btn-primary w-full h-11 rounded-xl text-sm mt-2"
            >
              Continue with {planLabel}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
