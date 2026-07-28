import {
  BoardSpace,
  PropertySpace,
  AirportSpace,
  UtilitySpace,
  ShortcutSpace,
  SpecialSpace,
  PropertyGroup,
  CountryFlag,
  BOARD_SIZE,
  CORNER_SPACES,
} from '../types/board';

const p = (
  id: number,
  name: string,
  group: PropertyGroup,
  country: string,
  countryFlag: CountryFlag,
  price: number,
  rent: number[],
  houseCost: number,
  hotelCost: number,
  color: string
): PropertySpace => ({
  id, name, type: 'property', group, country, countryFlag, price, rent, houseCost, hotelCost, color,
});

const premium = (
  id: number,
  name: string,
  country: string,
  countryFlag: CountryFlag,
  price: number,
  rent: number[],
  color: string
): PropertySpace => ({
  id, name, type: 'premium', group: 'premium', country, countryFlag, price, rent, houseCost: 0, hotelCost: 0, color,
});

const airport = (id: number, name: string): AirportSpace => ({
  id, name, type: 'airport', price: 200, color: '#374151',
});

const utility = (id: number, name: string): UtilitySpace => ({
  id, name, type: 'utility', price: 150, color: '#374151',
});

const shortcut = (id: number, name: string, shortcutType: 'airport' | 'sea' | 'express', fee: number, destination: number, requiresTransport?: boolean): ShortcutSpace => ({
  id, name, type: 'shortcut', shortcutType, fee, destination, requiresTransport,
});

const special = (id: number, name: string, type: SpecialSpace['type']): SpecialSpace => ({
  id, name, type,
});

