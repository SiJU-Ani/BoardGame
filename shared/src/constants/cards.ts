import { Card } from '../types/board';

export const CHANCE_CARDS: Card[] = [
  { id: 'chance-1', name: 'Advance to GO', description: 'Advance to GO. Collect $200.', action: { type: 'moveTo', space: 0 } },
  { id: 'chance-2', name: 'Advance to London', description: 'Advance to London. If you pass GO, collect $200.', action: { type: 'moveTo', space: 18 } },
  { id: 'chance-3', name: 'Advance to Tokyo', description: 'Advance to Tokyo. If you pass GO, collect $200.', action: { type: 'moveTo', space: 49 } },
  { id: 'chance-4', name: 'Advance to Beijing', description: 'Advance to Beijing. If you pass GO, collect $200.', action: { type: 'moveTo', space: 60 } },
  { id: 'chance-5', name: 'Advance to nearest Airport', description: 'Advance to the nearest Airport. Pay double rent if owned.', action: { type: 'advanceToNearestAirport' } },
  { id: 'chance-6', name: 'Bank pays dividend', description: 'Bank pays you dividend of $50.', action: { type: 'dividend', amount: 50 } },
  { id: 'chance-7', name: 'Go back 3 spaces', description: 'Go back 3 spaces.', action: { type: 'moveBack', spaces: 3 } },
  { id: 'chance-8', name: 'Go to Jail', description: 'Go directly to Jail. Do not pass GO.', action: { type: 'goToJail' } },
  { id: 'chance-9', name: 'Property repairs', description: 'Pay $25 per house and $100 per hotel.', action: { type: 'repair', houseCost: 25, hotelCost: 100 } },
  { id: 'chance-10', name: 'Pay poor tax', description: 'Pay poor tax of $15.', action: { type: 'payMoney', amount: 15, to: 'bank' } },
  { id: 'chance-11', name: 'Get out of Jail free', description: 'This card may be kept until needed.', action: { type: 'getOutOfJail' } },
  { id: 'chance-12', name: 'Trip to Delhi Airport', description: 'Take a trip to Delhi Intl Airport. If you pass GO, collect $200.', action: { type: 'moveTo', space: 9 } },
  { id: 'chance-13', name: 'World Event', description: 'A global event shakes the markets!', action: { type: 'worldEvent', effect: 'marketCrash' } },
  { id: 'chance-14', name: 'Elected chairman', description: 'You are elected Chairman. Pay each player $50.', action: { type: 'payMoney', amount: 50, to: 'eachPlayer' } },
];

export const COMMUNITY_CHEST_CARDS: Card[] = [
  { id: 'cc-1', name: 'Advance to GO', description: 'Advance to GO. Collect $200.', action: { type: 'moveTo', space: 0 } },
  { id: 'cc-2', name: 'Bank error', description: 'Bank error in your favor. Collect $200.', action: { type: 'collectMoney', amount: 200, from: 'bank' } },
  { id: 'cc-3', name: 'Doctor fee', description: 'Doctor fee. Pay $50.', action: { type: 'payMoney', amount: 50, to: 'bank' } },
  { id: 'cc-4', name: 'Sale of stock', description: 'Sale of stock. Collect $50.', action: { type: 'collectMoney', amount: 50, from: 'bank' } },
  { id: 'cc-5', name: 'Get out of Jail free', description: 'This card may be kept until needed.', action: { type: 'getOutOfJail' } },
  { id: 'cc-6', name: 'Go to Jail', description: 'Go directly to Jail. Do not pass GO.', action: { type: 'goToJail' } },
  { id: 'cc-7', name: 'Grand Opera Night', description: 'Grand Opera Night. Collect $50 from every player.', action: { type: 'collectMoney', amount: 50, from: 'eachPlayer' } },
  { id: 'cc-8', name: 'Holiday fund', description: 'Holiday fund matures. Collect $100.', action: { type: 'collectMoney', amount: 100, from: 'bank' } },
  { id: 'cc-9', name: 'Income tax refund', description: 'Income tax refund. Collect $20.', action: { type: 'collectMoney', amount: 20, from: 'bank' } },
  { id: 'cc-10', name: 'Birthday', description: 'It is your birthday. Collect $10 from every player.', action: { type: 'collectMoney', amount: 10, from: 'eachPlayer' } },
  { id: 'cc-11', name: 'Life insurance', description: 'Life insurance matures. Collect $100.', action: { type: 'collectMoney', amount: 100, from: 'bank' } },
  { id: 'cc-12', name: 'Hospital fee', description: 'Hospital fee. Pay $100.', action: { type: 'payMoney', amount: 100, to: 'bank' } },
  { id: 'cc-13', name: 'School fee', description: 'School fee. Pay $50.', action: { type: 'payMoney', amount: 50, to: 'bank' } },
  { id: 'cc-14', name: 'Property repairs', description: 'Pay $40 per house and $115 per hotel.', action: { type: 'repair', houseCost: 40, hotelCost: 115 } },
  { id: 'cc-15', name: 'World Event', description: 'A global event boosts tourism!', action: { type: 'worldEvent', effect: 'tourismBoom' } },
];

export const WORLD_EVENT_CARDS: Card[] = [
  { id: 'we-1', name: 'Market Boom', description: 'Global markets surge! Collect $100.', action: { type: 'collectMoney', amount: 100, from: 'bank' } },
  { id: 'we-2', name: 'Market Crash', description: 'Markets crash! Pay $75.', action: { type: 'payMoney', amount: 75, to: 'bank' } },
  { id: 'we-3', name: 'Tourism Boom', description: 'Tourism surge! Collect $150.', action: { type: 'collectMoney', amount: 150, from: 'bank' } },
  { id: 'we-4', name: 'Trade War', description: 'Trade tensions rise. Pay $50.', action: { type: 'payMoney', amount: 50, to: 'bank' } },
  { id: 'we-5', name: 'Pandemic', description: 'Global pandemic. All players pay $30.', action: { type: 'payMoney', amount: 30, to: 'eachPlayer' } },
  { id: 'we-6', name: 'Innovation', description: 'Tech breakthrough! Collect $200.', action: { type: 'collectMoney', amount: 200, from: 'bank' } },
  { id: 'we-7', name: 'Currency Fluctuation', description: 'Currency swings! Collect $75 or pay $25 (flip a coin).', action: { type: 'collectMoney', amount: 75, from: 'bank' } },
  { id: 'we-8', name: 'Natural Disaster', description: 'Natural disaster! Pay $100 for repairs.', action: { type: 'payMoney', amount: 100, to: 'bank' } },
];
