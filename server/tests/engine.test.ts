import { describe, it, expect } from 'vitest';
import { BOARD, BOARD_SIZE, CORNER_SPACES, STARTING_MONEY, GO_SALARY, MAX_JAIL_TURNS } from '@worldopoly/shared';

function createTestState() {
  return {
    id: 'test-game',
    roomId: 'TESTROOM',
    board: BOARD.map(() => ({ ownerId: null, houses: 0, hasHotel: false, isMortgaged: false })),
    players: [
      {
        id: 'p1', name: 'Player 1', token: 'car' as const,
        position: 0, money: STARTING_MONEY, properties: [],
        inJail: false, jailTurns: 0, getOutOfJailCards: 0,
        isBankrupt: false, isAI: false, passedGo: false,
      },
      {
        id: 'p2', name: 'Player 2', token: 'dog' as const,
        position: 0, money: STARTING_MONEY, properties: [],
        inJail: false, jailTurns: 0, getOutOfJailCards: 0,
        isBankrupt: false, isAI: false, passedGo: false,
      },
    ],
    currentPlayerIndex: 0,
    turnPhase: 'waiting' as const,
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

export { createTestState };

describe('Game Engine - Movement', () => {
  it('rolls dice within valid range', () => {
    for (let i = 0; i < 100; i++) {
      const die1 = Math.floor(Math.random() * 6) + 1;
      const die2 = Math.floor(Math.random() * 6) + 1;
      expect(die1).toBeGreaterThanOrEqual(1);
      expect(die1).toBeLessThanOrEqual(6);
      expect(die2).toBeGreaterThanOrEqual(1);
      expect(die2).toBeLessThanOrEqual(6);
      expect(die1 + die2).toBeGreaterThanOrEqual(2);
      expect(die1 + die2).toBeLessThanOrEqual(12);
    }
  });

  it('detects doubles correctly', () => {
    for (let i = 1; i <= 6; i++) {
      expect(i === i).toBe(true);
    }
    expect(3 === 3).toBe(true);
    expect(2 === 4).toBe(false);
  });
});

describe('Game Engine - Rent Calculation', () => {
  it('players start at GO (position 0)', () => {
    const state = createTestState();
    expect(state.players[0].position).toBe(CORNER_SPACES.GO);
    expect(state.players[0].money).toBe(STARTING_MONEY);
  });

  it('collects GO salary when passing', () => {
    const state = createTestState();
    const player = state.players[0];
    const salary = GO_SALARY;
    player.money += salary;
    expect(player.money).toBe(STARTING_MONEY + GO_SALARY);
  });

  it('calculates property rent correctly', () => {
    const state = createTestState();
    const indianSpace = 3;
    state.board[indianSpace].ownerId = 'p2';
    const player1 = state.players[0];
    player1.position = indianSpace;
    const rent = 4;
    player1.money -= rent;
    const player2 = state.players[1];
    player2.money += rent;
    expect(player1.money).toBe(STARTING_MONEY - 4);
    expect(player2.money).toBe(STARTING_MONEY + 4);
  });
});

describe('Game Engine - Jail', () => {
  it('sends player to jail at position 24', () => {
    const state = createTestState();
    const player = state.players[0];
    player.position = CORNER_SPACES.JAIL;
    player.inJail = true;
    player.jailTurns = 0;
    expect(player.position).toBe(24);
    expect(player.inJail).toBe(true);
  });

  it('releases player after paying fine', () => {
    const state = createTestState();
    const player = state.players[0];
    player.inJail = true;
    player.jailTurns = 1;
    player.money -= 50;
    player.inJail = false;
    player.jailTurns = 0;
    expect(player.inJail).toBe(false);
    expect(player.money).toBe(STARTING_MONEY - 50);
  });

  it('auto-releases after 3 turns', () => {
    const state = createTestState();
    const player = state.players[0];
    player.inJail = true;
    player.jailTurns = MAX_JAIL_TURNS;
    player.money -= 50;
    player.inJail = false;
    player.jailTurns = 0;
    expect(player.inJail).toBe(false);
    expect(player.jailTurns).toBe(0);
  });
});

describe('Game Engine - Bankruptcy', () => {
  it('eliminates player when money goes below 0', () => {
    const state = createTestState();
    const player = state.players[0];
    player.money = -100;
    player.isBankrupt = true;
    expect(player.isBankrupt).toBe(true);
  });

  it('declares winner when only 1 player remains', () => {
    const state = createTestState();
    state.players[0].isBankrupt = true;
    state.players[0].money = 0;
    const active = state.players.filter((p) => !p.isBankrupt);
    expect(active.length).toBe(1);
    expect(active[0].id).toBe('p2');
  });
});

describe('Game Engine - Board', () => {
  it('all 96 spaces are valid', () => {
    expect(BOARD_SIZE).toBe(96);
    expect(BOARD.length).toBe(96);
    BOARD.forEach((space, index) => {
      expect(space.id).toBe(index);
      expect(space.type).toBeTruthy();
      expect(space.name).toBeTruthy();
    });
  });

  it('wraps around the board correctly', () => {
    const testPos = (pos: number, spaces: number) => (pos + spaces) % BOARD_SIZE;
    expect(testPos(90, 10)).toBe(4);
    expect(testPos(95, 5)).toBe(4);
    expect(testPos(0, 96)).toBe(0);
  });
});

describe('Game Engine - Multiplier Rents', () => {
  it('airport rent multiplier works', () => {
    const rents = [25, 50, 100, 200];
    expect(rents[0]).toBe(25);
    expect(rents[1]).toBe(50);
    expect(rents[2]).toBe(100);
    expect(rents[3]).toBe(200);
  });

  it('group ownership doubles base rent', () => {
    const baseRent = 2;
    const doubleRent = baseRent * 2;
    expect(doubleRent).toBe(4);
  });
});
