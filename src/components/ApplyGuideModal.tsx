import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Download,
  Home,
  LayoutGrid,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import type { ThemeItem } from '../types/theme';
import { ThemeArtwork } from './ThemeArtwork';

interface ApplyGuideModalProps {
  theme: ThemeItem | null;
  onClose: () => void;
  onDownloadWallpaper: (theme: ThemeItem) => Promise<void>;
  onDownloadItz: (theme: ThemeItem) => Promise<void>;
  onComplete: (theme: ThemeItem) => void;
}

interface GuideStep {
  number: number;
  title: string;
  subtitle: string;
  instructions: string[];
  icon: React.ComponentType<{ className?: string }>;
}

const STEPS: GuideStep[] = [
  {
    number: 1,
    title: 'Download Wallpaper',
    subtitle: 'Save the HD wallpaper to your device gallery',
    instructions: [
      'Tap "Download Wallpaper" below to save the full-resolution wallpaper.',
      'Wait for the image to finish saving to your Downloads or Gallery folder.',
    ],
    icon: Download,
  },
  {
    number: 2,
    title: 'Set as Home Wallpaper',
    subtitle: 'Apply the saved image to your Home Screen',
    instructions: [
      'Open your phone Gallery or Photos app and select the downloaded wallpaper.',
      'Tap the menu (⋮) or "Set as Wallpaper" and choose "Home Screen".',
    ],
    icon: Home,
  },
  {
    number: 3,
    title: 'Set as Lock Wallpaper',
    subtitle: 'Match your Lock Screen clock and wallpaper',
    instructions: [
      'Open the same wallpaper in Gallery or go to Phone Settings → Wallpaper & Style.',
      'Select "Lock Screen" (or "Both") so your Lock Screen matches the theme palette.',
    ],
    icon: Lock,
  },
  {
    number: 4,
    title: 'Install Icons with Launcher',
    subtitle: 'Apply the themed icon pack and font bundle',
    instructions: [
      'Tap "Download .itz Pack" below to get all custom icons, lockscreen & font files.',
      'Apply the .itz pack in iTheme (Local Themes), or open Nova / Lawnchair / Smart Launcher → Look & Feel → Icon Style to apply the icons.',
    ],
    icon: LayoutGrid,
  },
];

