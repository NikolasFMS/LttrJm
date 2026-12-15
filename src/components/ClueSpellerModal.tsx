import React, { useState, useMemo } from 'react';
import { X, Sparkles, AlertCircle, Check, ArrowRight, ShieldAlert, RotateCcw } from 'lucide-react';
import {
  Player,
  NonPlayerStand,
  FlowerSetup,
  BonusLetter,
  ClueLetterItem,
  ClueRecord,
  Language
} from '../types/game';
import { TRANSLATIONS } from '../data/translations';
import { sounds } from '../utils/sound';

interface ClueSpellerModalProps {
  isOpen: boolean;
  round: number;
  lang: Language;
  players: Player[];
  nonPlayerStands: NonPlayerStand[];
  flowerSetup: FlowerSetup;
  bonusLetters: BonusLetter[];
  activeViewerId: string | 'all';
  onClueSubmitted: (record: ClueRecord, usedNonplayerIds: string[]) => void;
  onClose: () => void;
}

export const ClueSpellerModal: React.FC<ClueSpellerModalProps> = ({
  isOpen,
  round,
  lang,
  players,
  nonPlayerStands,
  flowerSetup,
  bonusLetters,
  activeViewerId,
  onClueSubmitted,
  onClose
}) => {
  if (!isOpen) return null;

  const t = TRANSLATIONS[lang];

  // Default cluegiver: if viewer is a player, preselect them, or first player
  const defaultClueGiver = players.find(p => p.id === activeViewerId) || players[0];
  const [clueGiverId, setClueGiverId] = useState<string>(defaultClueGiver.id);
  const [tokensInClue, setTokensInClue] = useState<ClueLetterItem[]>([]);
  const [errorMessage, setErrorMessage] = useState('');

  const clueGiver = players.find(p => p.id === clueGiverId) || players[0];

  // Determine which token must be spent according to official rules
  // With 4-6 players: first clue requires red token.
  // With 3 players: first 2 clues require red token.
  // With 2 players: first 3 clues require red token.
  const requiredRedQuota = players.length >= 4 ? 1 : players.length === 3 ? 2 : 3;
  const hasUnspentRedQuota = (clueGiver.redTokensTaken || 0) < requiredRedQuota && flowerSetup.redTokensAvailable > 0;
  const tokenToUse: 'red' | 'green' = hasUnspentRedQuota ? 'red' : 'green';

  const availableGreenTokens =
    flowerSetup.greenTokensOnLeaves +
    (flowerSetup.greenTokenInCenterAvailable && !flowerSetup.greenTokenInCenterClaimed ? 1 : 0);

  const canAffordToken = tokenToUse === 'red' ? flowerSetup.redTokensAvailable > 0 : availableGreenTokens > 0;

  // Current letters available for the clue
  const availableLetterSources = useMemo(() => {
    const list: {
      source: 'player' | 'nonplayer' | 'wildcard' | 'bonus';
      sourceId: string;
      letter: string;
      label: string;
      color?: string;
    }[] = [];

    // Other players' stands (cluegiver CANNOT use their own letter! Rulebook page 4 & 8: "Can I use my own letter in a clue? No, you can only use letters you can see")
    for (const p of players) {
      if (p.id === clueGiverId) continue; // cannot use own letter
      const letter = p.scrambledLetters[p.currentLetterIndex] || '';
      if (letter) {
        list.push({
          source: 'player',
          sourceId: p.id,
          letter: letter,
          label: p.name,
          color: p.color
        });
      }
    }

    // Nonplayer stands
    for (const np of nonPlayerStands) {
      if (np.currentLetter) {
        list.push({
          source: 'nonplayer',
          sourceId: np.id,
          letter: np.currentLetter,
          label: np.name
        });
      }
    }

    // Wildcard (*)
    list.push({
      source: 'wildcard',
      sourceId: 'wildcard',
      letter: '*',
      label: t.wildcard
    });

    // Bonus cards (if any)
    for (const b of bonusLetters) {
      if (!b.isUsedInClue) {
        list.push({
          source: 'bonus',
          sourceId: b.id,
          letter: b.letter,
          label: t.bonusLetters
        });
      }
    }

    return list;
  }, [players, nonPlayerStands, bonusLetters, clueGiverId, t]);

  const handleAddLetter = (item: (typeof availableLetterSources)[0]) => {
    const tokenNumber = tokensInClue.length + 1;
    setTokensInClue([
      ...tokensInClue,
      {
        source: item.source,
        sourceId: item.sourceId,
        letter: item.letter,
        tokenNumber,
        displayName: item.label
      }
    ]);
    setErrorMessage('');
    sounds.playTokenClick();
  };

  const handleRemoveToken = (index: number) => {
    const updated = tokensInClue.filter((_, i) => i !== index);
    // Renumber tokens
    const renumbered = updated.map((item, idx) => ({
      ...item,
      tokenNumber: idx + 1
    }));
    setTokensInClue(renumbered);
    sounds.playTokenClick();
  };

  const handleClear = () => {
    setTokensInClue([]);
    setErrorMessage('');
    sounds.playTokenClick();
  };

  const wordSpelled = tokensInClue.map(t => t.letter).join('');

  const handleSubmit = () => {
    if (tokensInClue.length < 3) {
      setErrorMessage(
        lang === 'ru'
          ? 'Подсказка должна состоять минимум из 3 букв!'
          : 'Clue must be at least 3 letters long!'
      );
      return;
    }

    if (!canAffordToken) {
      setErrorMessage(
        lang === 'ru'
          ? 'Нет доступных жетонов для подсказки!'
          : 'No clue tokens available!'
      );
      return;
    }

    // Identify used nonplayer stands
    const usedNonplayers = tokensInClue
      .filter(t => t.source === 'nonplayer')
      .map(t => t.sourceId);

    const record: ClueRecord = {
      id: `clue_${Date.now()}`,
      round,
      clueGiverId: clueGiver.id,
      clueGiverName: clueGiver.name,
      tokenType: tokenToUse,
      wordSpelled,
      letters: tokensInClue,
      timestamp: Date.now()
    };

    sounds.playClueSubmit();
    onClueSubmitted(record, Array.from(new Set(usedNonplayers)));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-rose-600 text-white flex items-center justify-center font-bold text-xs">
              {round}
            </div>
            <h2 className="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
              {t.spellClueTitle}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {/* Step 1: Select Cluegiver */}
          <div className="bg-stone-50 dark:bg-stone-800/60 rounded-2xl p-4 border border-stone-200/80 dark:border-stone-700/80">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300">
                {t.selectClueGiver}
              </span>
              <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                {tokenToUse === 'red' ? t.clueGiverMustTakeRed : t.clueGiverTakesGreen}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {players.map(p => {
                const isSelected = p.id === clueGiverId;
                const hasRedPending = (p.redTokensTaken || 0) < requiredRedQuota;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setClueGiverId(p.id);
                      setTokensInClue([]); // reset clue letters if giver changes because cannot use own letter
                      sounds.playTokenClick();
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 min-h-[40px] ${
                      isSelected
                        ? 'bg-rose-600 text-white shadow-xs scale-102'
                        : 'bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-200 border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-700'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: isSelected ? '#fff' : p.color }}
                    />
                    <span>{p.name}</span>
                    {hasRedPending && (
                      <span className="w-2 h-2 rounded-full bg-red-500" title={t.clueLettersRemainingQuota} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Spelled Word Preview & Numbered Tokens */}
          <div className="bg-white dark:bg-stone-900 rounded-2xl p-4 border border-stone-200 dark:border-stone-800 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400">
                {t.spelledWordPreview}
              </span>
              {tokensInClue.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-xs text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.clueClear}</span>
                </button>
              )}
            </div>

            {/* Token Chips Sequence */}
            <div className="min-h-[64px] p-2 bg-stone-100/60 dark:bg-stone-800/40 rounded-xl border border-dashed border-stone-300 dark:border-stone-700 flex flex-wrap items-center gap-2">
              {tokensInClue.length === 0 ? (
                <div className="text-xs text-stone-400 dark:text-stone-500 italic px-2">
                  {t.tapLetterToBuild}
                </div>
              ) : (
                tokensInClue.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleRemoveToken(idx)}
                    title={lang === 'ru' ? 'Нажмите, чтобы удалить букву' : 'Tap to remove letter'}
                    className="relative group p-2 rounded-xl bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 flex flex-col items-center shadow-xs active:scale-95 transition-all min-w-[48px]"
                  >
                    <div className="w-5 h-5 rounded-full bg-amber-500 text-stone-900 text-[11px] font-black flex items-center justify-center -mt-3 shadow-xs">
                      {item.tokenNumber}
                    </div>
                    <div className="text-lg font-black text-stone-900 dark:text-stone-100 mt-0.5">
                      {item.letter}
                    </div>
                    <div className="text-[9px] text-stone-400 max-w-[50px] truncate">
                      {item.displayName}
                    </div>
                  </button>
                ))
              )}
            </div>

            {tokensInClue.length > 0 && (
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="font-semibold text-stone-700 dark:text-stone-300">
                  {t.clueWordLabel} <span className="font-mono font-bold text-rose-600 dark:text-rose-400 text-base">{wordSpelled}</span>
                </span>
                <span className="text-stone-500 dark:text-stone-400">
                  {tokensInClue.length} {t.lettersUnit}
                </span>
              </div>
            )}
          </div>

          {/* Step 3: Available Letters to Tap */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-2">
              {t.tapLetterToBuild}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {availableLetterSources.map((item, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleAddLetter(item)}
                  className="p-2.5 bg-stone-50 hover:bg-rose-50 dark:bg-stone-800 dark:hover:bg-rose-950/30 border border-stone-200 dark:border-stone-700 hover:border-rose-400 rounded-xl flex items-center justify-between text-left transition-all active:scale-98 min-h-[44px]"
                >
                  <div className="min-w-0 pr-1">
                    <div className="text-[11px] font-semibold text-stone-700 dark:text-stone-300 truncate">
                      {item.label}
                    </div>
                    <div className="text-[9px] text-stone-400">
                      {item.source === 'wildcard' ? t.clueAnyLetterLabel : item.source === 'nonplayer' ? t.clueNonplayerLabel : t.cluePlayerLabel}
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 flex items-center justify-center font-black text-sm shrink-0">
                    {item.letter}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Live Preview: How players see this clue */}
          {tokensInClue.length >= 3 && (
            <div className="bg-stone-100/70 dark:bg-stone-800/60 rounded-2xl p-4 border border-stone-200/80 dark:border-stone-700/80 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                {t.clueForPlayersPreview}
              </div>
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {players.map(p => {
                  if (p.id === clueGiverId) return null;
                  // If p was used in clue, replace their letter with '?'
                  const playerViewLetters = tokensInClue.map(token => {
                    if (token.source === 'player' && token.sourceId === p.id) {
                      return '?';
                    }
                    return token.letter;
                  });

                  const wasHelped = playerViewLetters.includes('?');

                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between text-xs py-1 px-2 rounded-lg bg-white/70 dark:bg-stone-900/60"
                    >
                      <span className="font-semibold text-stone-800 dark:text-stone-200">
                        {p.name}:
                      </span>
                      <span className="font-mono font-bold tracking-widest text-stone-900 dark:text-stone-100">
                        {playerViewLetters.join(' ')}
                      </span>
                      <span className={`text-[10px] font-semibold ${wasHelped ? 'text-emerald-600' : 'text-stone-400'}`}>
                        {wasHelped ? t.clueHelpsLabel : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 bg-stone-50 dark:bg-stone-900/80 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-4 rounded-xl border border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300 text-xs font-semibold hover:bg-stone-100 dark:hover:bg-stone-800 min-h-[44px]"
          >
            {t.cancelClue}
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={tokensInClue.length < 3 || !canAffordToken}
            className="flex-1 py-3 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.99] disabled:opacity-40 disabled:pointer-events-none text-white font-bold text-xs shadow-md shadow-rose-600/20 flex items-center justify-center gap-2 transition-all min-h-[44px]"
          >
            <Check className="w-4 h-4" />
            <span>
              {t.submitClue} ({tokenToUse === 'red' ? (lang === 'ru' ? 'Красный жетон' : 'Red token') : (lang === 'ru' ? 'Зелёный жетон' : 'Green token')})
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
