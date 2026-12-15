import {
  GameState,
  Player,
  NonPlayerStand,
  FlowerSetup,
  GameSettings,
  ScoringResult
} from '../types/game';
import {
  createShuffledDeck,
  RU_WORDS_BY_LENGTH,
  EN_WORDS_BY_LENGTH,
  isValidWord
} from '../data/words';
import { getVictoryTier } from '../data/translations';

export const PLAYER_COLORS = [
  '#E11D48', // rose
  '#2563EB', // blue
  '#16A34A', // green
  '#D97706', // amber
  '#9333EA', // purple
  '#0891B2'  // cyan
];

export function createDefaultSettings(lang: 'ru' | 'en' = 'ru'): GameSettings {
  return {
    wordLength: 5,
    language: lang,
    creationMode: 'player_crafted',
    soundEnabled: true,
    enableClueAssistant: true,
    enableDeductionSheet: true,
    enableTimer: false,
    timerSeconds: 120,
    blindSafetyMode: true,
    keepScreenAwake: true
  };
}

export function createInitialState(
  playerNames: string[],
  settings: GameSettings
): GameState {
  const playerCount = Math.min(6, Math.max(2, playerNames.length));
  const fullDeck = createShuffledDeck(settings.language);

  // Determine flower and clue token setup based on official rules
  let redTokens = 0;
  let greenOnLeaves = 0;

  if (playerCount >= 4) {
    redTokens = playerCount; // 1 red token per player
    if (playerCount === 6) greenOnLeaves = 4;
    else if (playerCount === 5) greenOnLeaves = 3;
    else if (playerCount === 4) greenOnLeaves = 2;
  } else if (playerCount === 3) {
    redTokens = 6; // 2 red tokens per player
    greenOnLeaves = 1;
  } else {
    // 2 players
    redTokens = 6; // 3 red tokens per player
    greenOnLeaves = 1;
  }

  const flowerSetup: FlowerSetup = {
    redTokensAvailable: redTokens,
    redTokensInitial: redTokens,
    greenTokensOnLeaves: greenOnLeaves,
    greenTokensOnLeavesInitial: greenOnLeaves,
    greenTokenInCenterAvailable: false,
    greenTokenInCenterClaimed: false,
    greenTokensAwardedFromNonplayers: 0
  };

  // Build players
  const players: Player[] = playerNames.slice(0, playerCount).map((name, idx) => {
    const nextIdx = (idx + 1) % playerCount;
    return {
      id: `player_${idx + 1}`,
      name: name.trim() || `Игрок ${idx + 1}`,
      color: PLAYER_COLORS[idx % PLAYER_COLORS.length],
      recipientId: `player_${nextIdx + 1}`,
      originalWord: '',
      scrambledLetters: [],
      currentLetterIndex: 0,
      guesses: Array(settings.wordLength).fill(''),
      hasGivenFirstClue: false,
      redTokensTaken: 0,
      greenTokensTaken: 0,
      bonusCards: [],
      finalWord: '',
      finalWordCardsUsed: []
    };
  });

  // Build nonplayer stands if < 6 players (total stands = 6)
  const nonPlayerCount = 6 - playerCount;
  const nonPlayerStands: NonPlayerStand[] = [];

  // Card stack counts for nonplayers according to rulebook setup card:
  // e.g. 5 players: 1 dummy stand with 7 cards
  // 4 players: 2 dummy stands with 7 and 8 cards
  // 3 players: 3 dummy stands
  // 2 players: 4 dummy stands
  const stackSizes: number[] = [7, 8, 7, 8];

  let deckPointer = 0;
  for (let i = 0; i < nonPlayerCount; i++) {
    const count = stackSizes[i % stackSizes.length] || 7;
    const dummyCards = fullDeck.slice(deckPointer, deckPointer + count);
    deckPointer += count;

    const currentLetter = dummyCards.length > 0 ? dummyCards[0] : null;
    const remainingDeck = dummyCards.slice(1);

    nonPlayerStands.push({
      id: `nonplayer_${i + 1}`,
      index: i + 1,
      name: settings.language === 'ru' ? `Виртуальный игрок ${i + 1}` : `Dummy Stand ${i + 1}`,
      deck: remainingDeck,
      currentLetter: currentLetter,
      hasGreenTokenUnder: true,
      tokenClaimed: false,
      initialCount: count
    });
  }

  const remainingMainDeck = fullDeck.slice(deckPointer);

  return {
    version: '1.0.0',
    sessionUid: `session_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    phase: 'SETUP_DIFFICULTY',
    round: 1,
    settings,
    players,
    activeCraftingPlayerIndex: 0,
    activeScramblePlayerIndex: 0,
    activeViewerId: players[0]?.id || 'all',
    nonPlayerStands,
    flowerSetup,
    bonusLetters: [],
    clueHistory: [],
    remainingMainDeck,
    lastUpdated: Date.now()
  };
}

// Scramble word into cards
export function scrambleLetters(word: string): string[] {
  const letters = word.toUpperCase().split('');
  // Fisher-Yates
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  return letters;
}

// Auto-generate words for all players
export function autoGenerateWordsForPlayers(
  players: Player[],
  wordLength: number,
  lang: 'ru' | 'en'
): Player[] {
  const dictionary = lang === 'ru' ? RU_WORDS_BY_LENGTH[wordLength] : EN_WORDS_BY_LENGTH[wordLength];
  const list = [...(dictionary || ['APPLE', 'BREAD', 'CHAIR'])].sort(() => Math.random() - 0.5);

  return players.map((p, idx) => {
    const word = list[idx % list.length];
    const scrambled = scrambleLetters(word);
    return {
      ...p,
      originalWord: word,
      scrambledLetters: scrambled,
      guesses: Array(wordLength).fill('')
    };
  });
}

// Check how many green tokens are available
export function getAvailableGreenTokens(flower: FlowerSetup): number {
  let count = flower.greenTokensOnLeaves;
  if (flower.greenTokenInCenterAvailable && !flower.greenTokenInCenterClaimed) {
    count += 1;
  }
  return count;
}

// Total clues left before game over
export function getTotalCluesRemaining(flower: FlowerSetup): number {
  return flower.redTokensAvailable + getAvailableGreenTokens(flower);
}

// Calculate final team score according to official rules (Rulebook page 8)
export function calculateFinalScore(
  players: Player[],
  flower: FlowerSetup,
  lang: 'ru' | 'en'
): ScoringResult {
  const unusedGreen = getAvailableGreenTokens(flower);
  let totalScore = 0;

  const playerScores = players.map(player => {
    const originalLen = player.originalWord.length;
    const finalWord = (player.finalWord || '').trim().toUpperCase();
    const isCorrect = isValidWord(finalWord, lang) && finalWord.length >= 3;

    let scoreContribution = 0;
    let extraLettersScore = 0;
    let lettersGuessedCorrectly = 0;
    let details = '';

    if (isCorrect) {
      // Correct word:
      // Base: length * 3
      const basePoints = originalLen * 3;
      // Extra letters beyond length
      extraLettersScore = Math.max(0, finalWord.length - originalLen);
      scoreContribution = basePoints + extraLettersScore;
      details = lang === 'ru'
        ? `${basePoints} (длина ${originalLen} × 3) + ${extraLettersScore} (доп. буквы)`
        : `${basePoints} (length ${originalLen} × 3) + ${extraLettersScore} (bonus letters)`;
    } else {
      // Misspelled word: 1 point for each original letter correctly placed or guessed
      const origLetters = player.scrambledLetters;
      for (let i = 0; i < origLetters.length; i++) {
        if (player.guesses[i] && player.guesses[i].toUpperCase() === origLetters[i].toUpperCase()) {
          lettersGuessedCorrectly++;
        }
      }
      scoreContribution = lettersGuessedCorrectly;
      details = lang === 'ru'
        ? `${lettersGuessedCorrectly} очк. за угаданные буквы`
        : `${lettersGuessedCorrectly} pts for correct letters`;
    }

    totalScore += scoreContribution;

    return {
      playerId: player.id,
      playerName: player.name,
      targetWord: player.originalWord,
      finalWord: finalWord || '—',
      isValidWord: isCorrect,
      lettersGuessedCorrectly,
      scoreContribution,
      extraLettersScore,
      details
    };
  });

  // + 1 point for each unused green token
  totalScore += unusedGreen;

  const tier = getVictoryTier(totalScore, lang);

  return {
    totalScore,
    playerScores,
    unusedGreenTokens: unusedGreen,
    tier: {
      titleRu: tier.title,
      titleEn: tier.title,
      range: `${tier.min}+`,
      badgeColor: tier.badge
    }
  };
}
