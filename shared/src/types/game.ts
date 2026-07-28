import { Player } from './player';
import { DiceResult, PropertyOwnership, AuctionState } from './board';

export interface GameState {
  id: string;
  roomId: string;
  board: PropertyOwnership[];
  players: Player[];
  currentPlayerIndex: number;
  turnPhase: TurnPhase;
  diceResult: DiceResult | null;
  doublesCount: number;
  freeParkingPot: number;
  auction: AuctionState | null;
  isStarted: boolean;
  isFinished: boolean;
  winnerId: string | null;
  turnNumber: number;
  turnTimerEnd: number | null;
  isPaused: boolean;
}

export type TurnPhase =
  | 'waiting'
  | 'rolling'
  | 'moved'
  | 'buying'
  | 'auctioning'
  | 'paying'
  | 'trading'
  | 'building'
  | 'jail'
  | 'shortcut'
  | 'card'
  | 'ended';

export interface GameEvent {
  type: string;
  playerId: string;
  data: Record<string, unknown>;
  timestamp: number;
}

export interface DiceRolledEvent extends GameEvent {
  type: 'dice_rolled';
  data: {
    dice: DiceResult;
    newPosition: number;
    passedGo: boolean;
  };
}

export interface PropertyBoughtEvent extends GameEvent {
  type: 'property_bought';
  data: {
    spaceId: number;
    price: number;
  };
}

export interface RentPaidEvent extends GameEvent {
  type: 'rent_paid';
  data: {
    fromId: string;
    toId: string;
    amount: number;
    spaceId: number;
  };
}

export interface PlayerBankruptEvent extends GameEvent {
  type: 'player_bankrupt';
  data: {
    winnerId: string | null;
  };
}

export interface GameWonEvent extends GameEvent {
  type: 'game_won';
  data: {
    winnerId: string;
  };
}

export type AnyGameEvent =
  | DiceRolledEvent
  | PropertyBoughtEvent
  | RentPaidEvent
  | PlayerBankruptEvent
  | GameWonEvent
  | GameEvent;
