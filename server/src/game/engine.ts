import { v4 as uuidv4 } from 'uuid';
import type { GameState, Player, PropertyOwnership, RoomPlayer, TurnPhase, DiceResult } from '@worldopoly/shared';
import { BOARD, BOARD_SIZE, CORNER_SPACES, STARTING_MONEY, GO_SALARY, MAX_JAIL_TURNS } from '@worldopoly/shared';

export function createGameState(roomCode: string, players: RoomPlayer[]): GameState {
  const gamePlayers: Player[] = players.map((p, index) => ({
    id: p.id,
    name: p.name,
    token: p.token,
    position: CORNER_SPACES.GO,
    money: STARTING_MONEY,
    properties: [],
    inJail: false,
    jailTurns: 0,
    getOutOfJailCards: 0,
    isBankrupt: false,
    isAI: p.isAI,
    passedGo: false,
  }));

  const board: PropertyOwnership[] = BOARD.map(() => ({
    ownerId: null,
    houses: 0,
    hasHotel: false,
    isMortgaged: false,
  }));

  return {
    id: uuidv4(),
    roomId: roomCode,
    board,
    players: gamePlayers,
    currentPlayerIndex: 0,
    turnPhase: 'waiting',
    diceResult: null,
    doublesCount: 0,
    freeParkingPot: 0,
    auction: null,
    isStarted: true,
    isFinished: false,
    winnerId: null,
    turnNumber: 1,
    turnTimerEnd: null,
    isPaused: false,
  };
}

export function getCurrentPlayer(state: GameState): Player | undefined {
  return state.players[state.currentPlayerIndex];
}

export function getActivePlayers(state: GameState): Player[] {
  return state.players.filter((p) => !p.isBankrupt);
}

export function rollDice(): DiceResult {
  const die1 = (Math.floor(Math.random() * 6) + 1) as 1 | 2 | 3 | 4 | 5 | 6;
  const die2 = (Math.floor(Math.random() * 6) + 1) as 1 | 2 | 3 | 4 | 5 | 6;
  return {
    die1,
    die2,
    total: die1 + die2,
    isDoubles: die1 === die2,
  };
}

export function movePlayer(state: GameState, playerId: string, spaces: number): { passedGo: boolean; newPosition: number } {
  const player = state.players.find((p) => p.id === playerId);
  if (!player) throw new Error('Player not found');

  const oldPosition = player.position;
  let newPosition = (oldPosition + spaces) % BOARD_SIZE;
  const passedGo = oldPosition + spaces >= BOARD_SIZE;

  if (passedGo) {
    player.money += GO_SALARY;
  }

  player.position = newPosition;
  player.passedGo = passedGo;

  return { passedGo, newPosition };
}

export function calculateRent(state: GameState, spaceId: number): number {
  const space = BOARD[spaceId];
  if (!space) return 0;

  const ownership = state.board[spaceId];
  if (!ownership || !ownership.ownerId || ownership.isMortgaged) return 0;

  if (space.type === 'property' || space.type === 'premium') {
    if (ownership.hasHotel) return space.rent[5];
    if (ownership.houses > 0) return space.rent[ownership.houses];
    return space.rent[0];
  }

  if (space.type === 'airport') {
    const ownedAirports = state.board.filter(
      (o, i) => BOARD[i].type === 'airport' && o.ownerId === ownership.ownerId
    ).length;
    return [25, 50, 100, 200][ownedAirports - 1] || 25;
  }

  if (space.type === 'utility') {
    const ownedUtilities = state.board.filter(
      (o, i) => BOARD[i].type === 'utility' && o.ownerId === ownership.ownerId
    ).length;
    const diceTotal = state.diceResult?.total || 7;
    return ownedUtilities === 1 ? diceTotal * 4 : diceTotal * 10;
  }

  return 0;
}

