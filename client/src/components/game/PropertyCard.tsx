import { motion, AnimatePresence } from 'framer-motion';
import { BOARD } from '@worldopoly/shared';
import type { PropertySpace, AirportSpace, UtilitySpace } from '@worldopoly/shared';

interface Props {
  spaceId: number;
  isOpen: boolean;
  onClose: () => void;
  ownership?: { ownerId: string | null; houses: number; hasHotel: boolean; isMortgaged: boolean };
  ownerName?: string;
}

export function PropertyCard({ spaceId, isOpen, onClose, ownership, ownerName }: Props) {
  const space = BOARD[spaceId];
  if (!space) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            className="relative w-72 glass rounded-xl overflow-hidden"
            initial={{ scale: 0.8, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.8, y: 20 }}
          >
            {/* Header color bar */}
            <div className="h-3" style={{ backgroundColor: getColor(space) }} />

            <div className="p-4">
              {/* Title */}
              <div className="text-center mb-3">
                <div className="text-xl mb-1">{getIcon(space)}</div>
                <h3 className="text-lg font-bold">{space.name}</h3>
                {(space.type === 'property' || space.type === 'premium') && (
                  <span className="text-sm text-gray-400">
                    {space.countryFlag} {space.country}
                  </span>
                )}
                {space.type === 'premium' && (
                  <div className="text-accent-gold text-xs font-bold mt-1">★ PREMIUM PROPERTY ★</div>
                )}
              </div>

              {/* Price */}
              {'price' in space && (
                <div className="text-center mb-3 py-2 bg-dark-600 rounded-lg">
                  <span className="text-2xl font-bold text-accent-green">${space.price}</span>
                </div>
              )}

              {/* Rent table for properties */}
              {(space.type === 'property' || space.type === 'premium') && (
                <div className="space-y-1 mb-3">
                  <div className="text-xs text-gray-400 font-semibold uppercase">Rent Schedule</div>
                  <div className="grid grid-cols-2 gap-1 text-xs">
                    <div className="flex justify-between bg-dark-600 px-2 py-1 rounded">
                      <span className="text-gray-400">Base</span>
                      <span>${space.rent[0]}</span>
                    </div>
                    <div className="flex justify-between bg-dark-600 px-2 py-1 rounded">
                      <span className="text-gray-400">1 House</span>
                      <span>${space.rent[1]}</span>
                    </div>
                    <div className="flex justify-between bg-dark-600 px-2 py-1 rounded">
                      <span className="text-gray-400">2 Houses</span>
                      <span>${space.rent[2]}</span>
                    </div>
                    <div className="flex justify-between bg-dark-600 px-2 py-1 rounded">
                      <span className="text-gray-400">3 Houses</span>
                      <span>${space.rent[3]}</span>
                    </div>
                    <div className="flex justify-between bg-dark-600 px-2 py-1 rounded">
                      <span className="text-gray-400">4 Houses</span>
                      <span>${space.rent[4]}</span>
                    </div>
                    <div className="flex justify-between bg-dark-600 px-2 py-1 rounded">
                      <span className="text-gray-400">Hotel</span>
                      <span className="text-accent-gold">${space.rent[5]}</span>
                    </div>
                  </div>
                  <div className="flex justify-between text-xs bg-dark-600 px-2 py-1 rounded mt-1">
                    <span className="text-gray-400">House Cost</span>
                    <span>${space.houseCost}</span>
                  </div>
                </div>
              )}

              {/* Airport rent */}
              {space.type === 'airport' && (
                <div className="space-y-1 mb-3">
                  <div className="text-xs text-gray-400 font-semibold uppercase">Rent (by # owned)</div>
                  <div className="grid grid-cols-2 gap-1 text-xs">
                    {[1, 2, 3, 4].map((n, i) => (
                      <div key={n} className="flex justify-between bg-dark-600 px-2 py-1 rounded">
                        <span className="text-gray-400">{n} Airport{n > 1 ? 's' : ''}</span>
                        <span>${[25, 50, 100, 200][i]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Utility rent */}
              {space.type === 'utility' && (
                <div className="space-y-1 mb-3">
                  <div className="text-xs text-gray-400 font-semibold uppercase">Rent</div>
                  <div className="text-xs bg-dark-600 px-2 py-1 rounded">
                    <span className="text-gray-400">1 Utility: </span>
                    <span>4× dice roll</span>
                  </div>
                  <div className="text-xs bg-dark-600 px-2 py-1 rounded">
                    <span className="text-gray-400">2 Utilities: </span>
                    <span>10× dice roll</span>
                  </div>
                </div>
              )}

              {/* Ownership info */}
              {ownership?.ownerId && (
                <div className="text-center py-2 bg-dark-600 rounded-lg mb-3">
                  <div className="text-xs text-gray-400">Owned by</div>
                  <div className="font-semibold">{ownerName || 'Unknown'}</div>
                  {ownership.houses > 0 && (
                    <div className="text-xs text-accent-green mt-1">
                      {'🏠'.repeat(ownership.houses)} {ownership.houses} houses
                    </div>
                  )}
                  {ownership.hasHotel && (
                    <div className="text-xs text-accent-red mt-1">🏨 Hotel</div>
                  )}
                  {ownership.isMortgaged && (
                    <div className="text-xs text-gray-500 mt-1 line-through">Mortgaged</div>
                  )}
                </div>
              )}

              {/* Mortgage info */}
              {'price' in space && (
                <div className="text-xs text-gray-500 text-center">
                  Mortgage value: ${Math.floor(space.price / 2)}
                </div>
              )}
            </div>

            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-2 right-2 w-6 h-6 bg-dark-700 rounded-full flex items-center justify-center text-gray-400 hover:text-white transition-colors"
            >
              ×
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function getColor(space: { type: string; color?: string }): string {
  if ('color' in space && space.color) return space.color;
  const colors: Record<string, string> = {
    chance: '#7C3AED',
    communitychest: '#0369A1',
    worldevent: '#059669',
    tourism: '#0891B2',
    stockmarket: '#A16207',
    business: '#4338CA',
    incometax: '#374151',
    luxurytax: '#374151',
    shortcut: '#92400E',
    go: '#166534',
    jail: '#9A3412',
    freeparking: '#1E40AF',
    gotojail: '#991B1B',
  };
  return colors[space.type] || '#374151';
}

function getIcon(space: { type: string }): string {
  const icons: Record<string, string> = {
    property: '🏠',
    premium: '⭐',
    airport: '✈️',
    utility: '⚙️',
    chance: '❓',
    communitychest: '📦',
    worldevent: '🌍',
    tourism: '✈️',
    stockmarket: '📈',
    business: '💼',
    incometax: '💸',
    luxurytax: '💎',
    shortcut: '⚡',
    go: '🚀',
    jail: '🔒',
    freeparking: '🅿️',
    gotojail: '🚔',
  };
  return icons[space.type] || '🎲';
}
