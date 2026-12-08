import React from 'react';

export type AppView = 'discover' | 'studio' | 'saved' | 'preview';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  savedCount: number;
}

export const TopBar: React.FC<TopBarProps> = ({ activeView, onNavigate, savedCount }) => {
  const navItems: { id: AppView; label: string }[] = [
    { id: 'discover', label: 'Discover' },
    { id: 'studio', label: 'Theme Studio' },
    { id: 'saved', label: savedCount > 0 ? `Saved (${savedCount})` : 'Saved' },
    { id: 'preview', label: 'Live Preview' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b theme-border theme-surface/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-5 py-4 sm:px-8">
        <button
          type="button"
          onClick={() => onNavigate('discover')}
          className="font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
        >
          ChromaCraft
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${
                  isActive
                    ? 'font-semibold'
                    : 'theme-muted hover:opacity-100 opacity-85'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-1 h-[2px] theme-accent-bg"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="theme-accent-bg px-4 py-2 text-xs font-semibold tracking-tight whitespace-nowrap shrink-0 cursor-pointer transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            style={{ borderRadius: 'var(--app-radius)' }}
          >
            Create Theme
          </button>
        </div>
      </div>

      {/* Compact single-row mobile navigation strip */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center justify-between border-t theme-border px-4 py-2 text-xs font-medium overflow-x-auto gap-4"
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`py-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isActive ? 'font-semibold theme-accent-text' : 'theme-muted'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
