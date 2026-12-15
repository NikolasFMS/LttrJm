import { GameState } from '../types/game';

// Strictly namespaced prefix so this app NEVER overwrites or deletes other GitHub Pages apps' storage
export const STORAGE_PREFIX = 'letterjam_applet_98c87276';
export const GAME_STATE_STORAGE_KEY = `${STORAGE_PREFIX}_game_state_v1`;
export const THEME_STORAGE_KEY = `${STORAGE_PREFIX}_theme_pref`;
export const LANG_STORAGE_KEY = `${STORAGE_PREFIX}_lang_pref`;
export const WAKELOCK_STORAGE_KEY = `${STORAGE_PREFIX}_wakelock_pref`;

export function saveGameState(state: GameState): boolean {
  try {
    const serialized = JSON.stringify({
      ...state,
      lastUpdated: Date.now()
    });
    localStorage.setItem(GAME_STATE_STORAGE_KEY, serialized);
    return true;
  } catch (err) {
    console.error('Failed to save Letter Jam state to localStorage:', err);
    return false;
  }
}

export function loadGameState(): GameState | null {
  try {
    let raw = localStorage.getItem(GAME_STATE_STORAGE_KEY);
    // Fallback recovery from reinstall backup if needed
    if (!raw) {
      const backup = sessionStorage.getItem(`${STORAGE_PREFIX}_reinstall_backup`);
      if (backup) {
        raw = backup;
        localStorage.setItem(GAME_STATE_STORAGE_KEY, backup);
      }
    }
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.version && parsed.phase && Array.isArray(parsed.players)) {
      // Ensure newly added settings fields exist on older saved states
      if (parsed.settings && typeof parsed.settings.keepScreenAwake !== 'boolean') {
        parsed.settings.keepScreenAwake = getSavedWakeLock();
      }
      return parsed as GameState;
    }
    return null;
  } catch (err) {
    console.warn('Could not parse saved Letter Jam state from localStorage:', err);
    return null;
  }
}

export function isContinuableGame(state: GameState | null): boolean {
  if (!state) return false;
  return (
    state.phase === 'SETUP_DIFFICULTY' ||
    state.phase === 'WORD_CRAFTING' ||
    state.phase === 'SCRAMBLE_SHEET' ||
    state.phase === 'TABLE_PLAY' ||
    state.phase === 'ENDGAME_UNSCRAMBLE'
  );
}

export function clearGameState(): void {
  try {
    // ONLY remove our app's game state key — never touch other GitHub Pages apps!
    localStorage.removeItem(GAME_STATE_STORAGE_KEY);
    sessionStorage.removeItem(`${STORAGE_PREFIX}_reinstall_backup`);
  } catch (err) {
    console.error('Failed to clear Letter Jam state:', err);
  }
}

export function exportGameStateJson(state: GameState): string {
  return JSON.stringify(state, null, 2);
}

export function importGameStateJson(jsonString: string): GameState {
  const parsed = JSON.parse(jsonString);
  if (!parsed || !parsed.players || !parsed.phase) {
    throw new Error('Invalid game state JSON format');
  }
  return parsed as GameState;
}

export function getSavedTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore
  }
}

export function getSavedLang(): 'ru' | 'en' {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'ru' || saved === 'en') return saved;
  } catch {
    // ignore
  }
  return 'ru';
}

export function saveLang(lang: 'ru' | 'en'): void {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // ignore
  }
}

export function getSavedWakeLock(): boolean {
  try {
    const saved = localStorage.getItem(WAKELOCK_STORAGE_KEY);
    if (saved === 'true') return true;
    if (saved === 'false') return false;
  } catch {
    // ignore
  }
  return true; // Default ON for smooth tabletop play
}

export function saveWakeLock(enabled: boolean): void {
  try {
    localStorage.setItem(WAKELOCK_STORAGE_KEY, String(enabled));
  } catch {
    // ignore
  }
}