export const ApplyGuideModal: React.FC<ApplyGuideModalProps> = ({
  theme,
  onClose,
  onDownloadWallpaper,
  onDownloadItz,
  onComplete,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [busyAction, setBusyAction] = useState<'wallpaper' | 'itz' | null>(null);
  const [wallpaperSaved, setWallpaperSaved] = useState<boolean>(false);
  const [itzSaved, setItzSaved] = useState<boolean>(false);

  useEffect(() => {
    if (!theme) return;
    setCurrentStep(1);
    setCompletedSteps(new Set());
    setIsFinished(false);
    setBusyAction(null);
    setWallpaperSaved(false);
    setItzSaved(false);
  }, [theme?.id]);

  useEffect(() => {
    if (!theme) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [theme, onClose]);

  if (!theme) return null;

  const progressPercent = isFinished
    ? 100
    : Math.round((completedSteps.size / STEPS.length) * 100);

  const handleStepDone = (stepNumber: number) => {
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      next.add(stepNumber);
      return next;
    });

    if (stepNumber < STEPS.length) {
      setCurrentStep(stepNumber + 1);
    } else {
      setIsFinished(true);
      onComplete(theme);
    }
  };

  const handleWallpaperClick = async () => {
    setBusyAction('wallpaper');
    try {
      await onDownloadWallpaper(theme);
      setWallpaperSaved(true);
    } finally {
      setBusyAction(null);
    }
  };

  const handleItzClick = async () => {
    setBusyAction('itz');
    try {
      await onDownloadItz(theme);
      setItzSaved(true);
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 sm:p-6 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-guide-title"
      onClick={onClose}
    >
      <div
        className="relative my-auto w-full max-w-[600px] max-h-[92vh] overflow-y-auto border theme-border theme-surface shadow-2xl"
        style={{ borderRadius: 'var(--app-radius)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b theme-border theme-surface px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="relative h-11 w-11 shrink-0 overflow-hidden border theme-border"
              style={{ borderRadius: 'var(--app-radius)' }}
            >
              <ThemeArtwork
                wallpaper={theme.wallpaper}
                title={theme.name}
                palette={theme.palette}
              />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold theme-muted uppercase tracking-wider">
                Apply Guide · {isFinished ? 'Completed' : `Step ${currentStep} of ${STEPS.length}`}
              </p>
              <h2
                id="apply-guide-title"
                className="font-display text-lg font-semibold tracking-tight truncate"
              >
                {theme.name}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close apply guide"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg theme-muted hover:opacity-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Progress Track */}
        <div className="h-1 w-full theme-surface-subtle overflow-hidden">
          <div
            className="h-full transition-all duration-300 ease-out"
            style={{
              width: `${progressPercent}%`,
              backgroundColor: 'var(--app-accent)',
            }}
          />
        </div>

        <div className="p-5 sm:p-6">
          {isFinished ? (
            /* Final Success View */
            <div className="py-6 text-center flex flex-col items-center">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
              >
                <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
              </div>

              <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight">
                Theme Applied Successfully
              </h3>
              <p className="mt-2 max-w-md text-sm theme-muted leading-relaxed">
                All 4 steps for <strong style={{ color: 'var(--app-ink)' }}>{theme.name}</strong> are
                complete. Your wallpaper, lock screen, custom icons, and font theme are now ready.
              </p>

              {/* Completed Checklist Summary */}
              <div
                className="mt-6 w-full border theme-border theme-surface-subtle p-4 text-left"
                style={{ borderRadius: 'var(--app-radius)' }}
              >
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {STEPS.map((step) => (
                    <li
                      key={step.number}
                      className="flex items-center gap-2 text-xs font-medium"
                    >
                      <Check
                        className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>
                        Step {step.number}: {step.title}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 w-full">
                <button
                  type="button"
                  onClick={() => {
                    setIsFinished(false);
                    setCurrentStep(1);
                  }}
                  className="border theme-border theme-surface px-4 py-2.5 text-sm font-medium cursor-pointer hover:opacity-80 whitespace-nowrap"
                  style={{ borderRadius: 'var(--app-radius)' }}
                >
                  Review Steps
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-2 theme-accent-bg px-6 py-2.5 text-sm font-semibold cursor-pointer hover:opacity-90 whitespace-nowrap"
                  style={{ borderRadius: 'var(--app-radius)' }}
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Finish
                </button>
              </div>
            </div>
          ) : (
            /* 4-Step Interactive Accordion Guide */
            <div className="flex flex-col gap-3">
              {STEPS.map((step) => {
                const Icon = step.icon;
                const isActive = currentStep === step.number;
                const isDone = completedSteps.has(step.number);
                const isUnlocked = isDone || step.number <= currentStep;

                return (
                  <div
                    key={step.number}
                    className={`border transition-colors ${
                      isActive
                        ? 'theme-border theme-surface shadow-xs'
                        : 'theme-border theme-surface-subtle opacity-90'
                    }`}
                    style={{
                      borderRadius: 'var(--app-radius)',
                      borderColor: isActive ? 'var(--app-accent)' : undefined,
                    }}
                  >
                    <button
                      type="button"
                      disabled={!isUnlocked}
                      onClick={() => {
                        if (isUnlocked) setCurrentStep(step.number);
                      }}
                      className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left ${
                        isUnlocked ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center text-xs font-bold ${
                            isDone
                              ? 'bg-emerald-600 text-white'
                              : isActive
                                ? 'theme-accent-bg'
                                : 'border theme-border theme-surface theme-muted'
                          }`}
                          style={{ borderRadius: 'var(--app-radius)' }}
                        >
                          {isDone ? (
                            <Check className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            step.number
                          )}
                        </span>

                        <div className="min-w-0">
                          <p className="text-sm font-semibold leading-snug">
                            Step {step.number}: {step.title}
                          </p>
                          <p className="text-xs theme-muted truncate">{step.subtitle}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {isDone && !isActive && (
                          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            Done
                          </span>
                        )}
                        <Icon className="h-4 w-4 theme-muted" />
                      </div>
                    </button>

                    {isActive && (
                      <div className="border-t theme-border px-4 pb-4 pt-3.5 flex flex-col gap-4">
                        <ol className="flex flex-col gap-2 text-sm theme-muted leading-relaxed list-decimal pl-5">
                          {step.instructions.map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ol>

                        {/* Step-specific direct action buttons */}
                        {step.number === 1 && (
                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              disabled={busyAction === 'wallpaper'}
                              onClick={handleWallpaperClick}
                              className="inline-flex items-center gap-2 border theme-border theme-surface px-4 py-2 text-xs font-semibold cursor-pointer hover:opacity-80 disabled:opacity-60 whitespace-nowrap"
                              style={{ borderRadius: 'var(--app-radius)' }}
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              {busyAction === 'wallpaper'
                                ? 'Downloading Wallpaper...'
                                : wallpaperSaved
                                  ? 'Download Wallpaper Again'
                                  : 'Download Wallpaper'}
                            </button>
                            {wallpaperSaved && (
                              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                Wallpaper saved to device
                              </span>
                            )}
                          </div>
                        )}

                        {step.number === 2 && (
                          <div className="flex items-center gap-3 border theme-border theme-surface-subtle p-3" style={{ borderRadius: 'var(--app-radius)' }}>
                            <div
                              className="relative h-14 w-10 shrink-0 overflow-hidden border theme-border"
                              style={{ borderRadius: '6px' }}
                            >
                              <ThemeArtwork
                                wallpaper={theme.wallpaper}
                                title={theme.name}
                                palette={theme.palette}
                              />
                            </div>
                            <div className="text-xs theme-muted leading-relaxed">
                              <p className="font-semibold" style={{ color: 'var(--app-ink)' }}>
                                Home Screen Tip
                              </p>
                              <p>
                                Pick <span className="font-mono">{theme.id}-wallpaper.jpg</span> from
                                Downloads and set as <strong>Home Screen</strong>.
                              </p>
                            </div>
                          </div>
                        )}

                        {step.number === 3 && (
                          <div className="flex items-center gap-3 border theme-border theme-surface-subtle p-3" style={{ borderRadius: 'var(--app-radius)' }}>
                            <div
                              className="relative h-14 w-10 shrink-0 overflow-hidden border theme-border flex items-start justify-center pt-2"
                              style={{ borderRadius: '6px' }}
                            >
                              <ThemeArtwork
                                wallpaper={theme.wallpaper}
                                title={theme.name}
                                palette={theme.palette}
                              />
                              <span className="relative z-10 text-[9px] font-bold text-white drop-shadow-xs">
                                09:41
                              </span>
                            </div>
                            <div className="text-xs theme-muted leading-relaxed">
                              <p className="font-semibold" style={{ color: 'var(--app-ink)' }}>
                                Lock Screen Style ({theme.lockStyle ?? 'editorial'})
                              </p>
                              <p>
                                Apply the same HD wallpaper to <strong>Lock Screen</strong> to pair
                                with the {theme.font} clock style.
                              </p>
                            </div>
                          </div>
                        )}

                        {step.number === 4 && (
                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              disabled={busyAction === 'itz'}
                              onClick={handleItzClick}
                              className="inline-flex items-center gap-2 border theme-border theme-surface px-4 py-2 text-xs font-semibold cursor-pointer hover:opacity-80 disabled:opacity-60 whitespace-nowrap"
                              style={{ borderRadius: 'var(--app-radius)' }}
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              {busyAction === 'itz'
                                ? 'Building .itz Pack...'
                                : itzSaved
                                  ? 'Download .itz Pack Again'
                                  : 'Download .itz + Icons Pack'}
                            </button>
                            {itzSaved && (
                              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                Icon &amp; .itz bundle downloaded
                              </span>
                            )}
                          </div>
                        )}

                        {/* Step Done CTA */}
                        <div className="flex items-center justify-between gap-3 pt-1">
                          <span className="text-xs theme-muted">
                            {step.number < STEPS.length
                              ? `Tap Done to open Step ${step.number + 1}`
                              : 'Tap Done to finish applying theme'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleStepDone(step.number)}
                            className="inline-flex items-center gap-1.5 theme-accent-bg px-5 py-2 text-xs font-semibold cursor-pointer hover:opacity-90 whitespace-nowrap"
                            style={{ borderRadius: 'var(--app-radius)' }}
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            Done
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
