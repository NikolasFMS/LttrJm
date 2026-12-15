import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  History,
  FileText,
  Clock,
  Eye,
  EyeOff,
  Flame,
  PlusCircle,
  HelpCircle,
  Flag,
  ArrowRight,
  ShieldAlert,
  X
} from 'lucide-react';
import { GameState, Player, ClueRecord } from '../types/game';
import { TRANSLATIONS } from '../data/translations';
import { getTotalCluesRemaining, getAvailableGreenTokens } from '../utils/gameLogic';
import { findClueSuggestions } from '../data/words';
import { sounds } from '../utils/sound';
import { ClueSpellerModal } from './ClueSpellerModal';
import { AdvanceLetterModal } from './AdvanceLetterModal';
import { ClueHistoryModal } from './ClueHistoryModal';
import { DeductionSheetModal } from './DeductionSheetModal';
import { ConfirmModal } from './ConfirmModal';

interface TablePlayScreenProps {
  gameState: GameState;
  onUpdateGameState: (updater: (prev: GameState) => GameState) => void;
  onEndGame: () => void;
  onOpenRules: () => void;
}

export const TablePlayScreen: React.FC<TablePlayScreenProps> = ({
  gameState,
  onUpdateGameState,
  onEndGame,
  onOpenRules
}) => {
  const lang = gameState.settings.language;
  const t = TRANSLATIONS[lang];

  // Modals & bottom sheets
  const [isClueSpellerOpen, setIsClueSpellerOpen] = useState(false);
  const [advancePlayerTarget, setAdvancePlayerTarget] = useState<Player | null>(null);
  const [isClueHistoryOpen, setIsClueHistoryOpen] = useState(false);
  const [isDeductionSheetOpen, setIsDeductionSheetOpen] = useState(false);
  const [isAnagramSheetOpen, setIsAnagramSheetOpen] = useState(false);
  const [isConfirmEndGameOpen, setIsConfirmEndGameOpen] = useState(false);

  // Discussion timer state
  const [timerSecondsLeft, setTimerSecondsLeft] = useState(gameState.settings.timerSeconds || 120);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Blind mode protection shield
  const [pendingViewerId, setPendingViewerId] = useState<string | null>(null);

  const activeViewerId = gameState.activeViewerId;
  const activeViewer = gameState.players.find((p) => p.id === activeViewerId);

  // Discussion Timer Effect
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isTimerRunning && timerSecondsLeft > 0) {
      interval = setInterval(() => {
        setTimerSecondsLeft((prev) => {
          if (prev <= 1) {
            sounds.playTimerDing();
            setIsTimerRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, timerSecondsLeft]);

  const totalCluesRemaining = getTotalCluesRemaining(gameState.flowerSetup);
  const availableGreen = getAvailableGreenTokens(gameState.flowerSetup);
  const centerUnlocked =
    gameState.flowerSetup.greenTokenInCenterAvailable &&
    !gameState.flowerSetup.greenTokenInCenterClaimed;

  // Visible letters for anagram suggestions
  const visibleLettersForClues = useMemo(() => {
    const letters: string[] = [];
    for (const p of gameState.players) {
      if (p.id === activeViewerId) continue;
      const l = p.scrambledLetters[p.currentLetterIndex];
      if (l) letters.push(l);
    }
    for (const np of gameState.nonPlayerStands) {
      if (np.currentLetter) letters.push(np.currentLetter);
    }
    for (const b of gameState.bonusLetters) {
      if (!b.isUsedInClue) letters.push(b.letter);
    }
    return letters;
  }, [gameState.players, gameState.nonPlayerStands, gameState.bonusLetters, activeViewerId]);

  const clueSuggestions = useMemo(() => {
    if (!isAnagramSheetOpen) return [];
    return findClueSuggestions(visibleLettersForClues, true, lang, 10);
  }, [visibleLettersForClues, isAnagramSheetOpen, lang]);

  // Switch viewer with blind protection if enabled
  const handleSelectViewer = (viewerId: string | 'all') => {
    sounds.playTokenClick();
    if (gameState.settings.blindSafetyMode && viewerId !== 'all' && viewerId !== activeViewerId) {
      setPendingViewerId(viewerId);
    } else {
      onUpdateGameState((prev) => ({
        ...prev,
        activeViewerId: viewerId
      }));
    }
  };

  const handleConfirmViewerShield = () => {
    if (pendingViewerId) {
      sounds.playCardFlip();
      onUpdateGameState((prev) => ({
        ...prev,
        activeViewerId: pendingViewerId
      }));
      setPendingViewerId(null);
    }
  };

  // Clue Submission Handler
  const handleClueSubmitted = (record: ClueRecord, usedNonplayerIds: string[]) => {
    onUpdateGameState((prev) => {
      const isRedToken = record.tokenType === 'red';
      const newFlower = { ...prev.flowerSetup };

      if (isRedToken) {
        newFlower.redTokensAvailable = Math.max(0, newFlower.redTokensAvailable - 1);
        if (newFlower.redTokensAvailable === 0 && !newFlower.greenTokenInCenterAvailable) {
          newFlower.greenTokenInCenterAvailable = true;
        }
      } else {
        if (newFlower.greenTokensOnLeaves > 0) {
          newFlower.greenTokensOnLeaves -= 1;
        } else if (newFlower.greenTokenInCenterAvailable && !newFlower.greenTokenInCenterClaimed) {
          newFlower.greenTokenInCenterClaimed = true;
        }
      }

      const updatedPlayers = prev.players.map((p) => {
        if (p.id === record.clueGiverId) {
          return {
            ...p,
            hasGivenFirstClue: true,
            redTokensTaken: isRedToken ? (p.redTokensTaken || 0) + 1 : p.redTokensTaken,
            greenTokensTaken: !isRedToken ? (p.greenTokensTaken || 0) + 1 : p.greenTokensTaken
          };
        }
        return p;
      });

      const updatedNonplayers = prev.nonPlayerStands.map((np) => {
        if (usedNonplayerIds.includes(np.id)) {
          if (np.deck.length > 0) {
            return {
              ...np,
              currentLetter: np.deck[0],
              deck: np.deck.slice(1)
            };
          } else {
            if (np.hasGreenTokenUnder && !np.tokenClaimed) {
              newFlower.greenTokensOnLeaves += 1;
              newFlower.greenTokensAwardedFromNonplayers += 1;
              return { ...np, currentLetter: null, tokenClaimed: true };
            }
            return { ...np, currentLetter: null };
          }
        }
        return np;
      });

      return {
        ...prev,
        round: prev.round + 1,
        flowerSetup: newFlower,
        players: updatedPlayers,
        nonPlayerStands: updatedNonplayers,
        clueHistory: [record, ...prev.clueHistory]
      };
    });
  };

  // Discard nonplayer card manually
  const handleDiscardNonplayer = (nonplayerId: string) => {
    sounds.playCardFlip();
    onUpdateGameState((prev) => {
      const newFlower = { ...prev.flowerSetup };
      const updated = prev.nonPlayerStands.map((np) => {
        if (np.id === nonplayerId) {
          if (np.deck.length > 0) {
            return {
              ...np,
              currentLetter: np.deck[0],
              deck: np.deck.slice(1)
            };
          } else {
            if (np.hasGreenTokenUnder && !np.tokenClaimed) {
              newFlower.greenTokensOnLeaves += 1;
              newFlower.greenTokensAwardedFromNonplayers += 1;
              return { ...np, currentLetter: null, tokenClaimed: true };
            }
            return { ...np, currentLetter: null };
          }
        }
        return np;
      });

      return {
        ...prev,
        flowerSetup: newFlower,
        nonPlayerStands: updated
      };
    });
  };

  // Advance letter confirmation
  const handleConfirmAdvance = (playerId: string, recordedGuess: string) => {
    onUpdateGameState((prev) => {
      const updatedPlayers = prev.players.map((p) => {
        if (p.id === playerId) {
          const nextIndex = p.currentLetterIndex + 1;
          const updatedGuesses = [...p.guesses];
          if (recordedGuess) {
            updatedGuesses[p.currentLetterIndex] = recordedGuess;
          }
          return {
            ...p,
            currentLetterIndex: nextIndex,
            guesses: updatedGuesses
          };
        }
        return p;
      });
      return {
        ...prev,
        players: updatedPlayers
      };
    });
  };

  // Draw bonus card from main deck for finished player
  const handleDrawBonusCard = (playerId: string) => {
    if (gameState.remainingMainDeck.length === 0) return;
    sounds.playCardFlip();
    onUpdateGameState((prev) => {
      const drawnLetter = prev.remainingMainDeck[0];
      const remainingDeck = prev.remainingMainDeck.slice(1);

      const updatedPlayers = prev.players.map((p) => {
        if (p.id === playerId) {
          return {
            ...p,
            bonusCards: [
              ...p.bonusCards,
              { letter: drawnLetter, guessedCorrectly: null, revealed: false }
            ]
          };
        }
        return p;
      });

      return {
        ...prev,
        remainingMainDeck: remainingDeck,
        players: updatedPlayers,
        bonusLetters: [
          ...prev.bonusLetters,
          {
            id: `bonus_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            letter: drawnLetter,
            claimedByPlayerId: playerId,
            isUsedInClue: false
          }
        ]
      };
    });
  };

  const handleUpdatePlayerGuess = (playerId: string, cardIndex: number, guess: string) => {
    onUpdateGameState((prev) => ({
      ...prev,
      players: prev.players.map((p) => {
        if (p.id === playerId) {
          const next = [...p.guesses];
          next[cardIndex] = guess;
          return { ...p, guesses: next };
        }
        return p;
      })
    }));
  };

  // Full-height Blind Mode Protection Shield Screen
  if (pendingViewerId) {
    const target = gameState.players.find((p) => p.id === pendingViewerId);
    return (
      <div className="h-full w-full max-w-md mx-auto px-4 py-6 pb-safe flex flex-col justify-between text-center overflow-hidden">
        <div className="shrink-0 text-xs font-medium text-slate-500 dark:text-slate-400">
          {t.round} {gameState.round}
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
          className="flex-1 flex flex-col items-center justify-center"
        >
          <div className="w-18 h-18 rounded-3xl bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 flex items-center justify-center mb-5 shadow-sm">
            <ShieldAlert className="w-9 h-9" />
          </div>
          <div className="text-xs font-bold text-amber-600 dark:text-amber-400 mb-1">
            {t.blindShieldTitle}
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-50 mb-2">
            {t.passPhoneTo} <span className="text-amber-600 dark:text-amber-400">{target?.name}</span>
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xs leading-snug">
            {t.blindShieldDesc}
          </p>
        </motion.div>

        <div className="shrink-0 space-y-2">
          <button
            type="button"
            onClick={handleConfirmViewerShield}
            className="w-full h-13 px-6 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 font-bold text-sm shadow-md flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
          >
            <Eye className="w-4 h-4" />
            <span>{t.blindShieldUnlock.replace('%name%', target?.name || '')}</span>
          </button>
          <button
            type="button"
            onClick={() => setPendingViewerId(null)}
            className="w-full h-10 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400"
          >
            {lang === 'ru' ? 'Отмена' : 'Cancel'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full max-w-xl lg:max-w-4xl mx-auto px-2.5 sm:px-5 pt-2 pb-safe flex flex-col justify-between gap-1.5 overflow-hidden">
      {/* Row 1: Compact Game HUD Strip (Clean metadata, zero pills) */}
      <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-xs tabular-nums">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
            {availableGreen} {t.greenShort}
            {centerUnlocked && (
              <span className="ml-1 text-[10px] font-extrabold text-emerald-600 dark:text-emerald-300">
                (+1)
              </span>
            )}
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
          <span className="font-bold text-rose-700 dark:text-rose-400 whitespace-nowrap">
            {gameState.flowerSetup.redTokensAvailable} {t.redShort}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {gameState.settings.enableTimer && (
            <>
              <button
                type="button"
                onClick={() => {
                  sounds.playTokenClick();
                  if (timerSecondsLeft === 0) {
                    setTimerSecondsLeft(gameState.settings.timerSeconds || 120);
                  }
                  setIsTimerRunning((r) => !r);
                }}
                className={`flex items-center gap-1 font-mono-tile font-bold text-xs px-1.5 py-0.5 rounded-md transition-colors ${
                  isTimerRunning
                    ? 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {Math.floor(timerSecondsLeft / 60)}:
                  {String(timerSecondsLeft % 60).padStart(2, '0')}
                </span>
              </button>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
            </>
          )}

          <span className="font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {t.roundShort} {gameState.round}
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
          <span
            className={`font-extrabold whitespace-nowrap ${
              totalCluesRemaining <= 2
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {t.cluesLeftShort}: {totalCluesRemaining}
          </span>
        </div>
      </div>

      {/* Row 2: Viewer Switcher Strip ("Кто держит телефон?") */}
      <div className="shrink-0 flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
        {gameState.players.map((p) => {
          const isViewer = p.id === activeViewerId;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handleSelectViewer(p.id)}
              className={`h-9 px-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 shrink-0 active:scale-95 ${
                isViewer
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: isViewer ? '#ffffff' : p.color }}
              />
              <span>{p.name}</span>
              {isViewer && <EyeOff className="w-3 h-3 opacity-85" />}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => handleSelectViewer('all')}
          className={`h-9 px-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 active:scale-95 ${
            activeViewerId === 'all'
              ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-xs'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
          }`}
        >
          {lang === 'ru' ? 'Все' : 'All'}
        </button>
      </div>

      {/* Row 3: The 6 Stands Grid — Fills remaining screen height perfectly (3x2) */}
      <div className="flex-1 min-h-0 grid grid-cols-3 grid-rows-2 gap-1.5 sm:gap-2.5">
        {/* Player Stands */}
        {gameState.players.map((player) => {
          const isOwner = player.id === activeViewerId;
          const currentIdx = player.currentLetterIndex;
          const totalCards = player.scrambledLetters.length;
          const isFinished = currentIdx >= totalCards;
          const currentLetter = player.scrambledLetters[currentIdx] || '';

          return (
            <div
              key={player.id}
              className={`h-full min-h-0 p-1.5 sm:p-2.5 rounded-2xl border flex flex-col justify-between transition-colors ${
                isOwner
                  ? 'border-rose-400/80 dark:border-rose-700 bg-rose-50/50 dark:bg-rose-950/20'
                  : 'border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900'
              }`}
            >
              {/* Stand Header */}
              <div className="flex items-center justify-between gap-1 shrink-0">
                <div className="flex items-center gap-1 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: player.color }}
                  />
                  <span className="text-[11px] sm:text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                    {player.name}
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-slate-400 shrink-0 tabular-nums">
                  {isFinished ? '★' : `${currentIdx + 1}/${totalCards}`}
                </span>
              </div>

              {/* Center Tactile Card Tile */}
              <div className="flex-1 min-h-0 flex items-center justify-center py-1">
                <motion.button
                  key={`${player.id}-${currentIdx}-${isOwner ? 'hidden' : 'open'}`}
                  type="button"
                  initial={{ opacity: 0, rotateY: 60, scale: 0.92 }}
                  animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                  transition={{ duration: 0.22 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => {
                    if (!isOwner && !isFinished && currentLetter) {
                      sounds.playTokenClick();
                      setIsClueSpellerOpen(true);
                    } else if (!isFinished) {
                      sounds.playTokenClick();
                      setAdvancePlayerTarget(player);
                    }
                  }}
                  className={`w-full max-w-[72px] h-full max-h-[82px] min-h-[50px] rounded-xl border-2 flex flex-col items-center justify-center shadow-xs transition-colors ${
                    isFinished
                      ? 'border-purple-400/70 dark:border-purple-700 bg-purple-50 dark:bg-purple-950/40'
                      : isOwner
                      ? 'border-dashed border-rose-400/70 dark:border-rose-700 card-back-pattern'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80'
                  }`}
                >
                  {isFinished ? (
                    <div className="text-center px-1">
                      <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400 mx-auto" />
                      <span className="text-[9px] font-bold text-purple-700 dark:text-purple-300 block mt-0.5">
                        {lang === 'ru' ? 'Готово' : 'Done'}
                      </span>
                    </div>
                  ) : isOwner ? (
                    <div className="text-center px-1">
                      <span className="font-display text-xl sm:text-2xl font-extrabold text-rose-600 dark:text-rose-400 leading-none">
                        ?
                      </span>
                      <div className="text-[8px] font-bold text-rose-600/80 dark:text-rose-400/80 leading-tight mt-0.5">
                        {lang === 'ru' ? 'Скрыта' : 'Hidden'}
                      </div>
                    </div>
                  ) : (
                    <span className="font-mono-tile text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-50 leading-none">
                      {currentLetter}
                    </span>
                  )}
                </motion.button>
              </div>

              {/* Stand Bottom Action */}
              <div className="shrink-0">
                {!isFinished ? (
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playTokenClick();
                      setAdvancePlayerTarget(player);
                    }}
                    className="w-full h-8 rounded-lg bg-slate-100 hover:bg-rose-50 dark:bg-slate-800 dark:hover:bg-rose-950/40 text-slate-700 hover:text-rose-600 dark:text-slate-300 dark:hover:text-rose-300 text-[11px] font-bold flex items-center justify-center gap-0.5 active:scale-95 transition-all whitespace-nowrap"
                  >
                    <span>{t.advanceShort}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleDrawBonusCard(player.id)}
                    disabled={gameState.remainingMainDeck.length === 0}
                    className="w-full h-8 rounded-lg bg-purple-100 hover:bg-purple-200 dark:bg-purple-950/60 disabled:opacity-40 text-purple-800 dark:text-purple-300 text-[11px] font-bold flex items-center justify-center gap-1 active:scale-95 transition-all whitespace-nowrap"
                  >
                    <PlusCircle className="w-3 h-3" />
                    <span>{t.bonusShort}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {/* Non-player Dummy Stands */}
        {gameState.nonPlayerStands.map((np) => (
          <div
            key={np.id}
            className="h-full min-h-0 p-1.5 sm:p-2.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-1 shrink-0">
              <span className="text-[10px] sm:text-xs font-bold text-slate-600 dark:text-slate-300 truncate">
                {lang === 'ru' ? `Стопка ${np.index}` : `Dummy ${np.index}`}
              </span>
              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0 tabular-nums">
                {np.deck.length + (np.currentLetter ? 1 : 0)}
              </span>
            </div>

            <div className="flex-1 min-h-0 flex items-center justify-center py-1">
              <motion.button
                key={`${np.id}-${np.currentLetter || 'empty'}`}
                type="button"
                initial={{ opacity: 0, rotateY: 50 }}
                animate={{ opacity: 1, rotateY: 0 }}
                transition={{ duration: 0.2 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  if (np.currentLetter) {
                    sounds.playTokenClick();
                    setIsClueSpellerOpen(true);
                  }
                }}
                className="w-full max-w-[72px] h-full max-h-[82px] min-h-[50px] rounded-xl border-2 border-emerald-200/80 dark:border-emerald-900/70 bg-emerald-50/40 dark:bg-emerald-950/20 flex flex-col items-center justify-center shadow-xs"
              >
                {np.currentLetter ? (
                  <span className="font-mono-tile text-2xl sm:text-4xl font-extrabold text-emerald-800 dark:text-emerald-300 leading-none">
                    {np.currentLetter}
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-slate-400">
                    {t.stackEmptyLabel}
                  </span>
                )}
              </motion.button>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={() => handleDiscardNonplayer(np.id)}
                disabled={!np.currentLetter}
                className="w-full h-8 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-30 disabled:pointer-events-none text-slate-700 dark:text-slate-300 text-[11px] font-bold active:scale-95 transition-all whitespace-nowrap"
              >
                {t.discardShort}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Row 4: Compact Wildcard + Bonus + Anagram Ideas Trigger */}
      <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-slate-100/90 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-2 min-w-0 truncate">
          <span className="w-5 h-5 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 inline-flex items-center justify-center font-mono-tile font-black text-xs shrink-0">
            *
          </span>
          <span className="text-slate-700 dark:text-slate-300 font-semibold truncate">
            {gameState.bonusLetters.length > 0
              ? `${lang === 'ru' ? 'Бонусы:' : 'Bonus:'} ${gameState.bonusLetters
                  .map((b) => b.letter)
                  .join(' ')}`
              : lang === 'ru'
              ? `Джокер · ${
                  activeViewerId === 'all'
                    ? 'Все открыты'
                    : `${activeViewer?.name}: своя скрыта`
                }`
              : `Wildcard · ${
                  activeViewerId === 'all'
                    ? 'All visible'
                    : `${activeViewer?.name}: hidden`
                }`}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {gameState.settings.enableClueAssistant && (
            <button
              type="button"
              onClick={() => {
                sounds.playTokenClick();
                setIsAnagramSheetOpen(true);
              }}
              className="h-7 px-2.5 rounded-lg bg-amber-100 hover:bg-amber-200 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 text-[11px] font-bold flex items-center gap-1 active:scale-95 transition-all whitespace-nowrap"
            >
              <Sparkles className="w-3 h-3" />
              <span>{lang === 'ru' ? 'Идеи' : 'Ideas'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              sounds.playTokenClick();
              onOpenRules();
            }}
            aria-label={t.rulesGuide}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Row 5: Thumb-Zone Action Dock */}
      <div className="shrink-0 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            sounds.playTokenClick();
            setIsClueSpellerOpen(true);
          }}
          className="flex-1 h-12 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white font-bold text-sm shadow-md shadow-rose-600/20 flex items-center justify-center gap-1.5 transition-all whitespace-nowrap"
        >
          <Flame className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{t.spellClueBtn}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sounds.playTokenClick();
            setIsClueHistoryOpen(true);
          }}
          aria-label={t.clueHistoryTitle}
          className="h-12 min-w-[46px] px-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex flex-col items-center justify-center active:scale-95 transition-all shrink-0"
        >
          <History className="w-4 h-4" />
          <span className="text-[10px] font-bold leading-none mt-1 tabular-nums">
            {gameState.clueHistory.length}
          </span>
        </button>

        {gameState.settings.enableDeductionSheet && (
          <button
            type="button"
            onClick={() => {
              sounds.playTokenClick();
              setIsDeductionSheetOpen(true);
            }}
            aria-label={lang === 'ru' ? 'Листок дедукции' : 'Deduction Sheet'}
            className="h-12 min-w-[46px] px-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex flex-col items-center justify-center active:scale-95 transition-all shrink-0"
          >
            <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span className="text-[10px] font-bold leading-none mt-1">
              {lang === 'ru' ? 'Лист' : 'Notes'}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            sounds.playTokenClick();
            setIsConfirmEndGameOpen(true);
          }}
          aria-label={lang === 'ru' ? 'Перейти к финалу' : 'Finish Game'}
          className="h-12 min-w-[52px] px-2.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/60 text-rose-700 dark:text-rose-300 flex flex-col items-center justify-center active:scale-95 transition-all shrink-0"
        >
          <Flag className="w-4 h-4" />
          <span className="text-[10px] font-bold leading-none mt-1">
            {lang === 'ru' ? 'Финал' : 'End'}
          </span>
        </button>
      </div>

      {/* Anagram Ideas Bottom Sheet (keeps main tabletop 100% scroll-free!) */}
      <AnimatePresence>
        {isAnagramSheetOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsAnagramSheetOpen(false)}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border-t sm:border border-slate-200 dark:border-slate-800 p-4 pb-safe shadow-2xl"
            >
              <div className="w-10 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-3 sm:hidden" />
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>{t.anagramHelperTitle}</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAnagramSheetOpen(false)}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                {lang === 'ru'
                  ? `Из видимых сейчас букв (${visibleLettersForClues.join(' ')}) + джокер *:`
                  : `From visible letters (${visibleLettersForClues.join(' ')}) + wildcard *:`}
              </p>

              {clueSuggestions.length > 0 ? (
                <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto mb-3">
                  {clueSuggestions.map((word) => (
                    <button
                      key={word}
                      type="button"
                      onClick={() => {
                        setIsAnagramSheetOpen(false);
                        setIsClueSpellerOpen(true);
                      }}
                      className="h-11 px-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900/60 font-mono-tile font-bold text-sm text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors"
                    >
                      {word}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'ru'
                    ? 'Недостаточно сочетаний в словаре — попробуйте добавить джокер (*)'
                    : 'No quick matches found — try using the wildcard (*)'}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setIsAnagramSheetOpen(false);
                  setIsClueSpellerOpen(true);
                }}
                className="w-full h-11 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs"
              >
                {t.spellClueBtn}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <ClueSpellerModal
        isOpen={isClueSpellerOpen}
        round={gameState.round}
        lang={lang}
        players={gameState.players}
        nonPlayerStands={gameState.nonPlayerStands}
        flowerSetup={gameState.flowerSetup}
        bonusLetters={gameState.bonusLetters}
        activeViewerId={activeViewerId}
        onClueSubmitted={handleClueSubmitted}
        onClose={() => setIsClueSpellerOpen(false)}
      />

      <AdvanceLetterModal
        isOpen={advancePlayerTarget !== null}
        player={advancePlayerTarget}
        lang={lang}
        onConfirmAdvance={handleConfirmAdvance}
        onClose={() => setAdvancePlayerTarget(null)}
      />

      <ClueHistoryModal
        isOpen={isClueHistoryOpen}
        clues={gameState.clueHistory}
        lang={lang}
        onClose={() => setIsClueHistoryOpen(false)}
      />

      <DeductionSheetModal
        isOpen={isDeductionSheetOpen}
        players={gameState.players}
        activeViewerId={activeViewerId}
        clues={gameState.clueHistory}
        lang={lang}
        onUpdatePlayerGuess={handleUpdatePlayerGuess}
        onClose={() => setIsDeductionSheetOpen(false)}
      />

      <ConfirmModal
        isOpen={isConfirmEndGameOpen}
        title={lang === 'ru' ? 'Перейти к финалу?' : 'Finish & Score Game?'}
        message={
          lang === 'ru'
            ? 'Игра перейдёт к вводу отгаданных слов и подсчёту итоговых очков команды.'
            : 'Proceed to final word unscrambling and team score calculation.'
        }
        confirmText={lang === 'ru' ? 'К финалу' : 'Go to Final'}
        cancelText={lang === 'ru' ? 'Отмена' : 'Cancel'}
        variant="primary"
        onConfirm={() => {
          setIsConfirmEndGameOpen(false);
          onEndGame();
        }}
        onCancel={() => setIsConfirmEndGameOpen(false)}
      />
    </div>
  );
};
