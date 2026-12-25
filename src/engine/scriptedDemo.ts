import { getCardValue } from './gameEngine';
import type { Card, Player } from '../types/game';
import type { Lang } from '../store/useLangStore';

// Sabit kart ID'leri — kartlar elden eksilse bile hangi kartın nerede olduğu %100 kesin bulunur
export const DEMO_IDS = {
  // Oyuncunun ilk seçtiği 2 kart ve kapalı kalan 2 kart
  p0Five: 'demo-p0-5h',
  p0Queen: 'demo-p0-qs',
  p0RedKing: 'demo-p0-kh',
  p0Nine: 'demo-p0-9c',
  // Bot 1'in 2. kartı (9-10 ile casusluk yapılıp sonra rakip yapıştırma yapılacak 6♠)
  b1Six: 'demo-b1-6s',
  // Bot 2'nin 2. kartı (Siyah Papaz ile görülüp takaslanacak ★ Joker 0 pt)
  b2Joker: 'demo-b2-jkr',
  // Sırayla çekilecek senaryo destesi
  deck3d: 'demo-deck-3d',
  deck7d: 'demo-deck-7d',
  deck5d: 'demo-deck-5d',
  deck7c: 'demo-deck-7c',
  deck9d: 'demo-deck-9d',
  deck6h: 'demo-deck-6h',
  deckAh: 'demo-deck-ah',
  deckKs: 'demo-deck-ks',
} as const;

function mk(id: string, rank: Card['rank'], suit: Card['suit']): Card {
  return {
    id,
    rank,
    suit,
    value: getCardValue(rank, suit),
    isRevealed: false,
    isPenalty: false,
  };
}

export interface ScriptedDemoSetup {
  players: Player[];
  deck: Card[];
}

export function buildScriptedDemoSetup(
  myNickname: string,
  opponents: string[]
): ScriptedDemoSetup {
  const nicks = [myNickname, ...opponents.slice(0, 3)];
  while (nicks.length < 4) nicks.push(`Bot ${nicks.length}`);

  const players: Player[] = [
    {
      id: 'player-0',
      nickname: nicks[0],
      seat: 0,
      score: 0,
      isOnline: true,
      isCurrentTurn: true,
      isBot: false,
      cards: [
        mk(DEMO_IDS.p0Five, '5', 'hearts'),
        mk(DEMO_IDS.p0Queen, 'Q', 'spades'),
        mk(DEMO_IDS.p0RedKing, 'K', 'hearts'),
        mk(DEMO_IDS.p0Nine, '9', 'clubs'),
      ],
    },
    {
      id: 'bot-1',
      nickname: nicks[1],
      seat: 1,
      score: 0,
      isOnline: true,
      isCurrentTurn: false,
      isBot: true,
      cards: [
        mk('demo-b1-8d', '8', 'diamonds'),
        mk(DEMO_IDS.b1Six, '6', 'spades'),
        mk('demo-b1-10s', '10', 'spades'),
        mk('demo-b1-4c', '4', 'clubs'),
      ],
    },
    {
      id: 'bot-2',
      nickname: nicks[2],
      seat: 2,
      score: 0,
      isOnline: true,
      isCurrentTurn: false,
      isBot: true,
      cards: [
        mk('demo-b2-7s', '7', 'spades'),
        mk(DEMO_IDS.b2Joker, 'Joker', 'joker'),
        mk('demo-b2-jh', 'J', 'hearts'),
        mk('demo-b2-8c', '8', 'clubs'),
      ],
    },
    {
      id: 'bot-3',
      nickname: nicks[3],
      seat: 3,
      score: 0,
      isOnline: true,
      isCurrentTurn: false,
      isBot: true,
      cards: [
        mk('demo-b3-9h', '9', 'hearts'),
        mk('demo-b3-4d', '4', 'diamonds'),
        mk('demo-b3-qd', 'Q', 'diamonds'),
        mk('demo-b3-7h', '7', 'hearts'),
      ],
    },
  ];

  // Sırayla çekilecek önceden planlanmış deste (0 = ilk çekilen kart)
  const deck: Card[] = [
    mk(DEMO_IDS.deck3d, '3', 'diamonds'),   // Adım 2: Oyuncu 3♦ çeker -> Q♠ ile değiştirir
    mk(DEMO_IDS.deck7d, '7', 'diamonds'),   // Adım 3a: Bot 1, 7♦ çekip atar ve kendi kartına bakar
    mk(DEMO_IDS.deck5d, '5', 'diamonds'),   // Adım 3b: Bot 2, 5♦ atar -> Oyuncu kendi 5♥'ini yapıştırır!
    mk(DEMO_IDS.deck7c, '7', 'clubs'),      // Adım 4: Oyuncu 7♣ çeker-atar -> Kırmızı Papaz K♥ (-1) keşfeder!
    mk(DEMO_IDS.deck9d, '9', 'diamonds'),   // Adım 5: Oyuncu 9♦ çeker-atar -> Bot 1'in 6♠ kartını görür!
    mk(DEMO_IDS.deck6h, '6', 'hearts'),     // Adım 6: Bot 2, 6♥ atar -> Oyuncu Bot 1'in 6♠'ini yapıştırıp 9♣ verir!
    mk(DEMO_IDS.deckAh, 'A', 'hearts'),     // Adım 7: Bot 3, A♥ (1 pt) atar -> Oyuncu ÇÖPTEN alıp 3♦ ile değiştirir!
    mk(DEMO_IDS.deckKs, 'K', 'spades'),     // Adım 8: Oyuncu Siyah Papaz K♠ çeker -> Bot 2'nin ★ Joker'ini (0 pt) alıp takaslar!
    // Adım 9 (CAMBIO son turu) için dolgu kartları
    mk('demo-fill-1', '8', 'spades'),
    mk('demo-fill-2', '10', 'hearts'),
    mk('demo-fill-3', 'J', 'clubs'),
    mk('demo-fill-4', 'Q', 'clubs'),
    mk('demo-fill-5', '9', 'spades'),
    mk('demo-fill-6', '10', 'diamonds'),
  ];

  return { players, deck };
}

