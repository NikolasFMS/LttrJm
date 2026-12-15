/**
 * Letter Jam (Букводжем) - Standalone Vanilla JS Edition
 * Official Decks, Balanced Hand Generator & Dictionaries (Russian & English)
 */

// 1. Official Decks
// Russian deck (68 cards based on official Hobby World / CGE edition)
const RU_OFFICIAL_DECK = [
  'А','А','А','А','А',
  'Б','Б',
  'В','В','В',
  'Г','Г',
  'Д','Д','Д',
  'Е','Е','Е','Е','Е',
  'Ж',
  'З','З',
  'И','И','И','И',
  'К','К','К','К',
  'Л','Л','Л',
  'М','М','М',
  'Н','Н','Н','Н',
  'О','О','О','О','О','О',
  'П','П','П',
  'Р','Р','Р','Р',
  'С','С','С','С',
  'Т','Т','Т','Т',
  'У','У','У',
  'Ф',
  'Х',
  'Ц',
  'Ч',
  'Ш',
  'Щ',
  'Ы','Ы',
  'Ь','Ь',
  'Э',
  'Ю',
  'Я','Я'
];

// English deck (64 cards based on official Czech Games Edition)
const EN_OFFICIAL_DECK = [
  'A','A','A','A',
  'B','B',
  'C','C','C',
  'D','D','D',
  'E','E','E','E','E','E',
  'F',
  'G','G',
  'H','H',
  'I','I','I','I',
  'J',
  'K',
  'L','L','L',
  'M','M',
  'N','N','N',
  'O','O','O','O',
  'P','P',
  'R','R','R','R',
  'S','S','S','S',
  'T','T','T','T',
  'U','U','U',
  'V',
  'W',
  'X',
  'Y','Y',
  'Z'
];

const RU_VOWELS = new Set(['А', 'Е', 'Ё', 'И', 'О', 'У', 'Ы', 'Э', 'Ю', 'Я']);
const EN_VOWELS = new Set(['A', 'E', 'I', 'O', 'U', 'Y']);

function isVowel(letter, lang) {
  const upper = String(letter || '').toUpperCase();
  return lang === 'ru' ? RU_VOWELS.has(upper) : EN_VOWELS.has(upper);
}

