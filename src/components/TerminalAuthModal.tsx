import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Terminal, X } from 'lucide-react';
import { normalizeError } from '../utils/sanitize';

interface TerminalAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticate: (email: string, password: string) => Promise<void>;
  onSuccess: () => void;
  defaultEmail?: string;
}

export function TerminalAuthModal({
  isOpen,
  onClose,
  onAuthenticate,
  onSuccess,
  defaultEmail = import.meta.env.VITE_ADMIN_EMAIL || '',
}: TerminalAuthModalProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'verifying' | 'denied' | 'granted'>('idle');
  const [errorText, setErrorText] = useState('');
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setPassword('');
    setStatus('idle');
    setErrorText('');
    const timer = window.setTimeout(() => {
      passwordRef.current?.focus();
    }, 10);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setStatus('denied');
      setErrorText('[ACCESS_DENIED] Email and password are required.');
      return;
    }

    setStatus('verifying');
    setErrorText('');
    try {
      await onAuthenticate(email.trim(), password);
      setStatus('granted');
      onSuccess();
    } catch (err) {
      setStatus('denied');
      setErrorText(`[ACCESS_DENIED] ${normalizeError(err, 'Authentication failed')}`);
      setPassword('');
      passwordRef.current?.focus();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sudo-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-lg border border-emerald/60 bg-canvas p-6 font-mono text-sm shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2 text-emerald">
            <Terminal className="h-4 w-4" aria-hidden="true" />
            <h2 id="sudo-modal-title" className="font-semibold tracking-tight">
              &gt; sudo su admin
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs text-ink-muted hover:text-ink"
            aria-label="Close terminal login modal"
          >
            <span>[ESC]</span>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="sudo-admin-email" className="mb-1.5 block text-xs uppercase tracking-wider text-ink-secondary">
              admin_identity
            </label>
            <input
              id="sudo-admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="w-full rounded border border-white/10 bg-surface px-3 py-2 text-ink outline-none focus:border-emerald"
              autoComplete="email"
              required
            />
          </div>

          <div>
            <label htmlFor="sudo-admin-password" className="mb-1.5 block text-xs uppercase tracking-wider text-ink-secondary">
              passphrase
            </label>
            <input
              ref={passwordRef}
              id="sudo-admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded border border-white/10 bg-surface px-3 py-2 text-ink outline-none focus:border-emerald"
              autoComplete="current-password"
              required
            />
          </div>

          {status === 'verifying' && (
            <p className="text-xs text-cyan" role="status">
              [AUTH_VERIFYING...] Checking Supabase session token
            </p>
          )}
          {status === 'granted' && (
            <p className="text-xs text-emerald" role="status">
              [SESSION_GRANTED] Opening /#/admin workspace...
            </p>
          )}
          {status === 'denied' && errorText && (
            <p className="text-xs text-red-400" role="alert">
              {errorText}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-white/10 px-3 py-1.5 text-xs text-ink-secondary hover:border-white/25 hover:text-ink"
            >
              Abort
            </button>
            <button
              type="submit"
              disabled={status === 'verifying'}
              className="rounded bg-emerald px-4 py-1.5 text-xs font-semibold text-canvas hover:bg-emerald/90 disabled:opacity-60"
            >
              Authenticate
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
