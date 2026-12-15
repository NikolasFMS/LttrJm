import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Share, PlusSquare, X, CheckCircle2, Smartphone } from 'lucide-react';
import { Language } from '../types/game';
import { sounds } from '../utils/sound';

interface IosInstallGuideModalProps {
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
}

export const IosInstallGuideModal: React.FC<IosInstallGuideModalProps> = ({
  isOpen,
  lang,
  onClose
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 28 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="relative z-10 w-full sm:max-w-sm bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border-t sm:border border-slate-200 dark:border-slate-800 shadow-2xl p-5 pb-safe"
          >
            <div className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto mb-4 sm:hidden" />

            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h2
                    id="ios-install-title"
                    className="font-display font-bold text-base text-slate-900 dark:text-slate-50"
                  >
                    {lang === 'ru' ? 'Установка на iPhone / iPad' : 'Install on iPhone / iPad'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'ru'
                      ? 'Полноэкранный режим и работа без интернета'
                      : 'Full-screen offline app via Safari'}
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
                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 mb-5">
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80">
                <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Share className="w-4 h-4" />
                </div>
                <div className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  <div className="font-bold text-slate-900 dark:text-slate-50 mb-0.5">
                    {lang === 'ru' ? '1. Нажмите «Поделиться»' : '1. Tap the Share button'}
                  </div>
                  {lang === 'ru'
                    ? 'В нижней панели Safari нажмите значок квадрата со стрелкой вверх.'
                    : 'In Safari’s bottom toolbar, tap the square icon with an upward arrow.'}
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <PlusSquare className="w-4 h-4" />
                </div>
                <div className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  <div className="font-bold text-slate-900 dark:text-slate-50 mb-0.5">
                    {lang === 'ru' ? '2. «На экран «Домой»»' : '2. "Add to Home Screen"'}
                  </div>
                  {lang === 'ru'
                    ? 'Пролистайте меню вниз, выберите «На экран «Домой»» и нажмите «Добавить».'
                    : 'Scroll down the sheet, tap "Add to Home Screen", then tap "Add".'}
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 px-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  {lang === 'ru'
                    ? 'После установки игра запускается без рамок Safari и без сети.'
                    : 'Once installed, the game runs full-screen and completely offline.'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                sounds.playTokenClick();
                onClose();
              }}
              className="w-full h-12 rounded-2xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold text-sm active:scale-[0.98] transition-transform"
            >
              {lang === 'ru' ? 'Понятно' : 'Got it'}
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
