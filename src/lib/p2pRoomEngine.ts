import Peer, { type DataConnection } from 'peerjs';
import type { GameEvent } from '../hooks/useRealtimeGame';
import type { BotDifficulty, Card, GamePhase, Player } from '../types/game';
import { pickRandomBotNames } from '../utils/botNames';
import { useLangStore, type Lang } from '../store/useLangStore';

export interface SyncedGameState {
  players: Player[];
  phase: GamePhase;
  currentTurn: number;
  discardPile?: Card[];
  deck?: Card[];
  drawnCard?: Card | null;
  cambioCaller?: number | null;
  remainingTurns?: number;
  roomCode?: string;
  peekState?: 'dealing' | 'starting' | 'select' | 'highlight' | 'reveal' | null;
  peekPhaseEndTime?: number | null;
  peekSelectedPositions?: { playerId: string; pos: number }[];
  winner?: number | null;
  finalScores?: {
    seat: number;
    score: number;
    calledCambio: boolean;
    baseScore?: number;
    cambioModifier?: number;
  }[];
  turnCount?: number;
}

const PEER_CONFIG = {
  config: {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun.cloudflare.com:3478' },
    ],
  },
};

const P2P_ERRORS: Record<
  Lang,
  { roomFull: string; notFound: string; connFailed: string }
> = {
  en: {
    roomFull: 'Room is full (4/4)',
    notFound: 'Room not found. Please check the 4-letter code.',
    connFailed: 'Room not found or connection failed. Check the room code.',
  },
  tr: {
    roomFull: 'Oda dolu (4/4)',
    notFound: 'Oda bulunamadı. Lütfen 4 haneli oda kodunu kontrol edin.',
    connFailed: 'Oda bulunamadı veya bağlantı kurulamadı. Oda kodunu kontrol edin.',
  },
  de: {
    roomFull: 'Raum ist voll (4/4)',
    notFound: 'Raum nicht gefunden. Bitte prüfe den 4-stelligen Code.',
    connFailed: 'Raum nicht gefunden oder Verbindung fehlgeschlagen.',
  },
  fr: {
    roomFull: 'Salon complet (4/4)',
    notFound: 'Salon introuvable. Vérifiez le code à 4 lettres.',
    connFailed: 'Salon introuvable ou connexion impossible.',
  },
  es: {
    roomFull: 'Sala llena (4/4)',
    notFound: 'Sala no encontrada. Verifica el código de 4 letras.',
    connFailed: 'Sala no encontrada o error de conexión.',
  },
  pt: {
    roomFull: 'Sala cheia (4/4)',
    notFound: 'Sala não encontrada. Verifique o código de 4 letras.',
    connFailed: 'Sala não encontrada ou falha na conexão.',
  },
  it: {
    roomFull: 'Stanza piena (4/4)',
    notFound: 'Stanza non trovata. Controlla il codice di 4 lettere.',
    connFailed: 'Stanza non trovata o connessione fallita.',
  },
};

function getP2PErrors() {
  const lang = useLangStore.getState().lang;
  return P2P_ERRORS[lang] ?? P2P_ERRORS.en;
}

export interface RoomPlayer {
  id: string;
  nickname: string;
  avatar?: string;
  seat: number;
  is_ready: boolean;
  is_online: boolean;
  is_bot?: boolean;
}

export interface RoomData {
  id: string;
  code: string;
  status: 'waiting' | 'playing' | 'finished';
  host_id: string;
  botDifficulty?: BotDifficulty;
  players: RoomPlayer[];
  initialGameState?: SyncedGameState;
}

type P2PMessage =
  | { type: 'JOIN_REQUEST'; player: { id: string; nickname: string; avatar?: string } }
  | { type: 'JOIN_REJECTED'; reason: string }
  | { type: 'ROOM_STATE_SYNC'; room: RoomData }
  | { type: 'TOGGLE_READY'; playerId: string }
  | { type: 'GAME_START_SYNC'; room: RoomData; gameState: SyncedGameState }
  | { type: 'GAME_ACTION'; payload: GameEvent & { fromSeat: number } }
  | { type: 'FULL_GAME_STATE_SYNC'; gameState: SyncedGameState };

