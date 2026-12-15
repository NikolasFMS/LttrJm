import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Home, RotateCcw, Trash2, Play, X, BookOpen } from 'lucide-react';
import { Language } from '../types/game';
import { BrandLogo } from './BrandLogo';
import { sounds } from '../utils/sound';

interface ExitMenuModalProps {
  isOpen: boolean;
  lang: Language;
  isHome: boolean;
  canContinue: boolean;
  onClose: () => void;
  onGoHome: () => void;
  onStartNewGame: () => void;
  onDeleteSavedGame: () => void;
  onOpenRules: () => void;
}

export const ExitMenuModal: React.FC<ExitMenuModalProps> = ({
  isOpen,
  lang,
  isHome,
  canContinue,
  onClose,
  onGoHome,
  onStartNewGame,
  onDeleteSavedGame,
  onOpenRules
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-menu-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
          />

          {/* Bottom Sheet (mobile) / Centered Card (sm+) */}
          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="relative z-10 w-full sm:max-w-sm bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border-t sm:border border-slate-200 dark:border-slate-800 shadow-2xl p-5 pb-safe"
          >
            {/* Mobile drag handle */}
            <div className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto mb-4 sm:hidden" />

            {/* Header */}
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <BrandLogo lang={lang} size="compact" />
                <div>
                  <h2
                    id="exit-menu-title"
                    className="font-display font-bold text-base text-slate-900 dark:text-slate-50 leading-tight"
                  >
                    {isHome
                      ? lang === 'ru'
                        ? 'Меню игры'
                        : 'Game Menu'
                      : lang === 'ru'
                      ? 'Выход из партии'
                      : 'Leave Match'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {!isHome
                      ? lang === 'ru'
                        ? 'Текущий прогресс сохранён автоматически'
                        : 'Your progress is saved automatically'
                      : lang === 'ru'
                      ? 'Быстрые действия'
                      : 'Quick actions'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  sounds.playTokenClick();
                  onClose();
                }}
                aria-label={lang === 'ru' ? 'Закрыть' : 'Close'}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              {!isHome && (
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTokenClick();
                    onGoHome();
                  }}
                  className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold text-sm flex items-center justify-center gap-2.5 active:scale-[0.98] transition-transform shadow-sm"
                >
                  <Home className="w-4 h-4" />
                  <span>
                    {lang === 'ru'
                      ? 'На главную (сохранить партию)'
                      : 'Home Screen (Keep Save)'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  sounds.playTokenClick();
                  onStartNewGame();
                }}
                className="w-full min-h-[48px] px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 font-semibold text-sm flex items-center justify-center gap-2.5 active:scale-[0.98] transition-all"
              >
                <RotateCcw className="w-4 h-4 text-slate-500" />
                <span>
                  {lang === 'ru' ? 'Начать новую партию' : 'Start New Game'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sounds.playTokenClick();
                  onOpenRules();
                }}
                className="w-full min-h-[48px] px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-sm flex items-center justify-center gap-2.5 active:scale-[0.98] transition-all"
              >
                <BookOpen className="w-4 h-4 text-slate-500" />
                <span>{lang === 'ru' ? 'Правила игры' : 'Game Rules'}</span>
              </button>

              {canContinue && (
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTokenClick();
                    onDeleteSavedGame();
                  }}
                  className="w-full min-h-[48px] px-4 py-3 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-100/80 dark:hover:bg-rose-950/60 text-rose-700 dark:text-rose-400 font-semibold text-sm flex items-center justify-center gap-2.5 active:scale-[0.98] transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>
                    {lang === 'ru' ? 'Удалить сохранённую игру' : 'Delete Saved Game'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  sounds.playTokenClick();
                  onClose();
                }}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
              >
                {!isHome && <Play className="w-3.5 h-3.5 fill-current" />}
                <span>
                  {!isHome
                    ? lang === 'ru'
                      ? 'Вернуться в игру'
                      : 'Resume Match'
                    : lang === 'ru'
                    ? 'Закрыть'
                    : 'Close'}
                </span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
