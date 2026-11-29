import type { ReactNode } from 'react';
import { Fingerprint, Lock, Terminal } from 'lucide-react';

interface AuthTerminalShellProps {
  subtitle: string;
  envLabel: string;
  children: ReactNode;
}

const VAULT_PILLS = ['ENCRYPTED', 'TAMPER-PROOF', 'AUDITED', 'IMMUTABLE'];

export const AuthTerminalShell = ({ subtitle, envLabel, children }: AuthTerminalShellProps) => (
  <div className="min-h-screen bg-vault-bg-primary vault-grid-bg relative overflow-hidden flex flex-col justify-between px-6 py-6 md:px-12 md:py-8">
    <div className="scanline-overlay" />
    <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[680px] h-[360px] rounded-full bg-vault-green/5 blur-3xl" />

    <header className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-vault-border pb-4">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded border border-vault-green/40 bg-vault-green-dark flex items-center justify-center shadow-[0_0_12px_rgba(0,255,136,0.18)]">
          <Terminal className="w-4 h-4 text-vault-green" />
        </div>
        <div>
          <p className="font-mono text-xs tracking-[0.25em] uppercase text-vault-text-primary">
            ◈ HEIMDALL // {subtitle}
          </p>
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-vault-text-secondary">
            // {envLabel}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded border border-vault-border bg-vault-bg-secondary font-mono text-[11px]">
          <Lock className="w-3.5 h-3.5 text-vault-green" />
          <span className="text-vault-text-secondary">[ VAULT: ENCRYPTED ]</span>
          <span className="text-vault-green">AES-256</span>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded border border-vault-border bg-vault-bg-secondary font-mono text-[11px]">
          <Fingerprint className="w-3.5 h-3.5 text-vault-green" />
          <span className="text-vault-text-secondary">[ INTEGRITY ]</span>
          <span className="text-vault-green">99.98%</span>
        </div>
      </div>
    </header>

    <main className="relative z-10 flex-1 flex items-center justify-center py-8">
      <div className="w-full max-w-2xl">{children}</div>
    </main>

    <footer className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-vault-border pt-4">
      <div className="flex flex-wrap items-center gap-4 md:gap-6">
        {VAULT_PILLS.map((pill) => (
          <div
            key={pill}
            className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-vault-text-secondary"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-vault-green shadow-[0_0_6px_#00FF88]" />
            {pill}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 font-mono text-[11px] text-vault-text-secondary">
        <span className="pulse-dot" />
        <span>NODE ONLINE</span>
      </div>
    </footer>
  </div>
);
