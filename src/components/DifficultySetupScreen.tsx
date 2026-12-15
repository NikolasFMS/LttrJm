import React from 'react';
import { BookOpen, Zap, ArrowLeft, ArrowRight } from 'lucide-react';
import { GameSettings } from '../types/game';
import { TRANSLATIONS } from '../data/translations';
import { sounds } from '../utils/sound';

interface DifficultySetupScreenProps {
  settings: GameSettings;
  playerCount: number;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
  onBack: () => void;
  onProceed: () => void;
}

export const DifficultySetupScreen: React.FC<DifficultySetupScreenProps> = ({
  settings,
  playerCount,
  onUpdateSettings,
  onBack,
  onProceed
}) => {
  const lang = settings.language;
  const t = TRANSLATIONS[lang];

  const handleLengthChange = (len: number) => {
    onUpdateSettings({ wordLength: len });
    sounds.playTokenClick();
  };

  const handleModeChange = (mode: 'player_crafted' | 'quick_auto') => {
    onUpdateSettings({ creationMode: mode });
    sounds.playTokenClick();
  };

  return (
    <div className="h-full w-full max-w-lg lg:max-w-2xl mx-auto px-3 sm:px-5 pt-2.5 pb-safe flex flex-col justify-between gap-3 overflow-hidden">
      {/* Header */}
      <div className="shrink-0">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {lang === 'ru' ? 'Шаг 2 из 2 · Правила партии' : 'Step 2 of 2 · Match setup'}
        </div>
        <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50 leading-tight">
          {t.screen2Title}
        </h1>
      </div>

      {/* Main Choices — Vertically centered without scrolling */}
      <div className="flex-1 min-h-0 flex flex-col justify-center gap-3.5">
        {/* Word Length Picker */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {t.wordLength}
            </h2>
            <span className="text-xs font-bold text-rose-600 dark:text-rose-400 tabular-nums">
              {settings.wordLength} {t.lettersUnit}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {[3, 4, 5, 6, 7].map((len) => {
              const active = settings.wordLength === len;
              return (
                <button
                  key={len}
                  type="button"
                  onClick={() => handleLengthChange(len)}
                  className={`py-2.5 px-1 rounded-xl text-center transition-all min-h-[52px] active:scale-95 ${
                    active
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700'
                  }`}
                >
                  <div className="text-base font-extrabold leading-none tabular-nums">{len}</div>
                  <div className="text-[10px] opacity-85 mt-1 leading-none">
                    {len === 5 ? (lang === 'ru' ? 'норм.' : 'std') : t.lettersUnit}
                  </div>
                </button>
              );
            })}
          </div>

          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 leading-snug">
            {lang === 'ru'
              ? '5 букв — стандартная партия. 4 — легче для новичков, 6–7 — сложный вызов.'
              : '5 letters is standard. 4 is beginner-friendly, 6–7 is an expert challenge.'}
          </p>
        </div>

        {/* Word Preparation Mode Picker */}
        <div className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 px-1">
            {t.modeTitle}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleModeChange('player_crafted')}
              className={`p-3.5 rounded-2xl text-left border transition-all active:scale-[0.99] ${
                settings.creationMode === 'player_crafted'
                  ? 'border-rose-600 bg-rose-50/70 dark:bg-rose-950/30 ring-1 ring-rose-600'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-slate-100">
                <BookOpen className="w-4 h-4 text-rose-600 shrink-0" />
                <span className="truncate">{t.modePlayerCrafted}</span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-snug">
                {t.modePlayerCraftedDesc}
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleModeChange('quick_auto')}
              className={`p-3.5 rounded-2xl text-left border transition-all active:scale-[0.99] ${
                settings.creationMode === 'quick_auto'
                  ? 'border-rose-600 bg-rose-50/70 dark:bg-rose-950/30 ring-1 ring-rose-600'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-slate-100">
                <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                <span className="truncate">{t.modeQuickAuto}</span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-snug">
                {t.modeQuickAutoDesc}
              </p>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Summary & Action Bar */}
      <div className="shrink-0 space-y-2">
        <div className="text-center text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {playerCount} {t.playersCountUnit}
          <span aria-hidden="true" className="mx-1.5">·</span>
          {6 - playerCount} {lang === 'ru' ? 'вирт.' : 'dummy'}
          <span aria-hidden="true" className="mx-1.5">·</span>
          {lang === 'ru' ? 'Русский словарь' : 'English dictionary'}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              sounds.playTokenClick();
              onBack();
            }}
            className="h-12 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-all shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.backBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playCardFlip();
              onProceed();
            }}
            className="flex-1 h-12 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white font-bold text-sm shadow-md shadow-rose-600/20 flex items-center justify-center gap-2 transition-all whitespace-nowrap"
          >
            <span>
              {settings.creationMode === 'quick_auto' ? t.startQuickGame : t.startSetup}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
