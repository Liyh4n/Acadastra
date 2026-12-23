import React, { useEffect, useState } from 'react';
import { AcadastraLogo } from './AcadastraLogo.tsx';

interface LoadingScreenProps {
  onDone: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onDone }) => {
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const start = requestAnimationFrame(() => setProgress(100));
    const fadeTimer = setTimeout(() => setFading(true), 850);
    const doneTimer = setTimeout(() => onDone(), 1200);

    return () => {
      cancelAnimationFrame(start);
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[var(--background)] text-[var(--text)] transition-opacity duration-350 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="status"
      aria-live="polite"
      aria-label="Loading Acadastra"
    >
      <div className="flex flex-col items-center gap-4 px-6">
        <AcadastraLogo className="w-16 h-16 sm:w-20 sm:h-20 text-[var(--primary)]" />

        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
            Acadastra
          </h1>
          <p className="text-xs text-[var(--muted)] mt-1">
            Preparing your study workspace…
          </p>
        </div>

        <div className="w-44 h-1.5 bg-[var(--primary-light)] rounded-full overflow-hidden mt-1 border border-[var(--border)]/60">
          <div
            className="h-full bg-[var(--primary)] rounded-full transition-transform duration-[800ms] ease-out origin-left"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>
      </div>
    </div>
  );
};