/**
 * Oyuncu ilk bakışta hangi 2 pozisyonu (posA, posB) seçerse seçsin,
 * seçtiklerinin 5♥ (iyi) ve Q♠ (10 pt - yüksek) olmasını,
 * diğer 2 kapalı kartın ise K♥ (-1 pt) ve 9♣ (9 pt) olmasını sağlar.
 */
export function assignPlayerPeekCards(
  cards: Card[],
  posA: number,
  posB: number
): Card[] {
  const byId = new Map(cards.map((c) => [c.id, c]));
  const c5 = byId.get(DEMO_IDS.p0Five) ?? mk(DEMO_IDS.p0Five, '5', 'hearts');
  const cQ = byId.get(DEMO_IDS.p0Queen) ?? mk(DEMO_IDS.p0Queen, 'Q', 'spades');
  const cK = byId.get(DEMO_IDS.p0RedKing) ?? mk(DEMO_IDS.p0RedKing, 'K', 'hearts');
  const c9 = byId.get(DEMO_IDS.p0Nine) ?? mk(DEMO_IDS.p0Nine, '9', 'clubs');

  const remaining = [0, 1, 2, 3].filter((i) => i !== posA && i !== posB);
  const next = [...cards];
  next[posA] = { ...c5, isRevealed: false };
  next[posB] = { ...cQ, isRevealed: false };
  if (remaining[0] !== undefined) next[remaining[0]] = { ...cK, isRevealed: false };
  if (remaining[1] !== undefined) next[remaining[1]] = { ...c9, isRevealed: false };
  return next;
}

export function findCardIndex(player: Player | undefined, cardId: string): number {
  if (!player) return -1;
  return player.cards.findIndex((c) => c.id === cardId);
}

export type DemoStage =
  | 'peek_select'       // 1/9
  | 'peek_reveal'       // 1/9
  | 'draw_3'            // 2/9
  | 'swap_q_for_3'      // 2/9
  | 'bot_demo_7'        // 3/9
  | 'own_stick_5'       // 3/9
  | 'draw_7'            // 4/9
  | 'discard_7'         // 4/9
  | 'peek_red_king'     // 4/9
  | 'draw_9'            // 5/9
  | 'discard_9'         // 5/9
  | 'peek_opp_6'        // 5/9
  | 'bot_drop_6'        // 6/9
  | 'opp_stick_6'       // 6/9
  | 'give_9_to_opp'     // 6/9
  | 'bot_drop_ace'      // 7/9
  | 'take_discard_ace'  // 7/9
  | 'swap_3_for_ace'    // 7/9
  | 'draw_black_k'      // 8/9
  | 'discard_black_k'   // 8/9
  | 'spy_joker'         // 8/9
  | 'swap_ace_joker'    // 8/9
  | 'call_cambio'       // 9/9
  | 'final_round';      // 9/9

export interface DemoStageCopy {
  stepLabel: string;
  body: string;
}

export interface DemoCopySet {
  skip: string;
  stages: Record<DemoStage, DemoStageCopy>;
}

