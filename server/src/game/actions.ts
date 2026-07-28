import type { GameState } from '@worldopoly/shared';
import { BOARD } from '@worldopoly/shared';
import { getCurrentPlayer, calculateRent, canBuildOnProperty, eliminatePlayer, checkWinner, nextTurn } from './engine.js';

export interface ActionResult {
  success: boolean;
  events: GameEvent[];
  error?: string;
}

export interface GameEvent {
  type: string;
  data: Record<string, unknown>;
}

export function buyProperty(state: GameState, spaceId: number): ActionResult {
  const player = getCurrentPlayer(state);
  if (!player || player.isBankrupt) return { success: false, events: [], error: 'Invalid player' };
  if (state.turnPhase !== 'buying') return { success: false, events: [], error: 'Not in buying phase' };

  const space = BOARD[spaceId];
  const ownership = state.board[spaceId];
  if (!space || !ownership) return { success: false, events: [], error: 'Invalid space' };
  if (ownership.ownerId) return { success: false, events: [], error: 'Already owned' };
  if (player.position !== spaceId) return { success: false, events: [], error: 'Not on this space' };

  const price = 'price' in space ? space.price : 0;
  if (player.money < price) return { success: false, events: [], error: 'Not enough money' };

  player.money -= price;
  ownership.ownerId = player.id;
  player.properties.push(spaceId);

  return {
    success: true,
    events: [{ type: 'property_bought', data: { playerId: player.id, spaceId, price } }],
  };
}

export function declineBuy(state: GameState): ActionResult {
  const player = getCurrentPlayer(state);
  if (!player) return { success: false, events: [], error: 'Invalid player' };
  if (state.turnPhase !== 'buying') return { success: false, events: [], error: 'Not in buying phase' };

  const space = BOARD[player.position];
  if (!space) return { success: false, events: [], error: 'Invalid space' };

  const buyable = space.type === 'property' || space.type === 'premium' || space.type === 'airport' || space.type === 'utility';
  if (!buyable) return { success: false, events: [], error: 'Not buyable' };

  const price = 'price' in space ? space.price : 100;
  state.turnPhase = 'auctioning';
  state.auction = {
    spaceId: player.position,
    currentBid: Math.floor(price * 0.6),
    currentBidder: null,
    bidders: state.players.filter((p) => !p.isBankrupt && p.id !== player.id).map((p) => p.id),
    timeLeft: 30,
  };

  return {
    success: true,
    events: [{ type: 'auction_started', data: { spaceId: player.position, startingBid: state.auction.currentBid } }],
  };
}

export function auctionBid(state: GameState, playerId: string, amount: number): ActionResult {
  if (!state.auction) return { success: false, events: [], error: 'No auction in progress' };
  if (amount <= state.auction.currentBid) return { success: false, events: [], error: 'Bid too low' };

  const player = state.players.find((p) => p.id === playerId);
  if (!player || player.isBankrupt) return { success: false, events: [], error: 'Invalid player' };
  if (player.money < amount) return { success: false, events: [], error: 'Not enough money' };
  if (!state.auction.bidders.includes(playerId)) return { success: false, events: [], error: 'Not a bidder' };

  state.auction.currentBid = amount;
  state.auction.currentBidder = playerId;

  return {
    success: true,
    events: [{ type: 'auction_bid', data: { playerId, amount } }],
  };
}

export function resolveAuction(state: GameState): ActionResult {
  if (!state.auction) return { success: false, events: [], error: 'No auction' };

  const spaceId = state.auction.spaceId;
  const ownership = state.board[spaceId];

  if (state.auction.currentBidder && ownership) {
    const winner = state.players.find((p) => p.id === state.auction!.currentBidder);
    if (winner && winner.money >= state.auction.currentBid) {
      winner.money -= state.auction.currentBid;
      ownership.ownerId = winner.id;
      winner.properties.push(spaceId);

      const result: ActionResult = {
        success: true,
        events: [{ type: 'auction_won', data: { playerId: winner.id, spaceId, price: state.auction.currentBid } }],
      };
      state.auction = null;
      state.turnPhase = 'ended';
      return result;
    }
  }

  const result: ActionResult = {
    success: true,
    events: [{ type: 'auction_no_sale', data: { spaceId } }],
  };
  state.auction = null;
  state.turnPhase = 'ended';
  return result;
}

