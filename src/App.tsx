import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { GameState, Language } from './types/game';
import {
  createDefaultSettings,
  createInitialState,
  autoGenerateWordsForPlayers,
  scrambleLetters
} from './utils/gameLogic';
import {
  loadGameState,
  saveGameState,
  clearGameState,
  isContinuableGame,
  getSavedTheme,
  saveTheme,
  getSavedLang,
  saveLang,
  getSavedWakeLock
} from './utils/storage';
import { dealBalancedHand } from './data/words';
import { sounds } from './utils/sound';
import { useWakeLock } from './hooks/useWakeLock';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { Navbar } from './components/Navbar';
import { HomeScreen } from './components/HomeScreen';
import { PlayerSetupScreen } from './components/PlayerSetupScreen';
import { DifficultySetupScreen } from './components/DifficultySetupScreen';
import { WordCraftingScreen } from './components/WordCraftingScreen';
import { ScrambleSheetScreen } from './components/ScrambleSheetScreen';
import { TablePlayScreen } from './components/TablePlayScreen';
import { EndGameScreen } from './components/EndGameScreen';
import { RulesModal } from './components/RulesModal';
import { ImprovementsModal } from './components/ImprovementsModal';
import { ExitMenuModal } from './components/ExitMenuModal';
import { IosInstallGuideModal } from './components/IosInstallGuideModal';
import { ConfirmModal } from './components/ConfirmModal';

function createFreshState(lang: Language): GameState {
  const settings = createDefaultSettings(lang);
  settings.keepScreenAwake = getSavedWakeLock();
  const defaultPlayers =
    lang === 'ru'
      ? ['Алексей', 'Мария', 'Дмитрий', 'Анна']
      : ['Alice', 'Bob', 'Charlie', 'Diana'];
  const initial = createInitialState(defaultPlayers, settings);
  initial.phase = 'SETUP_PLAYERS';
  return initial;
}

