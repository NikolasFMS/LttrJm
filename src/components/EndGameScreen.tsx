import React, { useState } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  RotateCcw,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Home,
  Check
} from 'lucide-react';
import { GameState, ScoringResult } from '../types/game';
import { TRANSLATIONS } from '../data/translations';
import { calculateFinalScore } from '../utils/gameLogic';
import { sounds } from '../utils/sound';

interface EndGameScreenProps {
  gameState: GameState;
  onUpdateGameState: (updater: (prev: GameState) => GameState) => void;
  onGoHome: () => void;
  onRestartGame: () => void;
}

export const EndGameScreen: React.FC<EndGameScreenProps> = ({
  gameState,
  onUpdateGameState,
  onGoHome,
  onRestartGame
}) => {
  const lang = gameState.settings.language;
  const t = TRANSLATIONS[lang];

  const [activeIdx, setActiveIdx] = useState(0);
  const [playerInputs, setPlayerInputs] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const p of gameState.players) {
      init[p.id] = p.finalWord || '';
    }
    return init;
  });

  const [scoringResult, setScoringResult] = useState<ScoringResult | null>(null);
  const [isCalculated, setIsCalculated] = useState(false);

  const activePlayer = gameState.players[activeIdx] || gameState.players[0];

  const handleInputChange = (playerId: string, word: string) => {
    const upper = word.toUpperCase();
    setPlayerInputs((prev) => ({ ...prev, [playerId]: upper }));
    onUpdateGameState((prev) => ({
      ...prev,
      players: prev.players.map((p) => (p.id === playerId ? { ...p, finalWord: upper } : p))
    }));
  };

  const handleCalculateScore = () => {
    const updatedPlayers = gameState.players.map((p) => ({
      ...p,
      finalWord: (playerInputs[p.id] || '').trim().toUpperCase()
    }));

    const result = calculateFinalScore(updatedPlayers, gameState.flowerSetup, lang);
    setScoringResult(result);
    setIsCalculated(true);

    sounds.playVictoryFanfare();
    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.55 }
    });
  };

  // Stage 1: Sequential 1-player-at-a-time Final Unscramble (zero vertical scroll!)
  if (!isCalculated && activePlayer) {
    const entered = playerInputs[activePlayer.id] || '';
    const isLastPlayer = activeIdx === gameState.players.length - 1;

    return (
      <div className="h-full w-full max-w-lg lg:max-w-2xl mx-auto px-3 sm:px-5 pt-2.5 pb-safe flex flex-col justify-between gap-2.5 overflow-hidden">
        {/* Header & Player Step Tabs */}
        <div className="shrink-0 space-y-2">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              {lang === 'ru' ? 'Финал · Игрок' : 'Final · Player'} {activeIdx + 1}/{gameState.players.length}
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50 leading-tight">
              {t.screen6Title}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {gameState.players.map((p, idx) => {
              const hasWord = Boolean((playerInputs[p.id] || '').trim());
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    sounds.playTokenClick();
                    setActiveIdx(idx);
                  }}
                  className={`h-9 px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all ${
                    isSelected
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: isSelected ? '#fff' : p.color }}
                  />
                  <span>{p.name}</span>
                  {hasWord && <Check className="w-3 h-3 opacity-85" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Focused Single Player Card */}
        <motion.div
          key={activePlayer.id}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.18 }}
          className="flex-1 min-h-0 flex flex-col justify-center gap-3"
        >
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: activePlayer.color }}
                />
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {activePlayer.name}
                </h2>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {activePlayer.originalWord.length} {t.lettersUnit}
              </span>
            </div>

            {/* Original Scrambled Cards */}
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                {t.originalCardsWere}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activePlayer.scrambledLetters.map((char, idx) => (
                  <div
                    key={idx}
                    className="w-10 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-mono-tile font-extrabold text-lg text-slate-900 dark:text-slate-100"
                  >
                    {char}
                  </div>
                ))}
                {gameState.bonusLetters.map((b) => (
                  <div
                    key={b.id}
                    className="w-10 h-11 rounded-xl bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800 flex items-center justify-center font-mono-tile font-extrabold text-lg text-purple-700 dark:text-purple-300"
                  >
                    {b.letter}
                  </div>
                ))}
                <div className="w-10 h-11 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 flex items-center justify-center font-mono-tile font-black text-lg">
                  *
                </div>
              </div>
            </div>

            {/* Word Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t.enterFinalWord}
              </label>
              <input
                type="text"
                value={entered}
                onChange={(e) => handleInputChange(activePlayer.id, e.target.value)}
                placeholder={lang === 'ru' ? 'Введите слово...' : 'Enter word...'}
                className="w-full h-13 px-4 text-lg font-mono-tile font-extrabold bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-50 placeholder-slate-400 uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>
        </motion.div>

        {/* Bottom Thumb-Zone Navigation */}
        <div className="shrink-0 flex items-center gap-2">
          <button
            type="button"
            disabled={activeIdx === 0}
            onClick={() => {
              sounds.playTokenClick();
              setActiveIdx((i) => Math.max(0, i - 1));
            }}
            className="h-12 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-30 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1 active:scale-95 transition-all shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.backBtn}</span>
          </button>

          {!isLastPlayer ? (
            <button
              type="button"
              onClick={() => {
                sounds.playCardFlip();
                setActiveIdx((i) => Math.min(gameState.players.length - 1, i + 1));
              }}
              className="flex-1 h-12 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white font-bold text-sm shadow-md shadow-rose-600/20 flex items-center justify-center gap-2 transition-all whitespace-nowrap"
            >
              <span>
                {lang === 'ru'
                  ? `Далее: ${gameState.players[activeIdx + 1].name}`
                  : `Next: ${gameState.players[activeIdx + 1].name}`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCalculateScore}
              className="flex-1 h-12 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white font-bold text-sm shadow-md shadow-rose-600/20 flex items-center justify-center gap-2 transition-all whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{t.calculateScoreBtn}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // Stage 2: Final Score Results (Fits cleanly in 1 phone screen!)
  return (
    <div className="h-full w-full max-w-lg lg:max-w-2xl mx-auto px-3 sm:px-5 pt-2.5 pb-safe flex flex-col justify-between gap-2.5 overflow-hidden">
      {scoringResult && (
        <>
          {/* Grand Score Banner */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            className="shrink-0 bg-gradient-to-br from-rose-600 to-amber-600 text-white rounded-2xl p-4 sm:p-5 text-center shadow-lg"
          >
            <div className="text-xs font-semibold opacity-90">{t.totalScore}</div>
            <div className="font-display text-5xl sm:text-6xl font-extrabold tracking-tight my-1 tabular-nums leading-none">
              {scoringResult.totalScore}
            </div>
            <div className="text-sm font-bold opacity-95 mt-1">
              {lang === 'ru' ? scoringResult.tier.titleRu : scoringResult.tier.titleEn}
            </div>
          </motion.div>

          {/* Compact Score Breakdown List */}
          <div className="flex-1 min-h-0 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 flex flex-col overflow-hidden">
            <h2 className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 shrink-0">
              {t.pointsBreakdown}
            </h2>

            <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 pr-0.5">
              {scoringResult.playerScores.map((score) => (
                <div key={score.playerId} className="py-2 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                      <span className="truncate">{score.playerName}</span>
                      <span
                        className={`text-xs font-semibold ${
                          score.isValidWord
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {score.isValidWord ? '✓' : '·'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate font-mono-tile">
                      {score.targetWord} →{' '}
                      <strong className="text-rose-600 dark:text-rose-400">{score.finalWord}</strong>
                    </div>
                  </div>
                  <div className="font-mono-tile text-base font-extrabold text-slate-900 dark:text-slate-100 shrink-0 tabular-nums">
                    +{score.scoreContribution}
                  </div>
                </div>
              ))}

              <div className="py-2 flex items-center justify-between gap-2">
                <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {t.unusedGreenTokensHeading} ({scoringResult.unusedGreenTokens})
                </div>
                <div className="font-mono-tile text-base font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  +{scoringResult.unusedGreenTokens}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Thumb-Zone Actions */}
          <div className="shrink-0 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                sounds.playTokenClick();
                onGoHome();
              }}
              className="h-12 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-all shrink-0 whitespace-nowrap"
            >
              <Home className="w-4 h-4" />
              <span>{lang === 'ru' ? 'На главную' : 'Home'}</span>
            </button>

            <button
              type="button"
              onClick={onRestartGame}
              className="flex-1 h-12 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 font-bold text-sm shadow-md flex items-center justify-center gap-2 active:scale-[0.98] transition-all whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.playAgain}</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
};
