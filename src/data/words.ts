// Letter Jam official card deck distributions
export const RUSSIAN_DECK_COUNTS: Record<string, number> = {
  'А': 5, 'Б': 2, 'В': 3, 'Г': 2, 'Д': 3, 'Е': 5, 'Ж': 1, 'З': 2,
  'И': 4, 'К': 4, 'Л': 3, 'М': 3, 'Н': 4, 'О': 5, 'П': 3, 'Р': 4,
  'С': 4, 'Т': 4, 'У': 3, 'Ф': 1, 'Х': 1, 'Ц': 1, 'Ч': 2, 'Ш': 1,
  'Щ': 1, 'Ы': 2, 'Ь': 2, 'Э': 1, 'Ю': 1, 'Я': 2
};

export const ENGLISH_DECK_COUNTS: Record<string, number> = {
  'A': 4, 'B': 2, 'C': 3, 'D': 3, 'E': 6, 'F': 2, 'G': 2, 'H': 3,
  'I': 4, 'J': 1, 'K': 2, 'L': 3, 'M': 3, 'N': 3, 'O': 4, 'P': 2,
  'Q': 1, 'R': 4, 'S': 4, 'T': 4, 'U': 3, 'V': 1, 'W': 2, 'X': 1,
  'Y': 2, 'Z': 1
};

export const RU_VOWELS = new Set(['А', 'Е', 'И', 'О', 'У', 'Ы', 'Э', 'Ю', 'Я']);
export const EN_VOWELS = new Set(['A', 'E', 'I', 'O', 'U', 'Y']);

export function isVowel(char: string, lang: 'ru' | 'en'): boolean {
  const uc = char.toUpperCase();
  return lang === 'ru' ? RU_VOWELS.has(uc) : EN_VOWELS.has(uc);
}

