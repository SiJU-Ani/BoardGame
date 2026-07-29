import { describe, it, expect } from 'vitest';
import { STARTING_MONEY, GO_SALARY, MAX_JAIL_TURNS, JAIL_FINE, INCOME_TAX_AMOUNT, AIRPORT_RENT } from '../src/constants/prices';

describe('Game Constants', () => {
  it('starting money is 1500', () => {
    expect(STARTING_MONEY).toBe(1500);
  });

  it('GO salary is 200', () => {
    expect(GO_SALARY).toBe(200);
  });

  it('max jail turns is 3', () => {
    expect(MAX_JAIL_TURNS).toBe(3);
  });

  it('jail fine is 50', () => {
    expect(JAIL_FINE).toBe(50);
  });

  it('income tax amount is 200', () => {
    expect(INCOME_TAX_AMOUNT).toBe(200);
  });

  it('airport rent has 4 tiers', () => {
    expect(AIRPORT_RENT.length).toBe(4);
    expect(AIRPORT_RENT).toEqual([25, 50, 100, 200]);
  });
});