export const BOARD: BoardSpace[] = [
  // ===== CORNER: GO =====
  special(0, 'GO', 'go'),

  // ===== INDIA (Brown group: Mumbai, Delhi) =====
  p(1, 'Mumbai', 'india-brown', 'India', '🇮🇳', 60, [2, 10, 30, 90, 160, 250], 50, 50, '#8B4513'),
  special(2, 'Chance', 'chance'),
  p(3, 'Delhi', 'india-brown', 'India', '🇮🇳', 60, [4, 20, 60, 180, 320, 450], 50, 50, '#8B4513'),

  // Utility
  utility(4, 'Electric Company'),

  // ===== INDIA (Light Blue group: Bengaluru, Hyderabad, Chennai) =====
  p(5, 'Bengaluru', 'india-lightblue', 'India', '🇮🇳', 100, [6, 30, 90, 270, 400, 550], 50, 50, '#87CEEB'),
  special(6, 'Community Chest', 'communitychest'),
  p(7, 'Hyderabad', 'india-lightblue', 'India', '🇮🇳', 100, [6, 30, 90, 270, 400, 550], 50, 50, '#87CEEB'),
  p(8, 'Chennai', 'india-lightblue', 'India', '🇮🇳', 120, [8, 40, 100, 300, 450, 600], 50, 50, '#87CEEB'),

  // Airport
  airport(9, 'Delhi Intl Airport'),

  // ===== USA (Pink group: New York, Los Angeles, Chicago) =====
  p(10, 'New York', 'usa-pink', 'USA', '🇺🇸', 140, [10, 50, 150, 450, 625, 750], 100, 100, '#FF69B4'),
  p(11, 'Los Angeles', 'usa-pink', 'USA', '🇺🇸', 140, [10, 50, 150, 450, 625, 750], 100, 100, '#FF69B4'),
  special(12, 'Chance', 'chance'),
  p(13, 'Chicago', 'usa-pink', 'USA', '🇺🇸', 160, [12, 60, 180, 500, 700, 900], 100, 100, '#FF69B4'),

  // ===== USA (Red group: Miami, San Francisco) =====
  p(14, 'Miami', 'usa-red', 'USA', '🇺🇸', 180, [14, 70, 200, 550, 750, 950], 100, 100, '#DC143C'),
  utility(15, 'Water Company'),
  p(16, 'San Francisco', 'usa-red', 'USA', '🇺🇸', 180, [14, 70, 200, 550, 750, 950], 100, 100, '#DC143C'),

  // Premium
  premium(17, 'Wall Street', 'USA', '🇺🇸', 400, [50, 200, 600, 1400, 1700, 2000], '#FFD700'),

  // ===== UK (Orange group: London, Manchester, Liverpool) =====
  p(18, 'London', 'uk-orange', 'United Kingdom', '🇬🇧', 200, [16, 80, 220, 600, 800, 1000], 150, 150, '#FF8C00'),
  airport(19, 'Heathrow Airport'),
  p(20, 'Manchester', 'uk-orange', 'United Kingdom', '🇬🇧', 220, [18, 90, 250, 700, 875, 1050], 150, 150, '#FF8C00'),
  p(21, 'Liverpool', 'uk-orange', 'United Kingdom', '🇬🇧', 220, [18, 90, 250, 700, 875, 1050], 150, 150, '#FF8C00'),
  special(22, 'World Event', 'worldevent'),
  p(23, 'Birmingham', 'uk-orange', 'United Kingdom', '🇬🇧', 240, [20, 100, 300, 750, 925, 1100], 150, 150, '#FF8C00'),

  // ===== CORNER: JAIL =====
  special(24, 'Jail', 'jail'),

  // ===== UK (Yellow group: Edinburgh, Canary Wharf) =====
  p(25, 'Edinburgh', 'uk-yellow', 'United Kingdom', '🇬🇧', 260, [22, 110, 330, 800, 975, 1150], 150, 150, '#FFD700'),
  special(26, 'Chance', 'chance'),
  p(27, 'Bristol', 'uk-yellow', 'United Kingdom', '🇬🇧', 260, [22, 110, 330, 800, 975, 1150], 150, 150, '#FFD700'),
  premium(28, 'Canary Wharf', 'United Kingdom', '🇬🇧', 380, [45, 180, 550, 1300, 1600, 1900], '#FFD700'),

  // ===== FRANCE (Purple group: Paris, Lyon, Marseille) =====
  p(29, 'Paris', 'france-purple', 'France', '🇫🇷', 280, [24, 120, 360, 850, 1025, 1200], 150, 150, '#800080'),
  airport(30, 'Charles de Gaulle Airport'),
  p(31, 'Lyon', 'france-purple', 'France', '🇫🇷', 280, [24, 120, 360, 850, 1025, 1200], 150, 150, '#800080'),
  special(32, 'Community Chest', 'communitychest'),
  p(33, 'Marseille', 'france-purple', 'France', '🇫🇷', 300, [26, 130, 390, 900, 1100, 1275], 150, 150, '#800080'),
  utility(34, 'Internet Provider'),

  // ===== FRANCE (Dark Blue group: Toulouse, Nice) =====
  p(35, 'Toulouse', 'france-darkblue', 'France', '🇫🇷', 320, [28, 150, 450, 1000, 1200, 1400], 200, 200, '#00008B'),
  p(36, 'Nice', 'france-darkblue', 'France', '🇫🇷', 320, [28, 150, 450, 1000, 1200, 1400], 200, 200, '#00008B'),
  special(37, 'Tourism Bonus', 'tourism'),
  premium(38, 'Pudong Financial District', 'China', '🇨🇳', 380, [45, 180, 550, 1300, 1600, 1900], '#00008B'),

  // ===== GERMANY (Green group: Berlin, Munich, Frankfurt) =====
  p(39, 'Berlin', 'germany-green', 'Germany', '🇩🇪', 340, [30, 160, 470, 1050, 1250, 1450], 200, 200, '#006400'),
  special(40, 'Business Investment', 'business'),
  p(41, 'Munich', 'germany-green', 'Germany', '🇩🇪', 340, [30, 160, 470, 1050, 1250, 1450], 200, 200, '#006400'),
  airport(42, 'Frankfurt Airport'),
  p(43, 'Hamburg', 'germany-green', 'Germany', '🇩🇪', 360, [32, 170, 500, 1100, 1300, 1500], 200, 200, '#006400'),
  special(44, 'Chance', 'chance'),
  p(45, 'Cologne', 'germany-green', 'Germany', '🇩🇪', 360, [32, 170, 500, 1100, 1300, 1500], 200, 200, '#006400'),
  utility(46, 'Renewable Energy'),
  premium(47, 'Frankfurt Financial Centre', 'Germany', '🇩🇪', 420, [50, 200, 600, 1400, 1700, 2000], '#00008B'),

  // ===== CORNER: FREE PARKING =====
  special(48, 'Free Parking', 'freeparking'),

  // ===== JAPAN (Dark Purple group: Tokyo, Osaka, Kyoto) =====
  p(49, 'Tokyo', 'japan-darkpurple', 'Japan', '🇯🇵', 350, [28, 140, 420, 950, 1150, 1350], 200, 200, '#4B0082'),
  p(50, 'Osaka', 'japan-darkpurple', 'Japan', '🇯🇵', 350, [28, 140, 420, 950, 1150, 1350], 200, 200, '#4B0082'),
  airport(51, 'Haneda Airport'),
  p(52, 'Kyoto', 'japan-darkpurple', 'Japan', '🇯🇵', 370, [30, 150, 450, 1000, 1200, 1400], 200, 200, '#4B0082'),
  special(53, 'World Event', 'worldevent'),
  p(54, 'Yokohama', 'japan-darkpurple', 'Japan', '🇯🇵', 370, [30, 150, 450, 1000, 1200, 1400], 200, 200, '#4B0082'),

  // ===== JAPAN (Gold group: Nagoya, Akihabara) =====
  p(55, 'Nagoya', 'japan-gold', 'Japan', '🇯🇵', 390, [32, 160, 480, 1050, 1250, 1450], 200, 200, '#DAA520'),
  special(56, 'Community Chest', 'communitychest'),
  p(57, 'Fukuoka', 'japan-gold', 'Japan', '🇯🇵', 390, [32, 160, 480, 1050, 1250, 1450], 200, 200, '#DAA520'),
  premium(58, 'Akihabara Business District', 'Japan', '🇯🇵', 420, [50, 200, 600, 1400, 1700, 2000], '#DAA520'),
  special(59, 'Income Tax', 'incometax'),

  // ===== CHINA (Teal group: Beijing, Shanghai, Shenzhen) =====
  p(60, 'Beijing', 'china-teal', 'China', '🇨🇳', 400, [35, 175, 500, 1100, 1300, 1500], 200, 200, '#008080'),
  airport(61, 'Beijing Capital Airport'),
  p(62, 'Shanghai', 'china-teal', 'China', '🇨🇳', 400, [35, 175, 500, 1100, 1300, 1500], 200, 200, '#008080'),
  p(63, 'Shenzhen', 'china-teal', 'China', '🇨🇳', 420, [38, 185, 550, 1200, 1400, 1600], 200, 200, '#008080'),
  special(64, 'Tourism Bonus', 'tourism'),
  p(65, 'Guangzhou', 'china-teal', 'China', '🇨🇳', 420, [38, 185, 550, 1200, 1400, 1600], 200, 200, '#008080'),

  // ===== CHINA (Lime group: Chengdu, GIFT City) =====
  p(66, 'Chengdu', 'china-lime', 'China', '🇨🇳', 440, [40, 200, 600, 1300, 1500, 1700], 200, 200, '#32CD32'),
  special(67, 'Stock Market', 'stockmarket'),
  p(68, 'Hangzhou', 'china-lime', 'China', '🇨🇳', 440, [40, 200, 600, 1300, 1500, 1700], 200, 200, '#32CD32'),
  special(69, 'Luxury Tax', 'luxurytax'),
  premium(70, 'GIFT City', 'India', '🇮🇳', 450, [55, 220, 660, 1500, 1800, 2100], '#32CD32'),
  shortcut(71, 'Sea Route', 'sea', 50, 85),

  // ===== CORNER: GO TO JAIL =====
  special(72, 'Go To Jail', 'gotojail'),

  // ===== SHORTCUTS & SPECIAL ZONE =====
  shortcut(73, 'Airport Shortcut', 'airport', 100, 88),
  special(74, 'World Event', 'worldevent'),
  special(75, 'Business Investment', 'business'),
  shortcut(76, 'Express Train', 'express', 75, 90, true),

  // ===== ADDITIONAL MIXED SPACES (connect back to GO) =====
  p(77, 'Wuhan', 'china-teal', 'China', '🇨🇳', 380, [35, 175, 500, 1100, 1300, 1500], 200, 200, '#008080'),
  special(78, 'Chance', 'chance'),
  p(79, 'Nanjing', 'china-lime', 'China', '🇨🇳', 400, [38, 185, 550, 1200, 1400, 1600], 200, 200, '#32CD32'),
  special(80, 'Community Chest', 'communitychest'),
  special(81, 'Stock Market', 'stockmarket'),
  airport(82, 'Shanghai Pudong Airport'),
  p(83, 'Dalian', 'china-teal', 'China', '🇨🇳', 360, [32, 160, 480, 1050, 1250, 1450], 200, 200, '#008080'),

  // Premium
  premium(84, 'Silicon Valley', 'USA', '🇺🇸', 450, [55, 220, 660, 1500, 1800, 2100], '#FFD700'),

  p(85, 'Surrey', 'uk-yellow', 'United Kingdom', '🇬🇧', 280, [24, 120, 360, 850, 1025, 1200], 150, 150, '#FFD700'),
  special(86, 'Business Investment', 'business'),
  p(87, 'Leeds', 'uk-yellow', 'United Kingdom', '🇬🇧', 280, [24, 120, 360, 850, 1025, 1200], 150, 150, '#FFD700'),

  // More airports
  airport(88, 'Narita Airport'),
  special(89, 'Tourism Bonus', 'tourism'),
  shortcut(90, 'Airport Shortcut', 'airport', 100, 8, true),

  // Final stretch
  special(91, 'Income Tax', 'incometax'),
  p(92, 'Saitama', 'japan-gold', 'Japan', '🇯🇵', 350, [28, 140, 420, 950, 1150, 1350], 200, 200, '#DAA520'),
  special(93, 'Community Chest', 'communitychest'),
  p(94, 'Kobe', 'japan-darkpurple', 'Japan', '🇯🇵', 350, [28, 140, 420, 950, 1150, 1350], 200, 200, '#4B0082'),
  special(95, 'Luxury Tax', 'luxurytax'),
];

if (BOARD.length !== BOARD_SIZE) {
  throw new Error(`Board has ${BOARD.length} spaces, expected ${BOARD_SIZE}`);
}

export const CORNERS = CORNER_SPACES;

export function getSpace(id: number): BoardSpace {
  return BOARD[id];
}

export function getPropertyGroupMembers(group: PropertyGroup): PropertySpace[] {
  return BOARD.filter(
    (s): s is PropertySpace => (s.type === 'property' || s.type === 'premium') && s.group === group
  );
}

export function getAirportSpaces(): AirportSpace[] {
  return BOARD.filter((s): s is AirportSpace => s.type === 'airport');
}

export function getUtilitySpaces(): UtilitySpace[] {
  return BOARD.filter((s): s is UtilitySpace => s.type === 'utility');
}
