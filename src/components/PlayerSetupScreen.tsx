import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ChevronUp, ChevronDown, Trash2, Plus } from 'lucide-react';
import { GameSettings } from '../types/game';
import { TRANSLATIONS } from '../data/translations';
import { PLAYER_COLORS } from '../utils/gameLogic';
import { sounds } from '../utils/sound';

interface PlayerSetupScreenProps {
  settings: GameSettings;
  initialNames?: string[];
  onBack: () => void;
  onProceed: (playerNames: string[]) => void;
}

export const PlayerSetupScreen: React.FC<PlayerSetupScreenProps> = ({
  settings,
  initialNames,
  onBack,
  onProceed
}) => {
  const lang = settings.language;
  const t = TRANSLATIONS[lang];

  const getDefaults = (l: 'ru' | 'en', count = 4) => {
    const pool =
      l === 'ru'
        ? ['Алексей', 'Мария', 'Дмитрий', 'Анна', 'Ольга', 'Сергей']
        : ['Alice', 'Bob', 'Charlie', 'Diana', 'Evan', 'Fiona'];
    return pool.slice(0, count);
  };

  const [players, setPlayers] = useState<string[]>(() =>
    initialNames && initialNames.length >= 2 ? initialNames : getDefaults(lang, 4)
  );

  // Sync default placeholder names when language changes
  useEffect(() => {
    const ruDefaults = ['Алексей', 'Мария', 'Дмитрий', 'Анна', 'Ольга', 'Сергей'];
    const enDefaults = ['Alice', 'Bob', 'Charlie', 'Diana', 'Evan', 'Fiona'];
    setPlayers((prev) =>
      prev.map((name, idx) => {
        if (lang === 'ru' && enDefaults.includes(name)) return ruDefaults[idx] || name;
        if (lang === 'en' && ruDefaults.includes(name)) return enDefaults[idx] || name;
        return name;
      })
    );
  }, [lang]);

  const handleApplyPreset = (count: number) => {
    const defaults = getDefaults(lang, count);
    setPlayers((prev) =>
      Array.from({ length: count }, (_, idx) => prev[idx] || defaults[idx])
    );
    sounds.playTokenClick();
  };

  const handleAddQuickPlayer = () => {
    if (players.length >= 6) return;
    const defaults = getDefaults(lang, 6);
    setPlayers([...players, defaults[players.length] || `${lang === 'ru' ? 'Игрок' : 'Player'} ${players.length + 1}`]);
    sounds.playTokenClick();
  };

  const handleRemovePlayer = (index: number) => {
    if (players.length <= 2) return;
    setPlayers(players.filter((_, i) => i !== index));
    sounds.playTokenClick();
  };

  const handleNameChange = (index: number, val: string) => {
    const updated = [...players];
    updated[index] = val;
    setPlayers(updated);
  };

  const handleMovePlayer = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= players.length) return;
    const updated = [...players];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    setPlayers(updated);
    sounds.playTokenClick();
  };

  const handleSubmit = () => {
    if (players.length < 2) return;
    sounds.playCardFlip();
    onProceed(players);
  };

  return (
    <div className="h-full w-full max-w-lg lg:max-w-2xl mx-auto px-3 sm:px-5 pt-2.5 pb-safe flex flex-col justify-between gap-2.5 overflow-hidden">
      {/* Compact Header & Player Count Selector */}
      <div className="shrink-0 space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {lang === 'ru' ? 'Шаг 1 из 2 · Состав' : 'Step 1 of 2 · Seating'}
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50 leading-tight">
              {t.screen1Title}
            </h1>
          </div>
          {players.length < 6 && (
            <button
              type="button"
              onClick={handleAddQuickPlayer}
              className="h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1 active:scale-95 transition-all shrink-0 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 text-rose-600" />
              <span>{lang === 'ru' ? 'Игрок' : 'Add'}</span>
            </button>
          )}
        </div>

        {/* Segmented Player Count Presets */}
        <div className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
          {[2, 3, 4, 5, 6].map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => handleApplyPreset(count)}
              className={`h-9 rounded-lg text-xs font-bold transition-all tabular-nums whitespace-nowrap ${
                players.length === count
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {count} {t.playersCountUnit}
            </button>
          ))}
        </div>
      </div>

      {/* Player Seating List — Fits all 6 players cleanly inside viewport */}
      <div className="flex-1 min-h-0 flex flex-col justify-center overflow-y-auto no-scrollbar py-0.5">
        <div className="space-y-1.5">
          {players.map((name, index) => {
            const nextIndex = (index + 1) % players.length;
            const neighborName = players[nextIndex] || `${lang === 'ru' ? 'Игрок' : 'Player'} ${nextIndex + 1}`;
            const color = PLAYER_COLORS[index % PLAYER_COLORS.length];

            return (
              <motion.div
                key={index}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16 }}
                className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-2xs"
              >
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0 tabular-nums"
                  style={{ backgroundColor: color }}
                >
                  {index + 1}
                </div>

                <div className="flex-1 min-w-0">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => handleNameChange(index, e.target.value)}
                    placeholder={t.playerNamePlaceholder}
                    className="w-full bg-transparent border-0 text-sm font-bold text-slate-900 dark:text-slate-100 focus:outline-none p-0 leading-tight"
                    maxLength={18}
                  />
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate leading-tight">
                    {t.preparesWordFor}{' '}
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {neighborName}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleMovePlayer(index, index - 1)}
                    disabled={index === 0}
                    aria-label="Move up"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-20 disabled:pointer-events-none transition-colors"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMovePlayer(index, index + 1)}
                    disabled={index === players.length - 1}
                    aria-label="Move down"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-20 disabled:pointer-events-none transition-colors"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemovePlayer(index)}
                    disabled={players.length <= 2}
                    aria-label="Remove player"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-20 disabled:pointer-events-none transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Bottom Thumb-Zone Bar */}
      <div className="shrink-0 space-y-2">
        <div className="text-center text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {players.length < 6
            ? lang === 'ru'
              ? `Всего 6 подставок · ${6 - players.length} займут виртуальные стопки`
              : `6 stands total · ${6 - players.length} filled by dummy stacks`
            : lang === 'ru'
            ? 'Полный стол · все 6 подставок заняты игроками'
            : 'Full table · all 6 stands taken by players'}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              sounds.playTokenClick();
              onBack();
            }}
            className="h-12 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-all shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.backBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            className="flex-1 h-12 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white font-bold text-sm shadow-md shadow-rose-600/20 flex items-center justify-center gap-2 transition-all whitespace-nowrap"
          >
            <span>{t.nextToDifficulty}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
