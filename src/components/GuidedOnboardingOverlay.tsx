import { useEffect, useState, memo } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/useGameStore';
import { useLangStore, type Lang } from '../store/useLangStore';

export const GUIDED_ONBOARDING_KEY = 'cambio_guided_onboarding_done';

interface GuidedStepCopy {
  step1Title: string;
  step1Body: string;
  step1Waiting: string;
  step1Reveal: string;
  step2Title: string;
  step2Body: string;
  step3Low: string;
  step3Power: string;
  step3High: string;
  step3Title: string;
  step4Title: string;
  step4Stick: string;
  step4Power: string;
  doneTitle: string;
  doneBody: string;
  skip: string;
  waitTurn: string;
}

const COPY: Record<Lang, GuidedStepCopy> = {
  en: {
    step1Title: 'STEP 1/4 · MEMORIZE',
    step1Body: 'Tap any 2 of your cards below to peek & remember them!',
    step1Waiting: '2 cards picked — revealing in a second!',
    step1Reveal: 'Memorize these 2 cards before they flip face-down!',
    step2Title: 'STEP 2/4 · DRAW',
    step2Body: 'Your turn! Tap the Draw Deck below to take a card.',
    step3Title: 'STEP 3/4 · SWAP OR DROP',
    step3Low: 'Great low card! Tap one of your cards below to swap it in.',
    step3Power: 'Power card! Tap "Discard" to trigger its special power now.',
    step3High: 'High points! Tap "Discard" to throw it away safely.',
    step4Title: 'STEP 4/4 · STICK & CAMBIO',
    step4Stick: 'Same rank in hand? Tap it fast to shed it! Lowest score? Hit CAMBIO!',
    step4Power: 'Follow the prompt above to use your card power!',
    doneTitle: 'YOU GOT IT!',
    doneBody: 'Play on — when you think you have the lowest score, tap CAMBIO!',
    skip: 'Skip',
    waitTurn: 'Watch the bots take a turn — you are up next!',
  },
  tr: {
    step1Title: 'ADIM 1/4 · EZBERLE',
    step1Body: 'Aşağıdaki kendi 2 kartına dokun ve ne olduklarını aklında tut!',
    step1Waiting: '2 kartın seçildi — birazdan açılıyor!',
    step1Reveal: 'Bu 2 kartı iyice ezberle, birazdan tekrar kapanacaklar!',
    step2Title: 'ADIM 2/4 · KART ÇEK',
    step2Body: 'Sıra sende! Aşağıdaki kapalı Desteye dokunup kart çek.',
    step3Title: 'ADIM 3/4 · DEĞİŞTİR / AT',
    step3Low: 'Süper düşük kart! Aşağıdan bir kartına dokunup bununla değiştir.',
    step3Power: 'Özel güç kartı! "Çöpe At"a basarsan özel gücü hemen açılır.',
    step3High: 'Yüksek puanlı kart! Puanını artırmamak için "Çöpe At"a bas.',
    step4Title: 'ADIM 4/4 · YAPIŞTIR & CAMBIO',
    step4Stick: 'Çöpteki kartla aynı kartın varsa tıkla! Puanın en düşükse CAMBIO! de.',
    step4Power: 'Yukarıdaki yönlendirmeye göre kartın özel gücünü kullan!',
    doneTitle: 'HARİKA, ARTIK HAZIRSIN!',
    doneBody: 'Puanın en düşük olduğunda alttaki CAMBIO! butonuna bas!',
    skip: 'Geç',
    waitTurn: 'Botlar hamlesini yapıyor — birazdan sıra sende!',
  },
  de: {
    step1Title: 'SCHRITT 1/4 · EINPRÄGEN',
    step1Body: 'Tippe unten auf 2 deiner Karten, um sie dir zu merken!',
    step1Waiting: '2 Karten gewählt – sie werden gleich aufgedeckt!',
    step1Reveal: 'Präge dir diese 2 Karten gut ein, bevor sie verdeckt werden!',
    step2Title: 'SCHRITT 2/4 · ZIEHEN',
    step2Body: 'Du bist dran! Tippe unten auf den Nachziehstapel.',
    step3Title: 'SCHRITT 3/4 · TAUSCH / ABWURF',
    step3Low: 'Starke niedrige Karte! Tippe unten auf eine Karte zum Tauschen.',
    step3Power: 'Spezialkarte! Tippe auf "Abwerfen", um ihre Kraft sofort zu nutzen.',
    step3High: 'Hohe Punkte! Tippe auf "Abwerfen", um sie loszuwerden.',
    step4Title: 'SCHRITT 4/4 · AUFLEGEN & CAMBIO',
    step4Stick: 'Gleiche Karte auf der Hand? Schnell antippen! Niedrigste Hand: CAMBIO!',
    step4Power: 'Folge dem Hinweis oben für deine Spezialkraft!',
    doneTitle: 'PERFEKT, DU BIST BEREIT!',
    doneBody: 'Wenn deine Punktzahl am niedrigsten ist, rufe unten CAMBIO!',
    skip: 'Überspringen',
    waitTurn: 'Die Bots sind am Zug – gleich bist du dran!',
  },
  fr: {
    step1Title: 'ÉTAPE 1/4 · MÉMORISER',
    step1Body: 'Clique sur 2 de tes cartes ci-dessous pour les retenir !',
    step1Waiting: '2 cartes choisies — elles vont se révéler !',
    step1Reveal: 'Retiens bien ces 2 cartes avant qu’elles ne se retournent !',
    step2Title: 'ÉTAPE 2/4 · PIOCHER',
    step2Body: 'À toi ! Clique sur la Pioche ci-dessous pour tirer une carte.',
    step3Title: 'ÉTAPE 3/4 · ÉCHANGER / JETER',
    step3Low: 'Super carte basse ! Clique sur l’une de tes cartes pour l’échanger.',
    step3Power: 'Carte pouvoir ! Clique sur "Défausser" pour activer son pouvoir.',
    step3High: 'Points élevés ! Clique sur "Défausser" pour t’en débarrasser.',
    step4Title: 'ÉTAPE 4/4 · COUPER & CAMBIO',
    step4Stick: 'Même carte en main ? Clique vite dessus ! Score bas : CAMBIO !',
    step4Power: 'Suis l’indice ci-dessus pour utiliser ton pouvoir !',
    doneTitle: 'BRAVO, TU ES PRÊT !',
    doneBody: 'Dès que tu penses avoir le plus petit score, clique sur CAMBIO !',
    skip: 'Passer',
    waitTurn: 'Les bots jouent — c’est bientôt à toi !',
  },
  es: {
    step1Title: 'PASO 1/4 · MEMORIZA',
    step1Body: '¡Toca 2 de tus cartas abajo para verlas y recordarlas!',
    step1Waiting: '¡2 cartas elegidas — se revelan enseguida!',
    step1Reveal: '¡Recuerda bien estas 2 cartas antes de que se volteen!',
    step2Title: 'PASO 2/4 · ROBAR',
    step2Body: '¡Tu turno! Toca el Mazo de abajo para robar una carta.',
    step3Title: 'PASO 3/4 · CAMBIAR / TIRAR',
    step3Low: '¡Gran carta baja! Toca una de tus cartas abajo para cambiarla.',
    step3Power: '¡Carta con poder! Pulsa "Descartar" para activar su poder ya.',
    step3High: '¡Muchos puntos! Pulsa "Descartar" para soltarla.',
    step4Title: 'PASO 4/4 · PEGAR Y CAMBIO',
    step4Stick: '¿Tienes una igual? ¡Tócala rápido! Con puntaje bajo, ¡CAMBIO!',
    step4Power: '¡Usa el poder especial siguiendo el aviso de arriba!',
    doneTitle: '¡LISTO, YA LO DOMINAS!',
    doneBody: 'Cuando tengas la menor puntuación, pulsa ¡CAMBIO! abajo.',
    skip: 'Saltar',
    waitTurn: 'Los bots están jugando — ¡enseguida te toca!',
  },
  pt: {
    step1Title: 'PASSO 1/4 · MEMORIZE',
    step1Body: 'Toque em 2 das suas cartas abaixo para ver e memorizar!',
    step1Waiting: '2 cartas escolhidas — revelando já já!',
    step1Reveal: 'Guarde bem essas 2 cartas antes de virarem!',
    step2Title: 'PASSO 2/4 · COMPRAR',
    step2Body: 'Sua vez! Toque no Monte abaixo para comprar uma carta.',
    step3Title: 'PASSO 3/4 · TROCAR / DESCARTAR',
    step3Low: 'Ótima carta baixa! Toque em uma das suas cartas abaixo para trocar.',
    step3Power: 'Carta de poder! Toque em "Descartar" para ativar o poder agora.',
    step3High: 'Pontos altos! Toque em "Descartar" para se livrar dela.',
    step4Title: 'PASSO 4/4 · CORTAR E CAMBIO',
    step4Stick: 'Tem carta igual? Corte rápido! Com poucos pontos, peça CAMBIO!',
    step4Power: 'Use o poder especial seguindo a dica acima!',
    doneTitle: 'SHOW, VOCÊ JÁ SABE JOGAR!',
    doneBody: 'Quando tiver a menor pontuação, toque em CAMBIO! abaixo.',
    skip: 'Pular',
    waitTurn: 'Os bots estão jogando — já é a sua vez!',
  },
  it: {
    step1Title: 'PASSO 1/4 · MEMORIZZA',
    step1Body: 'Tocca 2 delle tue carte in basso per guardarle e ricordarle!',
    step1Waiting: '2 carte scelte — si scoprono tra un attimo!',
    step1Reveal: 'Ricorda bene queste 2 carte prima che si coprano!',
    step2Title: 'PASSO 2/4 · PESCA',
    step2Body: 'Tocca a te! Clicca sul Mazzo qui sotto per pescare.',
    step3Title: 'PASSO 3/4 · SCAMBIA / SCARTA',
    step3Low: 'Ottima carta bassa! Tocca una tua carta in basso per scambiarla.',
    step3Power: 'Carta potere! Tocca "Scarta" per attivare subito il suo potere.',
    step3High: 'Troppi punti! Tocca "Scarta" per liberartene.',
    step4Title: 'PASSO 4/4 · UGUALE & CAMBIO',
    step4Stick: 'Hai una carta uguale? Scartala subito! Con pochi punti, CAMBIO!',
    step4Power: 'Segui il messaggio sopra per usare il potere!',
    doneTitle: 'PERFETTO, SEI PRONTO!',
    doneBody: 'Quando hai il punteggio più basso, premi CAMBIO! in basso.',
    skip: 'Salta',
    waitTurn: 'I bot stanno giocando — tra poco tocca a te!',
  },
};

