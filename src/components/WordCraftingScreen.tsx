import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Sparkles, Wand2, ArrowRight, Check, Eye, Delete, X, Keyboard } from 'lucide-react';
import { Player, GameSettings } from '../types/game';
import { TRANSLATIONS } from '../data/translations';
import { findPossibleWords, isValidWord, isVowel } from '../data/words';
import { sounds } from '../utils/sound';

interface WordCraftingScreenProps {
  settings: GameSettings;
  players: Player[];
  activePlayerIndex: number;
  dealtHands: Record<string, string[]>;
  onWordConfirmed: (crafterIndex: number, targetPlayerId: string, word: string) => void;
  onAutoPickAllRemaining: () => void;
}

export const WordCraftingScreen: React.FC<WordCraftingScreenProps> = ({
  settings,
  players,
  activePlayerIndex,
  dealtHands,
  onWordConfirmed,
  onAutoPickAllRemaining
}) => {
  const lang = settings.language;
  const t = TRANSLATIONS[lang];
  const wordLength = settings.wordLength;

  const crafter = players[activePlayerIndex];
  const targetPlayer =
    players.find((p) => p.id === crafter.recipientId) ||
    players[(activePlayerIndex + 1) % players.length];

  const [curtainUnlocked, setCurtainUnlocked] = useState(false);
  const [chosenWord, setChosenWord] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
  const [showKeyboardInput, setShowKeyboardInput] = useState(false);

  const handLetters = dealtHands[crafter.id] || [];

  const suggestions = useMemo(() => {
    return findPossibleWords(handLetters, lang, wordLength, 12);
  }, [handLetters, lang, wordLength]);

  const handleSelectWord = (word: string) => {
    setChosenWord(word.toUpperCase());
    setErrorMessage('');
    setIsSuggestionsOpen(false);
    sounds.playTokenClick();
  };

  const handleBackspace = () => {
    if (!chosenWord) return;
    setChosenWord((prev) => prev.slice(0, -1));
    setErrorMessage('');
    sounds.playTokenClick();
  };

  const handleConfirm = () => {
    const clean = chosenWord.trim().toUpperCase();
    if (clean.length !== wordLength) {
      setErrorMessage(
        lang === 'ru'
          ? `Нужно ровно ${wordLength} букв`
          : `Must be exactly ${wordLength} letters`
      );
      return;
    }
    if (!isValidWord(clean, lang)) {
      setErrorMessage(
        lang === 'ru'
          ? 'Введите существующее слово'
          : 'Please enter a valid word'
      );
      return;
    }

    sounds.playClueSubmit();
    onWordConfirmed(activePlayerIndex, targetPlayer.id, clean);
    setCurtainUnlocked(false);
    setChosenWord('');
    setErrorMessage('');
    setShowKeyboardInput(false);
  };

  const handleRandomSuggestion = () => {
    if (suggestions.length > 0) {
      const pick = suggestions[Math.floor(Math.random() * suggestions.length)];
      setChosenWord(pick);
      setErrorMessage('');
      sounds.playTokenClick();
    }
  };

  // Sub-screen A: Privacy Curtain (Full height, zero scroll)
  if (!curtainUnlocked) {
    return (
      <div className="h-full w-full max-w-md mx-auto px-4 py-6 pb-safe flex flex-col justify-between text-center overflow-hidden">
        <div className="shrink-0 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          {lang === 'ru' ? 'Подготовка слов' : 'Word Crafting'} · {activePlayerIndex + 1}/{players.length}
        </div>

        <motion.div
          key={`curtain-${crafter.id}`}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.22 }}
          className="flex-1 flex flex-col items-center justify-center"
        >
          <div className="w-18 h-18 rounded-3xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 flex items-center justify-center mb-5 shadow-sm">
            <Shield className="w-9 h-9" />
          </div>

          <div className="text-xs font-bold text-rose-600 dark:text-rose-400 mb-1">
            {t.passDevice}
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 mb-2 text-balance">
            {t.passPhoneTo} <span className="text-rose-600 dark:text-rose-400">{crafter.name}</span>
          </h1>

          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xs leading-snug">
            {t.crafterShieldPrompt
              .replace('%length%', String(wordLength))
              .replace(/%target%/g, targetPlayer.name)}
          </p>
        </motion.div>

        <div className="shrink-0 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              sounds.playCardFlip();
              setCurtainUnlocked(true);
            }}
            className="w-full h-13 px-6 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 font-bold text-sm shadow-md flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
          >
            <Eye className="w-4 h-4" />
            <span className="truncate">{t.iAmCrafterUnlock.replace('%name%', crafter.name)}</span>
          </button>

          <button
            type="button"
            onClick={onAutoPickAllRemaining}
            className="w-full h-10 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 flex items-center justify-center gap-1.5 transition-colors"
          >
            <Wand2 className="w-3.5 h-3.5 text-amber-500" />
            <span>{t.speedUpNotice}</span>
          </button>
        </div>
      </div>
    );
  }

  // Sub-screen B: Active Drafting Screen (Zero vertical scroll, suggestions in sheet)
  return (
    <div className="h-full w-full max-w-lg lg:max-w-2xl mx-auto px-3 sm:px-5 pt-2 pb-safe flex flex-col justify-between gap-2 overflow-hidden">
      {/* Compact Header */}
      <div className="shrink-0 flex items-center justify-between gap-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2">
        <div className="min-w-0">
          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {crafter.name} → <strong className="text-rose-600 dark:text-rose-400">{targetPlayer.name}</strong>
          </div>
          <div className="text-[11px] text-slate-400 tabular-nums">
            {wordLength} {t.lettersUnit} · {activePlayerIndex + 1}/{players.length}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {suggestions.length > 0 && (
            <button
              type="button"
              onClick={() => {
                sounds.playTokenClick();
                setIsSuggestionsOpen(true);
              }}
              className="h-9 px-3 rounded-lg bg-amber-100 hover:bg-amber-200/80 dark:bg-amber-950/60 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-300 text-xs font-bold flex items-center gap-1 active:scale-95 transition-all whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{lang === 'ru' ? 'Варианты' : 'Ideas'} ({suggestions.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              sounds.playTokenClick();
              setShowKeyboardInput((v) => !v);
            }}
            aria-label="Keyboard input"
            className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors ${
              showKeyboardInput
                ? 'border-rose-500 bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400'
                : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Keyboard className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chosen Word Display Tiles */}
      <div className="shrink-0 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3 text-center">
        <div className="flex items-center justify-center gap-1.5">
          {Array.from({ length: wordLength }).map((_, idx) => {
            const letter = chosenWord[idx] || '';
            return (
              <motion.button
                key={idx}
                type="button"
                layout
                whileTap={{ scale: 0.92 }}
                onClick={() => {
                  if (letter) {
                    setChosenWord((prev) => prev.slice(0, idx) + prev.slice(idx + 1));
                    sounds.playTokenClick();
                  }
                }}
                className={`flex-1 max-w-[48px] h-13 rounded-xl border-2 flex items-center justify-center font-mono-tile font-extrabold text-xl transition-colors ${
                  letter
                    ? 'border-rose-600 bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                    : 'border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-400'
                }`}
              >
                {letter}
              </motion.button>
            );
          })}

          <button
            type="button"
            onClick={handleBackspace}
            disabled={!chosenWord}
            aria-label="Backspace"
            className="w-11 h-13 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 active:scale-95 transition-all"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>

        {showKeyboardInput && (
          <input
            type="text"
            autoFocus
            value={chosenWord}
            onChange={(e) => {
              setChosenWord(e.target.value.toUpperCase().slice(0, wordLength));
              setErrorMessage('');
            }}
            placeholder={t.orKeyboardInput}
            className="mt-2.5 w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-mono-tile font-bold uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-rose-500"
            maxLength={wordLength}
          />
        )}

        {errorMessage && (
          <div className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
            {errorMessage}
          </div>
        )}
      </div>

      {/* Balanced Dealt Hand Cards Grid (Fits 14 cards in 2 crisp rows of 7) */}
      <div className="flex-1 min-h-0 flex flex-col justify-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-3">
        <div className="flex items-center justify-between mb-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {lang === 'ru' ? 'Ваши буквы' : 'Your letters'}
          </span>
          <span className="tabular-nums">
            {handLetters.filter((c) => isVowel(c, lang)).length} {lang === 'ru' ? 'гл.' : 'vow.'}
            <span aria-hidden="true" className="mx-1">·</span>
            {handLetters.filter((c) => !isVowel(c, lang)).length} {lang === 'ru' ? 'согл.' : 'cons.'}
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {handLetters.map((card, idx) => {
            const vowel = isVowel(card, lang);
            return (
              <motion.button
                key={idx}
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  if (chosenWord.length < wordLength) {
                    setChosenWord((prev) => prev + card);
                    setErrorMessage('');
                    sounds.playTokenClick();
                  }
                }}
                className={`h-12 sm:h-14 rounded-xl border flex items-center justify-center font-mono-tile font-extrabold text-base sm:text-lg shadow-2xs transition-colors ${
                  vowel
                    ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 dark:bg-rose-950/40 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700 text-slate-900 dark:text-slate-100'
                }`}
              >
                {card}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Bottom Thumb-Zone Actions */}
      <div className="shrink-0 flex items-center gap-2">
        <button
          type="button"
          onClick={handleRandomSuggestion}
          disabled={suggestions.length === 0}
          className="h-12 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-all shrink-0 whitespace-nowrap"
        >
          <Wand2 className="w-4 h-4 text-amber-500" />
          <span>{lang === 'ru' ? 'Случайно' : 'Random'}</span>
        </button>

        <button
          type="button"
          onClick={handleConfirm}
          disabled={chosenWord.length !== wordLength}
          className="flex-1 h-12 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none text-white font-bold text-sm shadow-md shadow-rose-600/20 flex items-center justify-center gap-2 transition-all whitespace-nowrap"
        >
          <span>{t.confirmWord}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Dictionary Suggestions Bottom Sheet */}
      <AnimatePresence>
        {isSuggestionsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSuggestionsOpen(false)}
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
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>{t.suggestedWords}</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setIsSuggestionsOpen(false)}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-64 overflow-y-auto">
                {suggestions.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => handleSelectWord(w)}
                    className={`h-11 px-3 rounded-xl font-mono-tile font-bold text-sm flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                      chosenWord === w
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-amber-100 dark:hover:bg-amber-950/50'
                    }`}
                  >
                    <span>{w}</span>
                    {chosenWord === w && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
