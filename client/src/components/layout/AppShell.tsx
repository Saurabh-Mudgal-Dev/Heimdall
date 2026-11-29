import { useCallback, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { CommandBar } from './CommandBar';
import { StatusBar } from './StatusBar';
import { CommandPalette } from './CommandPalette';

export const AppShell = () => {
  const [paletteOpen, setPaletteOpen] = useState(false);

  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);

  return (
    <div className="h-screen flex flex-col bg-vault-bg-primary text-vault-text-primary overflow-hidden">
      <CommandBar onOpenPalette={openPalette} />
      <main className="flex-1 overflow-auto vault-grid-bg">
        <Outlet />
      </main>
      <StatusBar />
      <CommandPalette open={paletteOpen} onOpen={openPalette} onClose={closePalette} />
    </div>
  );
};
