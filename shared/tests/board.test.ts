import { describe, it, expect } from 'vitest';
import { BOARD, CORNERS } from '../src/constants/board';
import { BOARD_SIZE, CORNER_SPACES } from '../src/types/board';
import type { BoardSpace, PropertySpace, AirportSpace } from '../src/types/board';

describe('Board Constants', () => {
  it('has exactly 96 spaces', () => {
    expect(BOARD.length).toBe(BOARD_SIZE);
    expect(BOARD_SIZE).toBe(96);
  });

  it('has correct corner spaces at expected positions', () => {
    expect(BOARD[0].name).toBe('GO');
    expect(BOARD[0].type).toBe('go');

    expect(BOARD[24].name).toBe('Jail');
    expect(BOARD[24].type).toBe('jail');

    expect(BOARD[48].name).toBe('Free Parking');
    expect(BOARD[48].type).toBe('freeparking');

    expect(BOARD[72].name).toBe('Go To Jail');
    expect(BOARD[72].type).toBe('gotojail');
  });

  it('has all countries represented', () => {
    const countries = new Set<string>();
    BOARD.forEach((space: BoardSpace) => {
      if (space.type === 'property' || space.type === 'premium') {
        countries.add((space as PropertySpace).country);
      }
    });
    expect(countries.has('India')).toBe(true);
    expect(countries.has('USA')).toBe(true);
    expect(countries.has('United Kingdom')).toBe(true);
    expect(countries.has('France')).toBe(true);
    expect(countries.has('Germany')).toBe(true);
    expect(countries.has('Japan')).toBe(true);
    expect(countries.has('China')).toBe(true);
    expect(countries.size).toBeGreaterThanOrEqual(7);
  });

  it('has all country flags', () => {
    const flags = new Set<string>();
    BOARD.forEach((space: BoardSpace) => {
      if (space.type === 'property' || space.type === 'premium') {
        flags.add((space as PropertySpace).countryFlag);
      }
    });
    expect(flags.has('🇮🇳')).toBe(true);
    expect(flags.has('🇺🇸')).toBe(true);
    expect(flags.has('🇬🇧')).toBe(true);
    expect(flags.has('🇫🇷')).toBe(true);
    expect(flags.has('🇩🇪')).toBe(true);
    expect(flags.has('🇯🇵')).toBe(true);
    expect(flags.has('🇨🇳')).toBe(true);
  });

  it('has 8 airports', () => {
    const airports = BOARD.filter((s: BoardSpace) => s.type === 'airport');
    expect(airports.length).toBe(8);
  });

  it('has 4 utilities', () => {
    const utilities = BOARD.filter((s: BoardSpace) => s.type === 'utility');
    expect(utilities.length).toBe(4);
  });

  it('has premium properties', () => {
    const premiums = BOARD.filter(
      (s: BoardSpace) => s.type === 'premium'
    );
    expect(premiums.length).toBeGreaterThanOrEqual(7);
    const names = premiums.map((s) => s.name);
    expect(names).toContain('Wall Street');
    expect(names).toContain('Silicon Valley');
    expect(names).toContain('GIFT City');
    expect(names).toContain('Canary Wharf');
  });

  it('has all special space types', () => {
    const types = BOARD.map((s: BoardSpace) => s.type);
    expect(types).toContain('chance');
    expect(types).toContain('communitychest');
    expect(types).toContain('worldevent');
    expect(types).toContain('tourism');
    expect(types).toContain('stockmarket');
    expect(types).toContain('business');
    expect(types).toContain('shortcut');
    expect(types).toContain('incometax');
    expect(types).toContain('luxurytax');
  });
});

describe('Property Data', () => {
  it('all properties have valid prices', () => {
    BOARD.forEach((space: BoardSpace) => {
      if ('price' in space) {
        expect(space.price).toBeGreaterThan(0);
        if (space.type === 'property' || space.type === 'premium') {
          expect((space as PropertySpace).rent).toBeDefined();
          expect((space as PropertySpace).rent.length).toBe(6);
        }
      }
    });
  });

  it('premium properties have higher prices', () => {
    const premiums = BOARD.filter((s: BoardSpace) => s.type === 'premium') as PropertySpace[];
    premiums.forEach((p) => {
      expect(p.price).toBeGreaterThanOrEqual(350);
    });
  });

  it('airports cost 200 each', () => {
    const airports = BOARD.filter((s: BoardSpace) => s.type === 'airport') as AirportSpace[];
    airports.forEach((a) => {
      expect(a.price).toBe(200);
    });
  });

  it('utilities cost 150 each', () => {
    const utilities = BOARD.filter((s: BoardSpace) => s.type === 'utility');
    utilities.forEach((u) => {
      expect(u.price).toBe(150);
    });
  });
});

describe('Sequential IDs', () => {
  it('has sequential space IDs from 0 to 95', () => {
    BOARD.forEach((space: BoardSpace, index: number) => {
      expect(space.id).toBe(index);
    });
  });
});

describe('Corner Space Constants', () => {
  it('CORNER_SPACES are correct', () => {
    expect(CORNER_SPACES.GO).toBe(0);
    expect(CORNER_SPACES.JAIL).toBe(24);
    expect(CORNER_SPACES.FREE_PARKING).toBe(48);
    expect(CORNER_SPACES.GO_TO_JAIL).toBe(72);
  });
});
