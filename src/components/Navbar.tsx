import React from 'react';
import { Settings } from 'lucide-react';
import { Language } from '../types/game';
import { TRANSLATIONS } from '../data/translations';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  lang: Language;
  isHome: boolean;
  onLogoClick: () => void;
  onToggleLanguage: () => void;
  onOpenSettings: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  isHome,
  onLogoClick,
  onToggleLanguage,
  onOpenSettings
}) => {
  const t = TRANSLATIONS[lang];

  return (
    <header className="shrink-0 z-40 w-full pt-safe-header border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md transition-colors">
      <div className="max-w-5xl mx-auto px-3 sm:px-5 h-13 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Logo -> opens Exit / Navigation modal */}
        <button
          type="button"
          onClick={onLogoClick}
          title={
            isHome
              ? t.appTitle
              : lang === 'ru'
              ? 'Меню выхода'
              : 'Exit menu'
          }
          className="flex items-center gap-2 shrink-0 min-h-[44px] pr-2 -ml-1 rounded-xl text-left active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          <BrandLogo lang={lang} size="compact" />
          <span className="font-display font-bold text-lg tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap">
            {t.appTitle}
          </span>
        </button>

        {/* Zone 2: Language Switcher & Settings Button ONLY */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={lang === 'ru' ? 'Переключить язык на английский' : 'Switch language to Russian'}
            className="min-w-[44px] h-10 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-bold tracking-wide text-slate-800 dark:text-slate-100 flex items-center justify-center active:scale-95 transition-all whitespace-nowrap shrink-0"
          >
            {lang === 'ru' ? 'RU' : 'EN'}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={lang === 'ru' ? 'Настройки' : 'Settings'}
            title={lang === 'ru' ? 'Настройки' : 'Settings'}
            className="w-10 h-10 min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-all shrink-0"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
