import React, { useState } from 'react';
import { motion } from 'motion/react';
import { EyeOff, Eye, CheckCircle2, ArrowRight } from 'lucide-react';
import { Player, GameSettings } from '../types/game';
import { TRANSLATIONS } from '../data/translations';
import { sounds } from '../utils/sound';

interface ScrambleSheetScreenProps {
  settings: GameSettings;
  players: Player[];
  activePlayerIndex: number;
  onNextPlayerScramble: (nextIndex: number) => void;
  onAllScramblesReady: () => void;
}

export const ScrambleSheetScreen: React.FC<ScrambleSheetScreenProps> = ({
  settings,
  players,
  activePlayerIndex,
  onNextPlayerScramble,
  onAllScramblesReady
}) => {
  const lang = settings.language;
  const t = TRANSLATIONS[lang];
  const targetPlayer = players[activePlayerIndex];
  const [unlocked, setUnlocked] = useState(false);

  const handleNext = () => {
    sounds.playTokenClick();
    if (activePlayerIndex < players.length - 1) {
      setUnlocked(false);
      onNextPlayerScramble(activePlayerIndex + 1);
    } else {
      sounds.playClueSubmit();
      onAllScramblesReady();
    }
  };

  // Sub-screen A: Shield screen
  if (!unlocked) {
    return (
      <div className="h-full w-full max-w-md mx-auto px-4 py-6 pb-safe flex flex-col justify-between text-center overflow-hidden">
        <div className="shrink-0 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          {lang === 'ru' ? 'Раскладка карт' : 'Card Setup'} · {activePlayerIndex + 1}/{players.length}
        </div>

        <motion.div
          key={`scramble-shield-${targetPlayer.id}`}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
          className="flex-1 flex flex-col items-center justify-center"
        >
          <div className="w-18 h-18 rounded-3xl bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 flex items-center justify-center mb-5 shadow-sm">
            <EyeOff className="w-9 h-9" />
          </div>

          <div className="text-xs font-bold text-amber-600 dark:text-amber-400 mb-1">
            {t.shieldTitle}
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 mb-2 text-balance">
            {t.scrambleCardsFor.replace('%name%', targetPlayer.name)}
          </h1>

          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xs leading-snug">
            {t.scramblePlayerEyesClosedNotice.replace('%name%', targetPlayer.name)}
          </p>
        </motion.div>

        <div className="shrink-0">
          <button
            type="button"
            onClick={() => {
              sounds.playCardFlip();
              setUnlocked(true);
            }}
            className="w-full h-13 px-6 rounded-2xl bg-amber-600 hover:bg-amber-700 active:scale-[0.98] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition-all"
          >
            <Eye className="w-4 h-4" />
            <span>{t.unlockCurtain}</span>
          </button>
        </div>
      </div>
    );
  }

  // Sub-screen B: Helper viewing screen (Fits cleanly in 1 mobile screen)
  return (
    <div className="h-full w-full max-w-lg lg:max-w-2xl mx-auto px-3 sm:px-5 pt-2.5 pb-safe flex flex-col justify-between gap-3 overflow-hidden">
      {/* Compact Header */}
      <div className="shrink-0 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-3.5 py-2.5">
        <div className="text-xs text-amber-700 dark:text-amber-400 font-semibold tabular-nums">
          {lang === 'ru' ? 'Игрок' : 'Player'} {activePlayerIndex + 1}/{players.length}
          <span aria-hidden="true" className="mx-1.5">·</span>
          {t.playerMustNotLookTitle.replace('%name%', targetPlayer.name)}
        </div>
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50 leading-tight mt-0.5">
          {t.scrambleSecretLettersFor.replace('%name%', targetPlayer.name)}
        </h2>
      </div>

      {/* Scrambled Cards Row + Checklist */}
      <div className="flex-1 min-h-0 flex flex-col justify-center gap-3">
        <div className="bg-slate-100/80 dark:bg-slate-900/70 rounded-2xl border border-slate-200 dark:border-slate-800 p-3">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
            {t.scrambledCardsHeading}
          </div>

          <div
            className="grid gap-1.5"
            style={{
              gridTemplateColumns: `repeat(${targetPlayer.scrambledLetters.length}, minmax(0, 1fr))`
            }}
          >
            {targetPlayer.scrambledLetters.map((letter, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 12, rotateY: 70 }}
                animate={{ opacity: 1, y: 0, rotateY: 0 }}
                transition={{ duration: 0.24, delay: idx * 0.05 }}
                className={`py-2.5 px-1 rounded-xl border flex flex-col items-center justify-center text-center ${
                  idx === 0
                    ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/50 ring-1 ring-rose-500/30'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                }`}
              >
                <div className="text-[10px] font-bold text-slate-400 tabular-nums">
                  #{idx + 1}
                </div>
                <div className="font-mono-tile text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-50 my-1">
                  {letter}
                </div>
                <div className="text-[9px] font-bold leading-none">
                  {idx === 0 ? (
                    <span className="text-rose-600 dark:text-rose-400">{t.cardInStandBadge}</span>
                  ) : (
                    <span className="text-slate-400">{t.cardClosedBadge}</span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Concise 3-step checklist */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-1.5 text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-slate-100">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {lang === 'ru'
                ? `Подскажите ${targetPlayer.name}:`
                : `Guide ${targetPlayer.name}:`}
            </span>
          </div>
          <p className="pl-5 leading-snug">{t.helperStep1.replace('%name%', targetPlayer.name)}</p>
          <p className="pl-5 leading-snug">
            {t.helperStep2.replace('%letter%', targetPlayer.scrambledLetters[0] || '')}
          </p>
          <p className="pl-5 leading-snug">
            {t.helperStep3.replace('%total%', String(targetPlayer.scrambledLetters.length))}
          </p>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="shrink-0">
        <button
          type="button"
          onClick={handleNext}
          className="w-full h-12 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white font-bold text-sm shadow-md shadow-rose-600/20 flex items-center justify-center gap-2 transition-all whitespace-nowrap"
        >
          <span>
            {activePlayerIndex < players.length - 1 ? t.allRecordedNext : t.allReadyStartPlay}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
