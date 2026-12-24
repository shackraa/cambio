import type { Lang } from '../store/useLangStore';

export interface ShowcaseCopy {
  points: string;
  title: string;
  role: string;
  desc: string;
}

export interface TranslationPack {
  // HomeScreen
  hs_subtitle: string;
  hs_deck_title: string;
  hs_deck_sub: string;
  hs_cards_unit: string;
  hs_click_flip: string;
  hs_card_back: string;
  hs_skin_red: string;
  hs_skin_navy: string;
  hs_skin_gold: string;
  hs_skin_emerald: string;
  hs_stat_hands: string;
  hs_stat_wins: string;
  hs_stat_best: string;
  hs_join_table_title: string;
  hs_join_table_sub: string;
  hs_tab_bots: string;
  hs_tab_friends: string;
  hs_player_name: string;
  hs_placeholder: string;
  hs_random_name: string;
  hs_name_warning: string;
  hs_ai_diff_label: string;
  hs_diff_casual: string;
  hs_diff_tactical: string;
  hs_diff_master: string;
  hs_diff_ultra: string;
  hs_diff_casual_tag: string;
  hs_diff_tactical_tag: string;
  hs_diff_master_tag: string;
  hs_diff_ultra_tag: string;
  hs_diff_casual_desc: string;
  hs_diff_tactical_desc: string;
  hs_diff_master_desc: string;
  hs_diff_ultra_desc: string;
  hs_play_bots_cta: string;
  hs_create_room: string;
  hs_creating: string;
  hs_or_join_code: string;
  hs_join_room: string;
  hs_with_bots: string;
  hs_join_code: string;
  hs_cancel: string;
  hs_sit_table: string;
  hs_joining: string;
  hs_rules: string;
  hs_tutorial_btn: string;
  hs_new_badge: string;
  hs_coffee: string;
  hs_coffee_sub: string;
  hs_privacy: string;
  hs_score_tracker: string;
  hs_room_error: string;
  hs_showcase: Record<
    'red-king' | 'joker' | 'ace' | 'numbers' | 'peek-own' | 'peek-opp' | 'blind-swap' | 'black-king',
    ShowcaseCopy
  >;

  // Settings Modal
  set_title: string;
  set_sub: string;
  set_lang_title: string;
  set_lang_sub: string;
  set_sound_title: string;
  set_sound_sub: string;
  set_coach_title: string;
  set_coach_sub: string;
  set_decks_title: string;
  set_decks_sub: string;
  set_guide_title: string;
  set_guide_sub: string;

  // General
  fullScreen: string;
  demoMode: string;
  playAgain: string;
  reset: string;
  resetIn: (sec: number) => string;
  chooseLanguage: string;

  // GameBoard Actions
  banner_peek_own: string;
  banner_peek_other: string;
  banner_spy_swap: string;
  banner_blind_swap: string;
  banner_opponent_power: (name: string) => string;

  hint_peek_own: string;
  hint_peek_other: string;
  hint_spy_swap_1: string;
  hint_spy_swap_2: string;
  hint_blind_swap_1: string;
  hint_blind_swap_2: string;
  hint_waiting: string;
  hint_skip: string;
  hint_give_card: string;

  // Peek Phase Overlays
  peek_dealing: string;
  peek_dealing_sub: string;
  peek_starting: string;
  peek_starting_sub: string;
  peek_waiting: string;
  peek_waiting_sub: string;
  peek_select: string;
  peek_select_sub: string;
  peek_highlight: string;
  peek_highlight_sub: string;
  peek_reveal: string;
  peek_reveal_sub: string;

  // Player Area
  cambioSuccess: string;
  cambioFail: string;
  cardCount: (count: number) => string;
  drawnAction_addOrDiscard: string;
  drawnAction_discard: string;
  drawnAction_orClickBottom: string;
  discardPile: string;

  // TurnIndicator
  turn: string;
  round: string;
  phase: string;
  time: string;
  yourTurn: string;

  // Phases
  phase_waiting: string;
  phase_peek: string;
  phase_draw: string;
  phase_action: string;
  phase_stick_window: string;
  phase_power: string;
  phase_give_card: string;
  phase_cambio_round: string;
  phase_reveal: string;
  phase_results: string;
  passingTurn: string;

  // GameBoard Cambio info
  cambioCalled: string;
  cambioRoundTurnsLeft: (turns: number) => string;

  // GameLog
  logTitle: string;
  logMoves: (count: number) => string;
  logEmpty: string;
  log_draw_deck: string;
  log_draw_discard: string;
  log_swap: string;
  log_discard: string;
  log_power_peek_own: string;
  log_power_peek_other: string;
  log_power_blind_swap: string;
  log_power_spy_swap: string;
  log_power_skip: string;
  log_cambio: string;
  log_stick_ok: string;
  log_stick_opponent_ok: string;
  log_stick_fail: string;

  // Leaderboard
  leaderboardTitle: string;
  roundScores: string;
  totalScore: string;
  noGamesPlayed: string;

  // Chat
  chatTitle: string;
  chatPlaceholder: string;
  chatSend: string;

  // Rules
  rulesTitle: string;
  powersSubtitle: string;
  howToPlaySubtitle: string;
  power_7_8: string;
  power_9_10: string;
  power_J_Q: string;
  power_K_black: string;
  note_valuable: string;
  note_zero: string;
  rule_1: string;
  rule_2: string;
  rule_3: string;
  rule_4: string;
  rule_5: string;
  rule_6: string;
}

