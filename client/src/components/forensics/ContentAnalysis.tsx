import { useMemo } from 'react';
import { FileCode2 } from 'lucide-react';
import { Panel } from '../ui/Panel';
import { HexViewer } from '../ui/HexViewer';
import { EmptyState } from '../ui/EmptyState';

interface ContentAnalysisProps {
  content?: string;
  title?: string;
  className?: string;
}

export const ContentAnalysis = ({
  content,
  title = 'Content Analysis',
  className = '',
}: ContentAnalysisProps) => {
  const waveformBars = useMemo(() => {
    const seed = content || 'HEIMDALL_SIGNAL';
    return Array.from({ length: 36 }, (_, idx) => {
      const charCode = seed.charCodeAt(idx % seed.length);
      return 18 + ((charCode * (idx + 3)) % 76);
    });
  }, [content]);

  return (
    <Panel title={title} icon={FileCode2} className={className}>
      {!content ? (
        <EmptyState message="No payload loaded" hint="Select an artifact to inspect byte stream" />
      ) : (
        <div className="space-y-3">
          <div className="h-12 bg-vault-bg-primary border border-vault-border rounded px-2.5 flex items-center justify-between gap-0.5 overflow-hidden">
            {waveformBars.map((height, idx) => (
              <div
                key={idx}
                style={{ height: `${height}%` }}
                className="w-1 rounded-full bg-vault-green/70 shadow-[0_0_6px_rgba(0,255,136,0.35)]"
              />
            ))}
          </div>
          <div className="max-h-32 overflow-y-auto bg-vault-bg-primary border border-vault-border rounded p-2.5">
            <HexViewer content={content.slice(0, 128)} />
          </div>
        </div>
      )}
    </Panel>
  );
};
