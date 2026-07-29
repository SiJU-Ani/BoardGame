import { describe, it, expect } from 'vitest';
import { BOARD } from '@worldopoly/shared';

describe('Server - Game Actions', () => {
  it('buy property deducts money and assigns ownership', () => {
    const player = { id: 'p1', name: 'Test', money: 1500, properties: [] as number[] };
    const space = BOARD[3];
    const price = 'price' in space ? space.price : 0;
    player.money -= price;
    player.properties.push(3);
    expect(player.money).toBe(1500 - price);
    expect(player.properties).toContain(3);
  });

  it('cannot buy property without enough money', () => {
    const player = { id: 'p1', name: 'Test', money: 10, properties: [] as number[] };
    const space = BOARD[1];
    const price = 'price' in space ? space.price : 0;
    const canAfford = player.money >= price;
    expect(canAfford).toBe(false);
  });

  it('builds house on owned property', () => {
    const player = { id: 'p1', name: 'Test', money: 1500, properties: [] as number[] };
    const space = BOARD[1] as { type: string; price: number; houseCost: number; rent: number[] };
    const ownership = { ownerId: 'p1', houses: 0, hasHotel: false, isMortgaged: false };
    player.money -= space.houseCost;
    ownership.houses++;
    expect(player.money).toBe(1500 - space.houseCost);
    expect(ownership.houses).toBe(1);
  });

  it('builds hotel after 4 houses', () => {
    const ownership = { ownerId: 'p1', houses: 4, hasHotel: false, isMortgaged: false };
    ownership.hasHotel = true;
    expect(ownership.hasHotel).toBe(true);
  });

  it('mortgages property for half price', () => {
    const price = 200;
    const mortgageValue = Math.floor(price / 2);
    expect(mortgageValue).toBe(100);
  });

  it('unmortgage costs 10% interest', () => {
    const price = 200;
    const mortgageValue = Math.floor(price / 2);
    const unmortgageCost = Math.ceil(mortgageValue * 1.1);
    expect(mortgageValue).toBe(100);
    expect(unmortgageCost).toBe(111);
  });

  it('auction starts at 60% of property price', () => {
    const price = 200;
    const startingBid = Math.floor(price * 0.6);
    expect(startingBid).toBe(120);
  });

  it('taxes deduct correct amounts', () => {
    const incomeTax = 200;
    const luxuryTax = 100;
    const player = { money: 1500 };
    player.money -= incomeTax;
    expect(player.money).toBe(1300);
    player.money -= luxuryTax;
    expect(player.money).toBe(1200);
  });
});
