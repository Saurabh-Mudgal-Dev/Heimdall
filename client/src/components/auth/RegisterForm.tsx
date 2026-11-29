import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Play, ShieldPlus, UserPlus } from 'lucide-react';
import type { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { ROLES, ROLE_LABELS } from '../../utils/constants';
import { CornerBorder } from '../ui/CornerBorder';
import { AuthTerminalShell } from './AuthTerminalShell';

const ROLE_OPTIONS = [
  { value: ROLES.INVESTIGATOR, code: 'INV', desc: 'Cases, evidence & warrants' },
  { value: ROLES.PROSECUTOR, code: 'PROS', desc: 'Case review & warrant sign-off' },
  { value: ROLES.FORENSIC_ANALYST, code: 'LAB', desc: 'Verification & anomaly reports' },
  { value: ROLES.SUPER_ADMIN, code: 'ADM', desc: 'System & department oversight' },
];

export const RegisterForm = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<string>(ROLES.INVESTIGATOR);
  const [badgeNumber, setBadgeNumber] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !password) {
      setError('Designation, email and passkey are required');
      return;
    }

    if (password.length < 6) {
      setError('Passkey must be at least 6 characters');
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        ...(badgeNumber.trim() ? { badgeNumber: badgeNumber.trim() } : {}),
      });
      toast.success(`Clearance provisioned: ${user.name}`);
      navigate('/', { replace: true });
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string; errors?: string[] }>;
      const msg =
        axiosErr.response?.data?.errors?.[0] ||
        axiosErr.response?.data?.message ||
        'Registration failed';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthTerminalShell subtitle="AGENT ENROLLMENT PROTOCOL" envLabel="CREDENTIAL PROVISIONING">
      <CornerBorder
        className="bg-vault-bg-secondary border border-vault-border rounded-lg shadow-[0_0_25px_rgba(0,255,136,0.06)]"
        bodyClassName="p-6 md:p-8"
      >
        <div className="flex items-center justify-between border-b border-vault-border pb-4 mb-6">
          <div className="flex items-center gap-2.5">
            <ShieldPlus className="w-4 h-4 text-vault-green" />
            <h1 className="font-mono text-sm md:text-base uppercase tracking-[0.2em] text-vault-text-primary">
              ◈ HEIMDALL CLEARANCE REQUEST
            </h1>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-vault-green px-2 py-0.5 rounded bg-vault-green-dark border border-vault-green-dim">
            NEW OPERATOR
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="reg-name"
                className="block font-mono text-xs uppercase tracking-[0.18em] text-vault-text-secondary mb-2"
              >
                Agent Name
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-vault-green">
                  &gt;
                </span>
                <input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Agent Smith"
                  disabled={submitting}
                  className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded pl-8 pr-4 py-2.5 font-mono text-sm text-vault-green placeholder:text-vault-text-dim focus:outline-none transition-shadow"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-badge"
                className="block font-mono text-xs uppercase tracking-[0.18em] text-vault-text-secondary mb-2"
              >
                Badge ID <span className="text-vault-text-dim">(Optional)</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-vault-green">
                  &gt;
                </span>
                <input
                  id="reg-badge"
                  type="text"
                  value={badgeNumber}
                  onChange={(e) => setBadgeNumber(e.target.value)}
                  placeholder="INV-2026-009"
                  disabled={submitting}
                  className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded pl-8 pr-4 py-2.5 font-mono text-sm text-vault-green placeholder:text-vault-text-dim focus:outline-none transition-shadow"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="reg-email"
                className="block font-mono text-xs uppercase tracking-[0.18em] text-vault-text-secondary mb-2"
              >
                Official Email
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-vault-green">
                  &gt;
                </span>
                <input
                  id="reg-email"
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
                htmlFor="reg-password"
                className="block font-mono text-xs uppercase tracking-[0.18em] text-vault-text-secondary mb-2"
              >
                Passkey
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-vault-green">
                  &gt;
                </span>
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 chars"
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
          </div>

          <div>
            <span className="block font-mono text-xs uppercase tracking-[0.18em] text-vault-text-secondary mb-2">
              Division Role
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ROLE_OPTIONS.map((option) => {
                const selected = role === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    disabled={submitting}
                    onClick={() => setRole(option.value)}
                    className={`text-left px-3.5 py-2.5 rounded border font-mono transition-all cursor-pointer ${
                      selected
                        ? 'bg-vault-green/10 border-vault-green shadow-[0_0_12px_rgba(0,255,136,0.12)]'
                        : 'bg-vault-bg-tertiary border-vault-border hover:border-vault-green/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs uppercase tracking-wider ${
                          selected ? 'text-vault-green' : 'text-vault-text-primary'
                        }`}
                      >
                        {ROLE_LABELS[option.value]}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-vault-bg-primary border border-vault-border text-vault-text-secondary">
                        {option.code}
                      </span>
                    </div>
                    <p className="text-[11px] text-vault-text-secondary mt-1">{option.desc}</p>
                  </button>
                );
              })}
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
              &gt; PROVISIONING CREDENTIALS...{' '}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2.5 py-3 px-5 rounded bg-vault-green/10 border border-vault-green text-vault-green font-mono text-xs uppercase tracking-[0.22em] hover:bg-vault-green/20 hover:shadow-[0_0_16px_rgba(0,255,136,0.2)] disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            {submitting ? (
              <Play className="w-3.5 h-3.5 fill-current" />
            ) : (
              <UserPlus className="w-3.5 h-3.5" />
            )}
            {submitting ? 'PROVISIONING ACCOUNT' : 'REQUEST CLEARANCE'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-vault-border flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <span className="text-vault-text-secondary">
            Already cleared?{' '}
            <Link to="/login" className="text-vault-green hover:underline underline-offset-4">
              Return to terminal &rsaquo;
            </Link>
          </span>
          <span className="text-vault-text-dim text-[11px]">RBAC VERIFIED</span>
        </div>
      </CornerBorder>
    </AuthTerminalShell>
  );
};
