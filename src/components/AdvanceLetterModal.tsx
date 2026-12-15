import React, { useState } from 'react';
import { X, EyeOff, Eye, Check, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { Player, Language } from '../types/game';
import { TRANSLATIONS } from '../data/translations';
import { sounds } from '../utils/sound';

interface AdvanceLetterModalProps {
  isOpen: boolean;
  player: Player | null;
  lang: Language;
  onConfirmAdvance: (playerId: string, recordedGuess: string) => void;
  onClose: () => void;
}

export const AdvanceLetterModal: React.FC<AdvanceLetterModalProps> = ({
  isOpen,
  player,
  lang,
  onConfirmAdvance,
  onClose
}) => {
  if (!isOpen || !player) return null;

  const t = TRANSLATIONS[lang];
  const [unlocked, setUnlocked] = useState(false);
  const [guessLetter, setGuessLetter] = useState('');

  const currentIdx = player.currentLetterIndex;
  const currentLetter = player.scrambledLetters[currentIdx] || '';
  const nextIdx = currentIdx + 1;
  const hasNextCard = nextIdx < player.scrambledLetters.length;
  const nextLetter = hasNextCard ? player.scrambledLetters[nextIdx] : null;

  const handleApply = () => {
    sounds.playCardFlip();
    onConfirmAdvance(player.id, guessLetter.toUpperCase());
    setUnlocked(false);
    setGuessLetter('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xl w-full max-w-md overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: player.color }}
            />
            <h2 className="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
              {player.name} · {t.advanceLetter}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {!unlocked ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 mx-auto flex items-center justify-center shadow-xs">
              <EyeOff className="w-7 h-7" />
            </div>

            <div className="text-xs uppercase font-bold tracking-widest text-amber-600 dark:text-amber-400">
              {t.blindShieldTitle}
            </div>

            <h3 className="text-xl font-bold text-stone-900 dark:text-stone-100">
              {t.playerMustNotLookTitle.replace('%name%', player.name)}
            </h3>

            <p className="text-xs text-stone-600 dark:text-stone-400">
              {t.helperPrivacyDesc}
            </p>

            <button
              type="button"
              onClick={() => {
                sounds.playTokenClick();
                setUnlocked(true);
              }}
              className="w-full py-3.5 px-5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md flex items-center justify-center gap-2 transition-all min-h-[44px]"
            >
              <Eye className="w-4 h-4" />
              <span>{t.helperPrivacyNotice.replace('%name%', player.name)}</span>
            </button>
          </div>
        ) : (
          <div className="p-5 space-y-4">
            {/* Old card guessed */}
            <div className="p-3 bg-stone-50 dark:bg-stone-800/60 rounded-xl border border-stone-200/80 dark:border-stone-700/80">
              <div className="text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-1">
                {t.advanceGuessedCard.replace('%idx%', String(currentIdx + 1))}
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-stone-600 dark:text-stone-300">
                    {t.advanceRealLetterWas} <strong className="text-rose-600 dark:text-rose-400 font-mono text-base">{currentLetter}</strong>
                  </div>
                  <div className="text-[11px] text-stone-400">
                    {t.advancePlayerTurnsCard.replace('%idx%', String(currentIdx + 1))}
                  </div>
                </div>
              </div>

              {/* Optional guess record */}
              <div className="mt-3 pt-3 border-t border-stone-200 dark:border-stone-700/60">
                <label className="block text-[11px] font-semibold text-stone-700 dark:text-stone-300 mb-1">
                  {t.advanceOptionalGuessNote.replace('%name%', player.name)}
                </label>
                <input
                  type="text"
                  value={guessLetter}
                  onChange={(e) => setGuessLetter(e.target.value.toUpperCase().slice(0, 1))}
                  placeholder={currentLetter}
                  className="w-16 px-3 py-1.5 text-center font-bold text-sm bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-lg text-stone-900 dark:text-stone-100 uppercase"
                  maxLength={1}
                />
              </div>
            </div>

            {/* Next card reveal */}
            {hasNextCard ? (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-900/50 text-center space-y-2">
                <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                  {t.advanceNewLetterOnStand
                    .replace('%idx%', String(nextIdx + 1))
                    .replace('%total%', String(player.scrambledLetters.length))}
                </div>
                <div className="w-16 h-20 rounded-2xl bg-white dark:bg-stone-800 border-2 border-emerald-500 flex items-center justify-center font-black text-4xl text-stone-900 dark:text-stone-100 mx-auto shadow-sm">
                  {nextLetter}
                </div>
                <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                  {t.advanceHelperConfirmText}
                </div>
              </div>
            ) : (
              <div className="p-4 bg-purple-50 dark:bg-purple-950/30 rounded-xl border border-purple-200 dark:border-purple-900/50 text-center space-y-2">
                <Sparkles className="w-6 h-6 text-purple-600 mx-auto" />
                <div className="text-sm font-bold text-purple-900 dark:text-purple-200">
                  {t.advanceAllFinishedTitle.replace('%total%', String(player.scrambledLetters.length))}
                </div>
                <div className="text-xs text-purple-700 dark:text-purple-300">
                  {t.advanceAllFinishedDesc.replace('%name%', player.name)}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleApply}
              className="w-full py-3.5 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md shadow-rose-600/20 flex items-center justify-center gap-2 transition-all min-h-[44px]"
            >
              <Check className="w-4 h-4" />
              <span>{t.advanceConfirmBtn}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
