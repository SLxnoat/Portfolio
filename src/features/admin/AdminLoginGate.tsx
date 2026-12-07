import { useState, type FormEvent } from 'react';
import { Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../config/constants';
import { normalizeError } from '../../utils/sanitize';

interface AdminLoginGateProps {
  isConfigured: boolean;
  onSignIn: (email: string, password: string) => Promise<void>;
}

export function AdminLoginGate({ isConfigured, onSignIn }: AdminLoginGateProps) {
  const [email, setEmail] = useState(import.meta.env.VITE_ADMIN_EMAIL || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onSignIn(email.trim(), password);
    } catch (err) {
      setError(normalizeError(err, 'Authentication failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-4">
      <div className="w-full max-w-md rounded-lg border border-white/10 bg-surface p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md border border-emerald/40 bg-canvas text-emerald">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-ink">Admin Workspace</h1>
            <p className="font-mono text-xs text-ink-muted">Supabase Auth Required</p>
          </div>
        </div>

        {!isConfigured && (
          <div className="mb-4 rounded border border-amber-500/40 bg-amber-500/10 p-3 font-mono text-xs text-amber-300">
            Supabase env vars are not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable live DB writes.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-gate-email" className="mb-1.5 block font-mono text-xs uppercase text-ink-secondary">
              Admin Email
            </label>
            <input
              id="admin-gate-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded border border-white/10 bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-emerald"
              required
            />
          </div>

          <div>
            <label htmlFor="admin-gate-password" className="mb-1.5 block font-mono text-xs uppercase text-ink-secondary">
              Password
            </label>
            <input
              id="admin-gate-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded border border-white/10 bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-emerald"
              required
            />
          </div>

          {error && (
            <p className="font-mono text-xs text-red-400" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-emerald py-2.5 text-sm font-semibold text-canvas hover:bg-emerald/90 disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link to={ROUTES.HOME} className="font-mono text-xs text-ink-secondary hover:text-ink">
            &larr; Return to Public Portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