export const translations: Record<Lang, TranslationPack> = {
  en: {
    hs_subtitle: 'MEMORY & STRATEGY CARD GAME · FREE · 2–4 PLAYERS',
    hs_deck_title: 'DECK & CARD POWERS',
    hs_deck_sub: 'Select any card below to inspect its point value and power',
    hs_cards_unit: 'CARDS',
    hs_click_flip: 'Click to flip',
    hs_card_back: 'Card Back:',
    hs_skin_red: 'Red',
    hs_skin_navy: 'Navy',
    hs_skin_gold: 'Gold',
    hs_skin_emerald: 'Emerald',
    hs_stat_hands: 'HANDS',
    hs_stat_wins: 'WINS',
    hs_stat_best: 'BEST',
    hs_join_table_title: 'JOIN THE TABLE',
    hs_join_table_sub: 'Play solo against AI or host a private table with friends',
    hs_tab_bots: 'Play vs Bots',
    hs_tab_friends: 'With Friends',
    hs_player_name: 'Player Name',
    hs_placeholder: 'Enter your nickname...',
    hs_random_name: 'Random Nickname',
    hs_name_warning: 'Please enter a player nickname (min 2 chars) or tap the dice icon.',
    hs_ai_diff_label: 'AI DIFFICULTY',
    hs_diff_casual: 'Casual',
    hs_diff_tactical: 'Tactical',
    hs_diff_master: 'Master',
    hs_diff_ultra: 'Ultra',
    hs_diff_casual_tag: 'Casual Pace',
    hs_diff_tactical_tag: 'Balanced Strategy',
    hs_diff_master_tag: 'Master Memory',
    hs_diff_ultra_tag: 'Fair Pro Card-Counting',
    hs_diff_casual_desc: 'Great for learning the ropes. Bots occasionally forget cards and play at a relaxed pace.',
    hs_diff_tactical_desc: 'Balanced memory and smart swap choices. A fun, fair standard tabletop match.',
    hs_diff_master_desc: 'Sharp memory and quick sticking reflexes. Tough opponents who rarely miss a match.',
    hs_diff_ultra_desc: 'Zero-cheat card counting, public table tracking, and razor-sharp Cambio timing.',
    hs_play_bots_cta: 'PLAY NOW VS BOTS',
    hs_create_room: 'CREATE NEW ROOM',
    hs_creating: 'CREATING...',
    hs_or_join_code: 'OR JOIN WITH CODE',
    hs_join_room: 'JOIN ROOM',
    hs_with_bots: 'WITH BOTS',
    hs_join_code: 'Join Code',
    hs_cancel: 'CANCEL',
    hs_sit_table: 'JOIN TABLE',
    hs_joining: 'JOINING...',
    hs_rules: 'Rules',
    hs_tutorial_btn: '1m Tutorial',
    hs_new_badge: 'NEW',
    hs_coffee: 'Buy Me a Coffee',
    hs_coffee_sub: 'Help keep PlayCambio free & growing',
    hs_privacy: 'Privacy',
    hs_score_tracker: 'Score Tracker',
    hs_room_error: 'Could not connect to room. Check network or play vs Bots.',
    hs_showcase: {
      'red-king': {
        points: '-1 PT',
        title: 'Red King (K ♥ / K ♦)',
        role: 'BEST CARD IN THE GAME',
        desc: 'Reduces your total hand score by 1 point. The most valuable card to keep in your hand; has no active power.',
      },
      joker: {
        points: '0 PT',
        title: 'Joker',
        role: 'ZERO WEIGHT',
        desc: 'Adds 0 points to your hand total. Ideal for replacing high-value cards in your grid.',
      },
      ace: {
        points: '1 PT',
        title: 'Ace (A ♠ ♥ ♦ ♣)',
        role: 'LOW SCORE CARD',
        desc: 'Worth only 1 point. Has no special power; great for keeping your total score low.',
      },
      numbers: {
        points: '2–6 PTS',
        title: 'Number Cards (2, 3, 4, 5, 6)',
        role: 'STANDARD CARD',
        desc: 'Worth their face value in points. Stick matching ranks onto the discard pile to eliminate cards from your hand.',
      },
      'peek-own': {
        points: '7–8 PTS',
        title: '7 & 8 — Peek Own Card',
        role: 'POWER: PEEK OWN',
        desc: 'When drawn from the deck and discarded immediately, secretly peek at 1 of your own face-down cards.',
      },
      'peek-opp': {
        points: '9–10 PTS',
        title: '9 & 10 — Spy Opponent Card',
        role: 'POWER: SPY OPPONENT',
        desc: 'When drawn from the deck and discarded, secretly inspect 1 face-down card belonging to any opponent.',
      },
      'blind-swap': {
        points: '10 PTS',
        title: 'Jack & Queen (J / Q) — Blind Swap',
        role: 'POWER: BLIND SWAP',
        desc: 'When discarded from the deck, swap 1 of your cards with 1 opponent card without looking at either.',
      },
      'black-king': {
        points: '10 PTS',
        title: 'Black King (K ♠ / K ♣) — Spy & Swap',
        role: 'POWER: SPY & SWAP',
        desc: 'When discarded from the deck, secretly look at 1 opponent card first, then choose whether to swap.',
      },
    },

    set_title: 'GAME SETTINGS',
    set_sub: 'Language, audio, coach & table style',
    set_lang_title: 'Language',
    set_lang_sub: 'Interface & guide language',
    set_sound_title: 'Sound Effects',
    set_sound_sub: 'Card deal, flip & table audio',
    set_coach_title: 'In-Game Tactical Coach',
    set_coach_sub: 'Live strategy hints during turns',
    set_decks_title: 'Decks',
    set_decks_sub: 'Card backs & felt',
    set_guide_title: '1m Guide',
    set_guide_sub: 'Interactive demo',

    fullScreen: 'FULL SCREEN',
    demoMode: 'Demo Mode',
    playAgain: 'Play Again',
    reset: 'Reset',
    resetIn: (sec) => `Reset in ${sec}s...`,
    chooseLanguage: 'Choose Language',

    banner_peek_own: 'PEEK AT YOUR CARD',
    banner_peek_other: "PEEK AT OPPONENT'S CARD",
    banner_spy_swap: 'SPY SWAP',
    banner_blind_swap: 'BLIND SWAP',
    banner_opponent_power: (name) => `${name} IS USING A POWER`,

    hint_peek_own: 'Click one of your own cards below',
    hint_peek_other: "Click one of the opponent's cards",
    hint_spy_swap_1: "First click an opponent's card",
    hint_spy_swap_2: 'Now click your card to swap, or skip',
    hint_blind_swap_1: 'First click your card',
    hint_blind_swap_2: "Now click an opponent's card",
    hint_waiting: 'Waiting for their move...',
    hint_skip: 'SKIP WITHOUT SWAP',
    hint_give_card: 'Select one of your cards to give to an opponent',

    peek_dealing: 'DEALING CARDS',
    peek_dealing_sub: 'Please wait...',
    peek_starting: 'GAME STARTING',
    peek_starting_sub: 'Get ready!',
    peek_waiting: 'WAITING...',
    peek_waiting_sub: 'Waiting for other players to select',
    peek_select: 'SELECT YOUR CARDS',
    peek_select_sub: 'Click your 2 cards to memorize them',
    peek_highlight: 'SELECTIONS',
    peek_highlight_sub: "Watch everyone's selected cards",
    peek_reveal: 'MEMORIZE',
    peek_reveal_sub: 'Your selected cards are revealed, memorize them!',

    cambioSuccess: 'Successful Cambio (-10 Bonus)',
    cambioFail: 'Failed Cambio (+10 Penalty)',
    cardCount: (count) => `${count} cards`,
    drawnAction_addOrDiscard: 'Swap with your card or discard',
    drawnAction_discard: 'Discard',
    drawnAction_orClickBottom: 'or click a card below',
    discardPile: 'Discard',

    turn: 'Turn',
    round: 'Round',
    phase: 'Phase',
    time: 'Time',
    yourTurn: 'Your turn!',

    phase_waiting: 'Waiting...',
    phase_peek: 'Peek at your cards!',
    phase_draw: 'Draw card',
    phase_action: 'Take action',
    phase_stick_window: 'Stick window!',
    phase_power: 'Use power',
    phase_give_card: 'Give card',
    phase_cambio_round: 'Cambio Round!',
    phase_reveal: 'Revealing...',
    phase_results: 'Results',
    passingTurn: 'PASSING TURN...',

    cambioCalled: 'CAMBIO!',
    cambioRoundTurnsLeft: (turns) => `CAMBIO Round! Left: ${turns} turn(s)`,

    logTitle: 'Game Log',
    logMoves: (count) => `${count} move(s)`,
    logEmpty: 'No moves yet',
    log_draw_deck: 'Deck',
    log_draw_discard: 'Discard',
    log_swap: 'Swap',
    log_discard: 'Discard',
    log_power_peek_own: 'Peek',
    log_power_peek_other: 'Spy',
    log_power_blind_swap: 'Blind Swap',
    log_power_spy_swap: 'Spy Swap',
    log_power_skip: 'Skip',
    log_cambio: 'CAMBIO',
    log_stick_ok: 'Stick',
    log_stick_opponent_ok: 'Stick',
    log_stick_fail: 'Fail',

    leaderboardTitle: 'Leaderboard',
    roundScores: 'Round Scores:',
    totalScore: 'Total Score:',
    noGamesPlayed: 'No hands played yet. Results will appear here after the first hand.',

    chatTitle: 'Chat',
    chatPlaceholder: 'Type a message...',
    chatSend: 'Send',

    rulesTitle: 'Card Powers & How To Play',
    powersSubtitle: 'Card Powers',
    howToPlaySubtitle: 'How To Play',
    power_7_8: 'Peek at your own card',
    power_9_10: "Peek at opponent's card",
    power_J_Q: 'Blind swap',
    power_K_black: "See opponent's card + swap",
    note_valuable: 'Most valuable card!',
    note_zero: 'Zero points',
    rule_1: 'Goal: Have the lowest total score',
    rule_2: 'Peek at 2 of your cards at the start',
    rule_3: 'Draw a card → swap with yours or discard',
    rule_4: 'Call CAMBIO when ready — others play 1 more turn',
    rule_5: 'Stick a matching card onto the discard pile to shed it',
    rule_6: 'Wrong stick means you draw a penalty card',
  },

  de: {
    hs_subtitle: 'GEDÄCHTNIS- & STRATEGIE-KARTENSPIEL · KOSTENLOS · 2–4 SPIELER',
    hs_deck_title: 'KARTENDECK & SPEZIALKRÄFTE',
    hs_deck_sub: 'Wähle eine Karte aus, um Punktewert und Spezialfähigkeit zu sehen',
    hs_cards_unit: 'KARTEN',
    hs_click_flip: 'Zum Umdrehen klicken',
    hs_card_back: 'Kartenrücken:',
    hs_skin_red: 'Rot',
    hs_skin_navy: 'Marine',
    hs_skin_gold: 'Gold',
    hs_skin_emerald: 'Smaragd',
    hs_stat_hands: 'RUNDEN',
    hs_stat_wins: 'SIEGE',
    hs_stat_best: 'BESTWERT',
    hs_join_table_title: 'AM TISCH PLATZNEHMEN',
    hs_join_table_sub: 'Spiele sofort gegen KI-Bots oder erstelle einen privaten Tisch',
    hs_tab_bots: 'Gegen Bots',
    hs_tab_friends: 'Mit Freunden',
    hs_player_name: 'Spielername',
    hs_placeholder: 'Dein Spitzname...',
    hs_random_name: 'Zufälliger Name',
    hs_name_warning: 'Bitte gib einen Spielernamen ein (min. 2 Zeichen) oder würfle.',
    hs_ai_diff_label: 'KI-SCHWIERIGKEIT',
    hs_diff_casual: 'Locker',
    hs_diff_tactical: 'Taktisch',
    hs_diff_master: 'Meister',
    hs_diff_ultra: 'Ultra',
    hs_diff_casual_tag: 'Entspanntes Tempo',
    hs_diff_tactical_tag: 'Ausgewogene Strategie',
    hs_diff_master_tag: 'Starkes Gedächtnis',
    hs_diff_ultra_tag: 'Faires Profi-Kartenzählen',
    hs_diff_casual_desc: 'Ideal zum Einstieg. Bots vergessen gelegentlich Karten und spielen entspannt.',
    hs_diff_tactical_desc: 'Solides Gedächtnis und clevere Tauschzüge. Perfekt für faire Standardrunden.',
    hs_diff_master_desc: 'Scharfes Gedächtnis und blitzschnelles Auflegen. Starke, aufmerksame Gegner.',
    hs_diff_ultra_desc: 'Kein Schummeln: echtes Kartenzählen, Tischgedächtnis und perfektes Cambio-Timing.',
    hs_play_bots_cta: 'JETZT GEGEN BOTS SPIELEN',
    hs_create_room: 'NEUEN RAUM ERSTELLEN',
    hs_creating: 'WIRD ERSTELLT...',
    hs_or_join_code: 'ODER MIT CODE BEITRETEN',
    hs_join_room: 'RAUM BEITRETEN',
    hs_with_bots: 'GEGEN BOTS',
    hs_join_code: 'Raumcode',
    hs_cancel: 'ABBRECHEN',
    hs_sit_table: 'BEITRETEN',
    hs_joining: 'VERBINDE...',
    hs_rules: 'Regeln',
    hs_tutorial_btn: '1-Min-Tutorial',
    hs_new_badge: 'NEU',
    hs_coffee: 'Spendiere einen Kaffee',
    hs_coffee_sub: 'Hilf mit, PlayCambio kostenlos zu halten',
    hs_privacy: 'Datenschutz',
    hs_score_tracker: 'Punkterechner',
    hs_room_error: 'Verbindung zum Raum fehlgeschlagen. Prüfe dein Netz oder spiele gegen Bots.',
    hs_showcase: {
      'red-king': {
        points: '-1 PKT',
        title: 'Roter König (K ♥ / K ♦)',
        role: 'BESTE KARTE IM SPIEL',
        desc: 'Senkt deine Gesamtpunktzahl um 1 Punkt. Die wertvollste Karte für deine Hand; ohne Spezialkraft.',
      },
      joker: {
        points: '0 PKT',
        title: 'Joker',
        role: 'NULL PUNKTE',
        desc: 'Zählt 0 Punkte. Perfekt, um hohe Karten in deiner Auslage zu ersetzen.',
      },
      ace: {
        points: '1 PKT',
        title: 'Ass (A ♠ ♥ ♦ ♣)',
        role: 'NIEDRIGER WERT',
        desc: 'Nur 1 Punkt wert. Keine Spezialkraft, aber ideal für eine niedrige Hand.',
      },
      numbers: {
        points: '2–6 PKT',
        title: 'Zahlenkarten (2, 3, 4, 5, 6)',
        role: 'STANDARDKARTE',
        desc: 'Zählen ihren aufgedruckten Wert. Bei gleichem Rang auf dem Ablagestapel kannst du sie sofort ablegen.',
      },
      'peek-own': {
        points: '7–8 PKT',
        title: '7 & 8 — Eigene Karte ansehen',
        role: 'KRAFT: EIGENE KARTE',
        desc: 'Vom Nachziehstapel gezogen und sofort abgeworfen: Sieh dir heimlich 1 deiner verdeckten Karten an.',
      },
      'peek-opp': {
        points: '9–10 PKT',
        title: '9 & 10 — Gegnerkarte spionieren',
        role: 'KRAFT: SPIONIEREN',
        desc: 'Vom Stapel abgeworfen: Sieh dir heimlich 1 verdeckte Karte eines beliebigen Gegners an.',
      },
      'blind-swap': {
        points: '10 PKT',
        title: 'Bube & Dame (J / Q) — Blindtausch',
        role: 'KRAFT: BLINDTAUSCH',
        desc: 'Vom Stapel abgeworfen: Tausche 1 deiner Karten blind mit 1 Karte eines Gegners.',
      },
      'black-king': {
        points: '10 PKT',
        title: 'Schwarzer König (K ♠ / K ♣) — Spion & Tausch',
        role: 'KRAFT: SEHEN & TAUSCHEN',
        desc: 'Vom Stapel abgeworfen: Sieh zuerst 1 Gegnerkarte an und entscheide dann, ob du tauschen willst.',
      },
    },

    set_title: 'SPIELEINSTELLUNGEN',
    set_sub: 'Sprache, Audio, Coach & Tischdesign',
    set_lang_title: 'Sprache',
    set_lang_sub: 'Menü- und Regelsprache',
    set_sound_title: 'Soundeffekte',
    set_sound_sub: 'Karten-, Misch- und Tischgeräusche',
    set_coach_title: 'Taktik-Coach im Spiel',
    set_coach_sub: 'Live-Strategietipps während deines Zugs',
    set_decks_title: 'Decks',
    set_decks_sub: 'Kartenrücken & Filz',
    set_guide_title: '1-Min-Guide',
    set_guide_sub: 'Interaktive Demo',

    fullScreen: 'VOLLBILD',
    demoMode: 'Demo-Modus',
    playAgain: 'Nochmal spielen',
    reset: 'Zurücksetzen',
    resetIn: (sec) => `Neustart in ${sec}s...`,
    chooseLanguage: 'Sprache wählen',

    banner_peek_own: 'EIGENE KARTE ANSEHEN',
    banner_peek_other: 'GEGNERKARTE ANSEHEN',
    banner_spy_swap: 'SPION-TAUSCH',
    banner_blind_swap: 'BLINDTAUSCH',
    banner_opponent_power: (name) => `${name} NUTZT EINE KRAFT`,

    hint_peek_own: 'Klicke unten auf eine deiner Karten',
    hint_peek_other: 'Klicke auf eine Karte eines Gegners',
    hint_spy_swap_1: 'Klicke zuerst auf eine Gegnerkarte',
    hint_spy_swap_2: 'Wähle nun deine Karte zum Tauschen oder überspringe',
    hint_blind_swap_1: 'Klicke zuerst auf deine Karte',
    hint_blind_swap_2: 'Klicke nun auf eine Gegnerkarte',
    hint_waiting: 'Warte auf den Zug...',
    hint_skip: 'OHNE TAUSCH WEITER',
    hint_give_card: 'Wähle eine deiner Karten zum Abgeben',

    peek_dealing: 'KARTEN WERDEN VERTEILT',
    peek_dealing_sub: 'Bitte warten...',
    peek_starting: 'SPIEL STARTET',
    peek_starting_sub: 'Mach dich bereit!',
    peek_waiting: 'WARTEN...',
    peek_waiting_sub: 'Warte auf die Auswahl der anderen Spieler',
    peek_select: 'KARTEN WÄHLEN',
    peek_select_sub: 'Klicke 2 deiner Karten an, um sie dir zu merken',
    peek_highlight: 'AUSWAHL',
    peek_highlight_sub: 'Beobachte, welche Karten gewählt wurden',
    peek_reveal: 'EINPRÄGEN',
    peek_reveal_sub: 'Deine gewählten Karten sind aufgedeckt – merk sie dir gut!',

    cambioSuccess: 'Erfolgreiches Cambio (-10 Bonus)',
    cambioFail: 'Fehlgeschlagenes Cambio (+10 Strafe)',
    cardCount: (count) => `${count} Karten`,
    drawnAction_addOrDiscard: 'Tauschen oder abwerfen',
    drawnAction_discard: 'Abwerfen',
    drawnAction_orClickBottom: 'oder unten eine Karte wählen',
    discardPile: 'Ablage',

    turn: 'Zug',
    round: 'Runde',
    phase: 'Phase',
    time: 'Zeit',
    yourTurn: 'Du bist dran!',

    phase_waiting: 'Warten...',
    phase_peek: 'Karten ansehen!',
    phase_draw: 'Karte ziehen',
    phase_action: 'Aktion wählen',
    phase_stick_window: 'Auflegen!',
    phase_power: 'Kraft nutzen',
    phase_give_card: 'Karte geben',
    phase_cambio_round: 'Cambio-Runde!',
    phase_reveal: 'Aufdecken...',
    phase_results: 'Ergebnisse',
    passingTurn: 'ZUG WECHSELT...',

    cambioCalled: 'CAMBIO!',
    cambioRoundTurnsLeft: (turns) => `CAMBIO-Runde! Noch ${turns} Zug/Züge`,

    logTitle: 'Spielverlauf',
    logMoves: (count) => `${count} Züge`,
    logEmpty: 'Noch keine Züge',
    log_draw_deck: 'Stapel',
    log_draw_discard: 'Ablage',
    log_swap: 'Tausch',
    log_discard: 'Abwurf',
    log_power_peek_own: 'Ansehen',
    log_power_peek_other: 'Spion',
    log_power_blind_swap: 'Blindtausch',
    log_power_spy_swap: 'Spion-Tausch',
    log_power_skip: 'Weiter',
    log_cambio: 'CAMBIO',
    log_stick_ok: 'Aufgelegt',
    log_stick_opponent_ok: 'Aufgelegt',
    log_stick_fail: 'Fehler',

    leaderboardTitle: 'Rangliste',
    roundScores: 'Rundenpunkte:',
    totalScore: 'Gesamtpunkte:',
    noGamesPlayed: 'Noch keine Runde gespielt. Ergebnisse erscheinen nach der ersten Runde.',

    chatTitle: 'Chat',
    chatPlaceholder: 'Nachricht schreiben...',
    chatSend: 'Senden',

    rulesTitle: 'Kartenkräfte & Spielregeln',
    powersSubtitle: 'Kartenkräfte',
    howToPlaySubtitle: 'So wird gespielt',
    power_7_8: 'Eigene Karte ansehen',
    power_9_10: 'Gegnerkarte ansehen',
    power_J_Q: 'Blind tauschen',
    power_K_black: 'Gegnerkarte sehen + tauschen',
    note_valuable: 'Wertvollste Karte!',
    note_zero: 'Null Punkte',
    rule_1: 'Ziel: Die niedrigste Gesamtpunktzahl erreichen',
    rule_2: 'Sieh dir zu Beginn 2 deiner Karten an',
    rule_3: 'Karte ziehen → mit eigener tauschen oder abwerfen',
    rule_4: 'Rufe CAMBIO – alle anderen haben noch 1 letzten Zug',
    rule_5: 'Lege passende Karten schnell auf den Ablagestapel',
    rule_6: 'Falsches Auflegen bringt eine Strafkarte',
  },

  fr: {
    hs_subtitle: 'JEU DE CARTES MÉMOIRE & STRATÉGIE · GRATUIT · 2–4 JOUEURS',
    hs_deck_title: 'PAQUET & POUVOIRS DES CARTES',
    hs_deck_sub: 'Clique sur une carte pour voir sa valeur en points et son pouvoir',
    hs_cards_unit: 'CARTES',
    hs_click_flip: 'Cliquer pour retourner',
    hs_card_back: 'Dos de carte :',
    hs_skin_red: 'Rouge',
    hs_skin_navy: 'Marine',
    hs_skin_gold: 'Or',
    hs_skin_emerald: 'Émeraude',
    hs_stat_hands: 'MANCHES',
    hs_stat_wins: 'VICTOIRES',
    hs_stat_best: 'RECORD',
    hs_join_table_title: 'REJOINDRE LA TABLE',
    hs_join_table_sub: 'Joue en solo contre l’IA ou crée un salon privé entre amis',
    hs_tab_bots: 'Contre les Bots',
    hs_tab_friends: 'Entre Amis',
    hs_player_name: 'Pseudo',
    hs_placeholder: 'Ton pseudo...',
    hs_random_name: 'Pseudo aléatoire',
    hs_name_warning: 'Entre un pseudo (min. 2 caractères) ou clique sur le dé.',
    hs_ai_diff_label: 'NIVEAU DE L’IA',
    hs_diff_casual: 'Détente',
    hs_diff_tactical: 'Tactique',
    hs_diff_master: 'Maître',
    hs_diff_ultra: 'Ultra',
    hs_diff_casual_tag: 'Rythme tranquille',
    hs_diff_tactical_tag: 'Stratégie équilibrée',
    hs_diff_master_tag: 'Mémoire affûtée',
    hs_diff_ultra_tag: 'Comptage pro sans triche',
    hs_diff_casual_desc: 'Idéal pour découvrir les règles. Les bots oublient parfois leurs cartes.',
    hs_diff_tactical_desc: 'Mémoire équilibrée et échanges malins. Une partie fluide et juste.',
    hs_diff_master_desc: 'Excellente mémoire et réflexes rapides pour couper la défausse.',
    hs_diff_ultra_desc: 'Zéro triche : comptage des cartes, suivi de table et timing Cambio redoutable.',
    hs_play_bots_cta: 'JOUER CONTRE LES BOTS',
    hs_create_room: 'CRÉER UN SALON',
    hs_creating: 'CRÉATION...',
    hs_or_join_code: 'OU REJOINDRE PAR CODE',
    hs_join_room: 'REJOINDRE',
    hs_with_bots: 'AVEC BOTS',
    hs_join_code: 'Code du salon',
    hs_cancel: 'ANNULER',
    hs_sit_table: 'S’ASSEOIR',
    hs_joining: 'CONNEXION...',
    hs_rules: 'Règles',
    hs_tutorial_btn: 'Tuto 1 min',
    hs_new_badge: 'NOUVEAU',
    hs_coffee: 'M’offrir un café',
    hs_coffee_sub: 'Aide PlayCambio à rester gratuit',
    hs_privacy: 'Confidentialité',
    hs_score_tracker: 'Calculateur',
    hs_room_error: 'Impossible de rejoindre le salon. Vérifie ta connexion ou joue contre les Bots.',
    hs_showcase: {
      'red-king': {
        points: '-1 PT',
        title: 'Roi Rouge (K ♥ / K ♦)',
        role: 'MEILLEURE CARTE DU JEU',
        desc: 'Retire 1 point à ton score total. La carte la plus précieuse à garder en main ; sans pouvoir actif.',
      },
      joker: {
        points: '0 PT',
        title: 'Joker',
        role: 'ZÉRO POINT',
        desc: 'Vaut 0 point. Parfait pour remplacer une carte forte dans ton jeu.',
      },
      ace: {
        points: '1 PT',
        title: 'As (A ♠ ♥ ♦ ♣)',
        role: 'FAIBLE VALEUR',
        desc: 'Ne vaut qu’1 point. Sans pouvoir spécial, idéal pour garder un score bas.',
      },
      numbers: {
        points: '2–6 PTS',
        title: 'Cartes chiffrées (2 à 6)',
        role: 'CARTE STANDARD',
        desc: 'Valent leur chiffre en points. Défausse-les instantanément si la même valeur apparaît au centre.',
      },
      'peek-own': {
        points: '7–8 PTS',
        title: '7 & 8 — Voir une de ses cartes',
        role: 'POUVOIR : REGARDER',
        desc: 'Piochée et défaussée aussitôt : regarde discrètement 1 de tes cartes face cachée.',
      },
      'peek-opp': {
        points: '9–10 PTS',
        title: '9 & 10 — Espionner un adversaire',
        role: 'POUVOIR : ESPIONNER',
        desc: 'Piochée et défaussée : regarde secrètement 1 carte face cachée d’un adversaire.',
      },
      'blind-swap': {
        points: '10 PTS',
        title: 'Valet & Dame (J / Q) — Échange à l’aveugle',
        role: 'POUVOIR : ÉCHANGE AVEUGLE',
        desc: 'Défaussée depuis la pioche : échange 1 de tes cartes avec celle d’un adversaire sans les regarder.',
      },
      'black-king': {
        points: '10 PTS',
        title: 'Roi Noir (K ♠ / K ♣) — Voir & Échanger',
        role: 'POUVOIR : VOIR & ÉCHANGER',
        desc: 'Défaussée depuis la pioche : regarde d’abord 1 carte adverse, puis choisis d’échanger ou non.',
      },
    },

    set_title: 'PARAMÈTRES',
    set_sub: 'Langue, audio, coach & style de table',
    set_lang_title: 'Langue',
    set_lang_sub: 'Langue de l’interface et des règles',
    set_sound_title: 'Effets sonores',
    set_sound_sub: 'Distribution, cartes et ambiance',
    set_coach_title: 'Coach tactique en jeu',
    set_coach_sub: 'Conseils stratégiques en direct',
    set_decks_title: 'Paquets',
    set_decks_sub: 'Dos de cartes & tapis',
    set_guide_title: 'Guide 1 min',
    set_guide_sub: 'Démo interactive',

    fullScreen: 'PLEIN ÉCRAN',
    demoMode: 'Mode Démo',
    playAgain: 'Rejouer',
    reset: 'Réinitialiser',
    resetIn: (sec) => `Relance dans ${sec}s...`,
    chooseLanguage: 'Choisir la langue',

    banner_peek_own: 'REGARDER TA CARTE',
    banner_peek_other: 'ESPIONNER UN ADVERSAIRE',
    banner_spy_swap: 'ÉCHANGE ESPION',
    banner_blind_swap: 'ÉCHANGE AVEUGLE',
    banner_opponent_power: (name) => `${name} UTILISE UN POUVOIR`,

    hint_peek_own: 'Clique sur l’une de tes cartes ci-dessous',
    hint_peek_other: 'Clique sur la carte d’un adversaire',
    hint_spy_swap_1: 'Clique d’abord sur une carte adverse',
    hint_spy_swap_2: 'Choisis ta carte à échanger ou passe',
    hint_blind_swap_1: 'Clique d’abord sur ta carte',
    hint_blind_swap_2: 'Clique ensuite sur une carte adverse',
    hint_waiting: 'En attente du coup...',
    hint_skip: 'PASSER SANS ÉCHANGER',
    hint_give_card: 'Choisis l’une de tes cartes à donner',

    peek_dealing: 'DISTRIBUTION',
    peek_dealing_sub: 'Veuillez patienter...',
    peek_starting: 'LA PARTIE COMMENCE',
    peek_starting_sub: 'Prépare-toi !',
    peek_waiting: 'EN ATTENTE...',
    peek_waiting_sub: 'En attente des autres joueurs',
    peek_select: 'CHOISIS TES CARTES',
    peek_select_sub: 'Clique sur 2 de tes cartes pour les mémoriser',
    peek_highlight: 'SÉLECTIONS',
    peek_highlight_sub: 'Observe les cartes choisies par chacun',
    peek_reveal: 'MÉMORISE',
    peek_reveal_sub: 'Tes cartes sont révélées, retiens-les bien !',

    cambioSuccess: 'Cambio réussi (-10 Bonus)',
    cambioFail: 'Cambio raté (+10 Pénalité)',
    cardCount: (count) => `${count} cartes`,
    drawnAction_addOrDiscard: 'Échanger ou défausser',
    drawnAction_discard: 'Défausser',
    drawnAction_orClickBottom: 'ou clique sur une carte en bas',
    discardPile: 'Défausse',

    turn: 'Tour',
    round: 'Manche',
    phase: 'Phase',
    time: 'Temps',
    yourTurn: 'À toi de jouer !',

    phase_waiting: 'Attente...',
    phase_peek: 'Regarde tes cartes !',
    phase_draw: 'Piocher',
    phase_action: 'Jouer',
    phase_stick_window: 'Couper !',
    phase_power: 'Pouvoir',
    phase_give_card: 'Donner une carte',
    phase_cambio_round: 'Tour Cambio !',
    phase_reveal: 'Révélation...',
    phase_results: 'Résultats',
    passingTurn: 'TOUR SUIVANT...',

    cambioCalled: 'CAMBIO !',
    cambioRoundTurnsLeft: (turns) => `Tour CAMBIO ! Reste : ${turns} tour(s)`,

    logTitle: 'Journal',
    logMoves: (count) => `${count} coup(s)`,
    logEmpty: 'Aucun coup joué',
    log_draw_deck: 'Pioche',
    log_draw_discard: 'Défausse',
    log_swap: 'Échange',
    log_discard: 'Défausse',
    log_power_peek_own: 'Voir',
    log_power_peek_other: 'Espion',
    log_power_blind_swap: 'Aveugle',
    log_power_spy_swap: 'Échange',
    log_power_skip: 'Passer',
    log_cambio: 'CAMBIO',
    log_stick_ok: 'Coupé',
    log_stick_opponent_ok: 'Coupé',
    log_stick_fail: 'Raté',

    leaderboardTitle: 'Classement',
    roundScores: 'Scores de manche :',
    totalScore: 'Score total :',
    noGamesPlayed: 'Aucune manche terminée. Les scores apparaîtront après la première manche.',

    chatTitle: 'Chat',
    chatPlaceholder: 'Écrire un message...',
    chatSend: 'Envoyer',

    rulesTitle: 'Pouvoirs & Règles du jeu',
    powersSubtitle: 'Pouvoirs des cartes',
    howToPlaySubtitle: 'Comment jouer',
    power_7_8: 'Voir une de ses cartes',
    power_9_10: 'Voir une carte adverse',
    power_J_Q: 'Échange à l’aveugle',
    power_K_black: 'Voir carte adverse + échanger',
    note_valuable: 'Meilleure carte !',
    note_zero: 'Zéro point',
    rule_1: 'But : avoir le score total le plus bas',
    rule_2: 'Regarde 2 de tes cartes au début de la manche',
    rule_3: 'Pioche une carte → échange-la ou défausse-la',
    rule_4: 'Annonce CAMBIO — les autres jouent 1 dernier tour',
    rule_5: 'Coupe la défausse avec une carte identique pour t’en débarrasser',
    rule_6: 'Une mauvaise coupe te donne une carte de pénalité',
  },

  es: {
    hs_subtitle: 'JUEGO DE CARTAS DE MEMORIA Y ESTRATEGIA · GRATIS · 2–4 JUGADORES',
    hs_deck_title: 'BARAJA Y PODERES DE CARTAS',
    hs_deck_sub: 'Selecciona una carta para ver su puntaje y poder especial',
    hs_cards_unit: 'CARTAS',
    hs_click_flip: 'Clic para voltear',
    hs_card_back: 'Dorso:',
    hs_skin_red: 'Rojo',
    hs_skin_navy: 'Azul',
    hs_skin_gold: 'Oro',
    hs_skin_emerald: 'Esmeralda',
    hs_stat_hands: 'MANOS',
    hs_stat_wins: 'VICTORIAS',
    hs_stat_best: 'MEJOR',
    hs_join_table_title: 'SENTARSE A LA MESA',
    hs_join_table_sub: 'Juega contra la IA o crea una sala privada con amigos',
    hs_tab_bots: 'Contra Bots',
    hs_tab_friends: 'Con Amigos',
    hs_player_name: 'Nombre de jugador',
    hs_placeholder: 'Tu apodo...',
    hs_random_name: 'Nombre aleatorio',
    hs_name_warning: 'Escribe un apodo (mín. 2 letras) o pulsa el dado.',
    hs_ai_diff_label: 'DIFICULTAD DE IA',
    hs_diff_casual: 'Casual',
    hs_diff_tactical: 'Táctico',
    hs_diff_master: 'Maestro',
    hs_diff_ultra: 'Ultra',
    hs_diff_casual_tag: 'Ritmo relajado',
    hs_diff_tactical_tag: 'Estrategia equilibrada',
    hs_diff_master_tag: 'Memoria experta',
    hs_diff_ultra_tag: 'Conteo pro sin trampas',
    hs_diff_casual_desc: 'Ideal para aprender. Los bots a veces olvidan cartas y juegan con calma.',
    hs_diff_tactical_desc: 'Buena memoria e intercambios inteligentes. Partida justa y entretenida.',
    hs_diff_master_desc: 'Memoria precisa y reflejos rápidos al descartar parejas.',
    hs_diff_ultra_desc: 'Cero trampas: conteo real de cartas, memoria de mesa y timing perfecto de Cambio.',
    hs_play_bots_cta: 'JUGAR CONTRA BOTS',
    hs_create_room: 'CREAR SALA PRIVADA',
    hs_creating: 'CREANDO...',
    hs_or_join_code: 'O UNIRSE CON CÓDIGO',
    hs_join_room: 'UNIRSE A SALA',
    hs_with_bots: 'CON BOTS',
    hs_join_code: 'Código de sala',
    hs_cancel: 'CANCELAR',
    hs_sit_table: 'ENTRAR',
    hs_joining: 'CONECTANDO...',
    hs_rules: 'Reglas',
    hs_tutorial_btn: 'Tutorial 1m',
    hs_new_badge: 'NUEVO',
    hs_coffee: 'Invítame un café',
    hs_coffee_sub: 'Ayuda a mantener PlayCambio gratis',
    hs_privacy: 'Privacidad',
    hs_score_tracker: 'Contador',
    hs_room_error: 'No se pudo conectar a la sala. Revisa tu red o juega contra Bots.',
    hs_showcase: {
      'red-king': {
        points: '-1 PTO',
        title: 'Rey Rojo (K ♥ / K ♦)',
        role: 'MEJOR CARTA DEL JUEGO',
        desc: 'Resta 1 punto a tu total. La carta más valiosa para conservar en tu mano; sin poder activo.',
      },
      joker: {
        points: '0 PTOS',
        title: 'Comodín (Joker)',
        role: 'CERO PUNTOS',
        desc: 'Suma 0 puntos a tu mano. Ideal para reemplazar cartas altas.',
      },
      ace: {
        points: '1 PTO',
        title: 'As (A ♠ ♥ ♦ ♣)',
        role: 'PUNTUACIÓN BAJA',
        desc: 'Vale solo 1 punto. Sin poder especial; excelente para mantener tu puntaje bajo.',
      },
      numbers: {
        points: '2–6 PTOS',
        title: 'Cartas numéricas (2 a 6)',
        role: 'CARTA ESTÁNDAR',
        desc: 'Valen su número en puntos. Si sale el mismo valor en el descarte, suéltala rápido para reducir tu mano.',
      },
      'peek-own': {
        points: '7–8 PTOS',
        title: '7 y 8 — Ver carta propia',
        role: 'PODER: VER PROPIA',
        desc: 'Al robarla del mazo y descartarla al instante, mira en secreto 1 de tus cartas boca abajo.',
      },
      'peek-opp': {
        points: '9–10 PTOS',
        title: '9 y 10 — Espiar rival',
        role: 'PODER: ESPIAR RIVAL',
        desc: 'Al descartarla del mazo, mira en secreto 1 carta boca abajo de cualquier rival.',
      },
      'blind-swap': {
        points: '10 PTOS',
        title: 'Jota y Reina (J / Q) — Cambio a ciegas',
        role: 'PODER: CAMBIO CIEGO',
        desc: 'Al descartarla del mazo, intercambia 1 carta tuya con 1 de un rival sin mirarlas.',
      },
      'black-king': {
        points: '10 PTOS',
        title: 'Rey Negro (K ♠ / K ♣) — Espiar y cambiar',
        role: 'PODER: VER Y CAMBIAR',
        desc: 'Al descartarla del mazo, mira primero 1 carta rival y decide si quieres intercambiarla.',
      },
    },

    set_title: 'AJUSTES DEL JUEGO',
    set_sub: 'Idioma, audio, entrenador y mesa',
    set_lang_title: 'Idioma',
    set_lang_sub: 'Idioma de la interfaz y reglas',
    set_sound_title: 'Efectos de sonido',
    set_sound_sub: 'Reparto, volteo y audio de mesa',
    set_coach_title: 'Entrenador táctico',
    set_coach_sub: 'Consejos de estrategia en vivo',
    set_decks_title: 'Barajas',
    set_decks_sub: 'Dorsos y tapete',
    set_guide_title: 'Guía 1m',
    set_guide_sub: 'Demo interactiva',

    fullScreen: 'PANTALLA COMPLETA',
    demoMode: 'Modo Demo',
    playAgain: 'Jugar de nuevo',
    reset: 'Reiniciar',
    resetIn: (sec) => `Reinicio en ${sec}s...`,
    chooseLanguage: 'Elegir idioma',

    banner_peek_own: 'MIRA TU CARTA',
    banner_peek_other: 'MIRA CARTA RIVAL',
    banner_spy_swap: 'CAMBIO ESPÍA',
    banner_blind_swap: 'CAMBIO A CIEGAS',
    banner_opponent_power: (name) => `${name} USA UN PODER`,

    hint_peek_own: 'Haz clic en una de tus cartas abajo',
    hint_peek_other: 'Haz clic en una carta de un rival',
    hint_spy_swap_1: 'Primero elige una carta rival',
    hint_spy_swap_2: 'Ahora elige tu carta para cambiar o pasa',
    hint_blind_swap_1: 'Primero elige tu carta',
    hint_blind_swap_2: 'Ahora elige una carta rival',
    hint_waiting: 'Esperando su jugada...',
    hint_skip: 'PASAR SIN CAMBIAR',
    hint_give_card: 'Elige una de tus cartas para entregar',

    peek_dealing: 'REPARTIENDO CARTAS',
    peek_dealing_sub: 'Espera un momento...',
    peek_starting: 'INICIANDO PARTIDA',
    peek_starting_sub: '¡Prepárate!',
    peek_waiting: 'ESPERANDO...',
    peek_waiting_sub: 'Esperando a los demás jugadores',
    peek_select: 'ELIGE TUS CARTAS',
    peek_select_sub: 'Pulsa 2 de tus cartas para memorizarlas',
    peek_highlight: 'SELECCIONES',
    peek_highlight_sub: 'Observa qué cartas eligieron todos',
    peek_reveal: 'MEMORIZA',
    peek_reveal_sub: 'Tus cartas están visibles, ¡recuérdalas bien!',

    cambioSuccess: 'Cambio exitoso (-10 Bono)',
    cambioFail: 'Cambio fallido (+10 Penalización)',
    cardCount: (count) => `${count} cartas`,
    drawnAction_addOrDiscard: 'Cambiar por una tuya o descartar',
    drawnAction_discard: 'Descartar',
    drawnAction_orClickBottom: 'o haz clic en una carta abajo',
    discardPile: 'Descarte',

    turn: 'Turno',
    round: 'Ronda',
    phase: 'Fase',
    time: 'Tiempo',
    yourTurn: '¡Tu turno!',

    phase_waiting: 'Esperando...',
    phase_peek: '¡Mira tus cartas!',
    phase_draw: 'Robar carta',
    phase_action: 'Actuar',
    phase_stick_window: '¡Pegar carta!',
    phase_power: 'Usar poder',
    phase_give_card: 'Dar carta',
    phase_cambio_round: '¡Ronda Cambio!',
    phase_reveal: 'Revelando...',
    phase_results: 'Resultados',
    passingTurn: 'PASANDO TURNO...',

    cambioCalled: '¡CAMBIO!',
    cambioRoundTurnsLeft: (turns) => `¡Ronda CAMBIO! Quedan: ${turns} turno(s)`,

    logTitle: 'Registro',
    logMoves: (count) => `${count} jugada(s)`,
    logEmpty: 'Sin jugadas aún',
    log_draw_deck: 'Mazo',
    log_draw_discard: 'Descarte',
    log_swap: 'Cambio',
    log_discard: 'Descarte',
    log_power_peek_own: 'Ver',
    log_power_peek_other: 'Espiar',
    log_power_blind_swap: 'Ciego',
    log_power_spy_swap: 'Espía',
    log_power_skip: 'Pasar',
    log_cambio: 'CAMBIO',
    log_stick_ok: 'Pegó',
    log_stick_opponent_ok: 'Pegó',
    log_stick_fail: 'Fallo',

    leaderboardTitle: 'Clasificación',
    roundScores: 'Puntos de ronda:',
    totalScore: 'Puntaje total:',
    noGamesPlayed: 'Aún no hay rondas jugadas. Los resultados aparecerán tras la primera mano.',

    chatTitle: 'Chat',
    chatPlaceholder: 'Escribe un mensaje...',
    chatSend: 'Enviar',

    rulesTitle: 'Poderes y Cómo Jugar',
    powersSubtitle: 'Poderes de cartas',
    howToPlaySubtitle: 'Cómo jugar',
    power_7_8: 'Mira una de tus cartas',
    power_9_10: 'Mira una carta rival',
    power_J_Q: 'Intercambio a ciegas',
    power_K_black: 'Mira carta rival + cambia',
    note_valuable: '¡La mejor carta!',
    note_zero: 'Cero puntos',
    rule_1: 'Objetivo: lograr la puntuación total más baja',
    rule_2: 'Mira 2 de tus cartas al inicio de la mano',
    rule_3: 'Roba una carta → cámbiala por una tuya o descártala',
    rule_4: 'Di CAMBIO cuando estés listo — los demás juegan 1 turno más',
    rule_5: 'Pega una carta igual en el descarte para deshacerte de ella',
    rule_6: 'Si fallas al pegar, recibes una carta de penalización',
  },

  pt: {
    hs_subtitle: 'JOGO DE CARTAS DE MEMÓRIA E ESTRATÉGIA · GRÁTIS · 2–4 JOGADORES',
    hs_deck_title: 'BARALHO E PODERES DAS CARTAS',
    hs_deck_sub: 'Clique em uma carta abaixo para ver sua pontuação e poder',
    hs_cards_unit: 'CARTAS',
    hs_click_flip: 'Clique para virar',
    hs_card_back: 'Verso:',
    hs_skin_red: 'Vermelho',
    hs_skin_navy: 'Azul',
    hs_skin_gold: 'Ouro',
    hs_skin_emerald: 'Esmeralda',
    hs_stat_hands: 'MÃOS',
    hs_stat_wins: 'VITÓRIAS',
    hs_stat_best: 'RECORDE',
    hs_join_table_title: 'SENTAR À MESA',
    hs_join_table_sub: 'Jogue contra a IA agora ou crie uma sala privada com amigos',
    hs_tab_bots: 'Contra Bots',
    hs_tab_friends: 'Com Amigos',
    hs_player_name: 'Nome do jogador',
    hs_placeholder: 'Seu apelido...',
    hs_random_name: 'Nome aleatório',
    hs_name_warning: 'Digite um apelido (mín. 2 letras) ou clique no dado.',
    hs_ai_diff_label: 'DIFICULDADE DA IA',
    hs_diff_casual: 'Casual',
    hs_diff_tactical: 'Tático',
    hs_diff_master: 'Mestre',
    hs_diff_ultra: 'Ultra',
    hs_diff_casual_tag: 'Ritmo leve',
    hs_diff_tactical_tag: 'Estratégia equilibrada',
    hs_diff_master_tag: 'Memória afiada',
    hs_diff_ultra_tag: 'Contagem pro sem trapaça',
    hs_diff_casual_desc: 'Ótimo para aprender. Os bots esquecem cartas de vez em quando.',
    hs_diff_tactical_desc: 'Boa memória e trocas inteligentes. Partida equilibrada e justa.',
    hs_diff_master_desc: 'Memória precisa e reflexos rápidos para cortar cartas iguais.',
    hs_diff_ultra_desc: 'Zero trapaça: contagem real de cartas, leitura de mesa e timing perfeito.',
    hs_play_bots_cta: 'JOGAR CONTRA BOTS',
    hs_create_room: 'CRIAR NOVA SALA',
    hs_creating: 'CRIANDO...',
    hs_or_join_code: 'OU ENTRAR COM CÓDIGO',
    hs_join_room: 'ENTRAR NA SALA',
    hs_with_bots: 'COM BOTS',
    hs_join_code: 'Código da sala',
    hs_cancel: 'CANCELAR',
    hs_sit_table: 'ENTRAR',
    hs_joining: 'CONECTANDO...',
    hs_rules: 'Regras',
    hs_tutorial_btn: 'Tutorial 1m',
    hs_new_badge: 'NOVO',
    hs_coffee: 'Pague um Café',
    hs_coffee_sub: 'Ajude a manter o PlayCambio gratuito',
    hs_privacy: 'Privacidade',
    hs_score_tracker: 'Placar',
    hs_room_error: 'Não foi possível conectar à sala. Verifique sua rede ou jogue contra Bots.',
    hs_showcase: {
      'red-king': {
        points: '-1 PTO',
        title: 'Rei Vermelho (K ♥ / K ♦)',
        role: 'MELHOR CARTA DO JOGO',
        desc: 'Reduz sua pontuação total em 1 ponto. A carta mais valiosa para manter na mão; sem poder ativo.',
      },
      joker: {
        points: '0 PTS',
        title: 'Coringa (Joker)',
        role: 'ZERO PONTOS',
        desc: 'Vale 0 pontos. Perfeita para substituir cartas altas na sua mesa.',
      },
      ace: {
        points: '1 PTO',
        title: 'Ás (A ♠ ♥ ♦ ♣)',
        role: 'PONTUAÇÃO BAIXA',
        desc: 'Vale apenas 1 ponto. Sem poder especial; ótima para manter o placar baixo.',
      },
      numbers: {
        points: '2–6 PTS',
        title: 'Cartas numéricas (2 a 6)',
        role: 'CARTA PADRÃO',
        desc: 'Valem o número impresso. Quando sair uma carta igual no descarte, corte rápido para reduzir sua mão.',
      },
      'peek-own': {
        points: '7–8 PTS',
        title: '7 e 8 — Ver carta própria',
        role: 'PODER: VER PRÓPRIA',
        desc: 'Ao comprar do monte e descartar na hora, olhe em segredo 1 das suas cartas viradas.',
      },
      'peek-opp': {
        points: '9–10 PTS',
        title: '9 e 10 — Espionar oponente',
        role: 'PODER: ESPIONAR',
        desc: 'Ao descartar do monte, olhe em segredo 1 carta virada de qualquer oponente.',
      },
      'blind-swap': {
        points: '10 PTS',
        title: 'Valete e Dama (J / Q) — Troca às cegas',
        role: 'PODER: TROCA CEGA',
        desc: 'Ao descartar do monte, troque 1 carta sua por 1 de um oponente sem olhar nenhuma.',
      },
      'black-king': {
        points: '10 PTS',
        title: 'Rei Preto (K ♠ / K ♣) — Ver e trocar',
        role: 'PODER: VER E TROCAR',
        desc: 'Ao descartar do monte, veja primeiro 1 carta de um oponente e decida se quer trocar.',
      },
    },

    set_title: 'CONFIGURAÇÕES',
    set_sub: 'Idioma, áudio, treinador e estilo',
    set_lang_title: 'Idioma',
    set_lang_sub: 'Idioma da interface e das regras',
    set_sound_title: 'Efeitos sonoros',
    set_sound_sub: 'Cartas, embaralhamento e mesa',
    set_coach_title: 'Treinador tático',
    set_coach_sub: 'Dicas de estratégia ao vivo',
    set_decks_title: 'Baralhos',
    set_decks_sub: 'Versos e feltro',
    set_guide_title: 'Guia 1m',
    set_guide_sub: 'Demo interativa',

    fullScreen: 'TELA CHEIA',
    demoMode: 'Modo Demo',
    playAgain: 'Jogar novamente',
    reset: 'Reiniciar',
    resetIn: (sec) => `Reiniciando em ${sec}s...`,
    chooseLanguage: 'Escolher idioma',

    banner_peek_own: 'OLHE SUA CARTA',
    banner_peek_other: 'OLHE A CARTA DO OPONENTE',
    banner_spy_swap: 'TROCA ESPIÃ',
    banner_blind_swap: 'TROCA ÀS CEGAS',
    banner_opponent_power: (name) => `${name} ESTÁ USANDO UM PODER`,

    hint_peek_own: 'Clique em uma das suas cartas abaixo',
    hint_peek_other: 'Clique em uma carta de um oponente',
    hint_spy_swap_1: 'Primeiro clique na carta de um oponente',
    hint_spy_swap_2: 'Agora escolha sua carta para trocar ou pule',
    hint_blind_swap_1: 'Primeiro clique na sua carta',
    hint_blind_swap_2: 'Agora clique na carta de um oponente',
    hint_waiting: 'Aguardando jogada...',
    hint_skip: 'PULAR SEM TROCAR',
    hint_give_card: 'Escolha uma das suas cartas para entregar',

    peek_dealing: 'DISTRIBUINDO CARTAS',
    peek_dealing_sub: 'Aguarde...',
    peek_starting: 'INICIANDO PARTIDA',
    peek_starting_sub: 'Prepare-se!',
    peek_waiting: 'AGUARDANDO...',
    peek_waiting_sub: 'Aguardando os outros jogadores',
    peek_select: 'ESCOLHA SUAS CARTAS',
    peek_select_sub: 'Clique em 2 das suas cartas para memorizar',
    peek_highlight: 'ESCOLHAS',
    peek_highlight_sub: 'Observe as cartas escolhidas por todos',
    peek_reveal: 'MEMORIZE',
    peek_reveal_sub: 'Suas cartas foram reveladas, guarde bem!',

    cambioSuccess: 'Cambio bem-sucedido (-10 Bônus)',
    cambioFail: 'Cambio falhou (+10 Penalidade)',
    cardCount: (count) => `${count} cartas`,
    drawnAction_addOrDiscard: 'Trocar com sua carta ou descartar',
    drawnAction_discard: 'Descartar',
    drawnAction_orClickBottom: 'ou clique em uma carta abaixo',
    discardPile: 'Descarte',

    turn: 'Vez',
    round: 'Rodada',
    phase: 'Fase',
    time: 'Tempo',
    yourTurn: 'Sua vez!',

    phase_waiting: 'Aguardando...',
    phase_peek: 'Olhe suas cartas!',
    phase_draw: 'Comprar carta',
    phase_action: 'Agir',
    phase_stick_window: 'Cortar!',
    phase_power: 'Usar poder',
    phase_give_card: 'Dar carta',
    phase_cambio_round: 'Rodada Cambio!',
    phase_reveal: 'Revelando...',
    phase_results: 'Resultados',
    passingTurn: 'PASSANDO A VEZ...',

    cambioCalled: 'CAMBIO!',
    cambioRoundTurnsLeft: (turns) => `Rodada CAMBIO! Restam: ${turns} turno(s)`,

    logTitle: 'Histórico',
    logMoves: (count) => `${count} jogada(s)`,
    logEmpty: 'Nenhuma jogada ainda',
    log_draw_deck: 'Monte',
    log_draw_discard: 'Descarte',
    log_swap: 'Troca',
    log_discard: 'Descarte',
    log_power_peek_own: 'Olhar',
    log_power_peek_other: 'Espiar',
    log_power_blind_swap: 'Cega',
    log_power_spy_swap: 'Espiã',
    log_power_skip: 'Pular',
    log_cambio: 'CAMBIO',
    log_stick_ok: 'Corte',
    log_stick_opponent_ok: 'Corte',
    log_stick_fail: 'Erro',

    leaderboardTitle: 'Classificação',
    roundScores: 'Pontos da rodada:',
    totalScore: 'Pontuação total:',
    noGamesPlayed: 'Nenhuma rodada concluída. Os resultados aparecerão após a primeira mão.',

    chatTitle: 'Chat',
    chatPlaceholder: 'Digite uma mensagem...',
    chatSend: 'Enviar',

    rulesTitle: 'Poderes e Como Jogar',
    powersSubtitle: 'Poderes das cartas',
    howToPlaySubtitle: 'Como jogar',
    power_7_8: 'Olhar uma carta própria',
    power_9_10: 'Olhar carta do oponente',
    power_J_Q: 'Troca às cegas',
    power_K_black: 'Ver carta do oponente + trocar',
    note_valuable: 'Melhor carta!',
    note_zero: 'Zero pontos',
    rule_1: 'Objetivo: terminar com a menor pontuação total',
    rule_2: 'Olhe 2 das suas cartas no início da rodada',
    rule_3: 'Compre uma carta → troque por uma sua ou descarte',
    rule_4: 'Peça CAMBIO quando estiver pronto — os outros têm mais 1 turno',
    rule_5: 'Corte o descarte com uma carta igual para eliminá-la',
    rule_6: 'Corte errado resulta em carta de penalidade',
  },

  it: {
    hs_subtitle: 'GIOCO DI CARTE DI MEMORIA E STRATEGIA · GRATIS · 2–4 GIOCATORI',
    hs_deck_title: 'MAZZO E POTERI DELLE CARTE',
    hs_deck_sub: 'Seleziona una carta per scoprire il punteggio e il potere speciale',
    hs_cards_unit: 'CARTE',
    hs_click_flip: 'Clicca per girare',
    hs_card_back: 'Dorso:',
    hs_skin_red: 'Rosso',
    hs_skin_navy: 'Blu',
    hs_skin_gold: 'Oro',
    hs_skin_emerald: 'Smeraldo',
    hs_stat_hands: 'MANI',
    hs_stat_wins: 'VITTORIE',
    hs_stat_best: 'RECORD',
    hs_join_table_title: 'SIEDITI AL TAVOLO',
    hs_join_table_sub: 'Gioca subito contro i bot o crea un tavolo privato con amici',
    hs_tab_bots: 'Contro i Bot',
    hs_tab_friends: 'Con Amici',
    hs_player_name: 'Nome giocatore',
    hs_placeholder: 'Il tuo nickname...',
    hs_random_name: 'Nome casuale',
    hs_name_warning: 'Inserisci un nickname (min. 2 caratteri) o clicca sul dado.',
    hs_ai_diff_label: 'DIFFICOLTÀ IA',
    hs_diff_casual: 'Facile',
    hs_diff_tactical: 'Tattico',
    hs_diff_master: 'Maestro',
    hs_diff_ultra: 'Ultra',
    hs_diff_casual_tag: 'Ritmo rilassato',
    hs_diff_tactical_tag: 'Strategia equilibrata',
    hs_diff_master_tag: 'Memoria esperta',
    hs_diff_ultra_tag: 'Conteggio pro leale',
    hs_diff_casual_desc: 'Perfetto per iniziare. I bot dimenticano ogni tanto le carte.',
    hs_diff_tactical_desc: 'Buona memoria e scambi intelligenti. Partita equa e divertente.',
    hs_diff_master_desc: 'Memoria precisa e riflessi rapidi sugli scarti uguali.',
    hs_diff_ultra_desc: 'Zero trucchi: conteggio reale delle carte e tempismo Cambio impeccabile.',
    hs_play_bots_cta: 'GIOCA CONTRO I BOT',
    hs_create_room: 'CREA NUOVA STANZA',
    hs_creating: 'CREAZIONE...',
    hs_or_join_code: 'OPPURE ENTRA CON CODICE',
    hs_join_room: 'ENTRA IN STANZA',
    hs_with_bots: 'CON BOT',
    hs_join_code: 'Codice stanza',
    hs_cancel: 'ANNULLA',
    hs_sit_table: 'SIEDITI',
    hs_joining: 'CONNESSIONE...',
    hs_rules: 'Regole',
    hs_tutorial_btn: 'Tutorial 1m',
    hs_new_badge: 'NUOVO',
    hs_coffee: 'Offrimi un caffè',
    hs_coffee_sub: 'Aiuta PlayCambio a restare gratuito',
    hs_privacy: 'Privacy',
    hs_score_tracker: 'Segnapunti',
    hs_room_error: 'Impossibile connettersi alla stanza. Controlla la rete o gioca contro i Bot.',
    hs_showcase: {
      'red-king': {
        points: '-1 PTO',
        title: 'Re Rosso (K ♥ / K ♦)',
        role: 'MIGLIOR CARTA DEL GIOCO',
        desc: 'Riduce il punteggio totale di 1 punto. La carta più preziosa da tenere in mano; nessun potere attivo.',
      },
      joker: {
        points: '0 PT',
        title: 'Jolly (Joker)',
        role: 'ZERO PUNTI',
        desc: 'Vale 0 punti. Ideale per sostituire carte alte nella tua mano.',
      },
      ace: {
        points: '1 PTO',
        title: 'Asso (A ♠ ♥ ♦ ♣)',
        role: 'PUNTEGGIO BASSO',
        desc: 'Vale solo 1 punto. Nessun potere speciale; ottimo per mantenere basso il punteggio.',
      },
      numbers: {
        points: '2–6 PT',
        title: 'Carte numeriche (2–6)',
        role: 'CARTA STANDARD',
        desc: 'Valgono il loro numero. Se esce lo stesso valore negli scarti, scartala subito per liberartene.',
      },
      'peek-own': {
        points: '7–8 PT',
        title: '7 e 8 — Guarda la tua carta',
        role: 'POTERE: GUARDA TUA',
        desc: 'Pescata dal mazzo e scartata subito: guarda in segreto 1 tua carta coperta.',
      },
      'peek-opp': {
        points: '9–10 PT',
        title: '9 e 10 — Spia avversario',
        role: 'POTERE: SPIA AVVERSARIO',
        desc: 'Scartata dal mazzo: guarda in segreto 1 carta coperta di un avversario.',
      },
      'blind-swap': {
        points: '10 PT',
        title: 'Fante e Donna (J / Q) — Scambio alla cieca',
        role: 'POTERE: SCAMBIO CIECO',
        desc: 'Scartata dal mazzo: scambia 1 tua carta con 1 di un avversario senza guardarle.',
      },
      'black-king': {
        points: '10 PT',
        title: 'Re Nero (K ♠ / K ♣) — Guarda e scambia',
        role: 'POTERE: GUARDA E SCAMBIA',
        desc: 'Scartata dal mazzo: guarda prima 1 carta avversaria e decidi se scambiarla.',
      },
    },

    set_title: 'IMPOSTAZIONI',
    set_sub: 'Lingua, audio, coach e stile tavolo',
    set_lang_title: 'Lingua',
    set_lang_sub: 'Lingua di interfaccia e regole',
    set_sound_title: 'Effetti sonori',
    set_sound_sub: 'Carte, mescolata e suoni tavolo',
    set_coach_title: 'Coach tattico in gioco',
    set_coach_sub: 'Consigli strategici in tempo reale',
    set_decks_title: 'Mazzi',
    set_decks_sub: 'Dorsi e panno verde',
    set_guide_title: 'Guida 1m',
    set_guide_sub: 'Demo interattiva',

    fullScreen: 'SCHERMO INTERO',
    demoMode: 'Modalità Demo',
    playAgain: 'Gioca ancora',
    reset: 'Azzera',
    resetIn: (sec) => `Riavvio in ${sec}s...`,
    chooseLanguage: 'Scegli lingua',

    banner_peek_own: 'GUARDA LA TUA CARTA',
    banner_peek_other: 'GUARDA CARTA AVVERSARIA',
    banner_spy_swap: 'SCAMBIO SPIA',
    banner_blind_swap: 'SCAMBIO ALLA CIECA',
    banner_opponent_power: (name) => `${name} USA UN POTERE`,

    hint_peek_own: 'Clicca su una delle tue carte in basso',
    hint_peek_other: 'Clicca sulla carta di un avversario',
    hint_spy_swap_1: 'Prima clicca su una carta avversaria',
    hint_spy_swap_2: 'Ora scegli la tua carta da scambiare o salta',
    hint_blind_swap_1: 'Prima clicca sulla tua carta',
    hint_blind_swap_2: 'Ora clicca su una carta avversaria',
    hint_waiting: 'In attesa della mossa...',
    hint_skip: 'SALTA SENZA SCAMBIARE',
    hint_give_card: 'Scegli una delle tue carte da dare',

    peek_dealing: 'DISTRIBUZIONE CARTE',
    peek_dealing_sub: 'Attendere...',
    peek_starting: 'INIZIO PARTITA',
    peek_starting_sub: 'Preparati!',
    peek_waiting: 'ATTESA...',
    peek_waiting_sub: 'In attesa degli altri giocatori',
    peek_select: 'SCEGLI LE TUE CARTE',
    peek_select_sub: 'Clicca su 2 tue carte per memorizzarle',
    peek_highlight: 'SELEZIONI',
    peek_highlight_sub: 'Osserva le carte scelte da tutti',
    peek_reveal: 'MEMORIZZA',
    peek_reveal_sub: 'Le tue carte sono scoperte, ricordale bene!',

    cambioSuccess: 'Cambio riuscito (-10 Bonus)',
    cambioFail: 'Cambio fallito (+10 Penalità)',
    cardCount: (count) => `${count} carte`,
    drawnAction_addOrDiscard: 'Scambia con una tua carta o scarta',
    drawnAction_discard: 'Scarta',
    drawnAction_orClickBottom: 'o clicca su una carta in basso',
    discardPile: 'Scarti',

    turn: 'Turno',
    round: 'Mano',
    phase: 'Fase',
    time: 'Tempo',
    yourTurn: 'Tocca a te!',

    phase_waiting: 'In attesa...',
    phase_peek: 'Guarda le tue carte!',
    phase_draw: 'Pesca carta',
    phase_action: 'Agisci',
    phase_stick_window: 'Scarta uguale!',
    phase_power: 'Usa potere',
    phase_give_card: 'Dai carta',
    phase_cambio_round: 'Giro Cambio!',
    phase_reveal: 'Rivelazione...',
    phase_results: 'Risultati',
    passingTurn: 'PASSO IL TURNO...',

    cambioCalled: 'CAMBIO!',
    cambioRoundTurnsLeft: (turns) => `Giro CAMBIO! Rimasti: ${turns} turno/i`,

    logTitle: 'Cronologia',
    logMoves: (count) => `${count} mossa/e`,
    logEmpty: 'Nessuna mossa ancora',
    log_draw_deck: 'Mazzo',
    log_draw_discard: 'Scarti',
    log_swap: 'Scambio',
    log_discard: 'Scarto',
    log_power_peek_own: 'Guarda',
    log_power_peek_other: 'Spia',
    log_power_blind_swap: 'Cieco',
    log_power_spy_swap: 'Spia',
    log_power_skip: 'Salta',
    log_cambio: 'CAMBIO',
    log_stick_ok: 'Scarto',
    log_stick_opponent_ok: 'Scarto',
    log_stick_fail: 'Errore',

    leaderboardTitle: 'Classifica',
    roundScores: 'Punti mano:',
    totalScore: 'Punteggio totale:',
    noGamesPlayed: 'Nessuna mano completata. I risultati appariranno dopo la prima mano.',

    chatTitle: 'Chat',
    chatPlaceholder: 'Scrivi un messaggio...',
    chatSend: 'Invia',

    rulesTitle: 'Poteri e Come Giocare',
    powersSubtitle: 'Poteri delle carte',
    howToPlaySubtitle: 'Come giocare',
    power_7_8: 'Guarda una tua carta',
    power_9_10: 'Guarda una carta avversaria',
    power_J_Q: 'Scambio alla cieca',
    power_K_black: 'Guarda carta avversaria + scambia',
    note_valuable: 'Carta più preziosa!',
    note_zero: 'Zero punti',
    rule_1: 'Obiettivo: ottenere il punteggio totale più basso',
    rule_2: 'Guarda 2 delle tue carte all’inizio della mano',
    rule_3: 'Pesca una carta → scambiala con una tua o scartala',
    rule_4: 'Chiama CAMBIO quando sei pronto — gli altri fanno 1 ultimo turno',
    rule_5: 'Scarta al volo una carta uguale agli scarti per eliminarla',
    rule_6: 'Uno scarto sbagliato assegna una carta di penalità',
  },

  tr: {
    hs_subtitle: 'HAFIZA & STRATEJİ İSKAMBİL OYUNU · ÜCRETSİZ · 2–4 OYUNCU',
    hs_deck_title: 'İSKAMBİL DESTESİ & KART GÜÇLERİ',
    hs_deck_sub: 'Puanını ve özel gücünü görmek için bir karta tıkla',
    hs_cards_unit: 'KART',
    hs_click_flip: 'Çevirmek için tıkla',
    hs_card_back: 'Kart Sırtı:',
    hs_skin_red: 'Kırmızı',
    hs_skin_navy: 'Lacivert',
    hs_skin_gold: 'Altın',
    hs_skin_emerald: 'Zümrüt',
    hs_stat_hands: 'EL',
    hs_stat_wins: 'GALİBİYET',
    hs_stat_best: 'EN İYİ',
    hs_join_table_title: 'MASAYA OTUR',
    hs_join_table_sub: 'Botlara karşı hemen oyna veya arkadaşlarınla özel masa aç',
    hs_tab_bots: 'Botlarla Oyna',
    hs_tab_friends: 'Arkadaşlarla',
    hs_player_name: 'Oyuncu Adı',
    hs_placeholder: 'Oyuncu adını yaz...',
    hs_random_name: 'Rastgele İsim Öner',
    hs_name_warning: 'Lütfen kendi oyuncu adını yaz (en az 2 karakter) veya zar ikonuna bas.',
    hs_ai_diff_label: 'BOT ZORLUĞU',
    hs_diff_casual: 'Rahat',
    hs_diff_tactical: 'Stratejik',
    hs_diff_master: 'Usta',
    hs_diff_ultra: 'Ultra',
    hs_diff_casual_tag: 'Rahat Tempo',
    hs_diff_tactical_tag: 'Dengeli Strateji',
    hs_diff_master_tag: 'Kusursuz Hafıza',
    hs_diff_ultra_tag: 'Hilesiz Turnuva Zekası',
    hs_diff_casual_desc: 'Yeni başlayanlar için ideal. Botlar bazen kartlarını unutur ve rahat tempoda oynar.',
    hs_diff_tactical_desc: 'Dengeli hafıza ve akıllı takas kararları. Keyifli, adil bir standart masa deneyimi.',
    hs_diff_master_desc: 'Keskin hafıza ve hızlı yapıştırma refleksi. Hata affetmeyen güçlü rakipler.',
    hs_diff_ultra_desc: 'Sıfır hile, gerçek kart sayımı ve agresif Cambio zamanlaması. Turnuva seviyesi.',
    hs_play_bots_cta: 'HEMEN OYNA (BOTLARA KARŞI)',
    hs_create_room: 'YENİ ODA KUR',
    hs_creating: 'OLUŞTURULUYOR...',
    hs_or_join_code: 'VEYA ODA KODUYLA KATIL',
    hs_join_room: 'ODAYA KATIL',
    hs_with_bots: 'BOTLARLA',
    hs_join_code: 'Katılım Kodu',
    hs_cancel: 'İPTAL',
    hs_sit_table: 'MASAYA OTUR',
    hs_joining: 'KATILINIYOR...',
    hs_rules: 'Kurallar',
    hs_tutorial_btn: '1 Dk Pratik',
    hs_new_badge: 'YENİ',
    hs_coffee: 'Kahve Ismarla',
    hs_coffee_sub: 'PlayCambio’nun ücretsiz kalmasına destek ol',
    hs_privacy: 'Gizlilik',
    hs_score_tracker: 'Puan Hesaplama',
    hs_room_error: 'Oda bağlantısı kurulamadı. Ağınızı kontrol edin veya Botlarla oynayın.',
    hs_showcase: {
      'red-king': {
        points: '-1 PUAN',
        title: 'Kırmızı Papaz (K ♥ / K ♦)',
        role: 'OYUNDAKİ EN DEĞERLİ KART',
        desc: 'Elindeki toplam puanı 1 puan düşürür. Elinde tutmak isteyeceğin en değerli karttır; özel gücü yoktur.',
      },
      joker: {
        points: '0 PUAN',
        title: 'Joker',
        role: 'SIFIR YÜK',
        desc: 'El toplamına 0 puan ekler. Yüksek kartlarla takas etmek için mükemmel bir savunma kartıdır.',
      },
      ace: {
        points: '1 PUAN',
        title: 'As (A ♠ ♥ ♦ ♣)',
        role: 'DÜŞÜK PUAN',
        desc: 'Sadece 1 puan değerindedir. Özel gücü yoktur; el puanını düşük tutmak için saklanır.',
      },
      numbers: {
        points: '2–6 PUAN',
        title: 'Sayı Kartları (2, 3, 4, 5, 6)',
        role: 'STANDART KART',
        desc: 'Üzerindeki sayı kadar puan değerindedir. Çöpe aynı değerde bir kart atıldığında hızla üstüne yapıştırıp elinden eksiltebilirsin.',
      },
      'peek-own': {
        points: '7–8 PUAN',
        title: '7 & 8 — Kendi Kartına Bak',
        role: 'ÖZEL GÜÇ: KENDİ KARTIN',
        desc: 'Desteden çekip doğrudan çöpe attığında kendi kapalı 1 kartına gizlice bakabilirsin.',
      },
      'peek-opp': {
        points: '9–10 PUAN',
        title: '9 & 10 — Rakip Kartına Bak',
        role: 'ÖZEL GÜÇ: RAKİP KARTI',
        desc: 'Desteden çekip çöpe attığında masadaki herhangi bir rakibin kapalı 1 kartını gizlice görebilirsin.',
      },
      'blind-swap': {
        points: '10 PUAN',
        title: 'Vale & Kız (J / Q) — Kör Takas',
        role: 'ÖZEL GÜÇ: KÖR TAKAS',
        desc: 'Desteden çekip çöpe attığında kendi 1 kartınla rakibin 1 kartını bakmadan yer değiştirebilirsin.',
      },
      'black-king': {
        points: '10 PUAN',
        title: 'Siyah Papaz (K ♠ / K ♣) — Gör ve Takasla',
        role: 'ÖZEL GÜÇ: GÖR & TAKASLA',
        desc: 'Desteden çekip çöpe attığında önce rakibin 1 kartını gizlice görürsün; işine gelirse kendi kartınla takas edersin.',
      },
    },

    set_title: 'OYUN AYARLARI',
    set_sub: 'Dil, ses, koç ve masa görünümü',
    set_lang_title: 'Dil / Language',
    set_lang_sub: 'Arayüz ve kurallar dili',
    set_sound_title: 'Ses Efektleri',
    set_sound_sub: 'Kart dağıtma, çevirme ve masa sesleri',
    set_coach_title: 'Oyun İçi Taktik Koçu',
    set_coach_sub: 'Hamle sırasında anlık strateji ipuçları',
    set_decks_title: 'Desteler',
    set_decks_sub: 'Kart sırtı & masa',
    set_guide_title: '1 Dk Pratik',
    set_guide_sub: 'İnteraktif öğretici',

    fullScreen: 'TAM EKRAN',
    demoMode: 'Demo Modu',
    playAgain: 'Tekrar Oyna',
    reset: 'Sıfırla',
    resetIn: (sec) => `${sec}s’de reset...`,
    chooseLanguage: 'Dil Seç',

    banner_peek_own: 'KENDİ KARTINA BAK',
    banner_peek_other: 'RAKİP KARTINA BAK',
    banner_spy_swap: 'CASUS TAKASI',
    banner_blind_swap: 'KÖR TAKAS',
    banner_opponent_power: (name) => `${name} GÜÇ KULLANIYOR`,

    hint_peek_own: 'Aşağıdan kendi kartlarından birine tıkla',
    hint_peek_other: 'Rakiplerinin kartlarından birine tıkla',
    hint_spy_swap_1: 'Önce rakip karta tıkla',
    hint_spy_swap_2: 'Şimdi kendi kartını seçerek takasla veya pas geç',
    hint_blind_swap_1: 'Önce kendi kartına tıkla',
    hint_blind_swap_2: 'Şimdi rakibin kartına tıkla',
    hint_waiting: 'Hamle yapması bekleniyor...',
    hint_skip: 'TAKAS YAPMADAN GEÇ',
    hint_give_card: 'Rakibine vermek için kendi kartlarından birini seç',

    peek_dealing: 'KARTLAR DAĞITILIYOR',
    peek_dealing_sub: 'Lütfen bekleyin...',
    peek_starting: 'OYUN BAŞLIYOR',
    peek_starting_sub: 'Hazır ol!',
    peek_waiting: 'BEKLENİYOR...',
    peek_waiting_sub: 'Diğer oyuncuların seçimi bekleniyor',
    peek_select: 'KARTLARINI SEÇ',
    peek_select_sub: 'Hafızana kazımak için kendi 2 kartına tıkla',
    peek_highlight: 'SEÇİMLER',
    peek_highlight_sub: 'Herkesin baktığı kartları izle',
    peek_reveal: 'HAFIZANA KAZI',
    peek_reveal_sub: 'Seçtiğin kartlar açıldı, iyice ezberle!',

    cambioSuccess: 'Başarılı Cambio (-10 Ödül)',
    cambioFail: 'Hatalı Cambio (+10 Ceza)',
    cardCount: (count) => `${count} kart`,
    drawnAction_addOrDiscard: 'Kartına ekle ya da at',
    drawnAction_discard: 'Çöpe At',
    drawnAction_orClickBottom: 'ya da alttaki karta tıkla',
    discardPile: 'Çöp',

    turn: 'Sıra',
    round: 'Tur',
    phase: 'Faz',
    time: 'Süre',
    yourTurn: 'Senin sıran!',

    phase_waiting: 'Bekleniyor...',
    phase_peek: 'Kartlarına bak!',
    phase_draw: 'Kart çek',
    phase_action: 'İşlem yap',
    phase_stick_window: 'Yapıştır!',
    phase_power: 'Güç kullan',
    phase_give_card: 'Kart ver',
    phase_cambio_round: 'Cambio Turu!',
    phase_reveal: 'Açılıyor...',
    phase_results: 'Sonuçlar',
    passingTurn: 'SIRA GEÇİYOR...',

    cambioCalled: 'CAMBIO!',
    cambioRoundTurnsLeft: (turns) => `CAMBIO Turu! Kalan: ${turns} tur`,

    logTitle: 'Hamle Logu',
    logMoves: (count) => `${count} hamle`,
    logEmpty: 'Henüz hamle yapılmadı',
    log_draw_deck: 'Deste',
    log_draw_discard: 'Çöp',
    log_swap: 'Takas',
    log_discard: 'At',
    log_power_peek_own: 'Bak',
    log_power_peek_other: 'Bak',
    log_power_blind_swap: 'Kör Takas',
    log_power_spy_swap: 'Casus',
    log_power_skip: 'Geç',
    log_cambio: 'CAMBIO',
    log_stick_ok: 'Yapıştır',
    log_stick_opponent_ok: 'Yapıştır',
    log_stick_fail: 'Hata',

    leaderboardTitle: 'Liderlik Tablosu',
    roundScores: 'Tur Skorları:',
    totalScore: 'Toplam Puan:',
    noGamesPlayed: 'Henüz oynanmış bir el yok. İlk eli bitirdiğinizde sonuçlar burada görünecek.',

    chatTitle: 'Sohbet',
    chatPlaceholder: 'Bir mesaj yaz...',
    chatSend: 'Gönder',

    rulesTitle: 'Kart Güçleri ve Nasıl Oynanır',
    powersSubtitle: 'Kart Güçleri',
    howToPlaySubtitle: 'Nasıl Oynanır',
    power_7_8: 'Kendi kartına bak',
    power_9_10: 'Rakip kartına bak',
    power_J_Q: 'Kör takas yap',
    power_K_black: 'Rakip kartını gör + takas',
    note_valuable: 'En değerli kart!',
    note_zero: 'Sıfır puan',
    rule_1: 'Hedef: En az puana sahip olmak',
    rule_2: 'Başta 2 kartına bakabilirsin (ön 2)',
    rule_3: 'Kart çek → elindeki biriyle değiştir ya da çöpe at',
    rule_4: "Hazır olunca CAMBIO de — diğerleri 1'er tur daha oynar",
    rule_5: 'Çöpteki kart elindeyle aynıysa yapıştır (kart elden çıkar)',
    rule_6: 'Yanlış yapıştırırsan ceza kartı alırsın',
  },
};