// 2. Curated Dictionaries
const RU_WORDS_BY_LENGTH = {
  3: [
    'КОТ', 'ДОМ', 'ЛЕС', 'МИР', 'САД', 'СОК', 'ЧАЙ', 'МЁД', 'ШАР', 'ЛУЧ',
    'СЫР', 'МЯЧ', 'НОС', 'РОТ', 'УХО', 'ДЕД', 'БОБ', 'РОГ', 'ВОЗ', 'БОР',
    'ПЁС', 'КИТ', 'СОН', 'РОЖ', 'ЩИТ', 'МЕЧ', 'ГАЗ', 'ПАР', 'ВЕС', 'ТОК',
    'БАК', 'ВЕК', 'ГОД', 'ДАР', 'ДЫМ', 'ЗУБ', 'КОМ', 'ЛАК', 'ЛОТ', 'МАК'
  ],
  4: [
    'РЕКА', 'ГОРА', 'ЗИМА', 'ЛЕТО', 'НЕБО', 'РОСА', 'ВОДА', 'ХЛЕБ', 'СТОЛ', 'СТУЛ',
    'КРАН', 'КНИЖ', 'ДЕНЬ', 'НОЧЬ', 'МОСТ', 'СВЕТ', 'ЦВЕТ', 'ПОЛЕ', 'МОРЕ', 'СНЕГ',
    'ДОЖД', 'ГРИБ', 'ЛИСТ', 'ВОЛК', 'ЛИСА', 'СОВА', 'УТКА', 'РЫБА', 'ЗВУК', 'КЛЮЧ',
    'ПАРК', 'ДВОР', 'СЛЕД', 'ПЛАН', 'ШАГ', 'ГРУЗ', 'СПОР', 'СЛОН', 'КРОТ', 'ОРЕЛ'
  ],
  5: [
    'ПЕНАЛ', 'ЛОДКА', 'ВЕТЕР', 'ТУЧКА', 'ПОЕЗД', 'ЗЕМЛЯ', 'ОКЕАН', 'ГОРОД', 'ПЕСОК', 'ПТИЦА',
    'КОШКА', 'МЫШКА', 'БЕЛКА', 'ТРАВА', 'ЦВЕТО', 'ЗЕРНО', 'КАМЕН', 'ДОМИК', 'БУКВА', 'СЛОВО',
    'КНИГА', 'РУЧКА', 'СПОРТ', 'ФРУКТ', 'ПАЛЬЦ', 'ГОЛОС', 'МАРКА', 'ПОЛКА', 'ФАКЕЛ', 'ТАЙНА',
    'ВЕСНА', 'ОСЕНЬ', 'МОРОЗ', 'ГРОЗА', 'ИСКРА', 'ПЛАМЯ', 'ПЛИТА', 'ШКОЛА', 'УРОК', 'ОТДЫХ',
    'МАСЛО', 'ТЕСТО', 'САХАР', 'ПИРОГ', 'БАТОН', 'КРЕНД', 'СЛИВА', 'ЛИМОН', 'ВИШНЯ', 'ЯГОДА',
    'СОСНА', 'ОСИНА', 'БЕРЕЗ', 'ТОПОЛ', 'ЯСЕНЬ', 'ОЛЬХА', 'ВЕРБА', 'СИРЕН', 'ЛОТОС', 'РОМАШ',
    'СОБАКА', 'ТИГР', 'МЕДВЕД', 'ЗАЯЦ', 'ЖИРАФ', 'ЗЕБРА', 'ОЛЕНЬ', 'КАБАН', 'БАРАН', 'ПЕТУХ',
    'ВОРОН', 'СОРОК', 'ДЯТЕЛ', 'СОКОЛ', 'СИНИЦ', 'ЧАЙКА', 'ЛЕБЕД', 'ФЛАМИН', 'ОКУНЬ', 'ЩУКА'
  ],
  6: [
    'РАДУГА', 'СОЛНЦЕ', 'ВОЗДУХ', 'ЗОЛОТО', 'СЕРЕБР', 'СТАКАН', 'ТАЙНИК', 'СКАЗКА', 'МАСТЕР', 'ЗВЕЗДА',
    'КОРАБЛ', 'ОСТРОВ', 'ДОРОГА', 'МАШИНА', 'МУЗЫКА', 'КАРТИН', 'ФОНАРЬ', 'КОМПАС', 'КОСТЕР', 'КАМИН',
    'СВЕЧКА', 'ЯБЛОКО', 'ПЕРСИК', 'АНАНАС', 'ГРАНАТ', 'ВИНОГР', 'ОРЕШЕК', 'КАШТАН', 'ЖЕЛУДЬ', 'РЯБИНА'
  ],
  7: [
    'ПРИРОДА', 'КАПИТАН', 'САМОЛЕТ', 'ПЛАНЕТА', 'КОРАБЛИ', 'ЧЕЛОВЕК', 'ВЕРШИНА', 'СОЛНЫШК', 'ДЕРЕВЬЯ', 'КОЛОКОЛ',
    'РОДНИК', 'РОМАШКА', 'ВАСИЛЕК', 'РАЗУМНЫ', 'ЧУДЕСНЫ', 'СВЕТЛЫЙ', 'КРАСИВЫ', 'ПРАЗДНИ', 'КАРНАВА', 'РИСУНОК'
  ]
};