interface GuidedOnboardingOverlayProps {
  active: boolean;
  mySeat: number;
  myPlayerId?: string;
  isMobilePortrait?: boolean;
  isShortPortrait?: boolean;
  onComplete: () => void;
}

/**
 * Clash-of-Clans tarzı canlı oyun içi interaktif rehber.
 * Masa kapsayıcısında üst/alt boş yeşil çuha şeritlerine oturur;
 * ne üst/yan rakiplere, ne orta desteye, ne de çekilen karta / alt ele biner.
 */
export const GuidedOnboardingOverlay = memo(function GuidedOnboardingOverlay({
  active,
  mySeat,
  myPlayerId,
  isMobilePortrait = false,
  isShortPortrait = false,
  onComplete,
}: GuidedOnboardingOverlayProps) {
  const lang = useLangStore((s) => s.lang);
  const c = COPY[lang] ?? COPY.en;

  const phase = useGameStore((s) => s.phase);
  const peekState = useGameStore((s) => s.peekState);
  const peekSelectedPositions = useGameStore((s) => s.peekSelectedPositions);
  const currentTurn = useGameStore((s) => s.currentTurn);
  const drawnCard = useGameStore((s) => s.drawnCard);

  // 0: başlangıç, 1: ilk kez kart çekti, 2: ilk hamlesini bitirdi, 3: kutlama
  const [progressStage, setProgressStage] = useState<0 | 1 | 2 | 3>(0);

  // Store aboneliği ile adım ilerlemesini takip et (effect içinde senkron setState yok)
  useEffect(() => {
    if (!active) return;

    let celebrateTimer: ReturnType<typeof setTimeout> | null = null;
    let stageRef: 0 | 1 | 2 | 3 = 0;

    const evaluate = () => {
      const s = useGameStore.getState();
      const isMyTurn = s.currentTurn === mySeat;

      if (stageRef < 1 && isMyTurn && s.phase === 'action' && s.drawnCard) {
        stageRef = 1;
        setProgressStage(1);
      }
      if (
        stageRef === 1 &&
        (s.phase === 'stick_window' ||
          s.phase === 'power' ||
          (!isMyTurn && s.phase === 'draw'))
      ) {
        stageRef = 2;
        setProgressStage(2);
      }
      if (stageRef === 2 && s.phase === 'draw' && !isMyTurn) {
        stageRef = 3;
        setProgressStage(3);
        celebrateTimer = setTimeout(() => {
          try {
            localStorage.setItem(GUIDED_ONBOARDING_KEY, 'true');
          } catch {
            // ignore
          }
          onComplete();
        }, 3200);
      }
    };

    const unsub = useGameStore.subscribe(evaluate);
    return () => {
      unsub();
      if (celebrateTimer) clearTimeout(celebrateTimer);
    };
  }, [active, mySeat, onComplete]);

  if (!active) return null;

  // Dağıtım / Başlıyor / Highlight animasyonlarında GameBackgroundOverlay sahnede kalsın
  if (
    phase === 'peek' &&
    (peekState === 'dealing' || peekState === 'starting' || peekState === 'highlight')
  ) {
    return null;
  }

  // Sonuç ekranında gizle
  if (phase === 'results' || phase === 'reveal') return null;

  const myTurn = currentTurn === mySeat;
  const mySelectionsCount = myPlayerId
    ? peekSelectedPositions.filter((p) => p.playerId === myPlayerId).length
    : 0;

  let stepNum = 1;
  let title = c.step1Title;
  let body = c.step1Body;
  let arrowDir: 'down' | 'none' = 'down';
  // 'above' = CenterArea'nın üstünde, 'below' = CenterArea'nın altında (kendi elinin üstünde)
  let anchor: 'above' | 'below' = 'above';

  if (progressStage === 3) {
    stepNum = 4;
    title = c.doneTitle;
    body = c.doneBody;
    arrowDir = 'none';
    anchor = 'above';
  } else if (phase === 'peek') {
    stepNum = 1;
    title = c.step1Title;
    if (peekState === 'reveal') {
      body = c.step1Reveal;
      arrowDir = 'none';
      anchor = 'below';
    } else if (mySelectionsCount >= 2) {
      body = c.step1Waiting;
      arrowDir = 'none';
      anchor = 'below';
    } else {
      body = c.step1Body;
      arrowDir = 'down';
      anchor = 'below';
    }
  } else if (myTurn && phase === 'draw') {
    stepNum = 2;
    title = c.step2Title;
    body = c.step2Body;
    arrowDir = 'down';
    anchor = 'above';
  } else if (myTurn && phase === 'action' && drawnCard) {
    stepNum = 3;
    title = c.step3Title;
    const isPower =
      ['7', '8', '9', '10', 'J', 'Q'].includes(drawnCard.rank) ||
      (drawnCard.rank === 'K' &&
        (drawnCard.suit === 'spades' || drawnCard.suit === 'clubs'));
    if (drawnCard.value <= 4) {
      body = c.step3Low;
    } else if (isPower) {
      body = c.step3Power;
    } else {
      body = c.step3High;
    }
    arrowDir = 'down';
    anchor = 'above';
  } else if (phase === 'power' && myTurn) {
    stepNum = 4;
    title = c.step4Title;
    body = c.step4Power;
    arrowDir = 'none';
    // Güç istemi + Geç butonu CenterArea'nın üstünde yer aldığı için çakışmaması adına alta oturur
    anchor = 'below';
  } else if (phase === 'stick_window') {
    stepNum = 4;
    title = c.step4Title;
    body = c.step4Stick;
    arrowDir = 'down';
    anchor = 'above';
  } else {
    stepNum = progressStage >= 1 ? 4 : 2;
    title = progressStage >= 1 ? c.step4Title : c.step2Title;
    body = c.waitTurn;
    arrowDir = 'none';
    anchor = 'above';
  }

  const anchorClass = isMobilePortrait
    ? anchor === 'above'
      ? isShortPortrait
        ? 'top-[5.6rem]'
        : 'top-[6.8rem]'
      : isShortPortrait
        ? 'bottom-[9.2rem]'
        : 'bottom-[10.4rem]'
    : anchor === 'above'
      ? 'top-[10.8rem]'
      : 'bottom-[11.2rem]';

  return (
    <div
      className={`pointer-events-none absolute left-1/2 -translate-x-1/2 ${anchorClass} w-[min(90vw,348px)] z-[130] flex justify-center`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.16 }}
        className="pointer-events-auto relative w-full rounded-2xl bg-[#09231a]/96 border-2 border-[#fae19c]/80 shadow-[0_12px_32px_rgba(0,0,0,0.68),0_0_20px_rgba(250,225,156,0.22)] px-3.5 py-2.5 flex flex-col gap-1.5"
      >
        {/* Üst Satır: Adım Rozeti + 4 Noktalı İlerleme + Geç */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-2 py-0.5 rounded-md bg-gradient-to-b from-[#fae19c] to-[#c79531] text-[#1c1302] text-[10px] font-black tracking-wider uppercase truncate">
              {title}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              {[1, 2, 3, 4].map((dot) => (
                <span
                  key={dot}
                  className={`h-1.5 rounded-full transition-all ${
                    dot <= stepNum ? 'w-3 bg-[#fae19c]' : 'w-1.5 bg-white/20'
                  }`}
                />
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              try {
                localStorage.setItem(GUIDED_ONBOARDING_KEY, 'true');
              } catch {
                // ignore
              }
              onComplete();
            }}
            className="text-[11px] font-bold text-emerald-100/70 hover:text-white px-1.5 py-0.5 rounded-lg hover:bg-white/10 cursor-pointer shrink-0"
          >
            {c.skip}
          </button>
        </div>

        {/* Yönlendirme Metni */}
        <p className="text-[11px] sm:text-[12.5px] font-bold text-white leading-snug">
          {body}
        </p>

        {/* Clash-of-Clans Tarzı Zıplayan Altın Ok */}
        {arrowDir === 'down' && (
          <div className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-gradient-to-b from-[#fae19c] to-[#c79531] text-[#1c1302] flex items-center justify-center shadow-lg border border-[#fff3c4] animate-bounce pointer-events-none">
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <polyline points="19 12 12 19 5 12" />
            </svg>
          </div>
        )}
      </motion.div>
    </div>
  );
});