export default function App() {
  // Theme state & iPhone status bar theme-color sync
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getSavedTheme());

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    saveTheme(theme);

    const metaTheme = document.getElementById('theme-color-meta');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#0f172a' : '#f8fafc');
    }
  }, [theme]);

  const handleSetTheme = (nextTheme: 'light' | 'dark') => {
    setTheme(nextTheme);
    sounds.playTokenClick();
  };

  // Load saved game or initialize fresh state
  const [gameState, setGameState] = useState<GameState>(() => {
    const saved = loadGameState();
    if (saved) return saved;
    return createFreshState(getSavedLang());
  });

  // Home screen visibility: start on Home unless returning immediately from safe reinstall into an active game
  const [showHome, setShowHome] = useState<boolean>(() => {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('reinstalled')) {
        const saved = loadGameState();
        url.searchParams.delete('reinstalled');
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
        if (isContinuableGame(saved)) {
          return false;
        }
      }
    } catch {
      // ignore URL parsing errors
    }
    return true;
  });

  const canContinue = isContinuableGame(gameState);
  const lang = gameState.settings.language;

  // Hooks: Wake Lock, PWA Install/Reinstall, Online Status
  const { isSupported: wakeLockSupported, isActive: wakeLockActive } = useWakeLock(
    Boolean(gameState.settings.keepScreenAwake)
  );
  const {
    isInstallable,
    isInstalled,
    isIOS,
    isReinstalling,
    install,
    reinstallPreservingSave
  } = usePWAInstall();
  const isOnline = useOnlineStatus();

  // Sync sound preference
  useEffect(() => {
    sounds.enabled = Boolean(gameState.settings.soundEnabled);
  }, [gameState.settings.soundEnabled]);

  // Persist game state on every update & before page unload/hide
  useEffect(() => {
    if (isContinuableGame(gameState)) {
      saveGameState(gameState);
    }
  }, [gameState]);

  useEffect(() => {
    const flushSave = () => {
      if (isContinuableGame(gameState)) {
        saveGameState(gameState);
      }
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      flushSave();
      // Guard against accidental page reload while actively inside a match
      if (!showHome && isContinuableGame(gameState) && !isReinstalling) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushSave();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('pagehide', flushSave);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('pagehide', flushSave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [gameState, showHome, isReinstalling]);

  // Modals state
  const [isExitMenuOpen, setIsExitMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [isIosInstallOpen, setIsIosInstallOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'delete' | 'new_game' | 'reinstall' | null>(null);

  // Dealt letter hands for Word Crafting (regenerated automatically if restored from localStorage mid-crafting)
  const [dealtHands, setDealtHands] = useState<Record<string, string[]>>({});

  const effectiveDealtHands = useMemo(() => {
    if (gameState.phase !== 'WORD_CRAFTING') return dealtHands;
    const missingAny = gameState.players.some((p) => !dealtHands[p.id] || dealtHands[p.id].length === 0);
    if (!missingAny) return dealtHands;
    const generated: Record<string, string[]> = { ...dealtHands };
    for (const p of gameState.players) {
      if (!generated[p.id] || generated[p.id].length === 0) {
        generated[p.id] = dealBalancedHand(gameState.settings.language, gameState.settings.wordLength, 14);
      }
    }
    return generated;
  }, [dealtHands, gameState.phase, gameState.players, gameState.settings.language, gameState.settings.wordLength]);

  // Language toggle in Navbar
  const toggleLanguage = useCallback(() => {
    const nextLang: Language = gameState.settings.language === 'ru' ? 'en' : 'ru';
    saveLang(nextLang);
    sounds.playTokenClick();
    setGameState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        language: nextLang
      }
    }));
  }, [gameState.settings.language]);

  // PWA Install Trigger (handles Chromium prompt + iOS Safari guide)
  const handleTriggerInstall = useCallback(async () => {
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      setIsSettingsOpen(false);
      setIsIosInstallOpen(true);
    }
  }, [isInstallable, isIOS, install]);

  // Start New Game flow
  const startFreshSetup = useCallback(() => {
    clearGameState();
    setDealtHands({});
    const fresh = createFreshState(lang);
    setGameState(fresh);
    setShowHome(false);
    setIsExitMenuOpen(false);
    setConfirmAction(null);
  }, [lang]);

  const handleRequestStartNewGame = useCallback(() => {
    setIsExitMenuOpen(false);
    if (canContinue) {
      setConfirmAction('new_game');
    } else {
      startFreshSetup();
    }
  }, [canContinue, startFreshSetup]);

  const handleContinueGame = useCallback(() => {
    setShowHome(false);
  }, []);

  const handleRequestDeleteSavedGame = useCallback(() => {
    setIsExitMenuOpen(false);
    setConfirmAction('delete');
  }, []);

  const handleExecuteDeleteSavedGame = useCallback(() => {
    clearGameState();
    setDealtHands({});
    setGameState(createFreshState(lang));
    setShowHome(true);
    setConfirmAction(null);
  }, [lang]);

  const handleGoHome = useCallback(() => {
    if (isContinuableGame(gameState)) {
      saveGameState(gameState);
    }
    setIsExitMenuOpen(false);
    setShowHome(true);
  }, [gameState]);

  // Phase 1 -> Phase 2: Player names confirmed
  const handlePlayersProceed = (playerNames: string[]) => {
    setGameState((prev) => {
      const state = createInitialState(playerNames, prev.settings);
      state.phase = 'SETUP_DIFFICULTY';
      return state;
    });
  };

  // Phase 2 -> Phase 3 or 4: Word Crafting or Fast Auto-Start
  const handleDifficultyProceed = () => {
    if (gameState.settings.creationMode === 'quick_auto') {
      const playersWithWords = autoGenerateWordsForPlayers(
        gameState.players,
        gameState.settings.wordLength,
        gameState.settings.language
      );
      setGameState((prev) => ({
        ...prev,
        players: playersWithWords,
        activeScramblePlayerIndex: 0,
        phase: 'SCRAMBLE_SHEET'
      }));
    } else {
      const hands: Record<string, string[]> = {};
      for (const p of gameState.players) {
        hands[p.id] = dealBalancedHand(gameState.settings.language, gameState.settings.wordLength, 14);
      }
      setDealtHands(hands);

      setGameState((prev) => ({
        ...prev,
        activeCraftingPlayerIndex: 0,
        phase: 'WORD_CRAFTING'
      }));
    }
  };

  // Phase 3: Player confirms crafted word
  const handleWordConfirmed = (crafterIndex: number, targetPlayerId: string, word: string) => {
    const scrambled = scrambleLetters(word);

    setGameState((prev) => {
      const updatedPlayers = prev.players.map((p) => {
        if (p.id === targetPlayerId) {
          return {
            ...p,
            originalWord: word,
            scrambledLetters: scrambled,
            guesses: Array(prev.settings.wordLength).fill('')
          };
        }
        return p;
      });

      const nextCraftIndex = crafterIndex + 1;
      if (nextCraftIndex < prev.players.length) {
        return {
          ...prev,
          players: updatedPlayers,
          activeCraftingPlayerIndex: nextCraftIndex
        };
      }
      return {
        ...prev,
        players: updatedPlayers,
        activeScramblePlayerIndex: 0,
        phase: 'SCRAMBLE_SHEET'
      };
    });
  };

  // Phase 3 Shortcut: Auto-generate remaining words
  const handleAutoPickAllRemaining = () => {
    const playersWithWords = autoGenerateWordsForPlayers(
      gameState.players,
      gameState.settings.wordLength,
      gameState.settings.language
    );
    sounds.playClueSubmit();
    setGameState((prev) => ({
      ...prev,
      players: playersWithWords,
      activeScramblePlayerIndex: 0,
      phase: 'SCRAMBLE_SHEET'
    }));
  };

  // Phase 4: Next player in Scramble/Record phase
  const handleNextPlayerScramble = (nextIndex: number) => {
    setGameState((prev) => ({
      ...prev,
      activeScramblePlayerIndex: nextIndex
    }));
  };

  // Phase 4 -> Phase 5: Table Play
  const handleAllScramblesReady = () => {
    setGameState((prev) => ({
      ...prev,
      phase: 'TABLE_PLAY',
      round: 1,
      activeViewerId: prev.players[0]?.id || 'all'
    }));
  };

  // Phase 5 -> Phase 6: End Game
  const handleEndGame = () => {
    setGameState((prev) => ({
      ...prev,
      phase: 'ENDGAME_UNSCRAMBLE'
    }));
  };

  // Screen transition key
  const screenKey = showHome ? 'HOME' : gameState.phase;

  // Confirm modal copy
  const confirmCopy = useMemo(() => {
    if (confirmAction === 'delete') {
      return {
        title: lang === 'ru' ? 'Удалить сохранённую игру?' : 'Delete Saved Game?',
        message:
          lang === 'ru'
            ? 'Прогресс текущей партии будет удалён с этого устройства. Другие приложения и их данные не будут затронуты.'
            : 'The saved match progress will be removed from this device. Other apps and data will not be affected.',
        confirmText: lang === 'ru' ? 'Удалить партию' : 'Delete Game',
        variant: 'danger' as const
      };
    }
    if (confirmAction === 'new_game') {
      return {
        title: lang === 'ru' ? 'Начать новую партию?' : 'Start a New Game?',
        message:
          lang === 'ru'
            ? 'Незавершённая сохранённая партия будет заменена новой настройкой игроков.'
            : 'Your unfinished saved match will be replaced by a fresh player setup.',
        confirmText: lang === 'ru' ? 'Начать заново' : 'Start Fresh',
        variant: 'warning' as const
      };
    }
    return {
      title: lang === 'ru' ? 'Переустановить приложение?' : 'Reinstall App?',
      message:
        lang === 'ru'
          ? 'Офлайн-кэш этой игры будет обновлён и страница перезагрузится. Ваша текущая партия сохранится, а другие проекты на GitHub Pages не пострадают.'
          : 'This app’s offline cache will be refreshed and reloaded. Your saved match stays safe, and other GitHub Pages apps are untouched.',
      confirmText: lang === 'ru' ? 'Переустановить' : 'Reinstall Now',
      variant: 'primary' as const
    };
  }, [confirmAction, lang]);

  return (
    <div className="h-[100dvh] w-full flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors select-none">
      {/* Streamlined Top Bar: Logo (Exit Modal) + Language + Settings ONLY */}
      <Navbar
        lang={lang}
        isHome={showHome}
        onLogoClick={() => {
          sounds.playTokenClick();
          setIsExitMenuOpen(true);
        }}
        onToggleLanguage={toggleLanguage}
        onOpenSettings={() => {
          sounds.playTokenClick();
          setIsSettingsOpen(true);
        }}
      />

      {/* Main Sequential Zero-Scroll Screen Viewport */}
      <main className="flex-1 min-h-0 relative overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={screenKey}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="h-full w-full"
          >
            {showHome ? (
              <HomeScreen
                lang={lang}
                savedGame={canContinue ? gameState : null}
                canContinue={canContinue}
                canInstallPWA={isInstallable}
                isIOS={isIOS}
                isInstalled={isInstalled}
                onStartNewGame={handleRequestStartNewGame}
                onContinueGame={handleContinueGame}
                onDeleteSavedGame={handleRequestDeleteSavedGame}
                onOpenRules={() => setIsRulesOpen(true)}
                onTriggerInstall={handleTriggerInstall}
              />
            ) : (
              <>
                {gameState.phase === 'SETUP_PLAYERS' && (
                  <PlayerSetupScreen
                    settings={gameState.settings}
                    initialNames={gameState.players.map((p) => p.name)}
                    onBack={() => setShowHome(true)}
                    onProceed={handlePlayersProceed}
                  />
                )}

                {gameState.phase === 'SETUP_DIFFICULTY' && (
                  <DifficultySetupScreen
                    settings={gameState.settings}
                    playerCount={gameState.players.length}
                    onUpdateSettings={(newSettings) => {
                      setGameState((prev) => ({
                        ...prev,
                        settings: { ...prev.settings, ...newSettings }
                      }));
                    }}
                    onBack={() => {
                      setGameState((prev) => ({
                        ...prev,
                        phase: 'SETUP_PLAYERS'
                      }));
                    }}
                    onProceed={handleDifficultyProceed}
                  />
                )}

                {gameState.phase === 'WORD_CRAFTING' && (
                  <WordCraftingScreen
                    settings={gameState.settings}
                    players={gameState.players}
                    activePlayerIndex={gameState.activeCraftingPlayerIndex}
                    dealtHands={effectiveDealtHands}
                    onWordConfirmed={handleWordConfirmed}
                    onAutoPickAllRemaining={handleAutoPickAllRemaining}
                  />
                )}

                {gameState.phase === 'SCRAMBLE_SHEET' && (
                  <ScrambleSheetScreen
                    settings={gameState.settings}
                    players={gameState.players}
                    activePlayerIndex={gameState.activeScramblePlayerIndex}
                    onNextPlayerScramble={handleNextPlayerScramble}
                    onAllScramblesReady={handleAllScramblesReady}
                  />
                )}

                {gameState.phase === 'TABLE_PLAY' && (
                  <TablePlayScreen
                    gameState={gameState}
                    onUpdateGameState={setGameState}
                    onEndGame={handleEndGame}
                    onOpenRules={() => setIsRulesOpen(true)}
                  />
                )}

                {gameState.phase === 'ENDGAME_UNSCRAMBLE' && (
                  <EndGameScreen
                    gameState={gameState}
                    onUpdateGameState={setGameState}
                    onGoHome={handleGoHome}
                    onRestartGame={handleRequestStartNewGame}
                  />
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Exit / Quick Menu Modal (via Brand Logo) */}
      <ExitMenuModal
        isOpen={isExitMenuOpen}
        lang={lang}
        isHome={showHome}
        canContinue={canContinue}
        onClose={() => setIsExitMenuOpen(false)}
        onGoHome={handleGoHome}
        onStartNewGame={handleRequestStartNewGame}
        onDeleteSavedGame={handleRequestDeleteSavedGame}
        onOpenRules={() => {
          setIsExitMenuOpen(false);
          setIsRulesOpen(true);
        }}
      />

      {/* Unified Settings Modal (Theme, Wake Lock, Offline Install, Safe Reinstall, Helpers) */}
      <ImprovementsModal
        isOpen={isSettingsOpen}
        theme={theme}
        settings={gameState.settings}
        gameState={gameState}
        wakeLockSupported={wakeLockSupported}
        wakeLockActive={wakeLockActive}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        isOnline={isOnline}
        isReinstalling={isReinstalling}
        onToggleTheme={handleSetTheme}
        onUpdateSettings={(newSettings) => {
          setGameState((prev) => ({
            ...prev,
            settings: { ...prev.settings, ...newSettings }
          }));
        }}
        onImportState={(newState) => {
          setGameState(newState);
          saveGameState(newState);
          setShowHome(false);
        }}
        onTriggerInstall={handleTriggerInstall}
        onRequestReinstall={() => {
          setIsSettingsOpen(false);
          setConfirmAction('reinstall');
        }}
        onOpenRules={() => {
          setIsSettingsOpen(false);
          setIsRulesOpen(true);
        }}
        onClose={() => setIsSettingsOpen(false)}
      />

      {/* iOS Safari Add-to-Home-Screen Guide */}
      <IosInstallGuideModal
        isOpen={isIosInstallOpen}
        lang={lang}
        onClose={() => setIsIosInstallOpen(false)}
      />

      {/* Universal Rules Handbook Modal */}
      <RulesModal
        isOpen={isRulesOpen}
        lang={lang}
        onClose={() => setIsRulesOpen(false)}
      />

      {/* Confirmation Modal (Delete Save / Start New / Safe Reinstall) */}
      <ConfirmModal
        isOpen={confirmAction !== null}
        title={confirmCopy.title}
        message={confirmCopy.message}
        confirmText={confirmCopy.confirmText}
        cancelText={lang === 'ru' ? 'Отмена' : 'Cancel'}
        variant={confirmCopy.variant}
        onConfirm={() => {
          if (confirmAction === 'delete') {
            handleExecuteDeleteSavedGame();
          } else if (confirmAction === 'new_game') {
            startFreshSetup();
          } else if (confirmAction === 'reinstall') {
            setConfirmAction(null);
            reinstallPreservingSave(gameState);
          }
        }}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