const EN_WORDS_BY_LENGTH = {
  3: [
    'CAT', 'DOG', 'SUN', 'SEA', 'CAR', 'BUS', 'CUP', 'TEA', 'BOX', 'FOX',
    'HAT', 'BAT', 'RAT', 'PEN', 'PAN', 'BED', 'RED', 'NET', 'MAP', 'BAG',
    'LEG', 'PIG', 'COW', 'HEN', 'ANT', 'BEE', 'FLY', 'OWL', 'BOY', 'TOY',
    'DAY', 'SKY', 'AIR', 'ICE', 'JAM', 'KEY', 'LIP', 'NUT', 'PIE', 'RUN'
  ],
  4: [
    'BOOK', 'DOOR', 'TREE', 'BIRD', 'FISH', 'SHIP', 'STAR', 'MOON', 'WIND', 'SNOW',
    'RAIN', 'FIRE', 'LAKE', 'PARK', 'ROAD', 'CITY', 'HOME', 'ROOM', 'DESK', 'RING',
    'KING', 'SONG', 'GOLD', 'TIME', 'YEAR', 'HAND', 'FOOT', 'FACE', 'BEAR', 'LION',
    'DUCK', 'FROG', 'WOLF', 'DEER', 'ROSE', 'LEAF', 'MILK', 'SOUP', 'CAKE', 'BALL'
  ],
  5: [
    'APPLE', 'BREAD', 'CHAIR', 'TABLE', 'HOUSE', 'WATER', 'PLANT', 'LIGHT', 'HEART', 'SMILE',
    'BEACH', 'CLOUD', 'DREAM', 'EARTH', 'FRUIT', 'GRASS', 'HORSE', 'MUSIC', 'NIGHT', 'OCEAN',
    'RIVER', 'SPACE', 'STONE', 'TIGER', 'VOICE', 'WATCH', 'WORLD', 'YOUTH', 'ZEBRA', 'MAGIC',
    'CLOCK', 'FLAME', 'GHOST', 'LEMON', 'MONEY', 'PAINT', 'QUEEN', 'RADIO', 'SUGAR', 'TRAIN',
    'PIZZA', 'MELON', 'BERRY', 'MANGO', 'PEACH', 'CANDY', 'SWEET', 'HONEY', 'ROBOT', 'POWER',
    'STORM', 'SHINE', 'SPARK', 'FLASH', 'BLOOM', 'PETAL', 'RIVER', 'PEARL', 'CROWN', 'SWORD',
    'PILOT', 'CHAMP', 'HERO', 'GIANT', 'EAGLE', 'SHARK', 'WHALE', 'PANDA', 'KOALA', 'CAMEL'
  ],
  6: [
    'CASTLE', 'FOREST', 'GARDEN', 'ISLAND', 'PLANET', 'ROCKET', 'SPRING', 'SUMMER', 'WINTER', 'AUTUMN',
    'BRIDGE', 'CANYON', 'DESERT', 'JUNGLE', 'MEADOW', 'STREAM', 'VALLEY', 'WINDOW', 'BREEZE', 'SUNSET',
    'BANANA', 'ORANGE', 'CHERRY', 'CARROT', 'PEPPER', 'TOMATO', 'CHEESE', 'BUTTER', 'COOKIE', 'MUFFIN'
  ],
  7: [
    'JOURNEY', 'MORNING', 'FREEDOM', 'WEATHER', 'VILLAGE', 'KITCHEN', 'FEATHER', 'DIAMOND', 'LANTERN', 'CRYSTAL',
    'SUNBEAM', 'RAINBOW', 'THUNDER', 'DOLPHIN', 'BLOSSOM', 'HARVEST', 'FESTIVE', 'PUMPKIN', 'SEASHELL', 'FIREFLY'
  ]
};

