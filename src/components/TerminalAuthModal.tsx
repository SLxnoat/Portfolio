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
  defaultEmail = (import.meta.env.VITE_ADMIN_EMAIL ?? '').trim().replace(/^['"]|['"]$/g, '').trim(),
}: TerminalAuthModalProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'verifying' | 'denied' | 'granted'>('idle');
  const [errorText, setErrorText] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setPassword('');
    setStatus('idle');
    setErrorText('');
    setShakeKey(0);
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

  const triggerShake = () => {
    setShakeKey((k) => k + 1);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setStatus('denied');
      setErrorText('[ACCESS_DENIED] Email and password are required.');
      triggerShake();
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
      triggerShake();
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
        key={shakeKey}
        className={`animate-cinematic-modal w-full max-w-md overflow-hidden rounded-lg border border-emerald/60 bg-canvas font-mono text-sm shadow-2xl ${
          status === 'denied' ? 'animate-terminal-shake border-red-500/70' : ''
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Terminal Chrome Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-surface px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" aria-hidden="true" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" aria-hidden="true" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald/80" aria-hidden="true" />
            <div className="ml-2 flex items-center gap-1.5 text-xs text-ink-secondary">
              <Terminal className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
              <h2 id="sudo-modal-title" className="font-semibold tracking-tight text-ink">
                bash — sudo su admin
              </h2>
            </div>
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

        <div className="p-6">
          <p className="mb-4 flex items-center gap-1.5 text-xs text-emerald">
            <span>&gt; sudo su admin</span>
            <span className="animate-cursor-blink inline-block h-3.5 w-2 bg-emerald" aria-hidden="true" />
          </p>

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
    </div>
  );
}