export function isPropertyGroupOwned(state: GameState, group: string): boolean {
  const groupSpaces = state.board.filter((_, i) => {
    const space = BOARD[i];
    return (space.type === 'property' || space.type === 'premium') && space.group === group;
  });
  const owners = new Set(groupSpaces.map((o) => o.ownerId).filter(Boolean));
  return owners.size === 1 && groupSpaces.every((o) => o.ownerId !== null);
}

export function canBuildOnProperty(state: GameState, spaceId: number, playerId: string): boolean {
  const space = BOARD[spaceId];
  if (!space || (space.type !== 'property' && space.type !== 'premium')) return false;

  const ownership = state.board[spaceId];
  if (!ownership || ownership.ownerId !== playerId) return false;
  if (ownership.isMortgaged) return false;
  if (ownership.hasHotel) return false;
  if (ownership.houses >= 5) return false;

  if (!isPropertyGroupOwned(state, space.group)) return false;

  const player = state.players.find((p) => p.id === playerId);
  if (!player) return false;

  const cost = ownership.houses < 4 ? space.houseCost : space.hotelCost;
  return player.money >= cost;
}

export function countBuildings(state: GameState, playerId: string): { houses: number; hotels: number } {
  let houses = 0;
  let hotels = 0;
  state.board.forEach((o) => {
    if (o.ownerId === playerId) {
      if (o.hasHotel) hotels++;
      else houses += o.houses;
    }
  });
  return { houses, hotels };
}

export function mortgageProperty(state: GameState, spaceId: number): number | null {
  const ownership = state.board[spaceId];
  if (!ownership || !ownership.ownerId || ownership.isMortgaged) return null;
  if (ownership.houses > 0 || ownership.hasHotel) return null;

  const space = BOARD[spaceId];
  if (!space || (space.type !== 'property' && space.type !== 'premium' && space.type !== 'airport' && space.type !== 'utility')) return null;

  const mortgageValue = Math.floor((space as { price: number }).price / 2);
  ownership.isMortgaged = true;

  const player = { position: 0, money: 0 } as Player;
  const playerRef = getActivePlayers({ players: [{ id: ownership.ownerId } as Player] } as GameState)[0];

  return mortgageValue;
}

export function checkWinner(state: GameState): string | null {
  const active = getActivePlayers(state);
  if (active.length === 1) return active[0].id;
  if (active.length === 0) return null;
  return null;
}

export function eliminatePlayer(state: GameState, playerId: string): void {
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return;

  player.isBankrupt = true;

  state.board.forEach((o) => {
    if (o.ownerId === playerId) {
      o.ownerId = null;
      o.houses = 0;
      o.hasHotel = false;
      o.isMortgaged = false;
    }
  });

  state.freeParkingPot += player.money;
  player.money = 0;
}

export function nextTurn(state: GameState): void {
  state.diceResult = null;
  state.doublesCount = 0;
  state.auction = null;
  state.turnPhase = 'waiting';

  const activePlayers = getActivePlayers(state);
  if (activePlayers.length <= 1) {
    state.isFinished = true;
    state.winnerId = activePlayers[0]?.id || null;
    return;
  }

  let nextIndex = (state.currentPlayerIndex + 1) % state.players.length;
  let safety = 0;
  while (state.players[nextIndex].isBankrupt && safety < state.players.length) {
    nextIndex = (nextIndex + 1) % state.players.length;
    safety++;
  }

  state.currentPlayerIndex = nextIndex;
  state.turnNumber++;

  const currentPlayer = getCurrentPlayer(state);
  if (currentPlayer) {
    if (currentPlayer.inJail) {
      state.turnPhase = 'jail';
    } else {
      state.turnPhase = 'waiting';
    }
  }
}

export function processPassGo(state: GameState, playerId: string): void {
  const player = state.players.find((p) => p.id === playerId);
  if (player?.passedGo) {
    player.money += GO_SALARY;
    player.passedGo = false;
  }
}
