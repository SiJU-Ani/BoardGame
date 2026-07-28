import { Token, TradeOffer } from './board';
import { Player } from './player';
import { GameState } from './game';

export interface CreateRoomPayload {
  hostName: string;
  hostToken: Token;
  maxPlayers: number;
  turnTimeSeconds: number;
  enableBots: boolean;
}

export interface JoinRoomPayload {
  roomCode: string;
  playerName: string;
  playerToken: Token;
}

export interface ReconnectPayload {
  roomCode: string;
  playerId: string;
  sessionToken: string;
}

export interface RoomState {
  code: string;
  hostId: string;
  players: RoomPlayer[];
  maxPlayers: number;
  turnTimeSeconds: number;
  enableBots: boolean;
  isStarted: boolean;
  isPaused: boolean;
}

export interface RoomPlayer {
  id: string;
  name: string;
  token: Token;
  isReady: boolean;
  isHost: boolean;
  isAI: boolean;
  isConnected: boolean;
}

export interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  message: string;
  timestamp: number;
  isSystem: boolean;
}

export interface ServerToClientEvents {
  'room:state': (state: RoomState) => void;
  'room:created': (data: { roomCode: string; playerId: string; sessionToken: string }) => void;
  'room:joined': (data: { roomCode: string; playerId: string; sessionToken: string }) => void;
  'room:error': (data: { message: string }) => void;
  'game:state': (state: GameState) => void;
  'game:event': (event: GameEventPayload) => void;
  'game:started': () => void;
  'game:finished': (data: { winnerId: string }) => void;
  'game:timer': (data: { secondsLeft: number }) => void;
  'chat:message': (message: ChatMessage) => void;
  'trade:offer': (offer: TradeOffer) => void;
  'trade:response': (data: { accepted: boolean; tradeId: string }) => void;
}

export interface GameEventPayload {
  type: string;
  data: Record<string, unknown>;
  timestamp: number;
}

export interface ClientToServerEvents {
  'room:create': (payload: CreateRoomPayload) => void;
  'room:join': (payload: JoinRoomPayload) => void;
  'room:reconnect': (payload: ReconnectPayload) => void;
  'room:leave': () => void;
  'room:kick': (data: { playerId: string }) => void;
  'room:ready': () => void;
  'room:start': () => void;
  'room:addBot': () => void;
  'room:pause': () => void;
  'room:resume': () => void;
  'game:roll': () => void;
  'game:buy': (data: { spaceId: number }) => void;
  'game:declineBuy': () => void;
  'game:auctionBid': (data: { amount: number }) => void;
  'game:build': (data: { spaceId: number }) => void;
  'game:mortgage': (data: { spaceId: number }) => void;
  'game:unmortgage': (data: { spaceId: number }) => void;
  'game:trade': (offer: TradeOffer) => void;
  'game:tradeResponse': (data: { tradeId: string; accepted: boolean }) => void;
  'game:payRent': () => void;
  'game:useCard': () => void;
  'game:shortcut': (data: { takeShortcut: boolean }) => void;
  'game:endTurn': () => void;
  'chat:send': (data: { message: string }) => void;
}
