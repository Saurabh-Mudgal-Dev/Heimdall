import { useMemo } from 'react';

interface HexViewerProps {
  content?: string;
  className?: string;
}

interface HexLine {
  address: string;
  hex: string;
  ascii: string;
}

const buildDump = (content: string): HexLine[] => {
  const bytes = Array.from(new TextEncoder().encode(content));
  const lines: HexLine[] = [];

  for (let offset = 0; offset < bytes.length; offset += 16) {
    const chunk = bytes.slice(offset, offset + 16);
    const parts = chunk.map((byte) => byte.toString(16).padStart(2, '0'));
    const left = parts.slice(0, 8).join(' ');
    const right = parts.slice(8).join(' ');

    lines.push({
      address: offset.toString(16).padStart(4, '0'),
      hex: `${left.padEnd(23, ' ')}  ${right}`.trimEnd(),
      ascii: chunk
        .map((byte) => (byte >= 32 && byte <= 126 ? String.fromCharCode(byte) : '.'))
        .join(''),
    });
  }

  return lines;
};

export const HexViewer = ({ content = '', className = '' }: HexViewerProps) => {
  const lines = useMemo(() => buildDump(content), [content]);

  if (!lines.length) {
    return (
      <div className="font-mono text-[11px] text-vault-text-dim py-2">
        [ NO CONTENT TO DECODE ]
      </div>
    );
  }

  return (
    <div className={`font-mono text-[11px] leading-5 overflow-x-auto ${className}`}>
      {lines.map((line) => (
        <div key={line.address} className="whitespace-pre flex gap-3">
          <span className="text-vault-text-dim">{line.address}:</span>
          <span className="text-vault-green/70">{line.hex}</span>
          <span className="text-vault-green/30">│</span>
          <span className="text-vault-text-secondary">{line.ascii}</span>
        </div>
      ))}
    </div>
  );
};
