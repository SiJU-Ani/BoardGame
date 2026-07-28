import type { GameState, Player, Token } from '@worldopoly/shared';
import { BOARD } from '@worldopoly/shared';

export function shouldBotBuyProperty(state: GameState, playerId: string): boolean {
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return false;

  const space = BOARD[player.position];
  if (!space || !('price' in space)) return false;

  const price = space.price;
  if (player.money < price) return false;
  if (player.money < price * 2) return false;

  return Math.random() > 0.25;
}

export function shouldBotBuild(state: GameState, playerId: string): { spaceId: number } | null {
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return null;

  for (const spaceId of player.properties) {
    const space = BOARD[spaceId];
    const ownership = state.board[spaceId];
    if (!space || !ownership) continue;
    if (space.type !== 'property' && space.type !== 'premium') continue;
    if (ownership.isMortgaged || ownership.hasHotel || ownership.houses >= 5) continue;

    const cost = ownership.houses < 4 ? space.houseCost : space.hotelCost;
    if (player.money >= cost * 2 && Math.random() > 0.3) {
      return { spaceId };
    }
  }
  return null;
}

export function shouldBotMortgage(state: GameState, playerId: string): { spaceId: number } | null {
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return null;
  if (player.money > 200) return null;

  for (const spaceId of player.properties) {
    const ownership = state.board[spaceId];
    const space = BOARD[spaceId];
    if (!ownership || !space) continue;
    if (ownership.isMortgaged || ownership.houses > 0 || ownership.hasHotel) continue;
    if (!('price' in space)) continue;

    return { spaceId };
  }
  return null;
}