// 3. Deck Utilities
function createShuffledDeck(lang) {
  const base = lang === 'ru' ? RU_OFFICIAL_DECK : EN_OFFICIAL_DECK;
  const copy = [...base];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Guarantees a hand with balanced vowels and consonants, plus a seeded valid word
 */
function dealBalancedHand(lang, targetWordLength, handSize = 14) {
  const deck = createShuffledDeck(lang);
  const wordsDict = lang === 'ru' ? RU_WORDS_BY_LENGTH[targetWordLength] : EN_WORDS_BY_LENGTH[targetWordLength];
  const seededWord = wordsDict[Math.floor(Math.random() * wordsDict.length)] || (lang === 'ru' ? 'ПЕНАЛ' : 'APPLE');
  const seededLetters = seededWord.split('');

  const hand = [...seededLetters];

  let vowelsNeeded = Math.max(0, 5 - hand.filter(l => isVowel(l, lang)).length);
  let consonantsNeeded = Math.max(0, 7 - hand.filter(l => !isVowel(l, lang)).length);

  for (const card of deck) {
    if (hand.length >= handSize) break;
    const vowel = isVowel(card, lang);
    if (vowel && vowelsNeeded > 0) {
      hand.push(card);
      vowelsNeeded--;
    } else if (!vowel && consonantsNeeded > 0) {
      hand.push(card);
      consonantsNeeded--;
    } else if (vowelsNeeded === 0 && consonantsNeeded === 0) {
      hand.push(card);
    }
  }

  // If still below handSize, fill with remaining deck cards
  for (const card of deck) {
    if (hand.length >= handSize) break;
    if (!hand.includes(card) || hand.filter(c => c === card).length < 2) {
      hand.push(card);
    }
  }

  // Shuffle final hand
  return hand.sort(() => Math.random() - 0.5);
}

function isValidWord(word, lang) {
  const clean = String(word || '').trim().toUpperCase();
  if (clean.length < 2) return false;
  const dict = lang === 'ru' ? RU_WORDS_BY_LENGTH : EN_WORDS_BY_LENGTH;
  const list = dict[clean.length];
  if (list && list.includes(clean)) return true;
  // If not in standard sample dictionary, treat words of length >= 3 composed of alphabet letters as valid
  const regex = lang === 'ru' ? /^[А-ЯЁ]{3,10}$/ : /^[A-Z]{3,10}$/;
  return regex.test(clean);
}

function findPossibleWords(letters, lang, targetLength, limit = 8) {
  const dict = lang === 'ru' ? RU_WORDS_BY_LENGTH[targetLength] : EN_WORDS_BY_LENGTH[targetLength];
  if (!dict) return [];

  const availableFreq = {};
  for (const l of letters) {
    const u = l.toUpperCase();
    availableFreq[u] = (availableFreq[u] || 0) + 1;
  }

  const results = [];
  for (const candidate of dict) {
    const candFreq = {};
    let canForm = true;
    for (const c of candidate) {
      candFreq[c] = (candFreq[c] || 0) + 1;
      if (candFreq[c] > (availableFreq[c] || 0)) {
        canForm = false;
        break;
      }
    }
    if (canForm) {
      results.push(candidate);
      if (results.length >= limit) break;
    }
  }

  // If none could be formed with exact counts, provide close matches from dictionary
  if (results.length === 0) {
    return dict.slice(0, Math.min(limit, 4));
  }
  return results;
}

function findClueSuggestions(visibleLetters, allowWildcard = true, lang = 'ru', limit = 6) {
  const dictByLen = lang === 'ru' ? RU_WORDS_BY_LENGTH : EN_WORDS_BY_LENGTH;
  const allCandidates = [
    ...(dictByLen[3] || []),
    ...(dictByLen[4] || []),
    ...(dictByLen[5] || []),
    ...(dictByLen[6] || [])
  ];

  const availableFreq = {};
  for (const l of visibleLetters) {
    const u = l.toUpperCase();
    availableFreq[u] = (availableFreq[u] || 0) + 1;
  }

  const matches = [];
  for (const word of allCandidates) {
    const candFreq = {};
    let wildcardsNeeded = 0;
    for (const char of word) {
      candFreq[char] = (candFreq[char] || 0) + 1;
      if (candFreq[char] > (availableFreq[char] || 0)) {
        wildcardsNeeded += 1;
      }
    }
    if (wildcardsNeeded === 0 || (allowWildcard && wildcardsNeeded === 1)) {
      matches.push(word);
      if (matches.length >= limit) break;
    }
  }
  return matches;
}

// Export for vanilla script environment
window.LetterJamData = {
  RU_OFFICIAL_DECK,
  EN_OFFICIAL_DECK,
  RU_WORDS_BY_LENGTH,
  EN_WORDS_BY_LENGTH,
  isVowel,
  createShuffledDeck,
  dealBalancedHand,
  isValidWord,
  findPossibleWords,
  findClueSuggestions
};