export const DEMO_COPY: Record<Lang, DemoCopySet> = {
  tr: {
    skip: 'Demoyu geç',
    stages: {
      peek_select: {
        stepLabel: 'ADIM 1/9 · AMAÇ & EZBERLE',
        body: 'Amaç en düşük puana ulaşmak! Başlamak için aşağıdaki kendi 2 kartına tıkla.',
      },
      peek_reveal: {
        stepLabel: 'ADIM 1/9 · KARTLARINI TANI',
        body: '5♥ fena değil ama Q♠ (10 pt) çok yüksek! Yerlerini aklında tut, birazdan Q♠’den kurtulacağız.',
      },
      draw_3: {
        stepLabel: 'ADIM 2/9 · DESTEDEN ÇEK',
        body: 'İlk sıra sende! Ortadaki kapalı Desteye tıklayıp yeni bir kart çek.',
      },
      swap_q_for_3: {
        stepLabel: 'ADIM 2/9 · YÜKSEKLE DÜŞÜĞÜ DEĞİŞTİR',
        body: '3♦ sadece 3 puan! Yüksek puanlı Q♠ (parlayan kartın) üstüne tıklayıp 3♦ ile değiştir.',
      },
      bot_demo_7: {
        stepLabel: 'ADIM 3/9 · BOT HAMLESİ & 7–8 KURALI',
        body: 'İzle: Bot 7 çekip çöpe atarak kendi kapalı kartına baktı! Şimdi diğer bot çöpe 5 atacak…',
      },
      own_stick_5: {
        stepLabel: 'ADIM 3/9 · AYNI KARTI YAPIŞTIR (+ CEZA)',
        body: 'Çöpe 5 düştü ve sende 5♥ var! Parlayan 5♥’e hemen tıkla ve elinden eksilt! (Yanlış kart atarsan +1 ceza kartı çekersin.)',
      },
      draw_7: {
        stepLabel: 'ADIM 4/9 · 7 & 8 GÜCÜ',
        body: 'Sıra sende! Desteye tıkla — bakalım hangi güç kartı geliyor.',
      },
      discard_7: {
        stepLabel: 'ADIM 4/9 · 7 & 8 → KENDİ KARTINA BAK',
        body: '7 veya 8 çekip "Çöpe At" dersen kendi kapalı bir kartına bakabilirsin! Şimdi "Çöpe At"a bas.',
      },
      peek_red_king: {
        stepLabel: 'ADIM 4/9 · KIRMIZI PAPAZ KEŞFİ',
        body: 'Parlayan kapalı kartına tıkla ve ne olduğuna bak — Kırmızı Papaz (−1 pt) oyundaki en değerli karttır!',
      },
      draw_9: {
        stepLabel: 'ADIM 5/9 · 9 & 10 GÜCÜ',
        body: 'Harika, K♥ (−1 pt) elinde güvende! Şimdi tekrar Desteye tıkla.',
      },
      discard_9: {
        stepLabel: 'ADIM 5/9 · 9 & 10 → RAKİP KARTINA BAK',
        body: '9 veya 10’u çöpe atarsan bir rakibinin kapalı kartını görebilirsin! "Çöpe At"a bas.',
      },
      peek_opp_6: {
        stepLabel: 'ADIM 5/9 · RAKİBİN KARTINI ÖĞREN',
        body: 'Solundaki botun parlayan kartına tıkla ve ne sakladığını ezberle!',
      },
      bot_drop_6: {
        stepLabel: 'ADIM 6/9 · RAKİBİN KARTINI YAPIŞTIRMA',
        body: 'Botun kartının 6♠ olduğunu gördün! Bakalım şimdi çöpe ne düşüyor…',
      },
      opp_stick_6: {
        stepLabel: 'ADIM 6/9 · RAKİP KARTINI YAPIŞTIR!',
        body: 'Çöpe 6 düştü! Solundaki botun bildiğin parlayan 6♠ kartına ondan önce tıklayıp yapıştır!',
      },
      give_9_to_opp: {
        stepLabel: 'ADIM 6/9 · KÖTÜ KARTINI HEDİYE ET',
        body: 'Süper! Rakip kartını yapıştırdığın için kendi yüksek kartını ona verebilirsin — parlayan 9♣ kartına tıkla!',
      },
      bot_drop_ace: {
        stepLabel: 'ADIM 7/9 · ÇÖPTEN KART ALMA',
        body: 'Sadece 2 kartın kaldı (3♦ ve K♥)! Bak, sağdaki bot çöpe çok düşük bir kart bırakıyor…',
      },
      take_discard_ace: {
        stepLabel: 'ADIM 7/9 · ÇÖPTEN AL (1 PUAN)',
        body: 'Çöpteki en üst kart düşükse kapalı deste yerine direkt Çöpe tıklayıp alabilirsin! Çöpteki A♥’e tıkla.',
      },
      swap_3_for_ace: {
        stepLabel: 'ADIM 7/9 · ELİNİ 0 PUANA İNDİR',
        body: 'Çöpten aldığın A♥’i (1 pt) parlayan 3♦ kartınla değiştir — elin şimdiden 0 puana düştü!',
      },
      draw_black_k: {
        stepLabel: 'ADIM 8/9 · J–Q & SİYAH PAPAZ GÜCÜ',
        body: 'Son süper güç için Desteye tıkla!',
      },
      discard_black_k: {
        stepLabel: 'ADIM 8/9 · J–Q KÖR TAKAS / SİYAH K CASUS',
        body: 'J–Q bakmadan kör takas yapar; Siyah Papaz (K♠/K♣) ise ÖNCE rakip kartını görür, istersen takaslar! "Çöpe At"a bas.',
      },
      spy_joker: {
        stepLabel: 'ADIM 8/9 · RAKİP KARTINI İNCELE',
        body: 'Üstteki botun parlayan kartına tıkla ve gizli kartını gör!',
      },
      swap_ace_joker: {
        stepLabel: 'ADIM 8/9 · JOKER (0 PT) İLE TAKASLA!',
        body: 'Joker 0 puan! Parlayan A♥ kartına tıkla, Joker’i al ve toplamını −1 puana düşür!',
      },
      call_cambio: {
        stepLabel: 'ADIM 9/9 · CAMBIO ÇAĞIR & KAZAN!',
        body: 'Elinde K♥ (−1) ve Joker (0) = −1 puan var! Alttaki kırmızı CAMBIO! butonuna bas — elin kilitlenir ve herkes son 1 tur oynar!',
      },
      final_round: {
        stepLabel: 'ADIM 9/9 · SON TUR & ZAFER',
        body: 'CAMBIO dedin! Elin artık kilitli (kimse dokunamaz). Botlar son hamlesini yapınca tüm kartlar açılır!',
      },
    },
  },
  en: {
    skip: 'Skip demo',
    stages: {
      peek_select: {
        stepLabel: 'STEP 1/9 · GOAL & PEEK',
        body: 'Goal: finish with the lowest score! Tap any 2 of your cards below to memorize them.',
      },
      peek_reveal: {
        stepLabel: 'STEP 1/9 · REMEMBER BOTH',
        body: '5♥ is solid, but Q♠ (10 pts) is too high! Remember their spots — we will replace Q♠ next.',
      },
      draw_3: {
        stepLabel: 'STEP 2/9 · DRAW FROM DECK',
        body: 'You go first! Tap the face-down Deck in the center to draw a card.',
      },
      swap_q_for_3: {
        stepLabel: 'STEP 2/9 · SWAP LOW FOR HIGH',
        body: '3♦ is only 3 pts! Tap your glowing Q♠ slot below to swap out 10 pts for 3♦.',
      },
      bot_demo_7: {
        stepLabel: 'STEP 3/9 · BOT TURN & 7–8 RULE',
        body: 'Watch: Bot discarded a 7 to peek its own card! Next bot is about to drop a 5…',
      },
      own_stick_5: {
        stepLabel: 'STEP 3/9 · STICK MATCH (+ PENALTY)',
        body: 'A 5 landed and you hold 5♥! Tap your glowing 5♥ fast to shed it! (Wrong stick adds +1 penalty card.)',
      },
      draw_7: {
        stepLabel: 'STEP 4/9 · 7 & 8 POWER',
        body: 'Your turn! Tap the Deck to see which power card you draw.',
      },
      discard_7: {
        stepLabel: 'STEP 4/9 · 7 & 8 → PEEK OWN CARD',
        body: 'Discarding a 7 or 8 from the deck lets you peek 1 hidden card! Tap "Discard" now.',
      },
      peek_red_king: {
        stepLabel: 'STEP 4/9 · DISCOVER RED KING (−1)',
        body: 'Tap your glowing hidden card — Red King (♥/♦) is worth −1 pt, the best card in Cambio!',
      },
      draw_9: {
        stepLabel: 'STEP 5/9 · 9 & 10 POWER',
        body: 'Nice! Keep K♥ (−1 pt) safe. Now tap the Deck again.',
      },
      discard_9: {
        stepLabel: 'STEP 5/9 · 9 & 10 → SPY OPPONENT',
        body: 'Discarding 9 or 10 lets you peek an opponent’s card! Tap "Discard".',
      },
      peek_opp_6: {
        stepLabel: 'STEP 5/9 · SPY ON BOT 1',
        body: 'Tap the glowing card on the left bot to spy and remember it!',
      },
      bot_drop_6: {
        stepLabel: 'STEP 6/9 · OPPONENT STICK SETUP',
        body: 'You spotted a 6♠ on the left bot! Watch what lands on the discard pile next…',
      },
      opp_stick_6: {
        stepLabel: 'STEP 6/9 · STICK OPPONENT’S CARD!',
        body: 'A 6 landed! Tap the left bot’s glowing 6♠ before they do to stick it!',
      },
      give_9_to_opp: {
        stepLabel: 'STEP 6/9 · GIVE AWAY A BAD CARD',
        body: 'Awesome! After sticking an opponent’s card, give them one of yours — tap your glowing 9♣!',
      },
      bot_drop_ace: {
        stepLabel: 'STEP 7/9 · TAKING FROM DISCARD',
        body: 'Down to 2 cards (3♦ & K♥)! Watch the right bot drop a low card onto the pile…',
      },
      take_discard_ace: {
        stepLabel: 'STEP 7/9 · TAKE FROM DISCARD (1 PT)',
        body: 'When a low card sits on top of Discard, take it directly! Tap the A♥ on the Discard pile.',
      },
      swap_3_for_ace: {
        stepLabel: 'STEP 7/9 · DROP TO 0 POINTS',
        body: 'Swap A♥ (1 pt) over your glowing 3♦ — your hand is now down to 0 pts!',
      },
      draw_black_k: {
        stepLabel: 'STEP 8/9 · J–Q & BLACK KING POWER',
        body: 'Tap the Deck for the final special power!',
      },
      discard_black_k: {
        stepLabel: 'STEP 8/9 · J–Q BLIND / BLACK K SPY',
        body: 'J–Q swaps blindly; Black King (K♠/K♣) lets you SPY first, then optionally swap! Tap "Discard".',
      },
      spy_joker: {
        stepLabel: 'STEP 8/9 · SPY TOP OPPONENT',
        body: 'Tap the glowing card on the top bot to inspect it!',
      },
      swap_ace_joker: {
        stepLabel: 'STEP 8/9 · SWAP FOR 0-PT JOKER!',
        body: 'A 0-point Joker! Tap your glowing A♥ to swap and reach −1 pt total!',
      },
      call_cambio: {
        stepLabel: 'STEP 9/9 · CALL CAMBIO & WIN!',
        body: 'You hold K♥ (−1) + Joker (0) = −1 pt! Tap the red CAMBIO! button below to lock your hand and trigger the final turn!',
      },
      final_round: {
        stepLabel: 'STEP 9/9 · FINAL ROUND & VICTORY',
        body: 'Your hand is now locked! Once bots finish their final turn, all cards reveal and lowest score wins!',
      },
    },
  },
  de: {
    skip: 'Demo beenden',
    stages: {
      peek_select: { stepLabel: 'SCHRITT 1/9 · ZIEL & EINPRÄGEN', body: 'Ziel: niedrigste Punktzahl! Tippe unten auf 2 deiner Karten.' },
      peek_reveal: { stepLabel: 'SCHRITT 1/9 · MERKEN', body: '5♥ ist gut, aber Q♠ (10 Pkt) ist zu hoch! Merke dir die Positionen.' },
      draw_3: { stepLabel: 'SCHRITT 2/9 · KARTE ZIEHEN', body: 'Du beginnst! Tippe auf den Nachziehstapel in der Mitte.' },
      swap_q_for_3: { stepLabel: 'SCHRITT 2/9 · HOCH GEGEN NIEDRIG', body: '3♦ sind nur 3 Punkte! Tippe auf deine leuchtende Q♠ zum Tauschen.' },
      bot_demo_7: { stepLabel: 'SCHRITT 3/9 · BOT & 7–8 REGEL', body: 'Schau: Der Bot warf eine 7 ab, um seine Karte anzusehen! Gleich fällt eine 5…' },
      own_stick_5: { stepLabel: 'SCHRITT 3/9 · AUFLEGEN (+ STRAFE)', body: 'Eine 5 liegt oben! Tippe schnell auf deine leuchtende 5♥! (Falsch = +1 Strafkarte.)' },
      draw_7: { stepLabel: 'SCHRITT 4/9 · 7 & 8 KRAFT', body: 'Du bist dran! Tippe auf den Stapel.' },
      discard_7: { stepLabel: 'SCHRITT 4/9 · 7 & 8 → EIGENE ANSEHEN', body: 'Mit 7 oder 8 darfst du 1 eigene Karte ansehen! Tippe auf „Abwerfen“.' },
      peek_red_king: { stepLabel: 'SCHRITT 4/9 · ROTER KÖNIG (−1)', body: 'Tippe auf deine leuchtende Karte — Roter König (−1 Pkt) ist die beste Karte!' },
      draw_9: { stepLabel: 'SCHRITT 5/9 · 9 & 10 KRAFT', body: 'K♥ (−1) ist sicher! Tippe wieder auf den Stapel.' },
      discard_9: { stepLabel: 'SCHRITT 5/9 · 9 & 10 → GEGNER SPIONIEREN', body: 'Mit 9 oder 10 siehst du eine Gegnerkarte! Tippe auf „Abwerfen“.' },
      peek_opp_6: { stepLabel: 'SCHRITT 5/9 · GEGNERKARTE PRÜFEN', body: 'Tippe auf die leuchtende Karte beim linken Bot!' },
      bot_drop_6: { stepLabel: 'SCHRITT 6/9 · GEGNERKARTE AUFLEGEN', body: 'Du weißt, links liegt eine 6♠! Gleich fällt eine 6…' },
      opp_stick_6: { stepLabel: 'SCHRITT 6/9 · GEGNERKARTE AUFLEGEN!', body: 'Eine 6 liegt oben! Tippe auf die leuchtende 6♠ des linken Bots!' },
      give_9_to_opp: { stepLabel: 'SCHRITT 6/9 · SCHLECHTE KARTE ABGEBEN', body: 'Super! Gib ihm jetzt deine leuchtende 9♣!' },
      bot_drop_ace: { stepLabel: 'SCHRITT 7/9 · VOM ABLAGESTAPEL NEHMEN', body: 'Nur noch 2 Karten! Gleich landet ein Ass (1 Pkt) auf der Ablage…' },
      take_discard_ace: { stepLabel: 'SCHRITT 7/9 · ABLAGE NEHMEN (1 PKT)', body: 'Niedrige Karten darfst du direkt von der Ablage nehmen! Tippe auf das A♥.' },
      swap_3_for_ace: { stepLabel: 'SCHRITT 7/9 · AUF 0 PUNKTE RUNTER', body: 'Tausche A♥ (1 Pkt) gegen deine leuchtende 3♦!' },
      draw_black_k: { stepLabel: 'SCHRITT 8/9 · J–Q & SCHWARZER K', body: 'Tippe für die letzte Spezialkraft auf den Stapel!' },
      discard_black_k: { stepLabel: 'SCHRITT 8/9 · J–Q BLIND / SCHWARZER K', body: 'J–Q tauscht blind; Schwarzer K schaut erst, dann optional tauschen! „Abwerfen“ antippen.' },
      spy_joker: { stepLabel: 'SCHRITT 8/9 · GEGNERKARTE ANSEHEN', body: 'Tippe auf die leuchtende Karte beim oberen Bot!' },
      swap_ace_joker: { stepLabel: 'SCHRITT 8/9 · JOKER (0 PKT) TAUSCHEN!', body: 'Ein Joker (0 Pkt)! Tippe auf dein leuchtendes A♥ für −1 Punkt!' },
      call_cambio: { stepLabel: 'SCHRITT 9/9 · CAMBIO RUFEN!', body: 'Du hast −1 Punkt (K♥ + Joker)! Tippe unten auf CAMBIO!, um deine Hand zu sperren und zu gewinnen!' },
      final_round: { stepLabel: 'SCHRITT 9/9 · LETZTE RUNDE', body: 'Deine Hand ist gesperrt! Nach dem letzten Zug der Bots gewinnst du!' },
    },
  },
  fr: {
    skip: 'Passer démo',
    stages: {
      peek_select: { stepLabel: 'ÉTAPE 1/9 · BUT & MÉMORISER', body: 'But : avoir le plus petit score ! Clique sur 2 de tes cartes ci-dessous.' },
      peek_reveal: { stepLabel: 'ÉTAPE 1/9 · RETIENS BIEN', body: '5♥ est bien, mais Q♠ (10 pts) est trop haut ! On va la remplacer.' },
      draw_3: { stepLabel: 'ÉTAPE 2/9 · PIOCHER', body: 'Tu commences ! Clique sur la Pioche au centre.' },
      swap_q_for_3: { stepLabel: 'ÉTAPE 2/9 · ÉCHANGER', body: '3♦ ne vaut que 3 pts ! Clique sur ta carte Q♠ brillante pour l’échanger.' },
      bot_demo_7: { stepLabel: 'ÉTAPE 3/9 · BOT & RÈGLE 7–8', body: 'Regarde : le bot a défaussé un 7 pour voir sa carte ! Un 5 arrive…' },
      own_stick_5: { stepLabel: 'ÉTAPE 3/9 · COUPER (+ PÉNALITÉ)', body: 'Un 5 est sur la défausse ! Clique vite sur ton 5♥ brillant ! (Erreur = +1 carte.)' },
      draw_7: { stepLabel: 'ÉTAPE 4/9 · POUVOIR 7 & 8', body: 'À toi ! Clique sur la Pioche.' },
      discard_7: { stepLabel: 'ÉTAPE 4/9 · 7 & 8 → VOIR SA CARTE', body: 'Défausser un 7 ou 8 te permet de voir 1 de tes cartes ! Clique sur « Défausser ».' },
      peek_red_king: { stepLabel: 'ÉTAPE 4/9 · ROI ROUGE (−1 PT)', body: 'Clique sur ta carte brillante — le Roi Rouge (−1 pt) est la meilleure carte !' },
      draw_9: { stepLabel: 'ÉTAPE 5/9 · POUVOIR 9 & 10', body: 'Garde bien K♥ (−1 pt) ! Clique à nouveau sur la Pioche.' },
      discard_9: { stepLabel: 'ÉTAPE 5/9 · 9 & 10 → ESPIONNER', body: 'Défausser 9 ou 10 permet de voir une carte adverse ! Clique sur « Défausser ».' },
      peek_opp_6: { stepLabel: 'ÉTAPE 5/9 · VOIR LA CARTE ADVERSE', body: 'Clique sur la carte brillante du bot de gauche !' },
      bot_drop_6: { stepLabel: 'ÉTAPE 6/9 · COUPER UN ADVERSAIRE', body: 'Tu as vu un 6♠ à gauche ! Regarde la prochaine défausse…' },
      opp_stick_6: { stepLabel: 'ÉTAPE 6/9 · COUPE SA CARTE !', body: 'Un 6 est tombé ! Clique sur le 6♠ brillant du bot de gauche !' },
      give_9_to_opp: { stepLabel: 'ÉTAPE 6/9 · DONNER TA PIRE CARTE', body: 'Bravo ! Donne-lui maintenant ton 9♣ brillant !' },
      bot_drop_ace: { stepLabel: 'ÉTAPE 7/9 · PRENDRE LA DÉFAUSSE', body: 'Plus que 2 cartes ! Le bot de droite défausse un As (1 pt)…' },
      take_discard_ace: { stepLabel: 'ÉTAPE 7/9 · PRENDRE L’AS (1 PT)', body: 'Prends directement une carte basse sur la défausse ! Clique sur A♥.' },
      swap_3_for_ace: { stepLabel: 'ÉTAPE 7/9 · PASSER À 0 POINT', body: 'Échange A♥ contre ton 3♦ brillant !' },
      draw_black_k: { stepLabel: 'ÉTAPE 8/9 · J–Q & ROI NOIR', body: 'Clique sur la Pioche pour le dernier pouvoir !' },
      discard_black_k: { stepLabel: 'ÉTAPE 8/9 · J–Q AVEUGLE / ROI NOIR', body: 'J–Q échange à l’aveugle ; Roi Noir regarde d’abord puis échange ! Clique sur « Défausser ».' },
      spy_joker: { stepLabel: 'ÉTAPE 8/9 · ESPIONNER EN HAUT', body: 'Clique sur la carte brillante du bot en haut !' },
      swap_ace_joker: { stepLabel: 'ÉTAPE 8/9 · PRENDRE LE JOKER (0 PT)', body: 'Un Joker (0 pt) ! Clique sur ton A♥ brillant pour descendre à −1 pt !' },
      call_cambio: { stepLabel: 'ÉTAPE 9/9 · DIRE CAMBIO !', body: 'Tu as −1 pt (K♥ + Joker) ! Clique sur CAMBIO! en bas pour verrouiller ta main et gagner !' },
      final_round: { stepLabel: 'ÉTAPE 9/9 · DERNIER TOUR', body: 'Ta main est verrouillée ! Après le dernier tour des bots, tu gagnes !' },
    },
  },
  es: {
    skip: 'Saltar demo',
    stages: {
      peek_select: { stepLabel: 'PASO 1/9 · OBJETIVO Y MEMORIA', body: '¡Objetivo: menor puntaje! Toca 2 de tus cartas abajo para memorizarlas.' },
      peek_reveal: { stepLabel: 'PASO 1/9 · RECUERDA AMBAS', body: '5♥ está bien, pero Q♠ (10 pts) es muy alta. ¡Ahora la cambiaremos!' },
      draw_3: { stepLabel: 'PASO 2/9 · ROBAR DEL MAZO', body: '¡Empiezas tú! Toca el Mazo en el centro para robar.' },
      swap_q_for_3: { stepLabel: 'PASO 2/9 · CAMBIAR ALTA POR BAJA', body: '¡3♦ vale solo 3 pts! Toca tu Q♠ brillante para cambiarla.' },
      bot_demo_7: { stepLabel: 'PASO 3/9 · BOT Y REGLA 7–8', body: 'Mira: el bot descartó un 7 para ver su carta. ¡Ahora cae un 5!' },
      own_stick_5: { stepLabel: 'PASO 3/9 · PEGAR (+ PENALIZACIÓN)', body: '¡Cayó un 5 y tienes 5♥! Toca tu 5♥ brillante rápido (fallar = +1 carta).' },
      draw_7: { stepLabel: 'PASO 4/9 · PODER 7 Y 8', body: '¡Tu turno! Toca el Mazo.' },
      discard_7: { stepLabel: 'PASO 4/9 · 7 Y 8 → VER TU CARTA', body: 'Descartar 7 u 8 te deja ver 1 carta tuya. Pulsa "Descartar".' },
      peek_red_king: { stepLabel: 'PASO 4/9 · REY ROJO (−1 PT)', body: 'Toca tu carta brillante: ¡Rey Rojo (−1 pt) es la mejor carta!' },
      draw_9: { stepLabel: 'PASO 5/9 · PODER 9 Y 10', body: '¡Guarda ese K♥ (−1 pt)! Toca el Mazo de nuevo.' },
      discard_9: { stepLabel: 'PASO 5/9 · 9 Y 10 → ESPIAR RIVAL', body: 'Descartar 9 o 10 te deja ver una carta rival. Pulsa "Descartar".' },
      peek_opp_6: { stepLabel: 'PASO 5/9 · ESPÍA AL BOT', body: '¡Toca la carta brillante del bot izquierdo!' },
      bot_drop_6: { stepLabel: 'PASO 6/9 · PEGAR CARTA RIVAL', body: '¡Viste un 6♠ a la izquierda! Mira qué cae ahora…' },
      opp_stick_6: { stepLabel: 'PASO 6/9 · ¡PEGA SU CARTA!', body: '¡Cayó un 6! Toca el 6♠ brillante del bot izquierdo antes que él.' },
      give_9_to_opp: { stepLabel: 'PASO 6/9 · REGALA TU PEOR CARTA', body: '¡Genial! Ahora dale tu 9♣ brillante tocándola.' },
      bot_drop_ace: { stepLabel: 'PASO 7/9 · TOMAR DEL DESCARTE', body: '¡Solo 2 cartas! El bot derecho tira un As (1 pt)…' },
      take_discard_ace: { stepLabel: 'PASO 7/9 · TOMA EL AS (1 PT)', body: 'Si cae una carta baja, tómala directo del descarte. Toca el A♥.' },
      swap_3_for_ace: { stepLabel: 'PASO 7/9 · BAJA A 0 PUNTOS', body: 'Cambia A♥ por tu 3♦ brillante.' },
      draw_black_k: { stepLabel: 'PASO 8/9 · J–Q Y REY NEGRO', body: '¡Toca el Mazo para el último poder!' },
      discard_black_k: { stepLabel: 'PASO 8/9 · J–Q CIEGO / REY NEGRO', body: 'J–Q cambia a ciegas; Rey Negro espía primero y luego cambia. Pulsa "Descartar".' },
      spy_joker: { stepLabel: 'PASO 8/9 · ESPÍA ARRIBA', body: '¡Toca la carta brillante del bot superior!' },
      swap_ace_joker: { stepLabel: 'PASO 8/9 · ¡CAMBIA POR JOKER (0)!', body: '¡Un Joker (0 pt)! Toca tu A♥ brillante para quedar en −1 pt.' },
      call_cambio: { stepLabel: 'PASO 9/9 · ¡DI CAMBIO Y GANA!', body: '¡Tienes −1 pt (K♥ + Joker)! Pulsa ¡CAMBIO! abajo para bloquear tu mano y ganar.' },
      final_round: { stepLabel: 'PASO 9/9 · RONDA FINAL', body: '¡Tu mano está bloqueada! Tras el último turno de los bots, ¡ganas!' },
    },
  },
  pt: {
    skip: 'Pular demo',
    stages: {
      peek_select: { stepLabel: 'PASSO 1/9 · OBJETIVO E MEMÓRIA', body: 'Objetivo: menor pontuação! Toque em 2 cartas suas abaixo para memorizar.' },
      peek_reveal: { stepLabel: 'PASSO 1/9 · GUARDE AMBAS', body: '5♥ é bom, mas Q♠ (10 pts) é alto! Vamos trocar a Q♠ já já.' },
      draw_3: { stepLabel: 'PASSO 2/9 · COMPRAR DO MONTE', body: 'Você começa! Toque no Monte no centro.' },
      swap_q_for_3: { stepLabel: 'PASSO 2/9 · TROCAR ALTA POR BAIXA', body: '3♦ vale só 3 pts! Toque na sua Q♠ brilhando para trocar.' },
      bot_demo_7: { stepLabel: 'PASSO 3/9 · BOT E REGRA 7–8', body: 'Veja: o bot descartou um 7 para espiar a própria carta! Agora cai um 5…' },
      own_stick_5: { stepLabel: 'PASSO 3/9 · CORTAR (+ PENALIDADE)', body: 'Caiu um 5 e você tem 5♥! Toque rápido no 5♥ brilhando! (Errar = +1 carta.)' },
      draw_7: { stepLabel: 'PASSO 4/9 · PODER 7 E 8', body: 'Sua vez! Toque no Monte.' },
      discard_7: { stepLabel: 'PASSO 4/9 · 7 E 8 → ESPIAR SUA CARTA', body: 'Descartar 7 ou 8 deixa espiar 1 carta sua! Toque em "Descartar".' },
      peek_red_king: { stepLabel: 'PASSO 4/9 · REI VERMELHO (−1 PT)', body: 'Toque na sua carta brilhando — Rei Vermelho (−1 pt) é a melhor carta!' },
      draw_9: { stepLabel: 'PASSO 5/9 · PODER 9 E 10', body: 'Guarde esse K♥ (−1 pt)! Toque no Monte novamente.' },
      discard_9: { stepLabel: 'PASSO 5/9 · 9 E 10 → ESPIAR RIVAL', body: 'Descartar 9 ou 10 deixa espiar uma carta rival! Toque em "Descartar".' },
      peek_opp_6: { stepLabel: 'PASSO 5/9 · ESPIE O BOT', body: 'Toque na carta brilhando do bot à esquerda!' },
      bot_drop_6: { stepLabel: 'PASSO 6/9 · CORTAR CARTA RIVAL', body: 'Você viu um 6♠ à esquerda! Veja o que cai no descarte…' },
      opp_stick_6: { stepLabel: 'PASSO 6/9 · CORTE A CARTA DELE!', body: 'Caiu um 6! Toque no 6♠ brilhando do bot à esquerda!' },
      give_9_to_opp: { stepLabel: 'PASSO 6/9 · ENTREGUE SUA PIOR CARTA', body: 'Show! Agora toque na sua 9♣ brilhando para entregar a ele!' },
      bot_drop_ace: { stepLabel: 'PASSO 7/9 · PEGAR DO DESCARTE', body: 'Só 2 cartas! O bot à direita descarta um Ás (1 pt)…' },
      take_discard_ace: { stepLabel: 'PASSO 7/9 · PEGUE O ÁS (1 PT)', body: 'Carta baixa no descarte? Pegue direto! Toque no A♥.' },
      swap_3_for_ace: { stepLabel: 'PASSO 7/9 · CHEGUE A 0 PONTOS', body: 'Troque A♥ pela sua 3♦ brilhando!' },
      draw_black_k: { stepLabel: 'PASSO 8/9 · J–Q E REI PRETO', body: 'Toque no Monte para o último poder!' },
      discard_black_k: { stepLabel: 'PASSO 8/9 · J–Q CEGA / REI PRETO', body: 'J–Q troca às cegas; Rei Preto espia primeiro e decide trocar! Toque em "Descartar".' },
      spy_joker: { stepLabel: 'PASSO 8/9 · ESPIE ACIMA', body: 'Toque na carta brilhando do bot de cima!' },
      swap_ace_joker: { stepLabel: 'PASSO 8/9 · TROQUE PELO CORINGA (0)!', body: 'Um Coringa (0 pt)! Toque no seu A♥ brilhando para ficar com −1 pt!' },
      call_cambio: { stepLabel: 'PASSO 9/9 · PEÇA CAMBIO E VENÇA!', body: 'Você tem −1 pt (K♥ + Coringa)! Toque em CAMBIO! abaixo para travar sua mão e vencer!' },
      final_round: { stepLabel: 'PASSO 9/9 · RODADA FINAL', body: 'Sua mão está travada! Após o último turno dos bots, você vence!' },
    },
  },
  it: {
    skip: 'Salta demo',
    stages: {
      peek_select: { stepLabel: 'PASSO 1/9 · OBIETTIVO E MEMORIA', body: 'Obiettivo: punteggio più basso! Tocca 2 tue carte in basso.' },
      peek_reveal: { stepLabel: 'PASSO 1/9 · RICORDALE', body: '5♥ è buona, ma Q♠ (10 pt) è alta! Tra poco la sostituiamo.' },
      draw_3: { stepLabel: 'PASSO 2/9 · PESCA DAL MAZZO', body: 'Inizi tu! Clicca sul Mazzo al centro.' },
      swap_q_for_3: { stepLabel: 'PASSO 2/9 · SCAMBIA ALTA CON BASSA', body: '3♦ vale solo 3 pt! Tocca la tua Q♠ illuminata per scambiarla.' },
      bot_demo_7: { stepLabel: 'PASSO 3/9 · BOT E REGOLA 7–8', body: 'Guarda: il bot ha scartato un 7 per guardare una sua carta! Sta per cadere un 5…' },
      own_stick_5: { stepLabel: 'PASSO 3/9 · SCARTA UGUALE (+ PENALITÀ)', body: 'È uscito un 5! Tocca subito il tuo 5♥ illuminato! (Errore = +1 carta.)' },
      draw_7: { stepLabel: 'PASSO 4/9 · POTERE 7 E 8', body: 'Tocca a te! Clicca sul Mazzo.' },
      discard_7: { stepLabel: 'PASSO 4/9 · 7 E 8 → GUARDA TUA CARTA', body: 'Scartare 7 o 8 ti fa guardare 1 tua carta! Premi "Scarta".' },
      peek_red_king: { stepLabel: 'PASSO 4/9 · RE ROSSO (−1 PT)', body: 'Tocca la tua carta illuminata — Re Rosso (−1 pt) è la carta migliore!' },
      draw_9: { stepLabel: 'PASSO 5/9 · POTERE 9 E 10', body: 'Tieni stretto K♥ (−1 pt)! Clicca di nuovo sul Mazzo.' },
      discard_9: { stepLabel: 'PASSO 5/9 · 9 E 10 → SPIA AVVERSARIO', body: 'Scartare 9 o 10 ti fa guardare una carta avversaria! Premi "Scarta".' },
      peek_opp_6: { stepLabel: 'PASSO 5/9 · SPIA IL BOT', body: 'Tocca la carta illuminata del bot a sinistra!' },
      bot_drop_6: { stepLabel: 'PASSO 6/9 · SCARTA CARTA AVVERSARIA', body: 'Hai visto un 6♠ a sinistra! Guarda cosa cade negli scarti…' },
      opp_stick_6: { stepLabel: 'PASSO 6/9 · SCARTA LA SUA CARTA!', body: 'È uscito un 6! Tocca il 6♠ illuminato del bot a sinistra!' },
      give_9_to_opp: { stepLabel: 'PASSO 6/9 · REGALA LA CARTA PEGGIORE', body: 'Grande! Ora tocca il tuo 9♣ illuminato per darglielo!' },
      bot_drop_ace: { stepLabel: 'PASSO 7/9 · PRENDERE DAGLI SCARTI', body: 'Solo 2 carte! Il bot a destra scarta un Asso (1 pt)…' },
      take_discard_ace: { stepLabel: 'PASSO 7/9 · PRENDI L’ASSO (1 PT)', body: 'Puoi prendere una carta bassa direttamente dagli scarti! Tocca A♥.' },
      swap_3_for_ace: { stepLabel: 'PASSO 7/9 · SCENDI A 0 PUNTI', body: 'Scambia A♥ con il tuo 3♦ illuminato!' },
      draw_black_k: { stepLabel: 'PASSO 8/9 · J–Q E RE NERO', body: 'Clicca sul Mazzo per l’ultimo potere!' },
      discard_black_k: { stepLabel: 'PASSO 8/9 · J–Q CIECA / RE NERO', body: 'J–Q scambia alla cieca; Re Nero spia prima e poi scambia! Premi "Scarta".' },
      spy_joker: { stepLabel: 'PASSO 8/9 · SPIA IN ALTO', body: 'Tocca la carta illuminata del bot in alto!' },
      swap_ace_joker: { stepLabel: 'PASSO 8/9 · SCAMBIA PER JOLLY (0)!', body: 'Un Jolly (0 pt)! Tocca il tuo A♥ illuminato per arrivare a −1 pt!' },
      call_cambio: { stepLabel: 'PASSO 9/9 · CHIAMA CAMBIO E VINCI!', body: 'Hai −1 pt (K♥ + Jolly)! Premi CAMBIO! in basso per bloccare la mano e vincere!' },
      final_round: { stepLabel: 'PASSO 9/9 · ULTIMO GIRO', body: 'La tua mano è bloccata! Dopo l’ultimo turno dei bot vinci tu!' },
    },
  },
};
