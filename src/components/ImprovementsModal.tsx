import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Sparkles,
  Settings,
  Volume2,
  Clock,
  FileText,
  Shield,
  Download,
  Upload,
  Check,
  Sun,
  Moon,
  Smartphone,
  RefreshCw,
  BookOpen,
  WifiOff,
  CheckCircle2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { GameSettings, GameState } from '../types/game';
import { TRANSLATIONS } from '../data/translations';
import { exportGameStateJson, importGameStateJson, saveWakeLock } from '../utils/storage';
import { sounds } from '../utils/sound';

interface ImprovementsModalProps {
  isOpen: boolean;
  theme: 'light' | 'dark';
  settings: GameSettings;
  gameState: GameState;
  wakeLockSupported: boolean;
  wakeLockActive: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  isOnline: boolean;
  isReinstalling: boolean;
  onToggleTheme: (nextTheme: 'light' | 'dark') => void;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
  onImportState: (newState: GameState) => void;
  onTriggerInstall: () => void;
  onRequestReinstall: () => void;
  onOpenRules: () => void;
  onClose: () => void;
}

export const ImprovementsModal: React.FC<ImprovementsModalProps> = ({
  isOpen,
  theme,
  settings,
  gameState,
  wakeLockSupported,
  wakeLockActive,
  isInstallable,
  isInstalled,
  isIOS,
  isOnline,
  isReinstalling,
  onToggleTheme,
  onUpdateSettings,
  onImportState,
  onTriggerInstall,
  onRequestReinstall,
  onOpenRules,
  onClose
}) => {
  const lang = settings.language;
  const t = TRANSLATIONS[lang];
  const [copied, setCopied] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');
  const [backupOpen, setBackupOpen] = useState(false);

  const handleToggle = (key: keyof GameSettings) => {
    const nextVal = !settings[key];
    onUpdateSettings({ [key]: nextVal });
    if (key === 'soundEnabled') {
      sounds.enabled = Boolean(nextVal);
    }
    if (key === 'keepScreenAwake') {
      saveWakeLock(Boolean(nextVal));
    }
    sounds.playTokenClick();
  };

  const handleExport = () => {
    const json = exportGameStateJson(gameState);
    navigator.clipboard?.writeText(json);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
    sounds.playTokenClick();
  };

  const handleImport = () => {
    try {
      if (!importText.trim()) return;
      const parsed = importGameStateJson(importText.trim());
      onImportState(parsed);
      setImportText('');
      setImportError('');
      sounds.playClueSubmit();
      onClose();
    } catch {
      setImportError(lang === 'ru' ? 'Неверный формат JSON!' : 'Invalid JSON format!');
    }
  };

  const renderSwitch = (checked: boolean, onClick: () => void, label: string) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onClick}
      className={`w-12 h-7 rounded-full transition-colors relative shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
        checked ? 'bg-rose-600' : 'bg-slate-300 dark:bg-slate-700'
      }`}
    >
      <span
        className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform absolute top-1 ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="relative z-10 bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border-t sm:border border-slate-200 dark:border-slate-800 shadow-2xl w-full sm:max-w-lg max-h-[88dvh] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="shrink-0 flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                  <Settings className="w-4 h-4" />
                </div>
                <h2
                  id="settings-modal-title"
                  className="font-display text-base font-bold text-slate-900 dark:text-slate-50"
                >
                  {lang === 'ru' ? 'Настройки' : 'Settings'}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  sounds.playTokenClick();
                  onClose();
                }}
                aria-label={t.close}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-5">
              {/* Section 1: Theme + Keep Screen On */}
              <div className="space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {lang === 'ru' ? 'Экран и тема' : 'Display & Theme'}
                </div>

                {/* Theme Segmented Control */}
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70">
                  <button
                    type="button"
                    onClick={() => onToggleTheme('light')}
                    className={`min-h-[40px] rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      theme === 'light'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <Sun className="w-4 h-4 text-amber-500" />
                    <span>{lang === 'ru' ? 'Светлая' : 'Light'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleTheme('dark')}
                    className={`min-h-[40px] rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      theme === 'dark'
                        ? 'bg-slate-900 text-slate-50 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <Moon className="w-4 h-4 text-indigo-400" />
                    <span>{lang === 'ru' ? 'Тёмная' : 'Dark'}</span>
                  </button>
                </div>

                {/* Keep Screen Awake (Wake Lock API) */}
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="p-2 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 shrink-0 mt-0.5">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {lang === 'ru' ? 'Не выключать экран' : 'Keep screen always on'}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        {!wakeLockSupported
                          ? lang === 'ru'
                            ? 'Браузер не поддерживает блокировку сна'
                            : 'Wake Lock not supported in this browser'
                          : settings.keepScreenAwake
                          ? wakeLockActive
                            ? lang === 'ru'
                              ? 'Активно — экран не погаснет за столом'
                              : 'Active — screen stays awake during play'
                            : lang === 'ru'
                            ? 'Включено (активируется при касании экрана)'
                            : 'Enabled (activates while tab is visible)'
                          : lang === 'ru'
                          ? 'Обычный режим автовыключения телефона'
                          : 'Standard device screen timeout'}
                      </div>
                    </div>
                  </div>
                  {renderSwitch(
                    Boolean(settings.keepScreenAwake),
                    () => handleToggle('keepScreenAwake'),
                    lang === 'ru' ? 'Не выключать экран' : 'Keep screen always on'
                  )}
                </div>
              </div>

              {/* Section 2: Offline Install & Safe Reinstall */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {lang === 'ru' ? 'Автономная работа и установка' : 'Offline & App Management'}
                  </div>
                  {!isOnline && (
                    <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                      <WifiOff className="w-3 h-3" />
                      {lang === 'ru' ? 'Офлайн' : 'Offline'}
                    </span>
                  )}
                </div>

                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-2.5">
                  {/* PWA Install Action */}
                  {isInstalled ? (
                    <div className="flex items-center gap-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 py-1">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        {lang === 'ru'
                          ? 'Приложение установлено и готово к игре без интернета'
                          : 'Installed on device and ready for offline play'}
                      </span>
                    </div>
                  ) : isInstallable || isIOS ? (
                    <button
                      type="button"
                      onClick={() => {
                        sounds.playTokenClick();
                        onTriggerInstall();
                      }}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-xs"
                    >
                      <Download className="w-4 h-4" />
                      <span>
                        {isIOS
                          ? lang === 'ru'
                            ? 'Установить на экран «Домой» (iPhone)'
                            : 'Install to Home Screen (iPhone)'
                          : lang === 'ru'
                          ? 'Установить на устройство (офлайн)'
                          : 'Install on Device (Offline)'}
                      </span>
                    </button>
                  ) : (
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      {lang === 'ru'
                        ? 'Для автономной работы без сети выберите «Установить приложение» или «На экран Домой» в меню браузера.'
                        : 'For offline play, choose "Install App" or "Add to Home Screen" in your browser menu.'}
                    </div>
                  )}

                  {/* Safe Reinstall preserving save */}
                  <button
                    type="button"
                    disabled={isReinstalling}
                    onClick={() => {
                      sounds.playTokenClick();
                      onRequestReinstall();
                    }}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-xs flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-60"
                  >
                    <RefreshCw className={`w-4 h-4 text-rose-600 dark:text-rose-400 ${isReinstalling ? 'animate-spin' : ''}`} />
                    <span>
                      {isReinstalling
                        ? lang === 'ru'
                          ? 'Переустановка...'
                          : 'Reinstalling...'
                        : lang === 'ru'
                        ? 'Переустановить приложение (сохранив игру)'
                        : 'Reinstall App (Keep Saved Game)'}
                    </span>
                  </button>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    {lang === 'ru'
                      ? 'Обновляет кэш и файлы только этой игры. Текущая партия и другие приложения на GitHub Pages не пострадают.'
                      : 'Refreshes only this app’s offline cache. Your saved match and other GitHub Pages apps remain untouched.'}
                  </p>
                </div>
              </div>

              {/* Section 3: Gameplay Helpers */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {lang === 'ru' ? 'Игровые помощники' : 'Tabletop Helpers'}
                </div>

                {/* Sound */}
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-2 rounded-xl bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-400 shrink-0">
                      <Volume2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        {t.featureSound}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {t.featureSoundDesc}
                      </div>
                    </div>
                  </div>
                  {renderSwitch(Boolean(settings.soundEnabled), () => handleToggle('soundEnabled'), t.featureSound)}
                </div>

                {/* Clue Assistant */}
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-2 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        {t.featureClueAssistant}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {t.featureClueAssistantDesc}
                      </div>
                    </div>
                  </div>
                  {renderSwitch(
                    Boolean(settings.enableClueAssistant),
                    () => handleToggle('enableClueAssistant'),
                    t.featureClueAssistant
                  )}
                </div>

                {/* Digital Sheet */}
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-2 rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        {t.featureDeductionSheet}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {t.featureDeductionSheetDesc}
                      </div>
                    </div>
                  </div>
                  {renderSwitch(
                    Boolean(settings.enableDeductionSheet),
                    () => handleToggle('enableDeductionSheet'),
                    t.featureDeductionSheet
                  )}
                </div>

                {/* Timer */}
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 shrink-0">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        {t.featureTimer}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {t.featureTimerDesc}
                      </div>
                    </div>
                  </div>
                  {renderSwitch(Boolean(settings.enableTimer), () => handleToggle('enableTimer'), t.featureTimer)}
                </div>

                {/* Blind Safety Shield */}
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-2 rounded-xl bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300 shrink-0">
                      <Shield className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                        {t.featureBlindMode}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {t.featureBlindModeDesc}
                      </div>
                    </div>
                  </div>
                  {renderSwitch(
                    Boolean(settings.blindSafetyMode),
                    () => handleToggle('blindSafetyMode'),
                    t.featureBlindMode
                  )}
                </div>
              </div>

              {/* Section 4: Rules & Collapsible JSON Backup */}
              <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTokenClick();
                    onOpenRules();
                  }}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <BookOpen className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                  <span>{lang === 'ru' ? 'Открыть справочник правил' : 'Open Game Rules Handbook'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playTokenClick();
                    setBackupOpen((v) => !v);
                  }}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 flex items-center justify-between"
                >
                  <span>{t.backupHeading}</span>
                  {backupOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {backupOpen && (
                  <div className="space-y-2.5 pb-1">
                    <button
                      type="button"
                      onClick={handleExport}
                      className="w-full min-h-[40px] py-2 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center gap-1.5"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Download className="w-4 h-4" />}
                      <span>{copied ? t.copiedToast : t.copyStateJson}</span>
                    </button>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={importText}
                        onChange={(e) => setImportText(e.target.value)}
                        placeholder={t.loadJsonPlaceholder}
                        className="flex-1 px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-rose-500"
                      />
                      <button
                        type="button"
                        onClick={handleImport}
                        className="px-3 py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold rounded-xl hover:bg-slate-800 dark:hover:bg-white flex items-center gap-1 shrink-0 min-h-[40px]"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{t.loadJsonBtn}</span>
                      </button>
                    </div>
                    {importError && (
                      <div className="text-[11px] text-rose-600 dark:text-rose-400">{importError}</div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="shrink-0 px-5 py-3.5 pb-safe bg-slate-50 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  sounds.playTokenClick();
                  onClose();
                }}
                className="w-full sm:w-auto min-h-[44px] py-2.5 px-6 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs hover:bg-slate-800 dark:hover:bg-white active:scale-[0.98] transition-all"
              >
                {t.close}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
