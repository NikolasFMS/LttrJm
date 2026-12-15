import React from 'react';
import { motion } from 'motion/react';
import { Play, RotateCcw, Trash2, BookOpen, Download } from 'lucide-react';
import { GameState, Language } from '../types/game';
import { TRANSLATIONS } from '../data/translations';
import { BrandLogo } from './BrandLogo';
import { sounds } from '../utils/sound';

interface HomeScreenProps {
  lang: Language;
  savedGame: GameState | null;
  canContinue: boolean;
  canInstallPWA: boolean;
  isIOS: boolean;
  isInstalled: boolean;
  onStartNewGame: () => void;
  onContinueGame: () => void;
  onDeleteSavedGame: () => void;
  onOpenRules: () => void;
  onTriggerInstall: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  lang,
  savedGame,
  canContinue,
  canInstallPWA,
  isIOS,
  isInstalled,
  onStartNewGame,
  onContinueGame,
  onDeleteSavedGame,
  onOpenRules,
  onTriggerInstall
}) => {
  const t = TRANSLATIONS[lang];

  const getPhaseLabel = (state: GameState): string => {
    if (lang === 'ru') {
      switch (state.phase) {
        case 'SETUP_DIFFICULTY':
          return 'Выбор сложности';
        case 'WORD_CRAFTING':
          return `Составление слов (${state.activeCraftingPlayerIndex + 1}/${state.players.length})`;
        case 'SCRAMBLE_SHEET':
          return `Раскладка карт (${state.activeScramblePlayerIndex + 1}/${state.players.length})`;
        case 'TABLE_PLAY':
          return `Раунд ${state.round}`;
        case 'ENDGAME_UNSCRAMBLE':
          return 'Финальные слова';
        default:
          return 'Партия';
      }
    }
    switch (state.phase) {
      case 'SETUP_DIFFICULTY':
        return 'Difficulty setup';
      case 'WORD_CRAFTING':
        return `Word crafting (${state.activeCraftingPlayerIndex + 1}/${state.players.length})`;
      case 'SCRAMBLE_SHEET':
        return `Card setup (${state.activeScramblePlayerIndex + 1}/${state.players.length})`;
      case 'TABLE_PLAY':
        return `Round ${state.round}`;
      case 'ENDGAME_UNSCRAMBLE':
        return 'Final unscramble';
      default:
        return 'Session';
    }
  };

  return (
    <div className="h-full w-full max-w-md lg:max-w-xl mx-auto px-4 py-4 pb-safe flex flex-col justify-between overflow-hidden">
      {/* Top / Center Focal Hero Anchor */}
      <div className="flex-1 flex flex-col items-center justify-center text-center min-h-0">
        <BrandLogo lang={lang} size="hero" />

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.08 }}
          className="mt-3 font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-slate-900 dark:text-slate-50 text-balance"
        >
          {t.appTitle}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.14 }}
          className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-xs leading-snug"
        >
          {lang === 'ru'
            ? 'Кооперативная игра в слова. Карточки, жетоны и подсчёт очков в одном телефоне.'
            : 'Cooperative word deduction game. Cards, clue tokens, and scoring on one phone.'}
        </motion.p>
      </div>

      {/* Bottom Thumb-Zone Actions */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="w-full space-y-3 shrink-0"
      >
        {canContinue && savedGame ? (
          <div className="space-y-2.5">
            {/* Saved Session Card: Continue + Convenient Delete */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {lang === 'ru' ? 'Незавершённая партия' : 'Saved game in progress'}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 truncate mt-0.5 tabular-nums">
                    {getPhaseLabel(savedGame)}
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    {savedGame.players.length}{' '}
                    {lang === 'ru' ? 'игр.' : 'players'}
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    {savedGame.settings.wordLength}{' '}
                    {lang === 'ru' ? 'букв' : 'letters'}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playTokenClick();
                    onDeleteSavedGame();
                  }}
                  aria-label={lang === 'ru' ? 'Удалить начатую игру' : 'Delete saved game'}
                  title={lang === 'ru' ? 'Удалить начатую игру' : 'Delete saved game'}
                  className="w-11 h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:border-rose-800 dark:hover:text-rose-400 text-slate-500 dark:text-slate-400 flex items-center justify-center active:scale-95 transition-all shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  sounds.playCardFlip();
                  onContinueGame();
                }}
                className="w-full h-12 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white font-bold text-sm shadow-md shadow-rose-600/20 flex items-center justify-center gap-2 transition-all whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{lang === 'ru' ? 'Продолжить игру' : 'Continue Game'}</span>
              </button>
            </div>

            {/* Start New Game Secondary CTA */}
            <button
              type="button"
              onClick={() => {
                sounds.playTokenClick();
                onStartNewGame();
              }}
              className="w-full h-12 px-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-[0.98] text-slate-900 dark:text-slate-100 font-bold text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4 text-slate-500" />
              <span>{lang === 'ru' ? 'Начать новую игру' : 'Start New Game'}</span>
            </button>
          </div>
        ) : (
          /* Single Primary CTA when no active game */
          <button
            type="button"
            onClick={() => {
              sounds.playCardFlip();
              onStartNewGame();
            }}
            className="w-full h-13 px-6 rounded-2xl bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white font-bold text-base shadow-lg shadow-rose-600/25 flex items-center justify-center gap-2.5 transition-all whitespace-nowrap"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>{lang === 'ru' ? 'Начать игру' : 'Start Game'}</span>
          </button>
        )}

        {/* Quiet Utility Footer Actions: Rules + Install PWA */}
        <div className="flex items-center justify-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              sounds.playTokenClick();
              onOpenRules();
            }}
            className="flex-1 h-11 px-4 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-slate-500" />
            <span>{lang === 'ru' ? 'Правила игры' : 'Game Rules'}</span>
          </button>

          {!isInstalled && (canInstallPWA || isIOS) && (
            <button
              type="button"
              onClick={() => {
                sounds.playTokenClick();
                onTriggerInstall();
              }}
              className="flex-1 h-11 px-4 rounded-xl bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 font-semibold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>{lang === 'ru' ? 'Установить' : 'Install App'}</span>
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