const STORAGE_PREFIX = 'cambio_room_v6_';
const PEER_PREFIX = 'playcambio-v6-room-';

const BOT_SEATS = [
  { seat: 1, avatar: '♠' },
  { seat: 2, avatar: '♥' },
  { seat: 3, avatar: '♦' },
];

class P2PRoomManager {
  private peer: Peer | null = null;
  private hostConnection: DataConnection | null = null;
  private guestConnections: Map<string, DataConnection> = new Map();
  private broadcastChannel: BroadcastChannel | null = null;
  private currentCode: string | null = null;
  private isHost = false;
  private roomListeners: Set<(room: RoomData) => void> = new Set();
  private gameActionListeners: Set<(event: GameEvent & { fromSeat: number }) => void> = new Set();
  private fullStateListeners: Set<(gameState: SyncedGameState) => void> = new Set();

  public getStoredRoom(code: string): RoomData | null {
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + code.toUpperCase());
      if (!raw) return null;
      return JSON.parse(raw) as RoomData;
    } catch {
      return null;
    }
  }

  public saveStoredRoom(room: RoomData) {
    try {
      localStorage.setItem(STORAGE_PREFIX + room.code.toUpperCase(), JSON.stringify(room));
    } catch {
      // ignore storage quota errors
    }
  }

  private setupBroadcastChannel(code: string) {
    const cleanCode = code.toUpperCase();
    if (this.broadcastChannel && this.currentCode === cleanCode) return;
    if (this.broadcastChannel) {
      try {
        this.broadcastChannel.close();
      } catch {
        /* ignore close error */
      }
    }
    this.currentCode = cleanCode;
    if (typeof BroadcastChannel !== 'undefined') {
      this.broadcastChannel = new BroadcastChannel(PEER_PREFIX + cleanCode);
      this.broadcastChannel.onmessage = (ev) => {
        if (ev.data) {
          this.handleIncomingMessage(ev.data as P2PMessage);
        }
      };
    }
  }

  private broadcastMessage(msg: P2PMessage) {
    // 1. BroadcastChannel (aynı cihaz / tarayıcı sekmeleri için 0ms gecikmesiz)
    try {
      this.broadcastChannel?.postMessage(msg);
    } catch {
      /* ignore channel post error */
    }

    // 2. WebRTC PeerJS (farklı bilgisayar / telefonlar arası P2P)
    if (this.isHost) {
      this.guestConnections.forEach((conn) => {
        if (conn.open) {
          try {
            conn.send(msg);
          } catch {
            /* ignore closed peer */
          }
        }
      });
    } else if (this.hostConnection && this.hostConnection.open) {
      try {
        this.hostConnection.send(msg);
      } catch {
        /* ignore closed peer */
      }
    }
  }

  private notifyRoomListeners(room: RoomData) {
    this.saveStoredRoom(room);
    this.roomListeners.forEach((cb) => cb(room));
  }

  private handleIncomingMessage(msg: P2PMessage, sourceConn?: DataConnection) {
    if (!this.currentCode) return;

    if (msg.type === 'JOIN_REQUEST' && this.isHost) {
      const room = this.getStoredRoom(this.currentCode);
      if (!room) return;

      // Oyuncu zaten odada mı?
      const existing = room.players.find((p) => p.id === msg.player.id);
      if (existing) {
        existing.is_online = true;
        existing.nickname = msg.player.nickname;
        this.notifyRoomListeners(room);
        this.broadcastMessage({ type: 'ROOM_STATE_SYNC', room });
        if (sourceConn?.open) sourceConn.send({ type: 'ROOM_STATE_SYNC', room });
        return;
      }

      // Boş koltuk veya bot koltuğu bul (insan oyuncu gelirse bot koltuğunu devralabilir)
      const humanSeats = room.players.filter((p) => !p.is_bot).map((p) => p.seat);
      const freeSeat = [0, 1, 2, 3].find((s) => !humanSeats.includes(s));

      if (freeSeat === undefined) {
        if (sourceConn?.open) {
          sourceConn.send({ type: 'JOIN_REJECTED', reason: getP2PErrors().roomFull });
        }
        return;
      }

      // Eğer o koltukta bot varsa kaldır ve insan oyuncuyu oturt
      room.players = room.players.filter((p) => p.seat !== freeSeat);
      room.players.push({
        id: msg.player.id,
        nickname: msg.player.nickname,
        avatar: msg.player.avatar || '🎴',
        seat: freeSeat,
        is_ready: true,
        is_online: true,
        is_bot: false,
      });
      room.players.sort((a, b) => a.seat - b.seat);

      this.notifyRoomListeners(room);
      const syncMsg: P2PMessage = { type: 'ROOM_STATE_SYNC', room };
      this.broadcastMessage(syncMsg);
      if (sourceConn?.open) sourceConn.send(syncMsg);
      return;
    }

    if (msg.type === 'TOGGLE_READY' && this.isHost) {
      const room = this.getStoredRoom(this.currentCode);
      if (!room) return;
      const target = room.players.find((p) => p.id === msg.playerId);
      if (target) {
        target.is_ready = !target.is_ready;
        this.notifyRoomListeners(room);
        this.broadcastMessage({ type: 'ROOM_STATE_SYNC', room });
      }
      return;
    }

    if (msg.type === 'ROOM_STATE_SYNC') {
      this.notifyRoomListeners(msg.room);
      return;
    }

    if (msg.type === 'GAME_START_SYNC') {
      this.notifyRoomListeners(msg.room);
      this.fullStateListeners.forEach((cb) => cb(msg.gameState));
      return;
    }

    if (msg.type === 'GAME_ACTION') {
      this.gameActionListeners.forEach((cb) => cb(msg.payload));
      // Eğer Host isek diğer guest'lere de relay et
      if (this.isHost) {
        this.guestConnections.forEach((conn) => {
          if (conn !== sourceConn && conn.open) {
            try {
              conn.send(msg);
            } catch {
              /* ignore relay error */
            }
          }
        });
      }
      return;
    }

    if (msg.type === 'FULL_GAME_STATE_SYNC') {
      const room = this.getStoredRoom(this.currentCode);
      if (room) {
        room.initialGameState = msg.gameState;
        this.saveStoredRoom(room);
      }
      this.fullStateListeners.forEach((cb) => cb(msg.gameState));
      return;
    }
  }

  public async createHostRoom(
    code: string,
    hostPlayer: { id: string; nickname: string; avatar?: string },
    botDifficulty: BotDifficulty = 'tactical'
  ): Promise<RoomData> {
    const cleanCode = code.toUpperCase();
    this.isHost = true;
    this.setupBroadcastChannel(cleanCode);

    // Varsayılan olarak Koltuk 0 = Host, Koltuk 1-3 = Rastgele yerelleştirilmiş Botlar
    const activeLang = useLangStore.getState().lang;
    const randomBotNames = pickRandomBotNames(activeLang, 3, [hostPlayer.nickname]);
    const initialRoom: RoomData = {
      id: `room-${cleanCode}`,
      code: cleanCode,
      status: 'waiting',
      host_id: hostPlayer.id,
      botDifficulty,
      players: [
        {
          id: hostPlayer.id,
          nickname: hostPlayer.nickname,
          avatar: hostPlayer.avatar || '♠',
          seat: 0,
          is_ready: true,
          is_online: true,
          is_bot: false,
        },
        ...BOT_SEATS.map((b, idx) => ({
          id: `bot-${b.seat}`,
          nickname: randomBotNames[idx] || `Bot ${b.seat}`,
          avatar: b.avatar,
          seat: b.seat,
          is_ready: true,
          is_online: true,
          is_bot: true,
        })),
      ],
    };

    this.saveStoredRoom(initialRoom);

    // PeerJS Host kaydını arka planda başlat (UI'ı hiç bloklamaz)
    this.initHostPeer(cleanCode);

    return initialRoom;
  }

  private initHostPeer(cleanCode: string) {
    try {
      if (this.peer) {
        this.peer.destroy();
      }
      const peer = new Peer(PEER_PREFIX + cleanCode, PEER_CONFIG);
      this.peer = peer;

      peer.on('connection', (conn) => {
        this.guestConnections.set(conn.peer, conn);
        conn.on('data', (data) => {
          this.handleIncomingMessage(data as P2PMessage, conn);
        });
        conn.on('open', () => {
          const room = this.getStoredRoom(cleanCode);
          if (room) {
            conn.send({ type: 'ROOM_STATE_SYNC', room });
          }
        });
        conn.on('close', () => {
          this.guestConnections.delete(conn.peer);
        });
      });

      peer.on('error', () => {
        // PeerJS bulut sinyal sunucusu erişilemezse bile BroadcastChannel + Local mod kesintisiz çalışır
      });
    } catch {
      // ignore PeerJS init errors
    }
  }

  public async joinRoomAsGuest(
    code: string,
    guestPlayer: { id: string; nickname: string; avatar?: string }
  ): Promise<{ room: RoomData; seat: number }> {
    const cleanCode = code.toUpperCase();
    this.isHost = false;
    this.setupBroadcastChannel(cleanCode);

    return new Promise((resolve, reject) => {
      let settled = false;

      const finishJoin = (room: RoomData) => {
        if (settled) return;
        const me = room.players.find((p) => p.id === guestPlayer.id);
        if (me) {
          settled = true;
          cleanup();
          resolve({ room, seat: me.seat });
        }
      };

      const unsub = this.onRoomUpdate(finishJoin);

      const cleanup = () => {
        unsub();
      };

      // 1. Önce aynı tarayıcı / localStorage üzerinden oda var mı kontrol et
      const localRoom = this.getStoredRoom(cleanCode);
      if (localRoom) {
        this.broadcastMessage({ type: 'JOIN_REQUEST', player: guestPlayer });
        // Eğer Host sekmesi açıksa BroadcastChannel cevap verir, değilse localRoom üzerinden koltuk ata
        setTimeout(() => {
          if (!settled) {
            const updated = this.getStoredRoom(cleanCode) || localRoom;
            let me = updated.players.find((p) => p.id === guestPlayer.id);
            if (!me) {
              const humanSeats = updated.players.filter((p) => !p.is_bot).map((p) => p.seat);
              const freeSeat = [0, 1, 2, 3].find((s) => !humanSeats.includes(s)) ?? 1;
              updated.players = updated.players.filter((p) => p.seat !== freeSeat);
              me = {
                id: guestPlayer.id,
                nickname: guestPlayer.nickname,
                avatar: guestPlayer.avatar || '🎴',
                seat: freeSeat,
                is_ready: true,
                is_online: true,
                is_bot: false,
              };
              updated.players.push(me);
              updated.players.sort((a, b) => a.seat - b.seat);
              this.notifyRoomListeners(updated);
              this.broadcastMessage({ type: 'ROOM_STATE_SYNC', room: updated });
            }
            finishJoin(updated);
          }
        }, 350);
      }

      // 2. PeerJS üzerinden farklı cihazdaki Host'a bağlan
      try {
        if (this.peer) this.peer.destroy();
        const peer = new Peer(PEER_CONFIG);
        this.peer = peer;

        peer.on('open', () => {
          const conn = peer.connect(PEER_PREFIX + cleanCode, { reliable: true });
          this.hostConnection = conn;

          conn.on('open', () => {
            conn.send({ type: 'JOIN_REQUEST', player: guestPlayer });
          });

          conn.on('data', (data) => {
            const msg = data as P2PMessage;
            if (msg.type === 'JOIN_REJECTED' && !settled) {
              settled = true;
              cleanup();
              reject(new Error(msg.reason));
              return;
            }
            this.handleIncomingMessage(msg, conn);
          });
        });

        peer.on('error', () => {
          if (!settled && !localRoom) {
            settled = true;
            cleanup();
            reject(new Error(getP2PErrors().connFailed));
          }
        });
      } catch {
        // ignore
      }

      // 4.5 saniye timeout
      setTimeout(() => {
        if (!settled) {
          settled = true;
          cleanup();
          reject(new Error(getP2PErrors().notFound));
        }
      }, 4500);
    });
  }

  public toggleBotAtSeat(code: string, seat: number) {
    const room = this.getStoredRoom(code);
    if (!room || seat === 0) return;

    const existing = room.players.find((p) => p.seat === seat);
    if (existing && !existing.is_bot) return; // İnsan oyuncuyu çıkarma

    if (existing && existing.is_bot) {
      // Botu kaldır (Koltuk boşalsın)
      room.players = room.players.filter((p) => p.seat !== seat);
    } else {
      // Koltuğa rastgele yerelleştirilmiş bot ekle
      const activeLang = useLangStore.getState().lang;
      const usedNames = room.players.map((p) => p.nickname);
      const [pickedName] = pickRandomBotNames(activeLang, 1, usedNames);
      const seatMeta = BOT_SEATS.find((b) => b.seat === seat) || {
        seat,
        avatar: '♣',
      };
      room.players.push({
        id: `bot-${seat}`,
        nickname: pickedName || `Bot ${seat}`,
        avatar: seatMeta.avatar,
        seat,
        is_ready: true,
        is_online: true,
        is_bot: true,
      });
      room.players.sort((a, b) => a.seat - b.seat);
    }

    this.notifyRoomListeners(room);
    this.broadcastMessage({ type: 'ROOM_STATE_SYNC', room });
  }

  public togglePlayerReady(code: string, playerId: string) {
    if (this.isHost) {
      this.handleIncomingMessage({ type: 'TOGGLE_READY', playerId });
    } else {
      this.broadcastMessage({ type: 'TOGGLE_READY', playerId });
    }
  }

  public startRoomGame(code: string, initialGameState: SyncedGameState) {
    const room = this.getStoredRoom(code);
    if (!room) return;

    // Boş kalan koltuk varsa 4 kişiye tamamlamak için rastgele bot ekle
    const activeLang = useLangStore.getState().lang;
    for (const b of BOT_SEATS) {
      if (!room.players.some((p) => p.seat === b.seat)) {
        const usedNames = room.players.map((p) => p.nickname);
        const [pickedName] = pickRandomBotNames(activeLang, 1, usedNames);
        room.players.push({
          id: `bot-${b.seat}`,
          nickname: pickedName || `Bot ${b.seat}`,
          avatar: b.avatar,
          seat: b.seat,
          is_ready: true,
          is_online: true,
          is_bot: true,
        });
      }
    }
    room.players.sort((a, b) => a.seat - b.seat);
    room.status = 'playing';
    room.initialGameState = initialGameState;

    this.notifyRoomListeners(room);
    this.broadcastMessage({
      type: 'GAME_START_SYNC',
      room,
      gameState: initialGameState,
    });
  }

  public sendGameAction(code: string, event: GameEvent, fromSeat: number) {
    this.setupBroadcastChannel(code);
    this.broadcastMessage({
      type: 'GAME_ACTION',
      payload: { ...event, fromSeat },
    });
  }

  public syncFullGameState(code: string, gameState: SyncedGameState) {
    this.setupBroadcastChannel(code);
    const room = this.getStoredRoom(code);
    if (room) {
      room.initialGameState = gameState;
      this.saveStoredRoom(room);
    }
    this.broadcastMessage({
      type: 'FULL_GAME_STATE_SYNC',
      gameState,
    });
  }

  public connectToRoomChannel(code: string, isHost: boolean) {
    const cleanCode = code.toUpperCase();
    this.isHost = isHost;
    this.setupBroadcastChannel(cleanCode);
    if (isHost && !this.peer) {
      this.initHostPeer(cleanCode);
    }
  }

  public onRoomUpdate(cb: (room: RoomData) => void) {
    this.roomListeners.add(cb);
    return () => {
      this.roomListeners.delete(cb);
    };
  }

  public onGameAction(cb: (event: GameEvent & { fromSeat: number }) => void) {
    this.gameActionListeners.add(cb);
    return () => {
      this.gameActionListeners.delete(cb);
    };
  }

  public onFullGameState(cb: (gameState: SyncedGameState) => void) {
    this.fullStateListeners.add(cb);
    return () => {
      this.fullStateListeners.delete(cb);
    };
  }
}

export const p2pRoomManager = new P2PRoomManager();
