import React, { useState, useRef, useEffect } from 'react';
import { PERSONAL_INFO } from '../data/portfolioData';
import confetti from 'canvas-confetti';

interface ContactSectionProps {
  onShowToast: (msg: string) => void;
}

const COOLDOWN_MS = 10_000;
const COOLDOWN_STORAGE_KEY = 'portfolio_contact_last_sent';
const REQUEST_TIMEOUT_MS = 15_000;
const WEB3FORMS_ACCESS_KEY = 'f27b4a54-3eaf-499d-9783-57d79478ebcf';

function stripControlChars(value: string, allowNewlines = false): string {
  return Array.from(value)
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      if (code === 127) return false;
      if (code < 32) {
        return allowNewlines && (ch === '\n' || ch === '\t');
      }
      return true;
    })
    .join('');
}

export const ContactSection: React.FC<ContactSectionProps> = ({ onShowToast }) => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [honeypot, setHoneypot] = useState('');
  const [copied, setCopied] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [fallbackMailto, setFallbackMailto] = useState<string | null>(null);

  const lastSubmissionRef = useRef<number>(0);
  const copyTimerRef = useRef<number | null>(null);
  const successTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(COOLDOWN_STORAGE_KEY);
      if (saved) {
        const parsed = Number(saved);
        if (Number.isFinite(parsed)) lastSubmissionRef.current = parsed;
      }
    } catch {
      // Ignore storage access errors
    }

    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (successTimerRef.current) window.clearTimeout(successTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(PERSONAL_INFO.email);
      setCopied(true);
      onShowToast(`Copied ${PERSONAL_INFO.email} to clipboard!`);
      confetti({
        particleCount: 30,
        spread: 50,
        origin: { y: 0.7, x: 0.3 },
        colors: ['#f472b6', '#d6b88d', '#ffffff']
      });
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      onShowToast(`Clipboard unavailable. Email: ${PERSONAL_INFO.email}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendError(null);
    setFallbackMailto(null);

    if (honeypot.trim()) {
      setSendSuccess(true);
      return;
    }

    const now = Date.now();
    if (now - lastSubmissionRef.current < COOLDOWN_MS) {
      onShowToast('Please wait a moment before sending another message.');
      return;
    }

    const sanitizedName = stripControlChars(formData.name).trim().slice(0, 100);
    const trimmedEmail = stripControlChars(formData.email).trim().slice(0, 100);
    const sanitizedSubject = stripControlChars(formData.subject).trim().slice(0, 150);
    const sanitizedMessage = stripControlChars(formData.message.replace(/\r\n?/g, '\n'), true).trim().slice(0, 3000);

    if (!sanitizedName) {
      onShowToast('Please enter your name.');
      return;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(trimmedEmail)) {
      onShowToast('Please enter a valid email address.');
      return;
    }

    if (!sanitizedSubject) {
      onShowToast('Please enter a subject.');
      return;
    }

    if (!sanitizedMessage) {
      onShowToast('Please enter a message.');
      return;
    }

    setIsSending(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          name: sanitizedName,
          email: trimmedEmail,
          subject: `Portfolio Inquiry: ${sanitizedSubject}`,
          from_name: sanitizedName,
          replyto: trimmedEmail,
          message: sanitizedMessage,
          botcheck: false,
        }),
      });

      const payload = (await res.json().catch(() => null)) as { success?: boolean | string; message?: string } | null;
      const apiRejected = !payload || payload.success === false || payload.success === 'false';

      if (!res.ok || apiRejected) {
        throw new Error(payload?.message || 'Direct mail relay rejected the request.');
      }

      const sentAt = Date.now();
      lastSubmissionRef.current = sentAt;
      try {
        sessionStorage.setItem(COOLDOWN_STORAGE_KEY, String(sentAt));
      } catch {
        // Ignore storage access errors
      }

      setSendSuccess(true);
      if (successTimerRef.current) window.clearTimeout(successTimerRef.current);
      successTimerRef.current = window.setTimeout(() => setSendSuccess(false), 6000);

      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.6, x: 0.5 },
        colors: ['#f472b6', '#d6b88d', '#ffffff'],
      });
      onShowToast(`Message sent successfully to ${PERSONAL_INFO.email}!`);
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch {
      const subject = encodeURIComponent(sanitizedSubject);
      const body = encodeURIComponent(`From: ${sanitizedName} (${trimmedEmail})\n\n${sanitizedMessage}`);
      const mailtoHref = `mailto:${PERSONAL_INFO.email}?subject=${subject}&body=${body}`;
      setFallbackMailto(mailtoHref);
      setSendError('Direct delivery is temporarily unavailable. Use your email client below to send directly.');
      onShowToast('Opening your email client as fallback...');
      window.location.href = mailtoHref;
    } finally {
      window.clearTimeout(timeoutId);
      setIsSending(false);
    }
  };

  return (
    <section id="contact" className="section contact-section">
      <div className="container">
        <div className="section-header">
          <span className="section-kicker">06 / Direct Inquiry</span>
          <h2 className="section-title">Get In Touch</h2>
          <p className="section-subtitle">
            Interested in discussing an AI research role, building autonomous multi-agent pipelines, or technical consultation? Drop a line.
          </p>
        </div>

        <div className="contact-grid">
          <div className="contact-info-panel glass-card">
            <h3 className="panel-title">Contact Details</h3>
            <p className="panel-text">
              Feel free to reach out via phone, email, or connect directly across professional networks.
            </p>

            <div className="panel-links">
              <a
                href={`mailto:${PERSONAL_INFO.email}`}
                className="panel-link-item"
                title="Send email directly"
              >
                <div className="link-icon">
                  <i className="fa-solid fa-envelope"></i>
                </div>
                <div className="link-detail">
                  <span className="link-lbl">Email me</span>
                  <span className="link-val">{PERSONAL_INFO.email}</span>
                </div>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="btn btn-secondary btn-sm"
                style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: 8, padding: '8px 12px', fontSize: '0.85rem' }}
              >
                <i className={`fa-solid ${copied ? 'fa-check' : 'fa-copy'}`}></i>
                <span>{copied ? 'Copied to Clipboard!' : 'Copy Email Address'}</span>
              </button>

              <a
                href={PERSONAL_INFO.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="panel-link-item"
                title="Open LinkedIn Profile in new tab"
              >
                <div className="link-icon">
                  <i className="fa-brands fa-linkedin"></i>
                </div>
                <div className="link-detail">
                  <span className="link-lbl">LinkedIn</span>
                  <span className="link-val">parth-amburle</span>
                </div>
              </a>

              <a
                href={PERSONAL_INFO.github}
                target="_blank"
                rel="noopener noreferrer"
                className="panel-link-item"
                title="Open GitHub Profile in new tab"
              >
                <div className="link-icon">
                  <i className="fa-brands fa-github"></i>
                </div>
                <div className="link-detail">
                  <span className="link-lbl">GitHub</span>
                  <span className="link-val">parthamburle12345</span>
                </div>
              </a>

              <a href={`tel:${PERSONAL_INFO.phone}`} className="panel-link-item">
                <div className="link-icon">
                  <i className="fa-solid fa-phone"></i>
                </div>
                <div className="link-detail">
                  <span className="link-lbl">Call / WhatsApp</span>
                  <span className="link-val">{PERSONAL_INFO.phone}</span>
                </div>
              </a>

              <div className="panel-link-item">
                <div className="link-icon">
                  <i className="fa-solid fa-location-dot"></i>
                </div>
                <div className="link-detail">
                  <span className="link-lbl">Location</span>
                  <span className="link-val">{PERSONAL_INFO.location}</span>
                </div>
              </div>
            </div>

            <div className="panel-cv-block">
              <h4>Need an offline copy?</h4>
              <p>
                Download the formatted PDF version of my profile, updated with AI research specialties and technical project history.
              </p>
              <a href={PERSONAL_INFO.resumeUrl} className="btn btn-primary" download style={{ marginTop: 12 }}>
                <i className="fa-solid fa-file-pdf"></i> Download PDF Resume
              </a>
            </div>
          </div>

          <div className="contact-form-panel glass-card">
            <form id="profile-contact-form" onSubmit={handleSubmit}>
              {sendSuccess && (
                <div
                  role="status"
                  style={{
                    padding: '12px 16px',
                    borderRadius: 'var(--border-radius-sm)',
                    backgroundColor: 'rgba(34, 197, 94, 0.15)',
                    border: '1px solid rgba(34, 197, 94, 0.4)',
                    color: '#22c55e',
                    fontSize: '0.9rem',
                    marginBottom: 16,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <i className="fa-solid fa-circle-check"></i>
                  <span>Message delivered directly to {PERSONAL_INFO.email}! I will get back to you shortly.</span>
                </div>
              )}

              {sendError && (
                <div
                  role="alert"
                  style={{
                    padding: '12px 16px',
                    borderRadius: 'var(--border-radius-sm)',
                    backgroundColor: 'rgba(239, 68, 68, 0.12)',
                    border: '1px solid rgba(239, 68, 68, 0.35)',
                    color: '#f87171',
                    fontSize: '0.88rem',
                    marginBottom: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <span>{sendError}</span>
                  {fallbackMailto && (
                    <a
                      href={fallbackMailto}
                      className="btn btn-secondary btn-sm"
                      style={{ alignSelf: 'flex-start' }}
                    >
                      <i className="fa-solid fa-envelope"></i> Open Email Client
                    </a>
                  )}
                </div>
              )}

              <input
                type="text"
                name="_honey"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                style={{ display: 'none' }}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />

              <div className="form-group">
                <input
                  type="text"
                  id="contact-name"
                  required
                  placeholder=" "
                  maxLength={100}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
                <label htmlFor="contact-name">Your Name</label>
              </div>

              <div className="form-group">
                <input
                  type="email"
                  id="contact-email"
                  required
                  placeholder=" "
                  maxLength={100}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
                <label htmlFor="contact-email">Email Address</label>
              </div>

              <div className="form-group">
                <input
                  type="text"
                  id="contact-subject"
                  required
                  placeholder=" "
                  maxLength={150}
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                />
                <label htmlFor="contact-subject">Subject / Project Discussion</label>
              </div>

              <div className="form-group">
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  placeholder=" "
                  maxLength={3000}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                ></textarea>
                <label htmlFor="contact-message">Message details...</label>
              </div>

              <button
                type="submit"
                disabled={isSending}
                className="btn btn-primary btn-block"
                style={{ opacity: isSending ? 0.7 : 1, cursor: isSending ? 'wait' : 'pointer' }}
              >
                <i className={`fa-solid ${isSending ? 'fa-spinner fa-spin' : 'fa-paper-plane'}`}></i>
                <span>{isSending ? "Sending to Parth's Email..." : 'Send Message'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
