export type CountryFlag = '🇮🇳' | '🇺🇸' | '🇬🇧' | '🇫🇷' | '🇩🇪' | '🇯🇵' | '🇨🇳';

export type PropertyGroup =
  | 'india-brown'
  | 'india-lightblue'
  | 'usa-pink'
  | 'usa-red'
  | 'uk-orange'
  | 'uk-yellow'
  | 'france-purple'
  | 'france-darkblue'
  | 'germany-green'
  | 'germany-darkgreen'
  | 'japan-darkpurple'
  | 'japan-gold'
  | 'china-teal'
  | 'china-lime'
  | 'premium'
  | 'airport'
  | 'utility';

export type SpaceType =
  | 'go'
  | 'property'
  | 'premium'
  | 'airport'
  | 'utility'
  | 'chance'
  | 'communitychest'
  | 'worldevent'
  | 'tourism'
  | 'stockmarket'
  | 'business'
  | 'shortcut'
  | 'incometax'
  | 'luxurytax'
  | 'jail'
  | 'freeparking'
  | 'gotojail';

export interface BaseSpace {
  id: number;
  name: string;
  type: SpaceType;
}

export interface PropertySpace extends BaseSpace {
  type: 'property' | 'premium';
  group: PropertyGroup;
  country: string;
  countryFlag: CountryFlag;
  price: number;
  rent: number[];
  houseCost: number;
  hotelCost: number;
  color: string;
}

export interface AirportSpace extends BaseSpace {
  type: 'airport';
  price: number;
  color: string;
}

export interface UtilitySpace extends BaseSpace {
  type: 'utility';
  price: number;
  color: string;
}

export interface SpecialSpace extends BaseSpace {
  type:
    | 'go'
    | 'chance'
    | 'communitychest'
    | 'worldevent'
    | 'tourism'
    | 'stockmarket'
    | 'business'
    | 'shortcut'
    | 'incometax'
    | 'luxurytax'
    | 'jail'
    | 'freeparking'
    | 'gotojail';
}

export interface ShortcutSpace extends BaseSpace {
  type: 'shortcut';
  shortcutType: 'airport' | 'sea' | 'express';
  fee: number;
  destination: number;
  requiresTransport?: boolean;
}

export type BoardSpace =
  | PropertySpace
  | AirportSpace
  | UtilitySpace
  | SpecialSpace
  | ShortcutSpace;

export type Token =
  | 'car'
  | 'dog'
  | 'hat'
  | 'ship'
  | 'boot'
  | 'cat'
  | 'wheelbarrow'
  | 'iron';

export const ALL_TOKENS: Token[] = [
  'car', 'dog', 'hat', 'ship', 'boot', 'cat', 'wheelbarrow', 'iron',
];

export const TOKEN_EMOJI: Record<Token, string> = {
  car: '🚗',
  dog: '🐕',
  hat: '🎩',
  ship: '🚢',
  boot: '👢',
  cat: '🐱',
  wheelbarrow: '🛒',
  iron: '🔧',
};

export type DiceValue = 1 | 2 | 3 | 4 | 5 | 6;

export interface DiceResult {
  die1: DiceValue;
  die2: DiceValue;
  total: number;
  isDoubles: boolean;
}

export interface PropertyOwnership {
  ownerId: string | null;
  houses: number;
  hasHotel: boolean;
  isMortgaged: boolean;
}

export interface TradeOffer {
  fromPlayerId: string;
  toPlayerId: string;
  offerMoney: number;
  offerProperties: number[];
  requestMoney: number;
  requestProperties: number[];
}

export interface AuctionState {
  spaceId: number;
  currentBid: number;
  currentBidder: string | null;
  bidders: string[];
  timeLeft: number;
}

export interface Card {
  id: string;
  name: string;
  description: string;
  action: CardAction;
}

export type CardAction =
  | { type: 'moveTo'; space: number }
  | { type: 'moveBack'; spaces: number }
  | { type: 'collectMoney'; amount: number; from: 'bank' | 'eachPlayer' }
  | { type: 'payMoney'; amount: number; to: 'bank' | 'eachPlayer' }
  | { type: 'getOutOfJail' }
  | { type: 'goToJail' }
  | { type: 'repair'; houseCost: number; hotelCost: number }
  | { type: 'advanceToNearestAirport' }
  | { type: 'dividend'; amount: number }
  | { type: 'worldEvent'; effect: string };

export const BOARD_SIZE = 96;

export const CORNER_SPACES = {
  GO: 0,
  JAIL: 24,
  FREE_PARKING: 48,
  GO_TO_JAIL: 72,
} as const;