export function createShuffledDeck(lang: 'ru' | 'en'): string[] {
  const counts = lang === 'ru' ? RUSSIAN_DECK_COUNTS : ENGLISH_DECK_COUNTS;
  const cards: string[] = [];
  for (const [char, count] of Object.entries(counts)) {
    for (let i = 0; i < count; i++) {
      cards.push(char);
    }
  }
  // Fisher-Yates shuffle
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

// Guaranteed balanced hand of cards with a healthy ratio of vowels and consonants
export function dealBalancedHand(lang: 'ru' | 'en', targetWordLength: number = 5, totalCount: number = 14): string[] {
  const deck = createShuffledDeck(lang);
  const vowelsPool = deck.filter(c => isVowel(c, lang));
  const consonantsPool = deck.filter(c => !isVowel(c, lang));

  // Seed with 1-2 guaranteed valid words of the target length so the player always has rich options
  const dictionary = lang === 'ru' ? RU_WORDS_BY_LENGTH[targetWordLength] : EN_WORDS_BY_LENGTH[targetWordLength];
  const seedWord = dictionary && dictionary.length > 0 
    ? dictionary[Math.floor(Math.random() * dictionary.length)] 
    : '';

  const hand: string[] = seedWord ? seedWord.split('') : [];

  // Count current vowels and consonants from seed
  let vCount = hand.filter(c => isVowel(c, lang)).length;
  let cCount = hand.filter(c => !isVowel(c, lang)).length;

  // We want at least 5 vowels (around 35-40%) and at least 7 consonants (around 55-60%) in a 14-card hand
  const minVowels = Math.max(5, Math.ceil(totalCount * 0.35));
  const minConsonants = Math.max(7, Math.ceil(totalCount * 0.50));

  let vPtr = 0;
  let cPtr = 0;

  // Ensure minimum vowels
  while (vCount < minVowels && vPtr < vowelsPool.length && hand.length < totalCount) {
    hand.push(vowelsPool[vPtr++]);
    vCount++;
  }

  // Ensure minimum consonants
  while (cCount < minConsonants && cPtr < consonantsPool.length && hand.length < totalCount) {
    hand.push(consonantsPool[cPtr++]);
    cCount++;
  }

  // Fill remaining slots from mixed deck
  for (const card of deck) {
    if (hand.length >= totalCount) break;
    if (isVowel(card, lang)) {
      if (vCount < totalCount - minConsonants) {
        hand.push(card);
        vCount++;
      }
    } else {
      hand.push(card);
      cCount++;
    }
  }

  // Shuffle final hand so seed letters are mixed
  for (let i = hand.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [hand[i], hand[j]] = [hand[j], hand[i]];
  }

  return hand;
}


// Curated high-frequency balanced word lists for Russian
export const RU_WORDS_BY_LENGTH: Record<number, string[]> = {
  3: [
    'КОТ', 'ДОМ', 'ЛЕС', 'МЕД', 'МИР', 'СОК', 'ЧАЙ', 'НОС', 'РОТ', 'САД',
    'МАК', 'ЛУГ', 'БОР', 'ВЕК', 'ДЫМ', 'ШАР', 'СЫР', 'МЯЧ', 'ЛУЧ', 'КИТ',
    'ДУБ', 'РАК', 'ТОК', 'РОГ', 'МАТ', 'БАК', 'ПАР', 'ВОР', 'РОМ', 'БЫК',
    'ПЕС', 'КУБ', 'МЕЛ', 'КОМ', 'ГАЗ', 'СОН', 'РОС', 'МАР', 'ЛИС', 'ЛЕД',
    'ЯМА', 'ЭХО', 'УХО', 'УСЫ', 'ОСА', 'ИВА', 'ЕЖИК', 'АУД'
  ],
  4: [
    'МОСТ', 'СТОЛ', 'ВОДА', 'РЕКА', 'НЕБО', 'ЗИМА', 'ЛЕТО', 'ГРИБ', 'ДРУГ', 'ПОРТ',
    'ТОРТ', 'ВОЛК', 'ЛИСА', 'СНЕГ', 'КЛЮЧ', 'КРАН', 'КНИГ', 'РОЗА', 'ЛУНА', 'ГРОМ',
    'ДВОР', 'ПОЛЕ', 'РЫБА', 'ЗМЕЯ', 'ОКНО', 'УТРО', 'ЗВОН', 'ПЛАН', 'СВЕТ', 'ТИГР',
    'СЛОН', 'БОРТ', 'ГРАД', 'КУСТ', 'КРАБ', 'ЛИСТ', 'ПАРК', 'ПЛЯЖ', 'КИНО', 'КРЕМ',
    'МУХА', 'НОТА', 'ОЧКИ', 'ПУТЬ', 'РАМА', 'СЕМЯ', 'СЛЕД', 'УТКА', 'ХЛЕБ', 'ЦВЕТ',
    'ЦИРК', 'ЧАСЫ', 'ШАГ', 'ШКАФ', 'ЩИТ', 'ЮБКА', 'ЯГНЕ', 'БРАТ', 'ВРАЧ', 'ГРУЗ'
  ],
  5: [
    'ПЕНЕК', 'АГЕНТ', 'АВТОР', 'БАГАЖ', 'БАНАН', 'БЕЛОК', 'БЕРЕГ', 'БИЛЕТ', 'БОКАЛ', 'БУБЕН',
    'БУКВА', 'ВЕСНА', 'ВЕТЕР', 'ВИРУС', 'ВОЛОС', 'ВОРОН', 'ВХОД', 'ГАРАЖ', 'ГОРОХ', 'ГОСТЬ',
    'ГРИВА', 'ГРОЗА', 'ДЕТЕР', 'ДИВАН', 'ДОЖДЬ', 'ДОСКА', 'ДРАКА', 'ДРОБЬ', 'ЖАКЕТ', 'ЖАРА',
    'ЗАВОД', 'ЗАКОН', 'ЗАМОК', 'ЗЕМЛЯ', 'ЗЕРНО', 'ИГРОК', 'ИСКРА', 'КАРАС', 'КАМЕН', 'КАНАЛ',
    'КАПЛЯ', 'КАРТА', 'КАСКА', 'КАТЕР', 'КЕПКА', 'КИОСК', 'КЛОУН', 'КОБРА', 'КОКОС', 'КОМАР',
    'КОМЕЦ', 'КОПЬЕ', 'КОРОБ', 'КОСТА', 'КОТЕЛ', 'КРАСА', 'КРЕСТ', 'КУКОЛ', 'КУРАЖ', 'КУРОР',
    'ЛАМПА', 'ЛИМОН', 'ЛОДКА', 'ЛОПУХ', 'МАРКА', 'МАСЛО', 'МАСКА', 'МЕДУЗ', 'МЕТРО', 'МЕШОК',
    'МОЛОТ', 'МОРОЗ', 'МУЗЕЙ', 'НАГРА', 'НАБОР', 'НАВЫК', 'НАНОС', 'НАРОД', 'НОСОК', 'ОБЛАК',
    'ОГОНЬ', 'ОКЕАН', 'ОЛЕНЬ', 'ОРЕЛ', 'ОРЕХИ', 'ОСЕНЬ', 'ОСТОВ', 'ОТДЕЛ', 'ОТПУС', 'ОХОТА',
    'ПАКЕТ', 'ПАЛЬМ', 'ПАПКА', 'ПАРАД', 'ПАРОМ', 'ПАРУС', 'ПАСТА', 'ПАУК', 'ПЕВЕЦ', 'ПЕНАЛ',
    'ПЕСОК', 'ПЕТУХ', 'ПИРОГ', 'ПИСЬМ', 'ПЛИТА', 'ПОЕЗД', 'ПОЛКА', 'ПОЧТА', 'ПРИНЦ', 'ПУЛЬС',
    'РАНЕЦ', 'РОБОТ', 'САХАР', 'СВЕЧА', 'СЕВЕР', 'СИРОП', 'СКЛАД', 'СОКОЛ', 'СПОРТ', 'СТЕНА',
    'ТАБУН', 'ТАБЛИ', 'ТАЙНА', 'ТАКСИ', 'ТЕАТР', 'ТЕПЛО', 'ТИРАЖ', 'ТОМАТ', 'ТОПОР', 'ТРАВА',
    'ТУМАН', 'ТУРИС', 'УГОЛЬ', 'УЛИЦА', 'УЛЫБКА', 'УСПЕХ', 'ФАКЕЛ', 'ФИКУС', 'ФИЛЬМ', 'ФЛАКО',
    'ХОЛОД', 'ХОМЯК', 'ЦВЕТО', 'ЦЕНТР', 'ЦЫПЛЕ', 'ЧАЙКА', 'ЧЕРЕП', 'ЧЕМОД', 'ШАЛАШ', 'ШАРФ',
    'ШКОЛА', 'ШЛЯПА', 'ЩЕНОК', 'ЮНОША', 'ЯГОДА', 'ЯКОРЬ', 'ЯБЛОК', 'ЯЩИКИ'
  ],
  6: [
    'АНАНАС', 'АПРЕЛЬ', 'БАЛКОН', 'БАНКИР', 'БЕРЕЗА', 'БОЛОТО', 'БУМАГА', 'ВЕКТОР', 'ВОКЗАЛ', 'ВОРОТА',
    'ВУЛКАН', 'ГАЛСЕР', 'ГИМНАЗ', 'ГЛОБУС', 'ГОРОДО', 'ГРАДУС', 'ДЕРЕВО', 'ДЖОКЕР', 'ДИКТОР', 'ДОЛИНА',
    'ДОРОГА', 'ДРАКОН', 'ЖЕЛЕЗО', 'ЖУРНАЛ', 'ЗАГАДКА', 'ЗАЩИТА', 'ЗВЕЗДА', 'ЗОНТИК', 'КАРЕТА', 'КАЧЕЛИ',
    'КЛЕВЕР', 'КОМПАС', 'КОНТУР', 'КОРАБЛ', 'КОРОНА', 'КОСТЕР', 'ЛАГУНА', 'ЛАВИНА', 'МАЛИНА', 'МИНУТА',
    'МОЛНИЯ', 'МОНЕТА', 'МОСТИК', 'ОСТРОВ', 'ПАЛАТК', 'ПАРКЕТ', 'ПАТРУЛ', 'ПЕЙЗАЖ', 'ПЛАСТИ', 'ПОБЕДА',
    'РАДУГА', 'РАКЕТА', 'РАССВЕ', 'РОДНИК', 'СЕРДЦЕ', 'СОЛНЦЕ', 'СТАКАН', 'СУНДУК', 'УРАГАН', 'ФОНАРЬ'
  ],
  7: [
    'АБРИКОС', 'АВТОБУС', 'АЙСБЕРГ', 'АКВАРИУ', 'БАРАБАН', 'БАБОЧКА', 'БАШМАК', 'БЕРЕЖОК', 'БЛОКНОТ', 'БОГАТЫР',
    'ВЕЛОСИП', 'ВЕРШИНА', 'ВОЛШЕБН', 'ГОРИЗОН', 'ДЕЛЬФИН', 'КАПИТАН', 'КОМПАСЫ', 'КОРАБЛИ', 'ЛАБИРИН', 'МАРШРУТ',
    'МЕЛЬНИЦ', 'ОБЕЛИСК', 'ПАРУСНИ', 'ПИРАМИД', 'ПЛАНЕТА', 'ПОДАРОК', 'ПОСЕЛОК', 'РОДНИКИ', 'САМОЛЕТ', 'СОЛДАТЫ',
    'СПУТНИК', 'ФАКУЛЬТ', 'ФОНТАНЫ', 'ЧЕМОДАН', 'ШОКОЛАД', 'ЮБИЛЕЙН', 'ЯРМАРКА'
  ]
};

// Curated high-frequency balanced word lists for English
export const EN_WORDS_BY_LENGTH: Record<number, string[]> = {
  3: [
    'CAT', 'DOG', 'SUN', 'BOX', 'CUP', 'HAT', 'CAR', 'BUS', 'PIG', 'MAP',
    'BAT', 'PEN', 'FOX', 'COW', 'BED', 'LOG', 'JAM', 'KEY', 'BAG', 'ICE',
    'FAN', 'NET', 'POT', 'TOP', 'NUT', 'SKY', 'SEA', 'RED', 'RUN', 'WIN',
    'EGG', 'OWL', 'ANT', 'BEE', 'PAN', 'PIN', 'TAP', 'LIP', 'RIB', 'TOY'
  ],
  4: [
    'BOOK', 'FISH', 'FROG', 'BIRD', 'STAR', 'MOON', 'SNOW', 'RAIN', 'WIND', 'FIRE',
    'TREE', 'LEAF', 'BOAT', 'SHIP', 'DOOR', 'BELL', 'RING', 'GOLD', 'BEAR', 'LION',
    'WOLF', 'DUCK', 'CRAB', 'DEER', 'CAKE', 'MILK', 'SOUP', 'FORK', 'DESK', 'LAMP',
    'ROSE', 'PARK', 'CAMP', 'ROAD', 'HILL', 'ROCK', 'SAND', 'WAVE', 'COAT', 'SHOE',
    'CORN', 'FLAG', 'DRUM', 'KITE', 'NEST', 'ROPE', 'TENT', 'COIN', 'VASE', 'YARN'
  ],
  5: [
    'APPLE', 'BREAD', 'CHAIR', 'CLOCK', 'CLOUD', 'CROWN', 'DREAM', 'EAGLE', 'EARTH', 'FEAST',
    'FLAME', 'FRUIT', 'GHOST', 'GRAPE', 'HEART', 'HORSE', 'HOUSE', 'LIGHT', 'MONEY', 'MUSIC',
    'NIGHT', 'OCEAN', 'PAINT', 'PEACH', 'PIANO', 'PILOT', 'PLANT', 'QUEEN', 'RIVER', 'ROBOT',
    'SCALE', 'SHARK', 'SHEEP', 'SNAKE', 'SPACE', 'SPOON', 'STAMP', 'STONE', 'STORM', 'SUGAR',
    'SWORD', 'TIGER', 'TRAIN', 'TRUCK', 'TULIP', 'WATER', 'WHEEL', 'ZEBRA', 'BEACH', 'LEMON',
    'MANGO', 'MELON', 'PEARL', 'PRIZE', 'SHORE', 'SMILE', 'SPARK', 'TOWER', 'VALVE', 'WATCH'
  ],
  6: [
    'BANANA', 'BASKET', 'BRIDGE', 'CASTLE', 'CHERRY', 'CHURCH', 'CIRCUS', 'COFFEE', 'DRAGON', 'FOREST',
    'GARDEN', 'GUITAR', 'HAMMER', 'ISLAND', 'JUNGLE', 'KNIGHT', 'LADDER', 'MARKET', 'MIRROR', 'MONKEY',
    'ORANGE', 'PALACE', 'PARROT', 'PEPPER', 'PENCIL', 'PLANET', 'POCKET', 'RABBIT', 'ROCKET', 'SAILOR',
    'SHIELD', 'SILVER', 'SPRING', 'STATUE', 'STREET', 'SUMMER', 'TEMPLE', 'VIOLIN', 'WALNUT', 'WINTER'
  ],
  7: [
    'BALLOON', 'BLANKET', 'CABINET', 'CAPTAIN', 'DOLPHIN', 'FEATHER', 'GLACIER', 'HIGHWAY', 'JOURNEY', 'LANTERN',
    'LEOPARD', 'MONSTER', 'OCTOPUS', 'PENGUIN', 'PYRAMID', 'RAINBOW', 'SCISSOR', 'SOLDIER', 'SPARROW', 'SUNRISE',
    'THEATER', 'TORNADO', 'TREASUR', 'UNICORN', 'VILLAGE', 'VOLCANO', 'WEATHER', 'WHISTLE', 'WINDMILL', 'AIRPORT'
  ]
};

// Full lookup sets for instant word validation
const ALL_RU_WORDS = new Set<string>();
for (const list of Object.values(RU_WORDS_BY_LENGTH)) {
  for (const w of list) ALL_RU_WORDS.add(w.toUpperCase());
}

const ALL_EN_WORDS = new Set<string>();
for (const list of Object.values(EN_WORDS_BY_LENGTH)) {
  for (const w of list) ALL_EN_WORDS.add(w.toUpperCase());
}

export function isValidWord(word: string, lang: 'ru' | 'en'): boolean {
  const clean = word.trim().toUpperCase();
  if (clean.length < 3) return false;
  const set = lang === 'ru' ? ALL_RU_WORDS : ALL_EN_WORDS;
  // If in curated set, definitely valid
  if (set.has(clean)) return true;
  // Also basic regex sanity check (only allowed alphabet characters)
  const regex = lang === 'ru' ? /^[А-ЯЁ]{3,12}$/ : /^[A-Z]{3,12}$/;
  // In Letter Jam rules: "Any word is a legal clue as long as you believe it's a real word"
  return regex.test(clean);
}

// Find words that can be made from a hand of cards (allowing wildcards or letter subsets)
export function findPossibleWords(
  handLetters: string[],
  lang: 'ru' | 'en',
  targetLength: number,
  limit: number = 8
): string[] {
  const dictionary = lang === 'ru' ? RU_WORDS_BY_LENGTH[targetLength] : EN_WORDS_BY_LENGTH[targetLength];
  if (!dictionary) return [];

  const handCounts: Record<string, number> = {};
  for (const c of handLetters) {
    const uc = c.toUpperCase();
    handCounts[uc] = (handCounts[uc] || 0) + 1;
  }

  const results: string[] = [];

  for (const word of dictionary) {
    const wordCounts: Record<string, number> = {};
    for (const c of word) {
      wordCounts[c] = (wordCounts[c] || 0) + 1;
    }

    let canMake = true;
    for (const [char, reqCount] of Object.entries(wordCounts)) {
      if ((handCounts[char] || 0) < reqCount) {
        canMake = false;
        break;
      }
    }

    if (canMake) {
      results.push(word);
      if (results.length >= limit) break;
    }
  }

  // If strict match didn't yield enough, allow 1 wildcard match from hand
  if (results.length < limit) {
    for (const word of dictionary) {
      if (results.includes(word)) continue;
      const wordCounts: Record<string, number> = {};
      for (const c of word) {
        wordCounts[c] = (wordCounts[c] || 0) + 1;
      }
      let missingCount = 0;
      for (const [char, reqCount] of Object.entries(wordCounts)) {
        const available = handCounts[char] || 0;
        if (available < reqCount) {
          missingCount += (reqCount - available);
        }
      }
      if (missingCount <= 1) {
        results.push(word);
        if (results.length >= limit) break;
      }
    }
  }

  // Fallback to random pick from dictionary if hand was tough
  if (results.length === 0) {
    const shuffled = [...dictionary].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, limit);
  }

  return results;
}

// Find possible clue words from the currently visible letters on table + wildcard
export function findClueSuggestions(
  visibleLetters: string[],
  hasWildcard: boolean,
  lang: 'ru' | 'en',
  limit: number = 6
): string[] {
  const availableSet = new Set(visibleLetters.map(l => l.toUpperCase()));
  const allWordLists = lang === 'ru' ? RU_WORDS_BY_LENGTH : EN_WORDS_BY_LENGTH;

  const suggestions: { word: string; length: number; playersHelpedCount?: number }[] = [];

  for (const length of [4, 5, 6, 7]) {
    const list = allWordLists[length] || [];
    for (const word of list) {
      let missingDistinctLetters = 0;
      for (const c of word) {
        if (!availableSet.has(c)) {
          missingDistinctLetters++;
        }
      }
      // If all letters are in visible pool, or at most 1 distinct missing letter if wildcard available
      if (missingDistinctLetters === 0 || (hasWildcard && missingDistinctLetters === 1)) {
        suggestions.push({ word, length });
      }
    }
  }

  // Sort by length descending (longer clues give better deductions in Letter Jam!)
  suggestions.sort((a, b) => b.length - a.length);
  return suggestions.slice(0, limit).map(s => s.word);
}
