import { describe, it, expect } from 'vitest';
import { CHANCE_CARDS, COMMUNITY_CHEST_CARDS, WORLD_EVENT_CARDS } from '../src/constants/cards';

describe('Card Decks', () => {
  describe('Chance Cards', () => {
    it('has at least 10 cards', () => {
      expect(CHANCE_CARDS.length).toBeGreaterThanOrEqual(10);
    });

    it('all cards have valid actions', () => {
      CHANCE_CARDS.forEach((card) => {
        expect(card.id).toBeTruthy();
        expect(card.name).toBeTruthy();
        expect(card.description).toBeTruthy();
        expect(card.action).toBeDefined();
        expect(card.action.type).toBeTruthy();
      });
    });

    it('includes "Go to Jail" card', () => {
      const goToJail = CHANCE_CARDS.find(
        (c) => c.action.type === 'goToJail'
      );
      expect(goToJail).toBeDefined();
    });

    it('includes "Get out of Jail" card', () => {
      const getOut = CHANCE_CARDS.find(
        (c) => c.action.type === 'getOutOfJail'
      );
      expect(getOut).toBeDefined();
    });

    it('includes advance to GO card', () => {
      const advanceToGo = CHANCE_CARDS.find(
        (c) => c.action.type === 'moveTo' && c.action.space === 0
      );
      expect(advanceToGo).toBeDefined();
    });
  });

  describe('Community Chest Cards', () => {
    it('has at least 10 cards', () => {
      expect(COMMUNITY_CHEST_CARDS.length).toBeGreaterThanOrEqual(10);
    });

    it('all cards have valid actions', () => {
      COMMUNITY_CHEST_CARDS.forEach((card) => {
        expect(card.id).toBeTruthy();
        expect(card.name).toBeTruthy();
        expect(card.action).toBeDefined();
      });
    });

    it('includes "Go to Jail" card', () => {
      const goToJail = COMMUNITY_CHEST_CARDS.find(
        (c) => c.action.type === 'goToJail'
      );
      expect(goToJail).toBeDefined();
    });
  });

  describe('World Event Cards', () => {
    it('has at least 4 cards', () => {
      expect(WORLD_EVENT_CARDS.length).toBeGreaterThanOrEqual(4);
    });

    it('all cards have valid actions', () => {
      WORLD_EVENT_CARDS.forEach((card) => {
        expect(card.id).toBeTruthy();
        expect(card.name).toBeTruthy();
        expect(card.action).toBeDefined();
      });
    });

    it('includes collect and pay money actions', () => {
      const types = WORLD_EVENT_CARDS.map((c) => c.action.type);
      expect(types).toContain('collectMoney');
      expect(types).toContain('payMoney');
    });
  });

  describe('Card IDs', () => {
    it('all card IDs across decks are unique', () => {
      const allIds = [
        ...CHANCE_CARDS.map((c) => c.id),
        ...COMMUNITY_CHEST_CARDS.map((c) => c.id),
        ...WORLD_EVENT_CARDS.map((c) => c.id),
      ];
      const uniqueIds = new Set(allIds);
      expect(uniqueIds.size).toBe(allIds.length);
    });
  });
});
