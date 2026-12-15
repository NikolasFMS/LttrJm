export type Language = 'ru' | 'en';

export type GamePhase =
  | 'HOME'
  | 'SETUP_PLAYERS'
  | 'SETUP_DIFFICULTY'
  | 'WORD_CRAFTING'
  | 'SCRAMBLE_SHEET'
  | 'TABLE_PLAY'
  | 'ENDGAME_UNSCRAMBLE'
  | 'SCORING_SUMMARY';

export interface Player {
  id: string;
  name: string;
  color: string;
  recipientId: string; // The player to their right who receives the word they crafted
  originalWord: string; // The secret word prepared for this player
  scrambledLetters: string[]; // Scrambled letter cards in order [Card 1, Card 2, ...]
  currentLetterIndex: number; // 0-indexed: which card is currently in their stand
  guesses: string[]; // Guesses made for each letter card
  hasGivenFirstClue: boolean;
  redTokensTaken: number;
  greenTokensTaken: number;
  bonusCards: { letter: string; guessedCorrectly: boolean | null; revealed: boolean }[];
  finalWord: string;
  finalWordCardsUsed: string[]; // Cards used in final word
  isFinalWordValid?: boolean;
}

export interface NonPlayerStand {
  id: string;
  index: number;
  name: string;
  deck: string[];
  currentLetter: string | null;
  hasGreenTokenUnder: boolean;
  tokenClaimed: boolean;
  initialCount: number;
}

export interface ClueLetterItem {
  source: 'player' | 'nonplayer' | 'wildcard' | 'bonus';
  sourceId: string;
  letter: string;
  tokenNumber: number; // 1, 2, 3...
  displayName: string;
}

export interface ClueRecord {
  id: string;
  round: number;
  clueGiverId: string;
  clueGiverName: string;
  tokenType: 'red' | 'green';
  wordSpelled: string;
  letters: ClueLetterItem[];
  timestamp: number;
}

export interface BonusLetter {
  id: string;
  letter: string;
  claimedByPlayerId?: string;
  isUsedInClue?: boolean;
}

export interface FlowerSetup {
  redTokensAvailable: number;
  redTokensInitial: number;
  greenTokensOnLeaves: number;
  greenTokensOnLeavesInitial: number;
  greenTokenInCenterAvailable: boolean; // unlocked when all red tokens are used
  greenTokenInCenterClaimed: boolean;
  greenTokensAwardedFromNonplayers: number;
}

export interface GameSettings {
  wordLength: number; // 3 to 7, default 5
  language: Language;
  creationMode: 'player_crafted' | 'quick_auto';
  soundEnabled: boolean;
  // User improvements:
  enableClueAssistant: boolean; // Clue anagram suggestions
  enableDeductionSheet: boolean; // In-app digital deduction sheet
  enableTimer: boolean; // Discussion timer
  timerSeconds: number; // e.g. 120s
  blindSafetyMode: boolean; // Extra shield screen when switching views
  keepScreenAwake: boolean; // Screen Wake Lock API
}

export interface GameState {
  version: string;
  sessionUid: string;
  phase: GamePhase;
  round: number;
  settings: GameSettings;
  players: Player[];
  activeCraftingPlayerIndex: number;
  activeScramblePlayerIndex: number;
  activeViewerId: string | 'all'; // In Table view, who is viewing (their own card hidden)
  nonPlayerStands: NonPlayerStand[];
  flowerSetup: FlowerSetup;
  bonusLetters: BonusLetter[];
  clueHistory: ClueRecord[];
  remainingMainDeck: string[];
  lastUpdated: number;
}

export interface ScoringResult {
  totalScore: number;
  playerScores: {
    playerId: string;
    playerName: string;
    targetWord: string;
    finalWord: string;
    isValidWord: boolean;
    lettersGuessedCorrectly: number;
    scoreContribution: number;
    extraLettersScore: number;
    details: string;
  }[];
  unusedGreenTokens: number;
  tier: {
    titleRu: string;
    titleEn: string;
    range: string;
    badgeColor: string;
  };
}
