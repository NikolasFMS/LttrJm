/**
 * Letter Jam (Букводжем) - Standalone Vanilla JS Edition
 * Full Game Engine, Audio Synthesizer, State Machine & UI Handlers
 */

(function () {
  'use strict';

  // --- Constants & Config ---
  const STORAGE_KEY = 'letterjam_vanilla_v1';
  const THEME_KEY = 'letterjam_vanilla_theme';
  const PLAYER_COLORS = ['#E11D48', '#2563EB', '#16A34A', '#D97706', '#9333EA', '#0891B2'];

  // --- Bilingual Translations ---
  const I18N = {
    ru: {
      appTitle: 'Букводжем',
      selectLang: 'Язык партии (выбирается только в начале):',
      screen1Title: 'Игроки за столом',
      screen1Subtitle: 'Добавьте от 2 до 6 игроков по часовой стрелке.',
      tableOrder: 'ПОРЯДОК ЗА СТОЛОМ',
      playersOutOfMax: 'из 6 игроков',
      preparesFor: '→ готовит слово для:',
      dummyStandsNotice: 'В игре всегда 6 подставок. Недостающие места займут виртуальные подставки со скрытыми подсказками!',
      btnNextDiff: 'Выбрать сложность',
      screen2Title: 'Параметры и подготовка',
      screen2Subtitle: 'Выберите длину секретных слов и способ создания слов.',
      wordLenHeader: 'ДЛИНА СЕКРЕТНЫХ СЛОВ:',
      modeHeader: 'СПОСОБ СОЗДАНИЯ СЛОВ:',
      modeCraftedTitle: 'Игроки придумывают друг другу',
      modeCraftedDesc: 'Каждый игрок выбирает буквы для соседа справа. Включает быстрые подсказки.',
      modeAutoTitle: 'Быстрый старт (Сгенерировать слова)',
      modeAutoDesc: 'Приложение мгновенно подберет сбалансированные слова из словаря за 1 клик.',
      btnStartGame: 'Начать составление слов',
      btnStartAuto: 'Сгенерировать и начать игру!',
      passDevice: 'Передать устройство',
      craftForNeighbor: 'Вы будете составлять слово из %length% букв для: %target%. %target% не должен(на) смотреть!',
      iAmCrafter: 'Я %name%, я держу телефон',
      autoPickRemaining: 'Сгенерировать слова автоматически для всех игроков',
      craftingBy: 'Составляет:',
      craftingFor: 'Для игрока:',
      suggestions: 'Быстрые варианты из доступных букв:',
      randomPick: 'Случайное',
      dealtCards: 'ВАШИ КАРТЫ ДЛЯ СОСТАВЛЕНИЯ:',
      confirmWord: 'Утвердить слово и передать',
      scramblePrivacy: 'Защитная шторка',
      cardsFor: 'Карты для: %name%',
      closeEyesNotice: '%name% должен(на) закрыть глаза! Телефон берет помощник.',
      unlockCurtain: '👁 Посмотреть буквы (Игрок не смотрит)',
      secretLettersFor: 'Секретные буквы для: %name%',
      scrambledCardsHeading: 'КАРТЫ ПЕРЕД ИГРОКОМ (СЛЕВА НАПРАВО):',
      inStandBadge: '★ Подставка',
      closedBadge: 'Закрыта',
      helperStep1: '1. Игрок %name% открывает глаза.',
      helperStep2: '2. Первая буква (Карта №1: «%letter%») сейчас на подставке — её видят ВСЕ остальные игроки!',
      helperStep3: '3. Остальные карты лежат перед игроком рубашкой вверх по порядку 2..%total%.',
      recordedNext: 'Записано! Следующий игрок',
      allReadyTable: 'Все готовы! К игровому столу',
      viewerTitle: 'КТО ДЕРЖИТ ТЕЛЕФОН?',
      allVisible: 'Общий стол (все буквы видны)',
      ownHidden: 'своя буква скрыта',
      allOpen: 'Все буквы открыты',
      hiddenWord: 'Скрыто',
      spellClueBtn: 'Дать подсказку',
      historyBtn: 'История',
      notepadBtn: 'Блокнот',
      finalBtn: 'Финал',
      advanceShort: 'Сменить',
      bonusShort: 'Бонус',
      discardShort: 'Сбросить',
      cardsUnit: 'карт',
      emptyLabel: 'Пусто',
      wildcardDesc: 'Джокер: любая 1 буква',
      bonusPool: 'Бонусы:',
      anagramTitle: '✨ Помощник подсказок из открытых букв',
      screen6Title: 'Финальное разгадывание',
      screen6Subtitle: 'Изучите свои записи. Переставьте буквы, чтобы сложить итоговое слово. Можно использовать бонусы и джокер!',
      calcScoreBtn: 'Рассчитать итоговый счёт команды',
      totalScoreTitle: 'Итоговый счёт команды',
      breakdownTitle: 'ДЕТАЛИЗАЦИЯ ОЧКОВ:',
      playAgain: 'Сыграть ещё раз',
      resetConfirmTitle: 'Сбросить партию?',
      resetConfirmDesc: 'Текущий прогресс будет очищен, и вы начнете новую партию с экрана настройки игроков.',
      finishConfirmTitle: 'Завершить игру?',
      finishConfirmDesc: 'Вы перейдете к разгадыванию секретных слов и официальному подсчёту очков.'
    },
    en: {
      appTitle: 'Letter Jam',
      selectLang: 'Game Language (choose at start):',
      screen1Title: 'Players at the Table',
      screen1Subtitle: 'Add 2 to 6 players in seated order around the table (clockwise).',
      tableOrder: 'TABLE SEATING ORDER',
      playersOutOfMax: 'of 6 players',
      preparesFor: '→ crafts word for:',
      dummyStandsNotice: 'Letter Jam always uses 6 stands. Dummy stands with card stacks and hidden clue tokens will fill empty seats!',
      btnNextDiff: 'Choose Difficulty',
      screen2Title: 'Game Difficulty & Setup',
      screen2Subtitle: 'Choose secret word length and word preparation mode.',
      wordLenHeader: 'SECRET WORD LENGTH:',
      modeHeader: 'WORD PREPARATION MODE:',
      modeCraftedTitle: 'Players craft words for each other',
      modeCraftedDesc: 'Official rules. Players pick letter cards for neighbor. Includes fast suggestions.',
      modeAutoTitle: 'Fast Start (Auto-generate words)',
      modeAutoDesc: 'App automatically chooses balanced dictionary words in 1 second.',
      btnStartGame: 'Start Word Crafting',
      btnStartAuto: 'Generate & Start Playing!',
      passDevice: 'Pass Device',
      craftForNeighbor: 'You will craft a %length%-letter word for: %target%. %target% must look away!',
      iAmCrafter: 'I am %name%, holding the device',
      autoPickRemaining: 'Auto-generate words for all remaining players',
      craftingBy: 'Crafted by:',
      craftingFor: 'For player:',
      suggestions: 'Suggested words from available letters:',
      randomPick: 'Random',
      dealtCards: 'YOUR DEALT LETTERS FOR CRAFTING:',
      confirmWord: 'Confirm Word & Pass',
      scramblePrivacy: 'Privacy Shield',
      cardsFor: 'Cards for: %name%',
      closeEyesNotice: '%name% must close their eyes! A helper takes the device.',
      unlockCurtain: '👁 View Scrambled Letters (Player looking away)',
      secretLettersFor: 'Secret letters for: %name%',
      scrambledCardsHeading: 'CARDS IN FRONT OF PLAYER (LEFT TO RIGHT):',
      inStandBadge: '★ In Stand',
      closedBadge: 'Face Down',
      helperStep1: '1. Player %name% opens their eyes.',
      helperStep2: '2. Card #1 («%letter%») is in the stand — visible to EVERY other player!',
      helperStep3: '3. Other cards stay face down in front of player in order 2..%total%.',
      recordedNext: 'Recorded! Next Player',
      allReadyTable: 'All Set! Go to Table',
      viewerTitle: 'WHO IS HOLDING THE DEVICE?',
      allVisible: 'Shared Table (All letters visible)',
      ownHidden: 'own letter hidden',
      allOpen: 'All letters visible',
      hiddenWord: 'Hidden',
      spellClueBtn: 'Give a Clue',
      historyBtn: 'History',
      notepadBtn: 'Notepad',
      finalBtn: 'Final',
      advanceShort: 'Next',
      bonusShort: 'Bonus',
      discardShort: 'Discard',
      cardsUnit: 'cards',
      emptyLabel: 'Empty',
      wildcardDesc: 'Wildcard: any 1 letter',
      bonusPool: 'Bonuses:',
      anagramTitle: '✨ Clue suggestions from open letters',
      screen6Title: 'Final Word Unscramble',
      screen6Subtitle: 'Review your clues, deduce your cards, and form a valid word. You may use bonus cards and wildcard!',
      calcScoreBtn: 'Calculate Final Team Score',
      totalScoreTitle: 'Total Team Score',
      breakdownTitle: 'POINTS BREAKDOWN:',
      playAgain: 'Play Again',
      resetConfirmTitle: 'Reset Game?',
      resetConfirmDesc: 'Current progress will be cleared and a new game will start from player setup.',
      finishConfirmTitle: 'End Game?',
      finishConfirmDesc: 'Proceed to final word unscrambling and official score calculation.'
    }
  };

  // --- Web Audio API Tactile Sound Synthesizer ---
  class SoundManager {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }
    init() {
      if (!this.ctx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) this.ctx = new AudioContext();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }
    playClick() {
      if (!this.enabled) return;
      try {
        this.init();
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.04);
        gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.04);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.04);
      } catch (e) {}
    }
    playChime() {
      if (!this.enabled) return;
      try {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        [523.25, 659.25, 783.99].forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + i * 0.08);
          gain.gain.setValueAtTime(0.15, now + i * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.4);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now + i * 0.08);
          osc.stop(now + i * 0.08 + 0.4);
        });
      } catch (e) {}
    }
    playFanfare() {
      if (!this.enabled) return;
      try {
        this.init();
        if (!this.ctx) return;
        const notes = [440, 554.37, 659.25, 880];
        const now = this.ctx.currentTime;
        notes.forEach((freq, i) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.1);
          gain.gain.setValueAtTime(0.2, now + i * 0.1);
          gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.5);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now + i * 0.1);
          osc.stop(now + i * 0.1 + 0.5);
        });
      } catch (e) {}
    }
  }

  const sound = new SoundManager();

  // --- Initial State Factory ---
  function createDefaultState(lang = 'ru') {
    return {
      version: '1.0.0',
      phase: 'SETUP_PLAYERS',
      round: 1,
      settings: {
        language: lang,
        wordLength: 5,
        creationMode: 'player_crafted',
        soundEnabled: true,
        enableClueAssistant: true,
        enableDeductionSheet: true,
        enableTimer: false,
        timerSeconds: 120,
        blindSafetyMode: true
      },
      players: [
        { id: 'player_1', name: lang === 'ru' ? 'Алексей' : 'Alice', color: PLAYER_COLORS[0], originalWord: '', scrambledLetters: [], currentLetterIndex: 0, guesses: [], redTokensTaken: 0, greenTokensTaken: 0, bonusCards: [] },
        { id: 'player_2', name: lang === 'ru' ? 'Мария' : 'Bob', color: PLAYER_COLORS[1], originalWord: '', scrambledLetters: [], currentLetterIndex: 0, guesses: [], redTokensTaken: 0, greenTokensTaken: 0, bonusCards: [] },
        { id: 'player_3', name: lang === 'ru' ? 'Дмитрий' : 'Charlie', color: PLAYER_COLORS[2], originalWord: '', scrambledLetters: [], currentLetterIndex: 0, guesses: [], redTokensTaken: 0, greenTokensTaken: 0, bonusCards: [] },
        { id: 'player_4', name: lang === 'ru' ? 'Анна' : 'Diana', color: PLAYER_COLORS[3], originalWord: '', scrambledLetters: [], currentLetterIndex: 0, guesses: [], redTokensTaken: 0, greenTokensTaken: 0, bonusCards: [] }
      ],
      activeCraftingIndex: 0,
      activeScrambleIndex: 0,
      activeViewerId: 'player_1',
      dealtHands: {},
      flowerSetup: {
        redTokensAvailable: 4,
        greenTokensOnLeaves: 2,
        greenTokenInCenterAvailable: false,
        greenTokenInCenterClaimed: false
      },
      nonPlayerStands: [],
      remainingMainDeck: [],
      bonusLetters: [],
      clueHistory: []
    };
  }

  // --- Game Engine Controller ---
  class LetterJamEngine {
    constructor() {
      this.state = this.loadState();
      this.theme = localStorage.getItem(THEME_KEY) || 'light';
      this.timerInterval = null;
      this.timerSecondsLeft = 120;
      this.isTimerRunning = false;
      this.eliminatedAlphabet = {};
      this.initDom();
    }

    loadState() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) return JSON.parse(saved);
      } catch (e) {}
      return createDefaultState('ru');
    }

    saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch (e) {}
    }

    t(key) {
      const lang = this.state.settings.language || 'ru';
      return I18N[lang][key] || I18N.ru[key] || key;
    }

    setTheme(theme) {
      this.theme = theme;
      localStorage.setItem(THEME_KEY, theme);
      if (theme === 'dark') {
        document.body.classList.add('dark');
        document.getElementById('theme-icon-moon').innerHTML = '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>';
      } else {
        document.body.classList.remove('dark');
        document.getElementById('theme-icon-moon').innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
      }
    }

    initDom() {
      this.setTheme(this.theme);
      sound.enabled = Boolean(this.state.settings.soundEnabled);

      // Header Listeners
      document.getElementById('logo-reset-btn').addEventListener('click', () => {
        sound.playClick();
        this.showConfirm(
          this.t('resetConfirmTitle'),
          this.t('resetConfirmDesc'),
          () => this.resetGame()
        );
      });

      document.getElementById('btn-toggle-theme').addEventListener('click', () => {
        sound.playClick();
        this.setTheme(this.theme === 'dark' ? 'light' : 'dark');
      });

      document.getElementById('btn-open-rules').addEventListener('click', () => {
        sound.playClick();
        this.openModal('modal-rules');
        this.renderRulesModal('discussion');
      });

      document.getElementById('btn-open-settings').addEventListener('click', () => {
        sound.playClick();
        this.openModal('modal-settings');
        this.syncSettingsModal();
      });

      // Modals close buttons
      document.querySelectorAll('.modal-close-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const overlay = e.target.closest('.modal-overlay');
          if (overlay) overlay.classList.remove('active');
        });
      });

      // Screen 1: Language toggle buttons
      document.querySelectorAll('.lang-toggle-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const lang = e.target.getAttribute('data-lang');
          this.changeLanguage(lang);
        });
      });

      // Screen 1: Presets
      document.querySelectorAll('.preset-btn[data-preset]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const count = parseInt(e.target.getAttribute('data-preset'), 10);
          this.applyPlayerPreset(count);
        });
      });

      // Screen 1: Add player
      document.getElementById('btn-add-player').addEventListener('click', () => this.addPlayerFromInput());
      document.getElementById('new-player-input').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') this.addPlayerFromInput();
      });

      // Screen 1: Proceed to difficulty
      document.getElementById('btn-to-difficulty').addEventListener('click', () => {
        sound.playClick();
        this.goToScreen('screen-difficulty');
      });

      // Screen 2: Difficulty length buttons
      document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const target = e.target.closest('.diff-btn');
          const len = parseInt(target.getAttribute('data-len'), 10);
          this.state.settings.wordLength = len;
          document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
          target.classList.add('active');
          sound.playClick();
        });
      });

      // Screen 2: Mode selection cards
      document.querySelectorAll('.mode-card').forEach(card => {
        card.addEventListener('click', (e) => {
          const target = e.target.closest('.mode-card');
          const mode = target.getAttribute('data-mode');
          this.state.settings.creationMode = mode;
          document.querySelectorAll('.mode-card').forEach(c => {
            c.classList.remove('active');
            c.querySelector('input').checked = false;
          });
          target.classList.add('active');
          target.querySelector('input').checked = true;
          sound.playClick();
        });
      });

      document.getElementById('btn-back-to-players').addEventListener('click', () => {
        sound.playClick();
        this.goToScreen('screen-players');
      });

      document.getElementById('btn-start-game').addEventListener('click', () => {
        sound.playClick();
        this.startGameSetup();
      });

      // Screen 3: Crafting buttons
      document.getElementById('btn-unlock-crafting').addEventListener('click', () => {
        sound.playClick();
        document.getElementById('crafting-curtain').style.display = 'none';
        document.getElementById('crafting-active-form').style.display = 'block';
      });

      document.getElementById('btn-auto-pick-all').addEventListener('click', () => {
        sound.playChime();
        this.autoGenerateAllWords();
      });

      document.getElementById('btn-clear-crafting').addEventListener('click', () => {
        document.getElementById('crafting-word-input').value = '';
        this.updateCraftingPreview();
      });

      document.getElementById('crafting-word-input').addEventListener('input', () => {
        this.updateCraftingPreview();
      });

      document.getElementById('btn-confirm-crafted-word').addEventListener('click', () => {
        this.confirmCraftedWord();
      });

      // Screen 4: Scramble buttons
      document.getElementById('btn-unlock-scramble').addEventListener('click', () => {
        sound.playClick();
        document.getElementById('scramble-curtain').style.display = 'none';
        document.getElementById('scramble-active-view').style.display = 'block';
      });

      document.getElementById('btn-next-scramble-player').addEventListener('click', () => {
        sound.playClick();
        this.proceedNextScramblePlayer();
      });

      // Screen 5: Table Action Bar buttons
      document.getElementById('btn-open-clue-speller').addEventListener('click', () => {
        sound.playClick();
        this.openClueSpeller();
      });

      document.getElementById('btn-open-history').addEventListener('click', () => {
        sound.playClick();
        this.openHistoryModal();
      });

      document.getElementById('btn-open-notepad').addEventListener('click', () => {
        sound.playClick();
        this.openNotepadModal();
      });

      document.getElementById('btn-open-finish').addEventListener('click', () => {
        sound.playClick();
        this.showConfirm(
          this.t('finishConfirmTitle'),
          this.t('finishConfirmDesc'),
          () => {
            this.state.phase = 'ENDGAME_UNSCRAMBLE';
            this.saveState();
            this.renderEndGameScreen();
            this.goToScreen('screen-endgame');
          }
        );
      });

      document.getElementById('anagram-header-toggle').addEventListener('click', () => {
        const content = document.getElementById('anagram-suggestions-content');
        const arrow = document.getElementById('anagram-toggle-arrow');
        const isHidden = content.style.display === 'none';
        content.style.display = isHidden ? 'flex' : 'none';
        arrow.textContent = isHidden ? '▲' : '▼';
      });

      // Discussion timer buttons
      document.getElementById('btn-timer-toggle').addEventListener('click', () => this.toggleDiscussionTimer());
      document.getElementById('btn-timer-reset').addEventListener('click', () => this.resetDiscussionTimer());

      // Screen 6: Final score calc
      document.getElementById('btn-calculate-final-score').addEventListener('click', () => this.calculateFinalScore());
      document.getElementById('btn-play-again').addEventListener('click', () => this.resetGame());

      // Rules tabs
      document.querySelectorAll('#rules-tabs-bar button').forEach(b => {
        b.addEventListener('click', (e) => {
          document.querySelectorAll('#rules-tabs-bar button').forEach(x => x.classList.remove('active'));
          e.target.classList.add('active');
          const tab = e.target.getAttribute('data-tab');
          this.renderRulesModal(tab);
        });
      });

      // Initial Render
      this.updateStaticI18nLabels();
      this.renderScreenByPhase();
    }

    changeLanguage(lang) {
      if (this.state.settings.language === lang) return;
      this.state.settings.language = lang;
      sound.playClick();
      // Default player names
      const defaultNames = lang === 'ru'
        ? ['Алексей', 'Мария', 'Дмитрий', 'Анна']
        : ['Alice', 'Bob', 'Charlie', 'Diana'];
      this.state.players.forEach((p, i) => {
        if (defaultNames[i]) p.name = defaultNames[i];
      });
      this.updateStaticI18nLabels();
      this.renderPlayersList();
      this.saveState();
    }

    updateStaticI18nLabels() {
      const lang = this.state.settings.language;
      document.getElementById('app-header-title').textContent = this.t('appTitle');
      document.getElementById('lbl-select-lang').textContent = this.t('selectLang');
      document.getElementById('lbl-screen1-title').textContent = this.t('screen1Title');
      document.getElementById('lbl-screen1-subtitle').textContent = this.t('screen1Subtitle');
      document.getElementById('lbl-table-order').textContent = this.t('tableOrder');
      document.getElementById('lbl-btn-next-diff').textContent = this.t('btnNextDiff');

      document.getElementById('lbl-screen2-title').textContent = this.t('screen2Title');
      document.getElementById('lbl-screen2-subtitle').textContent = this.t('screen2Subtitle');
      document.getElementById('lbl-word-len-header').textContent = this.t('wordLenHeader');
      document.getElementById('lbl-mode-header').textContent = this.t('modeHeader');
      document.getElementById('lbl-mode-crafted-title').textContent = this.t('modeCraftedTitle');
      document.getElementById('lbl-mode-crafted-desc').textContent = this.t('modeCraftedDesc');
      document.getElementById('lbl-mode-auto-title').textContent = this.t('modeAutoTitle');
      document.getElementById('lbl-mode-auto-desc').textContent = this.t('modeAutoDesc');
      document.getElementById('lbl-btn-start').textContent = this.t('btnStartGame');

      document.getElementById('crafting-pass-header').textContent = this.t('passDevice');
      document.getElementById('btn-auto-pick-all').textContent = this.t('autoPickRemaining');
      document.getElementById('lbl-suggestions').textContent = this.t('suggestions');
      document.getElementById('btn-random-suggestion').textContent = this.t('randomPick');
      document.getElementById('lbl-dealt-cards').textContent = this.t('dealtCards');
      document.getElementById('btn-confirm-crafted-word').textContent = this.t('confirmWord') + ' →';

      document.getElementById('lbl-scramble-privacy').textContent = this.t('scramblePrivacy');
      document.getElementById('btn-unlock-scramble').textContent = this.t('unlockCurtain');
      document.getElementById('lbl-scramble-cards-heading').textContent = this.t('scrambledCardsHeading');

      document.getElementById('lbl-viewer-title').textContent = this.t('viewerTitle');
      document.getElementById('lbl-wildcard-desc').textContent = this.t('wildcardDesc');
      document.getElementById('lbl-anagram-title').textContent = this.t('anagramTitle');
      document.getElementById('lbl-btn-spell-clue').textContent = this.t('spellClueBtn');
      document.getElementById('lbl-btn-history').textContent = this.t('historyBtn');
      document.getElementById('lbl-btn-notepad').textContent = this.t('notepadBtn');
      document.getElementById('lbl-btn-finish').textContent = this.t('finalBtn');

      document.getElementById('lbl-screen6-title').textContent = this.t('screen6Title');
      document.getElementById('lbl-screen6-subtitle').textContent = this.t('screen6Subtitle');
      document.getElementById('lbl-btn-calc-score').textContent = this.t('calcScoreBtn');

      document.getElementById('lbl-total-score-title').textContent = this.t('totalScoreTitle');
      document.getElementById('lbl-breakdown-title').textContent = this.t('breakdownTitle');
      document.getElementById('lbl-btn-play-again').textContent = this.t('playAgain');

      // Update lang toggle buttons active status
      document.querySelectorAll('.lang-toggle-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
      });
    }

    goToScreen(screenId) {
      document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
      const target = document.getElementById(screenId);
      if (target) {
        target.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      // Update header HUD display
      const headerHud = document.getElementById('header-hud');
      if (screenId === 'screen-table') {
        headerHud.style.display = 'flex';
        this.updateHeaderHud();
      } else {
        headerHud.style.display = 'none';
      }
    }

    renderScreenByPhase() {
      switch (this.state.phase) {
        case 'SETUP_PLAYERS':
          this.renderPlayersList();
          this.goToScreen('screen-players');
          break;
        case 'SETUP_DIFFICULTY':
          this.goToScreen('screen-difficulty');
          break;
        case 'WORD_CRAFTING':
          this.renderCraftingScreen();
          this.goToScreen('screen-crafting');
          break;
        case 'SCRAMBLE_SHEET':
          this.renderScrambleScreen();
          this.goToScreen('screen-scramble');
          break;
        case 'TABLE_PLAY':
          this.renderTableScreen();
          this.goToScreen('screen-table');
          break;
        case 'ENDGAME_UNSCRAMBLE':
          this.renderEndGameScreen();
          this.goToScreen('screen-endgame');
          break;
        default:
          this.renderPlayersList();
          this.goToScreen('screen-players');
      }
    }

    // --- Screen 1: Player Setup Logic ---
    renderPlayersList() {
      const container = document.getElementById('players-list-container');
      container.innerHTML = '';
      const players = this.state.players;
      const count = players.length;

      document.getElementById('lbl-players-count').textContent = `${count} ${this.t('playersOutOfMax')}`;
      document.getElementById('dummy-stands-notice').textContent =
        `В игре всегда задействовано 6 подставок. При ${count} игроках в центр стола автоматически добавятся ${6 - count} виртуальных подставок с колодами карт и скрытыми жетонами подсказок!`;

      // Update presets buttons active
      document.querySelectorAll('.preset-btn[data-preset]').forEach(b => {
        b.classList.toggle('active', parseInt(b.getAttribute('data-preset'), 10) === count);
      });

      players.forEach((p, idx) => {
        const nextIdx = (idx + 1) % count;
        const neighbor = players[nextIdx]?.name || `Player ${nextIdx + 1}`;

        const row = document.createElement('div');
        row.className = 'player-row';
        row.innerHTML = `
          <div class="seat-badge" style="background-color: ${p.color};">${idx + 1}</div>
          <div class="player-input-wrap">
            <input type="text" class="player-name-input" value="${p.name}" data-index="${idx}" maxlength="20">
            <div class="player-neighbor-hint">${this.t('preparesFor')} <strong>${neighbor}</strong></div>
          </div>
          <div class="row-actions">
            <button type="button" class="row-btn btn-up" data-index="${idx}" ${idx === 0 ? 'disabled style="opacity:0.2"' : ''}>▲</button>
            <button type="button" class="row-btn btn-down" data-index="${idx}" ${idx === count - 1 ? 'disabled style="opacity:0.2"' : ''}>▼</button>
            <button type="button" class="row-btn btn-del" data-index="${idx}" ${count <= 2 ? 'disabled style="opacity:0.2"' : ''}>✕</button>
          </div>
        `;

        // Row Listeners
        row.querySelector('.player-name-input').addEventListener('input', (e) => {
          this.state.players[idx].name = e.target.value.trim() || `Player ${idx + 1}`;
          this.saveState();
        });
        row.querySelector('.btn-up').addEventListener('click', () => this.movePlayer(idx, idx - 1));
        row.querySelector('.btn-down').addEventListener('click', () => this.movePlayer(idx, idx + 1));
        row.querySelector('.btn-del').addEventListener('click', () => this.removePlayer(idx));

        container.appendChild(row);
      });

      document.getElementById('add-player-wrap').style.display = count >= 6 ? 'none' : 'flex';
    }

    addPlayerFromInput() {
      const input = document.getElementById('new-player-input');
      const val = input.value.trim();
      if (!val || this.state.players.length >= 6) return;
      const idx = this.state.players.length;
      this.state.players.push({
        id: `player_${Date.now()}`,
        name: val,
        color: PLAYER_COLORS[idx % PLAYER_COLORS.length],
        originalWord: '',
        scrambledLetters: [],
        currentLetterIndex: 0,
        guesses: [],
        redTokensTaken: 0,
        greenTokensTaken: 0,
        bonusCards: []
      });
      input.value = '';
      sound.playClick();
      this.renderPlayersList();
      this.saveState();
    }

    removePlayer(index) {
      if (this.state.players.length <= 2) return;
      this.state.players.splice(index, 1);
      sound.playClick();
      this.renderPlayersList();
      this.saveState();
    }

    movePlayer(from, to) {
      if (to < 0 || to >= this.state.players.length) return;
      const [moved] = this.state.players.splice(from, 1);
      this.state.players.splice(to, 0, moved);
      sound.playClick();
      this.renderPlayersList();
      this.saveState();
    }

    applyPlayerPreset(count) {
      const lang = this.state.settings.language;
      const names = lang === 'ru'
        ? ['Алексей', 'Мария', 'Дмитрий', 'Анна', 'Ольга', 'Сергей']
        : ['Alice', 'Bob', 'Charlie', 'Diana', 'Evan', 'Fiona'];

      this.state.players = names.slice(0, count).map((name, i) => ({
        id: `player_${i + 1}`,
        name,
        color: PLAYER_COLORS[i % PLAYER_COLORS.length],
        originalWord: '',
        scrambledLetters: [],
        currentLetterIndex: 0,
        guesses: [],
        redTokensTaken: 0,
        greenTokensTaken: 0,
        bonusCards: []
      }));
      sound.playClick();
      this.renderPlayersList();
      this.saveState();
    }

    // --- Screen 2 & Game Start Setup ---
    startGameSetup() {
      const pCount = this.state.players.length;
      const lang = this.state.settings.language;
      const fullDeck = window.LetterJamData.createShuffledDeck(lang);

      // Determine flower clue tokens
      let redTokens = pCount >= 4 ? pCount : 6;
      let greenTokens = pCount === 6 ? 4 : pCount === 5 ? 3 : pCount === 4 ? 2 : 1;

      this.state.flowerSetup = {
        redTokensAvailable: redTokens,
        redTokensInitial: redTokens,
        greenTokensOnLeaves: greenTokens,
        greenTokenInCenterAvailable: false,
        greenTokenInCenterClaimed: false
      };

      // Non-player stands for remaining empty seats
      const nonPlayerCount = 6 - pCount;
      const stackSizes = [7, 8, 7, 8];
      let deckPointer = 0;
      this.state.nonPlayerStands = [];

      for (let i = 0; i < nonPlayerCount; i++) {
        const count = stackSizes[i] || 7;
        const dummyCards = fullDeck.slice(deckPointer, deckPointer + count);
        deckPointer += count;
        this.state.nonPlayerStands.push({
          id: `nonplayer_${i + 1}`,
          index: i + 1,
          name: lang === 'ru' ? `Виртуальный ${i + 1}` : `Dummy Stand ${i + 1}`,
          deck: dummyCards.slice(1),
          currentLetter: dummyCards[0] || null,
          hasGreenTokenUnder: true,
          tokenClaimed: false
        });
      }

      this.state.remainingMainDeck = fullDeck.slice(deckPointer);
      this.state.bonusLetters = [];
      this.state.clueHistory = [];
      this.state.round = 1;

      if (this.state.settings.creationMode === 'quick_auto') {
        this.autoGenerateAllWords();
      } else {
        // Deal 14 balanced letters to each crafter
        this.state.dealtHands = {};
        for (const p of this.state.players) {
          this.state.dealtHands[p.id] = window.LetterJamData.dealBalancedHand(
            lang,
            this.state.settings.wordLength,
            14
          );
        }
        this.state.activeCraftingIndex = 0;
        this.state.phase = 'WORD_CRAFTING';
        this.saveState();
        this.renderCraftingScreen();
        this.goToScreen('screen-crafting');
      }
    }

    autoGenerateAllWords() {
      const len = this.state.settings.wordLength;
      const lang = this.state.settings.language;
      const dict = lang === 'ru' ? window.LetterJamData.RU_WORDS_BY_LENGTH[len] : window.LetterJamData.EN_WORDS_BY_LENGTH[len];
      const list = [...dict].sort(() => Math.random() - 0.5);

      this.state.players.forEach((p, idx) => {
        const word = list[idx % list.length];
        const scrambled = word.split('').sort(() => Math.random() - 0.5);
        p.originalWord = word;
        p.scrambledLetters = scrambled;
        p.currentLetterIndex = 0;
        p.guesses = Array(len).fill('');
      });

      this.state.activeScrambleIndex = 0;
      this.state.phase = 'SCRAMBLE_SHEET';
      this.saveState();
      this.renderScrambleScreen();
      this.goToScreen('screen-scramble');
    }

    // --- Screen 3: Word Crafting Screen ---
    renderCraftingScreen() {
      const crafter = this.state.players[this.state.activeCraftingIndex];
      const count = this.state.players.length;
      const targetIdx = (this.state.activeCraftingIndex + 1) % count;
      const target = this.state.players[targetIdx];
      const wordLen = this.state.settings.wordLength;
      const lang = this.state.settings.language;

      // Curtain elements
      document.getElementById('crafting-curtain').style.display = 'block';
      document.getElementById('crafting-active-form').style.display = 'none';
      document.getElementById('crafting-curtain-title').textContent = `${this.t('passDevice')}: ${crafter.name}`;
      document.getElementById('crafting-curtain-desc').textContent = this.t('craftForNeighbor')
        .replace('%length%', wordLen)
        .replace(/%target%/g, target.name);
      document.getElementById('btn-unlock-crafting').textContent = this.t('iAmCrafter').replace('%name%', crafter.name);

      // Active form
      document.getElementById('lbl-crafting-by').textContent = `${this.t('craftingBy')} ${crafter.name}`;
      document.getElementById('lbl-crafting-for').textContent = `${this.t('craftingFor')} ${target.name} (${wordLen} ${this.t('cardsUnit')})`;
      document.getElementById('crafting-step-badge').textContent = `${this.state.activeCraftingIndex + 1} / ${count}`;

      const hand = this.state.dealtHands[crafter.id] || [];
      const vowels = hand.filter(c => window.LetterJamData.isVowel(c, lang)).length;
      document.getElementById('crafting-hand-stats').textContent = `${vowels} гласных · ${hand.length - vowels} согласных`;

      // Hand cards buttons
      const handContainer = document.getElementById('crafting-hand-cards');
      handContainer.innerHTML = '';
      hand.forEach(letter => {
        const isV = window.LetterJamData.isVowel(letter, lang);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'preset-btn';
        btn.style.width = '36px';
        btn.style.height = '44px';
        btn.style.fontSize = '1.1rem';
        btn.style.fontWeight = '900';
        btn.style.borderRadius = '8px';
        btn.style.border = '1px solid var(--border)';
        btn.style.background = isV ? 'var(--rose-subtle)' : 'var(--bg-subtle)';
        btn.style.color = isV ? 'var(--rose)' : 'var(--text-main)';
        btn.textContent = letter;
        btn.addEventListener('click', () => {
          const inp = document.getElementById('crafting-word-input');
          if (inp.value.length < wordLen) {
            inp.value += letter;
            sound.playClick();
            this.updateCraftingPreview();
          }
        });
        handContainer.appendChild(btn);
      });

      // Suggestions
      const suggestions = window.LetterJamData.findPossibleWords(hand, lang, wordLen, 6);
      const suggContainer = document.getElementById('crafting-suggestions-list');
      suggContainer.innerHTML = '';
      suggestions.forEach(w => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'preset-btn';
        btn.style.background = 'var(--bg-surface)';
        btn.style.color = 'var(--amber-text)';
        btn.style.border = '1px solid rgba(217,119,6,0.4)';
        btn.textContent = w;
        btn.addEventListener('click', () => {
          document.getElementById('crafting-word-input').value = w;
          sound.playClick();
          this.updateCraftingPreview();
        });
        suggContainer.appendChild(btn);
      });

      document.getElementById('crafting-word-input').value = '';
      document.getElementById('crafting-error-msg').style.display = 'none';
      this.updateCraftingPreview();
    }

    updateCraftingPreview() {
      const inp = document.getElementById('crafting-word-input');
      const val = inp.value.trim().toUpperCase();
      const len = this.state.settings.wordLength;
      const preview = document.getElementById('crafting-tiles-preview');
      preview.innerHTML = '';

      for (let i = 0; i < len; i++) {
        const char = val[i] || '';
        const tile = document.createElement('div');
        tile.style.width = '42px';
        tile.style.height = '50px';
        tile.style.borderRadius = '8px';
        tile.style.border = char ? '2px solid var(--rose)' : '2px dashed var(--border)';
        tile.style.background = char ? 'var(--rose-subtle)' : 'var(--bg-subtle)';
        tile.style.color = 'var(--rose)';
        tile.style.fontSize = '1.3rem';
        tile.style.fontWeight = '900';
        tile.style.display = 'flex';
        tile.style.alignItems = 'center';
        tile.style.justifyContent = 'center';
        tile.textContent = char;
        preview.appendChild(tile);
      }
    }

    confirmCraftedWord() {
      const inp = document.getElementById('crafting-word-input');
      const word = inp.value.trim().toUpperCase();
      const len = this.state.settings.wordLength;
      const lang = this.state.settings.language;
      const errBox = document.getElementById('crafting-error-msg');

      if (word.length !== len) {
        errBox.textContent = `Слово должно состоять ровно из ${len} букв!`;
        errBox.style.display = 'block';
        return;
      }
      if (!window.LetterJamData.isValidWord(word, lang)) {
        errBox.textContent = 'Пожалуйста, используйте реальное слово.';
        errBox.style.display = 'block';
        return;
      }

      errBox.style.display = 'none';
      const targetIdx = (this.state.activeCraftingIndex + 1) % this.state.players.length;
      const target = this.state.players[targetIdx];
      target.originalWord = word;
      target.scrambledLetters = word.split('').sort(() => Math.random() - 0.5);
      target.currentLetterIndex = 0;
      target.guesses = Array(len).fill('');

      sound.playChime();
      if (this.state.activeCraftingIndex + 1 < this.state.players.length) {
        this.state.activeCraftingIndex += 1;
        this.saveState();
        this.renderCraftingScreen();
      } else {
        this.state.activeScrambleIndex = 0;
        this.state.phase = 'SCRAMBLE_SHEET';
        this.saveState();
        this.renderScrambleScreen();
        this.goToScreen('screen-scramble');
      }
    }

    // --- Screen 4: Scramble & Recording ---
    renderScrambleScreen() {
      const player = this.state.players[this.state.activeScrambleIndex];
      const count = this.state.players.length;

      document.getElementById('scramble-curtain').style.display = 'block';
      document.getElementById('scramble-active-view').style.display = 'none';
      document.getElementById('scramble-curtain-title').textContent = this.t('cardsFor').replace('%name%', player.name);
      document.getElementById('scramble-curtain-desc').textContent = this.t('closeEyesNotice').replace('%name%', player.name);

      document.getElementById('scramble-active-player-name').textContent = this.t('secretLettersFor').replace('%name%', player.name);

      // Cards display
      const row = document.getElementById('scramble-cards-row');
      row.innerHTML = '';
      player.scrambledLetters.forEach((letter, idx) => {
        const card = document.createElement('div');
        card.style.padding = '8px';
        card.style.borderRadius = '10px';
        card.style.textAlign = 'center';
        card.style.border = idx === 0 ? '2px solid var(--rose)' : '1px solid var(--border)';
        card.style.background = idx === 0 ? 'var(--rose-subtle)' : 'var(--bg-surface)';
        card.innerHTML = `
          <div style="font-size:0.65rem; color:var(--text-subtle);">#${idx + 1}</div>
          <div style="font-size:1.5rem; font-weight:900; margin:2px 0;">${letter}</div>
          <div style="font-size:0.65rem; font-weight:700; color:${idx === 0 ? 'var(--rose)' : 'var(--text-subtle)'};">
            ${idx === 0 ? this.t('inStandBadge') : this.t('closedBadge')}
          </div>
        `;
        row.appendChild(card);
      });

      document.getElementById('scramble-step1').textContent = this.t('helperStep1').replace('%name%', player.name);
      document.getElementById('scramble-step2').textContent = this.t('helperStep2').replace('%letter%', player.scrambledLetters[0] || '');
      document.getElementById('scramble-step3').textContent = this.t('helperStep3').replace('%total%', player.scrambledLetters.length);

      document.getElementById('btn-next-scramble-player').textContent =
        this.state.activeScrambleIndex < count - 1 ? (this.t('recordedNext') + ' →') : (this.t('allReadyTable') + ' ★');
    }

    proceedNextScramblePlayer() {
      if (this.state.activeScrambleIndex + 1 < this.state.players.length) {
        this.state.activeScrambleIndex += 1;
        this.saveState();
        this.renderScrambleScreen();
      } else {
        this.state.phase = 'TABLE_PLAY';
        this.state.activeViewerId = this.state.players[0].id;
        this.saveState();
        this.renderTableScreen();
        this.goToScreen('screen-table');
      }
    }

    // --- Screen 5: Tabletop Play & 6 Stands Grid ---
    renderTableScreen() {
      this.updateHeaderHud();
      const lang = this.state.settings.language;

      // Top HUD
      const availGreen = this.state.flowerSetup.greenTokensOnLeaves + (this.state.flowerSetup.greenTokenInCenterAvailable && !this.state.flowerSetup.greenTokenInCenterClaimed ? 1 : 0);
      document.getElementById('hud-green-tokens').textContent = `${availGreen} зел.`;
      document.getElementById('hud-red-tokens').textContent = `${this.state.flowerSetup.redTokensAvailable} красн.`;
      document.getElementById('hud-round-label').textContent = `Раунд ${this.state.round}`;
      const cluesLeft = this.state.flowerSetup.redTokensAvailable + availGreen;
      document.getElementById('hud-clues-left').textContent = `Ост: ${cluesLeft}`;
      document.getElementById('clue-history-count').textContent = this.state.clueHistory.length;

      // Viewer buttons
      const viewerScroll = document.getElementById('viewer-buttons-scroll');
      viewerScroll.innerHTML = '';
      this.state.players.forEach(p => {
        const isViewer = p.id === this.state.activeViewerId;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `viewer-btn ${isViewer ? 'active' : ''}`;
        btn.innerHTML = `<span style="width:6px; height:6px; border-radius:50%; background:${isViewer ? '#fff' : p.color};"></span> ${p.name}`;
        btn.addEventListener('click', () => {
          this.handleViewerSwitch(p.id);
        });
        viewerScroll.appendChild(btn);
      });

      // Spectator mode button
      const isSpec = this.state.activeViewerId === 'all';
      const specBtn = document.createElement('button');
      specBtn.type = 'button';
      specBtn.className = `viewer-btn ${isSpec ? 'active' : ''}`;
      specBtn.textContent = lang === 'ru' ? 'Все буквы' : 'All letters';
      specBtn.addEventListener('click', () => {
        this.state.activeViewerId = 'all';
        sound.playClick();
        this.renderTableScreen();
        this.saveState();
      });
      viewerScroll.appendChild(specBtn);

      const activeViewer = this.state.players.find(p => p.id === this.state.activeViewerId);
      document.getElementById('viewer-status-hint').textContent = isSpec ? this.t('allOpen') : `${activeViewer?.name}: ${this.t('ownHidden')}`;

      // Stands Grid (3 columns x 2 rows)
      const grid = document.getElementById('stands-grid-container');
      grid.innerHTML = '';

      // Player Stands
      this.state.players.forEach(p => {
        const isOwner = p.id === this.state.activeViewerId;
        const currIdx = p.currentLetterIndex;
        const isDone = currIdx >= p.scrambledLetters.length;
        const letter = p.scrambledLetters[currIdx] || '';

        const card = document.createElement('div');
        card.className = `stand-card ${isOwner ? 'owner' : ''}`;

        // Header with name & progress
        const countText = isDone ? '★ ' + (lang === 'ru' ? 'Финал' : 'Done') : `${currIdx + 1}/${p.scrambledLetters.length}`;
        const tokensRowHtml = (p.redTokensTaken > 0 || p.greenTokensTaken > 0)
          ? `<div class="stand-tokens-row">
              ${p.redTokensTaken > 0 ? `<span class="mini-token-pill mini-pill-red">🔴 ${p.redTokensTaken}</span>` : ''}
              ${p.greenTokensTaken > 0 ? `<span class="mini-token-pill mini-pill-green">🟢 ${p.greenTokensTaken}</span>` : ''}
            </div>`
          : '';

        let letterBoxContent = '';
        if (isDone) {
          letterBoxContent = `<div style="font-size:1.8rem; color:var(--purple);">★</div><span class="card-back-text" style="color:var(--purple);">${lang === 'ru' ? 'Слово готово' : 'Done'}</span>`;
        } else if (isOwner) {
          letterBoxContent = `<div style="font-size:1.6rem; font-weight:900; color:var(--rose);">?</div><span class="card-back-text">${lang === 'ru' ? 'Ваша буква' : 'Your letter'}</span>`;
        } else {
          letterBoxContent = `<span>${letter}</span>`;
        }

        card.innerHTML = `
          <div class="stand-header">
            <span class="stand-name" style="color:${p.color};">● ${p.name}</span>
            <span class="stand-count">${countText}</span>
          </div>
          ${tokensRowHtml}
          <div class="stand-letter-box ${isDone ? 'stand-finished' : ''}">
            ${letterBoxContent}
          </div>
          <button type="button" class="stand-action-btn ${isDone ? 'btn-bonus' : 'btn-advance'}" data-player="${p.id}">
            ${isDone ? '+ ' + (lang === 'ru' ? 'Бонус' : 'Bonus') : this.t('advanceShort') + ' →'}
          </button>
        `;

        // Tap on letter box to spell clue directly if letter is visible
        if (!isOwner && !isDone && letter) {
          card.querySelector('.stand-letter-box').addEventListener('click', () => {
            sound.playClick();
            this.openClueSpeller({ letter, sourceName: p.name, sourceType: 'player', sourceId: p.id });
          });
        }

        const actionBtn = card.querySelector('.stand-action-btn');
        actionBtn.addEventListener('click', () => {
          sound.playClick();
          if (isDone) {
            this.drawBonusCard(p.id);
          } else {
            this.openAdvanceModal(p);
          }
        });

        grid.appendChild(card);
      });

      // Non-player Dummy Stands
      this.state.nonPlayerStands.forEach(np => {
        const card = document.createElement('div');
        card.className = 'stand-card';
        const hasHiddenToken = np.hasGreenTokenUnder && !np.tokenClaimed;

        card.innerHTML = `
          <div class="stand-header">
            <span class="stand-name">${np.name}</span>
            <span class="stand-count" style="color:var(--emerald);">${np.deck.length} ${this.t('cardsUnit')}</span>
          </div>
          <div class="stand-tokens-row">
            ${hasHiddenToken ? `<span class="mini-token-pill mini-pill-green" title="Скрытый зеленый жетон внизу стопки">🟢 жетон</span>` : ''}
          </div>
          <div class="stand-letter-box" style="color:var(--emerald);">
            ${np.currentLetter || `<span style="font-size:0.75rem; color:var(--text-subtle);">${this.t('emptyLabel')}</span>`}
          </div>
          <button type="button" class="stand-action-btn btn-discard-np" data-np="${np.id}" ${!np.currentLetter ? 'disabled style="opacity:0.3"' : ''}>
            ${this.t('discardShort')}
          </button>
        `;

        if (np.currentLetter) {
          card.querySelector('.stand-letter-box').addEventListener('click', () => {
            sound.playClick();
            this.openClueSpeller({ letter: np.currentLetter, sourceName: np.name, sourceType: 'nonplayer', sourceId: np.id });
          });
        }

        card.querySelector('.btn-discard-np').addEventListener('click', () => {
          this.discardNonplayerCard(np.id);
        });

        grid.appendChild(card);
      });

      // Bonus pool count
      document.getElementById('table-bonus-summary').textContent =
        `${this.t('bonusPool')} ${this.state.bonusLetters.length === 0 ? '0' : this.state.bonusLetters.map(b => b.letter).join(' ')}`;

      // Anagram Assistant
      if (this.state.settings.enableClueAssistant) {
        document.getElementById('anagram-helper-box').style.display = 'block';
        this.updateAnagramSuggestions();
      } else {
        document.getElementById('anagram-helper-box').style.display = 'none';
      }
    }

    handleViewerSwitch(viewerId) {
      sound.playClick();
      const p = this.state.players.find(x => x.id === viewerId);
      if (this.state.settings.blindSafetyMode && viewerId !== this.state.activeViewerId && p) {
        // Show blind protection shield
        const modal = document.getElementById('modal-blind-shield');
        document.getElementById('blind-shield-title').textContent = `Передайте телефон: ${p.name}`;
        document.getElementById('blind-shield-desc').textContent = `${p.name} не должен(на) видеть чужие буквы при передаче устройства.`;
        const confirmBtn = document.getElementById('btn-blind-shield-confirm');
        confirmBtn.textContent = `👁 Я ${p.name}, я держу телефон`;

        const onConfirm = () => {
          confirmBtn.removeEventListener('click', onConfirm);
          modal.classList.remove('active');
          this.state.activeViewerId = viewerId;
          sound.playChime();
          this.renderTableScreen();
          this.saveState();
        };
        confirmBtn.addEventListener('click', onConfirm);
        modal.classList.add('active');
      } else {
        this.state.activeViewerId = viewerId;
        this.renderTableScreen();
        this.saveState();
      }
    }

    drawBonusCard(playerId) {
      const lang = this.state.settings.language;
      const hand = window.LetterJamData.dealBalancedHand(lang, 1, 1);
      const letter = hand[0] || (lang === 'ru' ? 'А' : 'A');
      this.state.bonusLetters.push({
        id: `bonus_${Date.now()}`,
        letter,
        isUsedInClue: false,
        earnedBy: playerId
      });
      sound.playChime();
      this.saveState();
      this.renderTableScreen();
    }

    updateHeaderHud() {
      const availGreen = this.state.flowerSetup.greenTokensOnLeaves + (this.state.flowerSetup.greenTokenInCenterAvailable && !this.state.flowerSetup.greenTokenInCenterClaimed ? 1 : 0);
      const cluesLeft = this.state.flowerSetup.redTokensAvailable + availGreen;
      document.getElementById('header-round-text').textContent = `Р ${this.state.round}`;
      document.getElementById('header-clues-text').textContent = `Ост: ${cluesLeft}`;
    }

    updateAnagramSuggestions() {
      const openLetters = [];
      this.state.players.forEach(p => {
        const l = p.scrambledLetters[p.currentLetterIndex];
        if (l) openLetters.push(l);
      });
      this.state.nonPlayerStands.forEach(np => {
        if (np.currentLetter) openLetters.push(np.currentLetter);
      });
      this.state.bonusLetters.forEach(b => openLetters.push(b.letter));

      const matches = window.LetterJamData.findClueSuggestions(openLetters, true, this.state.settings.language, 6);
      const container = document.getElementById('anagram-suggestions-content');
      container.innerHTML = '';
      if (matches.length > 0) {
        matches.forEach(m => {
          const tag = document.createElement('span');
          tag.style.padding = '2px 8px';
          tag.style.background = 'var(--bg-surface)';
          tag.style.borderRadius = '6px';
          tag.style.fontSize = '0.75rem';
          tag.style.fontWeight = '800';
          tag.style.fontFamily = 'var(--font-mono)';
          tag.style.border = '1px solid rgba(217,119,6,0.3)';
          tag.style.cursor = 'pointer';
          tag.textContent = m;
          tag.title = 'Нажмите чтобы открыть составление этой подсказки';
          tag.addEventListener('click', () => {
            this.openClueSpeller();
          });
          container.appendChild(tag);
        });
      } else {
        container.innerHTML = '<span style="font-size:0.7rem; color:var(--text-subtle);">Слишком мало открытых гласных/согласных</span>';
      }
    }

    discardNonplayerCard(npId) {
      sound.playClick();
      const np = this.state.nonPlayerStands.find(x => x.id === npId);
      if (!np || !np.currentLetter) return;

      if (np.deck.length > 0) {
        np.currentLetter = np.deck[0];
        np.deck = np.deck.slice(1);
      } else {
        np.currentLetter = null;
        if (np.hasGreenTokenUnder && !np.tokenClaimed) {
          np.tokenClaimed = true;
          this.state.flowerSetup.greenTokensOnLeaves += 1;
          sound.playChime();
        }
      }
      this.saveState();
      this.renderTableScreen();
    }

    // --- Modal: Clue Speller ---
    openClueSpeller(preselectedSource = null) {
      this.openModal('modal-clue-speller');
      const pCount = this.state.players.length;
      const redQuota = pCount >= 4 ? 1 : pCount === 3 ? 2 : 3;

      let defaultGiver = this.state.players.find(p => p.id === this.state.activeViewerId) || this.state.players[0];
      let selectedGiverId = defaultGiver.id;
      let tokensInClue = preselectedSource ? [preselectedSource] : [];

      const renderSpeller = () => {
        const giver = this.state.players.find(p => p.id === selectedGiverId) || this.state.players[0];
        const mustTakeRed = (giver.redTokensTaken || 0) < redQuota && this.state.flowerSetup.redTokensAvailable > 0;
        const tokenType = mustTakeRed ? 'red' : 'green';

        document.getElementById('speller-token-status').textContent = mustTakeRed
          ? 'Обязан взять красный жетон'
          : 'Берёт зелёный жетон';

        // Givers list
        const giversContainer = document.getElementById('speller-givers-list');
        giversContainer.innerHTML = '';
        this.state.players.forEach(p => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `preset-btn ${p.id === selectedGiverId ? 'active' : ''}`;
          btn.textContent = p.name;
          btn.addEventListener('click', () => {
            selectedGiverId = p.id;
            tokensInClue = [];
            sound.playClick();
            renderSpeller();
          });
          giversContainer.appendChild(btn);
        });

        // Spelled word display
        const wordText = tokensInClue.map(t => t.letter).join('');
        document.getElementById('speller-word-text').textContent = wordText;

        // Tokens sequence
        const seqContainer = document.getElementById('speller-tokens-sequence');
        seqContainer.innerHTML = '';
        if (tokensInClue.length === 0) {
          seqContainer.innerHTML = '<span style="font-size:0.75rem; color:var(--text-subtle); padding:6px;">Нажмите на буквы ниже для составления подсказки...</span>';
        } else {
          tokensInClue.forEach((item, idx) => {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.style.padding = '4px 8px';
            chip.style.borderRadius = '8px';
            chip.style.border = '1px solid var(--border)';
            chip.style.background = 'var(--bg-surface)';
            chip.style.display = 'flex';
            chip.style.flexDirection = 'column';
            chip.style.alignItems = 'center';
            chip.innerHTML = `
              <span style="font-size:0.6rem; font-weight:800; background:var(--amber); color:#fff; border-radius:50%; width:16px; height:16px; display:flex; align-items:center; justify-content:center;">${idx + 1}</span>
              <span style="font-size:1.1rem; font-weight:900;">${item.letter}</span>
              <span style="font-size:0.55rem; color:var(--text-subtle); max-width:44px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${item.sourceName}</span>
            `;
            chip.addEventListener('click', () => {
              tokensInClue.splice(idx, 1);
              sound.playClick();
              renderSpeller();
            });
            seqContainer.appendChild(chip);
          });
        }

        // Available letter sources (Rule: cannot use own letter!)
        const sourcesContainer = document.getElementById('speller-available-sources');
        sourcesContainer.innerHTML = '';

        const sources = [];
        this.state.players.forEach(p => {
          if (p.id !== selectedGiverId) {
            const l = p.scrambledLetters[p.currentLetterIndex];
            if (l) sources.push({ letter: l, sourceName: p.name, sourceType: 'player', sourceId: p.id });
          }
        });
        this.state.nonPlayerStands.forEach(np => {
          if (np.currentLetter) sources.push({ letter: np.currentLetter, sourceName: np.name, sourceType: 'nonplayer', sourceId: np.id });
        });
        sources.push({ letter: '*', sourceName: 'Джокер', sourceType: 'wildcard', sourceId: 'wildcard' });
        this.state.bonusLetters.forEach(b => {
          sources.push({ letter: b.letter, sourceName: 'Бонус', sourceType: 'bonus', sourceId: b.id });
        });

        sources.forEach(src => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.style.padding = '6px 8px';
          btn.style.borderRadius = '8px';
          btn.style.border = '1px solid var(--border)';
          btn.style.background = 'var(--bg-subtle)';
          btn.style.display = 'flex';
          btn.style.justifyContent = 'space-between';
          btn.style.alignItems = 'center';
          btn.innerHTML = `
            <span style="font-size:0.7rem; font-weight:700; max-width:80px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${src.sourceName}</span>
            <span style="font-size:1.1rem; font-weight:900;">${src.letter}</span>
          `;
          btn.addEventListener('click', () => {
            tokensInClue.push(src);
            sound.playClick();
            renderSpeller();
          });
          sourcesContainer.appendChild(btn);
        });

        // Player preview
        const prevContainer = document.getElementById('speller-players-preview');
        prevContainer.innerHTML = '<div style="font-weight:700; margin-bottom:4px;">Как видят подсказку игроки:</div>';
        this.state.players.forEach(p => {
          if (p.id === selectedGiverId) return;
          const pView = tokensInClue.map(token => (token.sourceType === 'player' && token.sourceId === p.id ? '?' : token.letter));
          const helps = pView.includes('?');
          const line = document.createElement('div');
          line.style.display = 'flex';
          line.style.justifyContent = 'space-between';
          line.style.padding = '2px 0';
          line.innerHTML = `
            <span><strong>${p.name}:</strong> ${pView.join(' ')}</span>
            <span style="color:${helps ? 'var(--emerald)' : 'var(--text-subtle)'}; font-weight:700;">${helps ? '✓ Помогает' : '—'}</span>
          `;
          prevContainer.appendChild(line);
        });
      };

      document.getElementById('btn-speller-clear').onclick = () => {
        tokensInClue = [];
        sound.playClick();
        renderSpeller();
      };

      document.getElementById('btn-speller-submit').onclick = () => {
        if (tokensInClue.length < 3) {
          const err = document.getElementById('speller-error-box');
          err.textContent = 'Подсказка должна состоять минимум из 3 букв!';
          err.style.display = 'block';
          return;
        }

        const giver = this.state.players.find(p => p.id === selectedGiverId);
        const mustTakeRed = (giver.redTokensTaken || 0) < redQuota && this.state.flowerSetup.redTokensAvailable > 0;
        const isRed = mustTakeRed;

        if (isRed) {
          this.state.flowerSetup.redTokensAvailable = Math.max(0, this.state.flowerSetup.redTokensAvailable - 1);
          if (this.state.flowerSetup.redTokensAvailable === 0) {
            this.state.flowerSetup.greenTokenInCenterAvailable = true;
          }
          giver.redTokensTaken = (giver.redTokensTaken || 0) + 1;
        } else {
          if (this.state.flowerSetup.greenTokensOnLeaves > 0) {
            this.state.flowerSetup.greenTokensOnLeaves -= 1;
          } else if (this.state.flowerSetup.greenTokenInCenterAvailable && !this.state.flowerSetup.greenTokenInCenterClaimed) {
            this.state.flowerSetup.greenTokenInCenterClaimed = true;
          }
          giver.greenTokensTaken = (giver.greenTokensTaken || 0) + 1;
        }

        // Advance non-player stands used in clue
        const usedNps = tokensInClue.filter(t => t.sourceType === 'nonplayer').map(t => t.sourceId);
        Array.from(new Set(usedNps)).forEach(npId => {
          this.discardNonplayerCard(npId);
        });

        // Record history
        this.state.clueHistory.unshift({
          round: this.state.round,
          clueGiverName: giver.name,
          wordSpelled: tokensInClue.map(t => t.letter).join(''),
          tokenType: isRed ? 'red' : 'green',
          letters: tokensInClue
        });

        this.state.round += 1;
        sound.playChime();
        this.closeModal('modal-clue-speller');
        this.saveState();
        this.renderTableScreen();
      };

      renderSpeller();
    }

    // --- Modal: Advance Letter ---
    openAdvanceModal(player) {
      this.openModal('modal-advance');
      const currIdx = player.currentLetterIndex;
      const totalCards = player.scrambledLetters.length;
      const isDone = currIdx >= totalCards;
      const nextIdx = currIdx + 1;
      const hasNext = nextIdx < totalCards;

      const body = document.getElementById('advance-modal-body');
      const footer = document.getElementById('advance-modal-footer');

      body.innerHTML = `
        <div style="text-align:center; padding:10px 0;">
          <div style="font-size:2rem; margin-bottom:6px;">🙈</div>
          <div style="font-size:0.75rem; font-weight:800; color:var(--amber); text-transform:uppercase;">Защита от подглядывания</div>
          <h3 style="font-size:1.1rem; font-weight:800; margin:4px 0;">${player.name} не должен(на) видеть экран!</h3>
          <p style="font-size:0.75rem; color:var(--text-muted); margin-bottom:12px;">Передайте телефон помощнику. Помощник увидит новую букву для подставки.</p>
          <button type="button" id="btn-advance-reveal" class="btn-primary" style="background:var(--amber);">
            👁 Я помощник, ${player.name} не смотрит
          </button>
        </div>
      `;
      footer.innerHTML = '<button type="button" class="btn-secondary modal-close-btn">Отмена</button>';

      document.getElementById('btn-advance-reveal').onclick = () => {
        sound.playClick();
        body.innerHTML = `
          <div class="card-box" style="margin-bottom:8px;">
            <div style="font-size:0.7rem; font-weight:800; color:var(--text-muted);">ОТГАДАННАЯ КАРТА #${currIdx + 1}:</div>
            <div style="font-size:0.85rem; margin:4px 0;">Реальная буква была: <strong style="color:var(--rose); font-size:1.2rem; font-family:var(--font-mono);">${player.scrambledLetters[currIdx] || ''}</strong></div>
            <div style="font-size:0.7rem; color:var(--text-subtle);">Игрок переворачивает карту #${currIdx + 1} лицом вниз в свой ряд.</div>
          </div>
          ${hasNext ? `
            <div class="card-box" style="background:var(--emerald-subtle); border-color:rgba(5,150,105,0.4); text-align:center;">
              <div style="font-size:0.75rem; font-weight:800; color:var(--emerald-text);">НОВАЯ БУКВА НА ПОДСТАВКЕ (#${nextIdx + 1} из ${totalCards}):</div>
              <div style="font-size:2.5rem; font-weight:900; margin:6px 0;">${player.scrambledLetters[nextIdx]}</div>
              <div style="font-size:0.7rem; color:var(--emerald-text);">Эта буква теперь видна ВСЕМ остальным игрокам за столом!</div>
            </div>
          ` : `
            <div class="card-box" style="background:var(--purple-subtle); text-align:center;">
              <div style="font-weight:800; color:var(--purple-text);">🎉 Все ${totalCards} букв пройдены!</div>
              <div style="font-size:0.75rem; color:var(--purple-text); margin-top:4px;">${player.name} успешно завершил(а) слово! Теперь можно тянуть бонусные буквы.</div>
            </div>
          `}
        `;

        footer.innerHTML = `
          <button type="button" class="btn-secondary modal-close-btn">Отмена</button>
          <button type="button" id="btn-advance-confirm" class="btn-primary" style="flex:1;">Зафиксировать и вернуть игрока</button>
        `;

        document.getElementById('btn-advance-confirm').onclick = () => {
          player.currentLetterIndex += 1;
          sound.playChime();
          this.closeModal('modal-advance');
          this.saveState();
          this.renderTableScreen();
        };
      };
    }

    // --- Modal: Clue History ---
    openHistoryModal() {
      this.openModal('modal-history');
      const body = document.getElementById('history-modal-body');
      body.innerHTML = '';
      if (this.state.clueHistory.length === 0) {
        body.innerHTML = '<div style="text-align:center; padding:1.5rem; color:var(--text-subtle);">В этой партии пока не дано ни одной подсказки.</div>';
        return;
      }

      this.state.clueHistory.forEach((item, idx) => {
        const row = document.createElement('div');
        row.className = 'card-box';
        row.style.marginBottom = '6px';
        row.innerHTML = `
          <div style="display:flex; justify-content:space-between; font-size:0.75rem; font-weight:800;">
            <span>Раунд ${item.round} · ${item.clueGiverName}</span>
            <span style="color:${item.tokenType === 'red' ? 'var(--rose)' : 'var(--emerald)'};">
              ${item.tokenType === 'red' ? 'Красный жетон' : 'Зелёный жетон'}
            </span>
          </div>
          <div style="font-size:1.1rem; font-weight:900; font-family:var(--font-mono); color:var(--rose); margin:4px 0;">
            ${item.wordSpelled}
          </div>
        `;
        body.appendChild(row);
      });
    }

    // --- Modal: Digital Notepad ---
    openNotepadModal() {
      this.openModal('modal-notepad');
      const lang = this.state.settings.language;
      const alphabet = lang === 'ru'
        ? 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'.split('')
        : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

      // Player switcher tabs
      const bar = document.getElementById('notepad-players-bar');
      bar.innerHTML = '';
      let activeId = this.notepadPlayerId || (this.state.activeViewerId !== 'all' ? this.state.activeViewerId : this.state.players[0].id);
      this.notepadPlayerId = activeId;

      this.state.players.forEach(p => {
        const isSel = p.id === activeId;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `viewer-btn ${isSel ? 'active' : ''}`;
        btn.innerHTML = `<span style="width:6px; height:6px; border-radius:50%; background:${isSel ? '#fff' : p.color};"></span> ${p.name}`;
        btn.addEventListener('click', () => {
          this.notepadPlayerId = p.id;
          sound.playClick();
          this.openNotepadModal();
        });
        bar.appendChild(btn);
      });

      // Alphabet Strikeout Grid
      const grid = document.getElementById('notepad-alphabet-grid');
      grid.innerHTML = '';
      alphabet.forEach(char => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `alpha-letter-btn ${this.eliminatedAlphabet[char] ? 'crossed' : ''}`;
        btn.textContent = char;
        btn.addEventListener('click', () => {
          this.eliminatedAlphabet[char] = !this.eliminatedAlphabet[char];
          btn.classList.toggle('crossed', Boolean(this.eliminatedAlphabet[char]));
          sound.playClick();
        });
        grid.appendChild(btn);
      });

      document.getElementById('btn-reset-alpha-strikes').onclick = () => {
        this.eliminatedAlphabet = {};
        sound.playClick();
        this.openNotepadModal();
      };

      // Player Card Guess Inputs
      const guessesList = document.getElementById('notepad-cards-guesses-list');
      guessesList.innerHTML = '';
      const targetPlayer = this.state.players.find(p => p.id === activeId) || this.state.players[0];

      targetPlayer.scrambledLetters.forEach((_, idx) => {
        const isCurrentActive = idx === targetPlayer.currentLetterIndex;
        const isPast = idx < targetPlayer.currentLetterIndex;
        const cardBox = document.createElement('div');
        cardBox.className = `notepad-guess-card ${isCurrentActive ? 'active-card' : ''}`;

        const statusLabel = isCurrentActive
          ? (lang === 'ru' ? '★ Сейчас на подставке' : '★ In stand')
          : isPast
          ? (lang === 'ru' ? 'Пройдена' : 'Completed')
          : (lang === 'ru' ? 'Закрыта в ряду' : 'Face down');

        cardBox.innerHTML = `
          <div style="display:flex; justify-content:space-between; font-size:0.7rem; font-weight:800; margin-bottom:4px;">
            <span>${lang === 'ru' ? 'Карта #' : 'Card #'}${idx + 1}</span>
            <span style="color:var(--text-subtle);">${statusLabel}</span>
          </div>
          <input type="text" class="notepad-guess-input" placeholder="${lang === 'ru' ? 'Догадка...' : 'Guess...'}" value="${targetPlayer.guesses[idx] || ''}" maxlength="15">
        `;

        const inp = cardBox.querySelector('input');
        inp.addEventListener('input', (e) => {
          targetPlayer.guesses[idx] = e.target.value.toUpperCase();
          this.saveState();
        });

        guessesList.appendChild(cardBox);
      });
    }

    // --- Discussion Timer ---
    toggleDiscussionTimer() {
      if (this.isTimerRunning) {
        clearInterval(this.timerInterval);
        this.isTimerRunning = false;
        document.getElementById('btn-timer-toggle').textContent = 'Старт';
      } else {
        this.isTimerRunning = true;
        document.getElementById('btn-timer-toggle').textContent = 'Пауза';
        this.timerInterval = setInterval(() => {
          if (this.timerSecondsLeft <= 1) {
            clearInterval(this.timerInterval);
            this.isTimerRunning = false;
            this.timerSecondsLeft = 0;
            document.getElementById('btn-timer-toggle').textContent = 'Старт';
            sound.playChime();
          } else {
            this.timerSecondsLeft -= 1;
          }
          this.updateTimerDisplay();
        }, 1000);
      }
    }

    resetDiscussionTimer() {
      clearInterval(this.timerInterval);
      this.isTimerRunning = false;
      this.timerSecondsLeft = this.state.settings.timerSeconds || 120;
      document.getElementById('btn-timer-toggle').textContent = 'Старт';
      this.updateTimerDisplay();
    }

    updateTimerDisplay() {
      const mins = Math.floor(this.timerSecondsLeft / 60);
      const secs = String(this.timerSecondsLeft % 60).padStart(2, '0');
      document.getElementById('timer-display').textContent = `${mins}:${secs}`;
    }

    // --- Screen 6: Final Unscramble & Score Calculation ---
    renderEndGameScreen() {
      const container = document.getElementById('endgame-inputs-container');
      container.innerHTML = '';

      this.state.players.forEach(p => {
        const box = document.createElement('div');
        box.className = 'card-box';
        box.innerHTML = `
          <div style="font-weight:800; font-size:0.9rem; margin-bottom:4px; color:${p.color};">${p.name}</div>
          <div style="font-size:0.75rem; color:var(--text-subtle); margin-bottom:6px;">Загаданные карты: ${p.scrambledLetters.join(' · ')}</div>
          <input type="text" class="endgame-word-input" data-player="${p.id}" placeholder="Введите сложенное слово..." style="width:100%; padding:10px 12px; border-radius:8px; border:1px solid var(--border); font-weight:900; font-size:1rem; text-transform:uppercase; font-family:var(--font-mono); background:var(--bg-subtle); color:var(--text-main);" value="${p.finalWord || ''}">
        `;
        container.appendChild(box);
      });
    }

    calculateFinalScore() {
      const inputs = document.querySelectorAll('.endgame-word-input');
      const lang = this.state.settings.language;
      let total = 0;
      const breakdowns = [];

      inputs.forEach(inp => {
        const pId = inp.getAttribute('data-player');
        const p = this.state.players.find(x => x.id === pId);
        const word = inp.value.trim().toUpperCase();
        const origLen = p.originalWord.length;
        const isCorrect = window.LetterJamData.isValidWord(word, lang) && word.length >= 3;

        let score = 0;
        let details = '';
        if (isCorrect) {
          const base = origLen * 3;
          const extra = Math.max(0, word.length - origLen);
          score = base + extra;
          details = `${base} (длина ${origLen} × 3) + ${extra} (доп. буквы)`;
        } else {
          score = 0;
          details = 'Слово не отгадано или содержит ошибки';
        }

        total += score;
        breakdowns.push({ name: p.name, word, target: p.originalWord, score, details, isCorrect });
      });

      // Leftover green tokens on flower
      const availGreen = this.state.flowerSetup.greenTokensOnLeaves + (this.state.flowerSetup.greenTokenInCenterAvailable && !this.state.flowerSetup.greenTokenInCenterClaimed ? 1 : 0);
      total += availGreen;

      // Victory Tiers
      let tierTitle = 'Есть можно (Edible)';
      if (total >= 80) tierTitle = 'Пища богов (Supersweet)';
      else if (total >= 64) tierTitle = 'Объедение! А можно добавки? (Delicious)';
      else if (total >= 48) tierTitle = 'Ммм, пальчики оближешь (Yummy)';
      else if (total >= 32) tierTitle = 'Приятна на вкус (Tasty)';

      document.getElementById('final-total-score-val').textContent = total;
      document.getElementById('final-tier-badge').textContent = tierTitle;

      const resultsList = document.getElementById('results-breakdown-list');
      resultsList.innerHTML = '';
      breakdowns.forEach(b => {
        const item = document.createElement('div');
        item.style.padding = '8px 0';
        item.style.borderBottom = '1px solid var(--border)';
        item.innerHTML = `
          <div style="display:flex; justify-content:space-between; font-weight:800; font-size:0.85rem;">
            <span>${b.name}: ${b.word || '—'}</span>
            <span style="color:var(--rose);">+${b.score} очк.</span>
          </div>
          <div style="font-size:0.7rem; color:var(--text-subtle);">${b.details} (было: ${b.target})</div>
        `;
        resultsList.appendChild(item);
      });

      const greenItem = document.createElement('div');
      greenItem.style.padding = '8px 0';
      greenItem.innerHTML = `
        <div style="display:flex; justify-content:space-between; font-weight:800; font-size:0.85rem; color:var(--emerald);">
          <span>Оставшиеся зелёные жетоны на цветке (${availGreen} шт.)</span>
          <span>+${availGreen} очк.</span>
        </div>
      `;
      resultsList.appendChild(greenItem);

      sound.playFanfare();
      this.goToScreen('screen-results');
    }

    // --- Modal: Rules Modal Tabs ---
    renderRulesModal(tab) {
      const body = document.getElementById('rules-content-body');
      const lang = this.state.settings.language;

      if (tab === 'discussion') {
        body.innerHTML = `
          <h4 style="font-weight:800; margin-bottom:6px;">Что МОЖНО и НЕЛЬЗЯ говорить при обсуждении подсказок:</h4>
          <div style="background:var(--emerald-subtle); color:var(--emerald-text); padding:8px 10px; border-radius:8px; margin-bottom:8px;">
            <strong>✓ МОЖНО:</strong>
            <ul style="padding-left:18px; margin-top:4px;">
              <li>Сколько букв в подсказке (например, «У меня слово из 6 букв»).</li>
              <li>Скольким игрокам она поможет (не называя имена!).</li>
              <li>Сколько неигровых подставок использует.</li>
              <li>Используется ли джокер.</li>
            </ul>
          </div>
          <div style="background:var(--rose-subtle); color:var(--rose-text); padding:8px 10px; border-radius:8px; margin-bottom:8px;">
            <strong>✕ НЕЛЬЗЯ:</strong>
            <ul style="padding-left:18px; margin-top:4px;">
              <li>Называть конкретных игроков («Это для Маши»).</li>
              <li>Указывать часть речи или значение слова.</li>
              <li>Говорить «У вас двоих одинаковые буквы».</li>
              <li>«Твою букву я использую дважды».</li>
            </ul>
          </div>
          <p><strong>Джокер (*):</strong> заменяет ровно ОДНУ букву во всём слове. Дающий подсказку не раскрывает, какая это буква!</p>
        `;
      } else if (tab === 'tokens') {
        body.innerHTML = `
          <h4 style="font-weight:800; margin-bottom:6px;">Правила жетонов подсказок</h4>
          <p>• <strong>Красные жетоны:</strong> каждый игрок обязан потратить красный жетон при выдаче своей первой подсказки.</p>
          <p style="margin-top:6px;">• <strong>Зелёные жетоны:</strong> берутся с лепестков цветка после того, как игрок потратил свой красный жетон.</p>
          <p style="margin-top:6px;">• <strong>Центр цветка:</strong> разблокируется только когда ВСЕ красные жетоны разобраны (каждый дал подсказку!).</p>
        `;
      } else if (tab === 'nonplayers') {
        body.innerHTML = `
          <h4 style="font-weight:800; margin-bottom:6px;">Виртуальные (неигровые) подставки</h4>
          <p>В игре всегда 6 подставок. Пустые места занимают виртуальные подставки со стопками карт (по 7 и 8 карт).</p>
          <p style="margin-top:6px;">Если неигровая карта использована в подсказке, в конце раунда она сбрасывается, и открывается следующая.</p>
          <p style="margin-top:6px;">Когда стопка виртуального игрока полностью опустеет, разблокируется <strong>дополнительный зелёный жетон подсказки</strong>!</p>
        `;
      } else if (tab === 'bonus') {
        body.innerHTML = `
          <h4 style="font-weight:800; margin-bottom:6px;">Бонусные буквы</h4>
          <p>Когда игрок отгадал все свои 5 карт, он берёт новую карту из колоды на свою подставку.</p>
          <p style="margin-top:6px;">Когда кто-то использует её в подсказке, игрок может попытаться отгадать её вслух: если отгадал правильно — карта становится бонусной буквой для всей команды (+1 очко в финале!).</p>
        `;
      } else if (tab === 'scoring') {
        body.innerHTML = `
          <h4 style="font-weight:800; margin-bottom:6px;">Подсчёт очков</h4>
          <p>• Каждое правильное слово: <strong>длина × 3 очка</strong>.</p>
          <p>• +1 очко за каждую букву сверх начальной длины.</p>
          <p>• +1 очко за каждый неиспользованный зелёный жетон на цветке.</p>
          <div style="margin-top:10px; font-weight:700;">
            <div>80+ очков: Пища богов (Supersweet)</div>
            <div>64–79 очков: Объедение! (Delicious)</div>
            <div>48–63 очков: Пальчики оближешь (Yummy)</div>
            <div>32–47 очков: Приятна на вкус (Tasty)</div>
            <div>16–31 очков: Есть можно (Edible)</div>
          </div>
        `;
      }
    }

    // --- Modal: Settings & Backup ---
    syncSettingsModal() {
      const s = this.state.settings;
      const chkSound = document.getElementById('chk-sound');
      const chkAnagram = document.getElementById('chk-anagram');
      const chkNotepad = document.getElementById('chk-notepad');
      const chkTimer = document.getElementById('chk-timer');
      const chkBlind = document.getElementById('chk-blind');

      chkSound.checked = s.soundEnabled;
      chkAnagram.checked = s.enableClueAssistant;
      chkNotepad.checked = s.enableDeductionSheet;
      chkTimer.checked = s.enableTimer;
      chkBlind.checked = s.blindSafetyMode;

      chkSound.onchange = () => { s.soundEnabled = chkSound.checked; sound.enabled = chkSound.checked; this.saveState(); };
      chkAnagram.onchange = () => { s.enableClueAssistant = chkAnagram.checked; this.saveState(); };
      chkNotepad.onchange = () => { s.enableDeductionSheet = chkNotepad.checked; this.saveState(); };
      chkTimer.onchange = () => { s.enableTimer = chkTimer.checked; this.saveState(); };
      chkBlind.onchange = () => { s.blindSafetyMode = chkBlind.checked; this.saveState(); };

      const exportBtn = document.getElementById('btn-export-json');
      exportBtn.onclick = () => {
        const json = JSON.stringify(this.state, null, 2);
        navigator.clipboard?.writeText(json);
        sound.playClick();
        const origText = exportBtn.textContent;
        exportBtn.textContent = '✓ Скопировано в буфер!';
        setTimeout(() => {
          exportBtn.textContent = origText;
        }, 2500);
      };

      const importBtn = document.getElementById('btn-import-json');
      const importInput = document.getElementById('import-json-input');
      const importErr = document.getElementById('import-json-error');

      importBtn.onclick = () => {
        const text = importInput ? importInput.value.trim() : '';
        if (!text) return;
        try {
          const parsed = JSON.parse(text);
          if (parsed && parsed.players && Array.isArray(parsed.players)) {
            this.state = parsed;
            this.saveState();
            if (importInput) importInput.value = '';
            if (importErr) importErr.style.display = 'none';
            this.closeModal('modal-settings');
            sound.playChime();
            this.renderScreenByPhase();
          } else {
            throw new Error('Invalid schema');
          }
        } catch (e) {
          if (importErr) {
            importErr.textContent = this.state.settings.language === 'ru' ? 'Неверный формат JSON!' : 'Invalid JSON format!';
            importErr.style.display = 'block';
          }
        }
      };
    }

    // --- In-App Confirm Dialog ---
    showConfirm(title, message, onProceed) {
      const modal = document.getElementById('modal-confirm');
      document.getElementById('confirm-modal-title').textContent = title;
      document.getElementById('confirm-modal-message').textContent = message;

      const cancelBtn = document.getElementById('btn-confirm-cancel');
      const proceedBtn = document.getElementById('btn-confirm-proceed');

      const handleCancel = () => {
        modal.classList.remove('active');
        cancelBtn.removeEventListener('click', handleCancel);
        proceedBtn.removeEventListener('click', handleProceed);
      };

      const handleProceed = () => {
        modal.classList.remove('active');
        cancelBtn.removeEventListener('click', handleCancel);
        proceedBtn.removeEventListener('click', handleProceed);
        if (onProceed) onProceed();
      };

      cancelBtn.addEventListener('click', handleCancel);
      proceedBtn.addEventListener('click', handleProceed);

      modal.classList.add('active');
    }

    resetGame() {
      localStorage.removeItem(STORAGE_KEY);
      this.state = createDefaultState(this.state.settings.language);
      this.saveState();
      sound.playClick();
      this.renderScreenByPhase();
    }

    openModal(id) {
      const modal = document.getElementById(id);
      if (modal) modal.classList.add('active');
    }

    closeModal(id) {
      const modal = document.getElementById(id);
      if (modal) modal.classList.remove('active');
    }
  }

  // Bootstrap when DOM is ready
  document.addEventListener('DOMContentLoaded', () => {
    window.App = new LetterJamEngine();
  });
})();
