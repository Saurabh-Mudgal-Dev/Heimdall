import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Play, ShieldCheck } from 'lucide-react';
import type { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { CornerBorder } from '../ui/CornerBorder';
import { AuthTerminalShell } from './AuthTerminalShell';

const BOOT_SEQUENCE = [
  { text: 'Initializing secure environment...', status: 'OK' },
  { text: 'Loading encryption modules (AES-256-GCM)...', status: 'OK' },
  { text: 'Connecting to Heimdall forensics network...', status: 'OK' },
  { text: 'Awaiting operator authentication...', status: null },
];

export const LoginTerminal = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [visibleLines, setVisibleLines] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const timers = BOOT_SEQUENCE.slice(1).map((_, idx) =>
      window.setTimeout(() => setVisibleLines(idx + 2), (idx + 1) * 240)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Operator email and passkey are required');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      toast.success(`Access granted: ${user.name}`);
      navigate('/', { replace: true });
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      setError(axiosErr.response?.data?.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthTerminalShell subtitle="DIGITAL FORENSICS VAULT" envLabel="SECURE LAB ENVIRONMENT">
      <div className="space-y-6">
        <div className="bg-vault-bg-secondary/80 border border-vault-border rounded-lg px-5 py-4 font-mono text-xs space-y-1.5">
          <p className="text-vault-text-secondary tracking-[0.2em] uppercase text-[10px] mb-2">
            // SYSTEM BOOT SEQUENCE
          </p>
          {BOOT_SEQUENCE.slice(0, visibleLines).map((line, index) => (
            <div
              key={line.text}
              className="boot-line flex items-center justify-between gap-4 text-vault-text-primary"
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <span className={line.status ? '' : 'typing-cursor'}>
                <span className="text-vault-green mr-2">&gt;</span>
                {line.text}
              </span>
              {line.status && <span className="text-vault-green shrink-0">[ {line.status} ]</span>}
            </div>
          ))}
        </div>

        <CornerBorder
          className="bg-vault-bg-secondary border border-vault-border rounded-lg shadow-[0_0_25px_rgba(0,255,136,0.06)]"
          bodyClassName="p-6 md:p-8"
        >
          <div className="flex items-center justify-between border-b border-vault-border pb-4 mb-6">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-vault-green" />
              <h1 className="font-mono text-sm md:text-base uppercase tracking-[0.2em] text-vault-text-primary">
                ◈ HEIMDALL ACCESS TERMINAL
              </h1>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-vault-green px-2 py-0.5 rounded bg-vault-green-dark border border-vault-green-dim">
              AUTH v2.4
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="block font-mono text-xs uppercase tracking-[0.18em] text-vault-text-secondary mb-2"
              >
                Operator Email
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-vault-green">
                  &gt;
                </span>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="agent@heimdall.gov"
                  disabled={submitting}
                  className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded pl-8 pr-4 py-2.5 font-mono text-sm text-vault-green placeholder:text-vault-text-dim focus:outline-none transition-shadow"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block font-mono text-xs uppercase tracking-[0.18em] text-vault-text-secondary mb-2"
              >
                Passkey
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-vault-green">
                  &gt;
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  disabled={submitting}
                  className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded pl-8 pr-11 py-2.5 font-mono text-sm text-vault-green placeholder:text-vault-text-dim focus:outline-none transition-shadow"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide passkey' : 'Show passkey'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-vault-text-secondary hover:text-vault-green transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="bg-red-950/30 border border-red-800/70 rounded px-3.5 py-2.5 font-mono text-xs text-vault-danger"
              >
                &gt; ERROR: {error}
              </div>
            )}

            {submitting && (
              <div className="font-mono text-xs text-vault-green typing-cursor">
                &gt; AUTHENTICATING...{' '}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2.5 py-3 px-5 rounded bg-vault-green/10 border border-vault-green text-vault-green font-mono text-xs uppercase tracking-[0.22em] hover:bg-vault-green/20 hover:shadow-[0_0_16px_rgba(0,255,136,0.2)] disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              {submitting ? 'VERIFYING CLEARANCE' : 'AUTHENTICATE'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-vault-border flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <span className="text-vault-text-secondary">
              New agent?{' '}
              <Link to="/register" className="text-vault-green hover:underline underline-offset-4">
                Request access &rsaquo;
              </Link>
            </span>
            <span className="text-vault-text-dim text-[11px]">TLS 1.3 · JWT SESSION</span>
          </div>
        </CornerBorder>
      </div>
    </AuthTerminalShell>
  );
};
