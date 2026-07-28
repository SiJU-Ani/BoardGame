import { Token } from './board';

export interface Player {
  id: string;
  name: string;
  token: Token;
  position: number;
  money: number;
  properties: number[];
  inJail: boolean;
  jailTurns: number;
  getOutOfJailCards: number;
  isBankrupt: boolean;
  isAI: boolean;
  passedGo: boolean;
}

export interface PlayerSummary {
  id: string;
  name: string;
  token: Token;
  money: number;
  propertyCount: number;
  isBankrupt: boolean;
  isAI: boolean;
}
