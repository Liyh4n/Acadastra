import React, { useState, useRef, useEffect } from 'react';
import { Check, ChevronDown, Monitor, Moon, Sun } from 'lucide-react';
import { Theme } from '../useTheme.ts';

interface ThemeToggleProps {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  resolvedTheme: 'light' | 'dark';
  labelBreakpoint?: 'sm' | 'lg' | 'xl' | 'none';
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  theme,
  setTheme,
  resolvedTheme,
  labelBreakpoint = 'sm',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const options: { value: Theme; label: string; sub?: string; icon: React.ReactNode }[] = [
    {
      value: 'light',
      label: 'Light',
      icon: <Sun className="w-4 h-4 text-amber-500" />,
    },
    {
      value: 'dark',
      label: 'Dark',
      icon: <Moon className="w-4 h-4 text-indigo-400" />,
    },
    {
      value: 'auto',
      label: 'Auto',
      sub: `System (${resolvedTheme === 'dark' ? 'Dark' : 'Light'})`,
      icon: <Monitor className="w-4 h-4 text-[var(--muted)]" />,
    },
  ];

  const activeIcon =
    theme === 'light' ? (
      <Sun className="w-4 h-4 text-amber-500" />
    ) : theme === 'dark' ? (
      <Moon className="w-4 h-4 text-indigo-400" />
    ) : (
      <Monitor className="w-4 h-4 text-[var(--muted)]" />
    );

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
        title={`Theme: ${theme === 'auto' ? `Auto (${resolvedTheme})` : theme}`}
        aria-label="Toggle display theme"
        aria-expanded={isOpen}
      >
        {activeIcon}
        {labelBreakpoint !== 'none' && (
          <span
            className={`${
              labelBreakpoint === 'xl'
                ? 'hidden xl:inline'
                : labelBreakpoint === 'lg'
                  ? 'hidden lg:inline'
                  : 'hidden sm:inline'
            } text-xs font-medium text-[var(--text)] capitalize`}
          >
            {theme}
          </span>
        )}
        <ChevronDown className="w-3.5 h-3.5 text-[var(--muted)]" />
      </button>

      {isOpen && (
        <div
          className="absolute right-0 mt-1.5 w-44 bg-[var(--surface)] border border-[var(--border)] rounded-xl shadow-lg py-1.5 z-50 text-xs"
          role="menu"
        >
          {options.map((opt) => {
            const active = theme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="menuitem"
                onClick={() => {
                  setTheme(opt.value);
                  setIsOpen(false);
                }}
                className={`w-full px-3 py-2 flex items-center gap-2.5 text-left cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--primary-light)] text-[var(--primary)] font-semibold'
                    : 'text-[var(--text)] hover:bg-[var(--surface-subtle)]'
                }`}
              >
                {opt.icon}
                <div className="flex flex-col leading-tight">
                  <span>{opt.label}</span>
                  {opt.sub && (
                    <span className="text-[10px] text-[var(--muted)] font-normal mt-0.5">
                      {opt.sub}
                    </span>
                  )}
                </div>
                {active && <Check className="w-3.5 h-3.5 ml-auto shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