export function buildHouse(state: GameState, spaceId: number): ActionResult {
  const player = getCurrentPlayer(state);
  if (!player) return { success: false, events: [], error: 'Invalid player' };

  const space = BOARD[spaceId];
  if (!space || (space.type !== 'property' && space.type !== 'premium')) {
    return { success: false, events: [], error: 'Not buildable' };
  }

  if (!canBuildOnProperty(state, spaceId, player.id)) {
    return { success: false, events: [], error: 'Cannot build here' };
  }

  const ownership = state.board[spaceId];
  const cost = ownership.houses < 4 ? space.houseCost : space.hotelCost;
  player.money -= cost;

  if (ownership.houses < 4) {
    ownership.houses++;
  } else {
    ownership.hasHotel = true;
  }

  return {
    success: true,
    events: [{ type: 'building_built', data: { playerId: player.id, spaceId, isHotel: ownership.hasHotel } }],
  };
}

export function mortgagePropertyAction(state: GameState, spaceId: number): ActionResult {
  const player = getCurrentPlayer(state);
  if (!player) return { success: false, events: [], error: 'Invalid player' };

  const ownership = state.board[spaceId];
  if (!ownership || ownership.ownerId !== player.id) return { success: false, events: [], error: 'Not your property' };
  if (ownership.isMortgaged) return { success: false, events: [], error: 'Already mortgaged' };
  if (ownership.houses > 0 || ownership.hasHotel) return { success: false, events: [], error: 'Sell buildings first' };

  const space = BOARD[spaceId];
  if (!space) return { success: false, events: [], error: 'Invalid space' };

  const price = 'price' in space ? space.price : 0;
  const mortgageValue = Math.floor(price / 2);

  ownership.isMortgaged = true;
  player.money += mortgageValue;

  return {
    success: true,
    events: [{ type: 'property_mortgaged', data: { playerId: player.id, spaceId, amount: mortgageValue } }],
  };
}

export function unmortgageProperty(state: GameState, spaceId: number): ActionResult {
  const player = getCurrentPlayer(state);
  if (!player) return { success: false, events: [], error: 'Invalid player' };

  const ownership = state.board[spaceId];
  if (!ownership || ownership.ownerId !== player.id) return { success: false, events: [], error: 'Not your property' };
  if (!ownership.isMortgaged) return { success: false, events: [], error: 'Not mortgaged' };

  const space = BOARD[spaceId];
  if (!space) return { success: false, events: [], error: 'Invalid space' };

  const price = 'price' in space ? space.price : 0;
  const unmortgageCost = Math.ceil((price / 2) * 1.1);

  if (player.money < unmortgageCost) return { success: false, events: [], error: 'Not enough money' };

  player.money -= unmortgageCost;
  ownership.isMortgaged = false;

  return {
    success: true,
    events: [{ type: 'property_unmortgaged', data: { playerId: player.id, spaceId, cost: unmortgageCost } }],
  };
}

export function payRent(state: GameState): ActionResult {
  const player = getCurrentPlayer(state);
  if (!player) return { success: false, events: [], error: 'Invalid player' };

  const space = BOARD[player.position];
  const ownership = state.board[player.position];
  if (!space || !ownership || !ownership.ownerId || ownership.ownerId === player.id) {
    state.turnPhase = 'ended';
    return { success: true, events: [] };
  }

  if (ownership.isMortgaged) {
    state.turnPhase = 'ended';
    return { success: true, events: [] };
  }

  const rent = calculateRent(state, player.position);
  if (rent === 0) {
    state.turnPhase = 'ended';
    return { success: true, events: [] };
  }

  if (player.money < rent) {
    const ownerId = ownership.ownerId;
    eliminatePlayer(state, player.id);
    const winner = checkWinner(state);
    if (winner) {
      state.isFinished = true;
      state.winnerId = winner;
    }
    return {
      success: true,
      events: [{ type: 'player_bankrupt', data: { playerId: player.id, owedTo: ownerId, amount: rent } }],
    };
  }

  player.money -= rent;
  const owner = state.players.find((p) => p.id === ownership.ownerId);
  if (owner) owner.money += rent;

  state.turnPhase = 'ended';

  return {
    success: true,
    events: [{ type: 'rent_paid', data: { playerId: player.id, ownerId: ownership.ownerId, amount: rent, spaceId: player.position } }],
  };
}

export function endTurn(state: GameState): ActionResult {
  if (state.diceResult?.isDoubles && state.doublesCount < 3) {
    state.turnPhase = 'waiting';
    return { success: true, events: [{ type: 'extra_turn', data: { playerId: getCurrentPlayer(state)?.id } }] };
  }

  nextTurn(state);

  const events: GameEvent[] = [{ type: 'turn_ended', data: { nextPlayerId: getCurrentPlayer(state)?.id } }];

  if (state.isFinished && state.winnerId) {
    events.push({ type: 'game_won', data: { winnerId: state.winnerId } });
  }

  return { success: true, events };
}
