import React, { useState } from 'react';
import { X, FileText, Check, Eraser } from 'lucide-react';
import { Player, ClueRecord, Language } from '../types/game';
import { TRANSLATIONS } from '../data/translations';
import { sounds } from '../utils/sound';

interface DeductionSheetModalProps {
  isOpen: boolean;
  players: Player[];
  activeViewerId: string | 'all';
  clues: ClueRecord[];
  lang: Language;
  onUpdatePlayerGuess: (playerId: string, cardIndex: number, guess: string) => void;
  onClose: () => void;
}

export const DeductionSheetModal: React.FC<DeductionSheetModalProps> = ({
  isOpen,
  players,
  activeViewerId,
  clues,
  lang,
  onUpdatePlayerGuess,
  onClose
}) => {
  if (!isOpen) return null;

  const t = TRANSLATIONS[lang];
  const initialPlayer = players.find(p => p.id === activeViewerId) || players[0];
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(initialPlayer.id);

  // Alphabet elimination state stored in component (could also persist)
  const [eliminatedLetters, setEliminatedLetters] = useState<Record<string, boolean>>({});

  const activePlayer = players.find(p => p.id === selectedPlayerId) || players[0];

  const ruAlphabet = 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'.split('');
  const enAlphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const alphabet = lang === 'ru' ? ruAlphabet : enAlphabet;

  const handleToggleLetter = (char: string) => {
    setEliminatedLetters(prev => ({
      ...prev,
      [char]: !prev[char]
    }));
    sounds.playTokenClick();
  };

  const handleResetAlphabet = () => {
    setEliminatedLetters({});
    sounds.playTokenClick();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
              {t.digitalSheetTitle}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Player Switcher */}
        <div className="flex px-4 py-2 bg-stone-50 dark:bg-stone-800/40 border-b border-stone-200 dark:border-stone-800 overflow-x-auto gap-2">
          {players.map(p => (
            <button
              key={p.id}
              onClick={() => {
                setSelectedPlayerId(p.id);
                sounds.playTokenClick();
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap min-h-[36px] flex items-center gap-1.5 ${
                p.id === selectedPlayerId
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700'
              }`}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.id === selectedPlayerId ? '#fff' : p.color }} />
              <span>{p.name}</span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {/* Alphabet Strikeout Grid */}
          <div className="bg-stone-50 dark:bg-stone-800/60 rounded-2xl p-4 border border-stone-200/80 dark:border-stone-700/80">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                {t.alphabetElimination}
              </span>
              <button
                type="button"
                onClick={handleResetAlphabet}
                className="text-[11px] font-semibold text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 flex items-center gap-1"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>{t.resetStrikes}</span>
              </button>
            </div>

            <div className="grid grid-cols-8 sm:grid-cols-11 gap-1.5">
              {alphabet.map(letter => {
                const isCrossed = Boolean(eliminatedLetters[letter]);
                return (
                  <button
                    key={letter}
                    type="button"
                    onClick={() => handleToggleLetter(letter)}
                    className={`h-9 rounded-lg font-bold text-xs sm:text-sm transition-all flex items-center justify-center relative ${
                      isCrossed
                        ? 'bg-stone-200 dark:bg-stone-800 text-stone-400 line-through opacity-50'
                        : 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 hover:bg-blue-50 dark:hover:bg-blue-950/40 border border-stone-200 dark:border-stone-600 shadow-xs'
                    }`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>
            <div className="text-[10px] text-stone-400 dark:text-stone-500 mt-2">
              {t.tapToEliminateHint}
            </div>
          </div>

          {/* Cards Guesses & Deductions */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 mb-2">
              {t.myGuessesForThisCard}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activePlayer.scrambledLetters.map((_, idx) => {
                const currentGuess = activePlayer.guesses[idx] || '';
                const isCurrentActive = idx === activePlayer.currentLetterIndex;
                const isPast = idx < activePlayer.currentLetterIndex;

                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border transition-all ${
                      isCurrentActive
                        ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20 ring-1 ring-blue-500'
                        : isPast
                        ? 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/40 opacity-80'
                        : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-800'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-stone-800 dark:text-stone-200">
                        {t.letterCardHeader}{idx + 1}
                      </span>
                      <span className="text-[10px] font-semibold text-stone-400">
                        {isCurrentActive
                          ? (lang === 'ru' ? '★ Сейчас на подставке' : '★ In stand')
                          : isPast
                          ? (lang === 'ru' ? 'Пройдена' : 'Completed')
                          : (lang === 'ru' ? 'Закрыта в ряду' : 'Face down')}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={currentGuess}
                        onChange={(e) => onUpdatePlayerGuess(activePlayer.id, idx, e.target.value.toUpperCase())}
                        placeholder={lang === 'ru' ? 'Ваша догадка...' : 'Your guess...'}
                        className="flex-1 px-3 py-1.5 text-xs font-bold bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-lg text-stone-900 dark:text-stone-100 placeholder-stone-400 uppercase tracking-wider"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-stone-50 dark:bg-stone-900/80 border-t border-stone-200 dark:border-stone-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-5 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 font-semibold text-xs hover:bg-stone-800 dark:hover:bg-white transition-colors"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
