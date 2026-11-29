import { Fingerprint, Lock, Terminal } from 'lucide-react';
import { useSocket } from '../../hooks/useSocket';

interface TelemetryChip {
  label: string;
  value: string;
  icon: 'lock' | 'integrity' | 'session';
}

interface DashboardHeaderProps {
  envLabel: string;
  title: string;
  subtitle: string;
  chips?: TelemetryChip[];
}

export const DashboardHeader = ({ envLabel, title, subtitle, chips }: DashboardHeaderProps) => {
  const { connected } = useSocket();

  const defaultChips: TelemetryChip[] = chips || [
    { label: '[ VAULT: ENCRYPTED ]', value: 'AES-256', icon: 'lock' },
    { label: '[ INTEGRITY ]', value: '99.98%', icon: 'integrity' },
    {
      label: '[ SESSIONS ]',
      value: connected ? 'LIVE SYNC' : 'STANDBY',
      icon: 'session',
    },
  ];

  const renderIcon = (icon: TelemetryChip['icon']) => {
    if (icon === 'lock') return <Lock className="w-4 h-4 text-vault-green" />;
    if (icon === 'integrity') return <Fingerprint className="w-4 h-4 text-vault-green" />;
    return <Terminal className="w-4 h-4 text-vault-green" />;
  };

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-vault-green/75">
          // {envLabel}
        </p>
        <h1 className="font-mono text-xl md:text-2xl text-vault-text-primary tracking-wide mt-0.5">
          {title}
        </h1>
        <p className="text-xs text-vault-text-secondary mt-0.5">{subtitle}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {defaultChips.map((chip) => (
          <div
            key={chip.label}
            className="flex items-center gap-3 px-3.5 py-2 rounded-lg bg-vault-bg-secondary border border-vault-border shadow-[0_0_12px_rgba(0,255,136,0.04)]"
          >
            <div className="w-8 h-8 rounded bg-vault-green-dark border border-vault-green-dim flex items-center justify-center shrink-0">
              {renderIcon(chip.icon)}
            </div>
            <div className="font-mono">
              <p className="text-[10px] uppercase tracking-widest text-vault-text-secondary">
                {chip.label}
              </p>
              <p className="text-xs text-vault-text-primary tracking-wider mt-0.5">{chip.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
