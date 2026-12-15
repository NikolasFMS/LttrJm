import React from 'react';
import { X, History, Sparkles } from 'lucide-react';
import { ClueRecord, Language } from '../types/game';
import { TRANSLATIONS } from '../data/translations';

interface ClueHistoryModalProps {
  isOpen: boolean;
  clues: ClueRecord[];
  lang: Language;
  onClose: () => void;
}

export const ClueHistoryModal: React.FC<ClueHistoryModalProps> = ({
  isOpen,
  clues,
  lang,
  onClose
}) => {
  if (!isOpen) return null;

  const t = TRANSLATIONS[lang];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xl w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
              {t.clueHistoryTitle} ({clues.length})
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content list */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-3">
          {clues.length === 0 ? (
            <div className="text-center py-8 text-stone-400 text-xs">
              {t.noCluesYet}
            </div>
          ) : (
            clues.map((clue, idx) => (
              <div
                key={clue.id || idx}
                className="p-3.5 bg-stone-50 dark:bg-stone-800/60 rounded-2xl border border-stone-200/80 dark:border-stone-700/80 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 text-xs font-bold flex items-center justify-center">
                      #{idx + 1}
                    </span>
                    <span className="text-xs font-bold text-stone-900 dark:text-stone-100">
                      {t.round} {clue.round} · {clue.clueGiverName}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      clue.tokenType === 'red'
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    }`}
                  >
                    {clue.tokenType === 'red' ? (lang === 'ru' ? 'Красный жетон' : 'Red token') : (lang === 'ru' ? 'Зелёный жетон' : 'Green token')}
                  </span>
                </div>

                {/* Spelled Word with tokens */}
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  {clue.letters.map((token, tIdx) => (
                    <div
                      key={tIdx}
                      className="px-2 py-1 rounded-lg bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 flex items-center gap-1 text-xs"
                    >
                      <span className="w-4 h-4 rounded-full bg-amber-500 text-stone-900 text-[9px] font-black flex items-center justify-center">
                        {token.tokenNumber}
                      </span>
                      <span className="font-mono font-bold text-stone-900 dark:text-stone-100">
                        {token.letter}
                      </span>
                      <span className="text-[9px] text-stone-400">
                        ({token.displayName})
                      </span>
                    </div>
                  ))}
                </div>

                <div className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                  {t.clueWordLabel} <strong className="text-stone-800 dark:text-stone-200">{clue.wordSpelled}</strong>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-stone-50 dark:bg-stone-900/80 border-t border-stone-200 dark:border-stone-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="py-2 px-4 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 font-semibold text-xs hover:bg-stone-800 dark:hover:bg-white transition-colors"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
