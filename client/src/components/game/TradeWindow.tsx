import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BOARD } from '@worldopoly/shared';
import { TOKEN_EMOJI } from '@worldopoly/shared';
import type { Player } from '@worldopoly/shared';
import { useSocket } from '../../hooks/useSocket';
import { useLobbyStore } from '../../stores/lobbyStore';

interface Props {
  players: Player[];
  isOpen: boolean;
  onClose: () => void;
}

export function TradeWindow({ players, isOpen, onClose }: Props) {
  const { emit } = useSocket();
  const { playerId } = useLobbyStore();
  const [selectedPlayer, setSelectedPlayer] = useState<string>('');
  const [offerMoney, setOfferMoney] = useState(0);
  const [requestMoney, setRequestMoney] = useState(0);
  const [offerProperties, setOfferProperties] = useState<number[]>([]);
  const [requestProperties, setRequestProperties] = useState<number[]>([]);

  const currentPlayer = players.find((p) => p.id === playerId);
  const targetPlayer = players.find((p) => p.id === selectedPlayer);

  const otherPlayers = players.filter((p) => p.id !== playerId && !p.isBankrupt);

  const handleSend = () => {
    if (!selectedPlayer) return;
    emit('game:trade', {
      fromPlayerId: playerId,
      toPlayerId: selectedPlayer,
      offerMoney,
      offerProperties,
      requestMoney,
      requestProperties,
    });
    onClose();
  };

  const toggleOfferProperty = (id: number) => {
    setOfferProperties((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const toggleRequestProperty = (id: number) => {
    setRequestProperties((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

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
            className="relative w-[600px] max-h-[80vh] glass rounded-xl overflow-hidden"
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
          >
            <div className="p-4 border-b border-dark-600">
              <h2 className="text-xl font-bold text-gradient">Trade</h2>
            </div>

            <div className="p-4 space-y-4 overflow-y-auto max-h-[60vh]">
              {/* Select player */}
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Trade with</label>
                <div className="flex gap-2">
                  {otherPlayers.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPlayer(p.id)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
                        selectedPlayer === p.id
                          ? 'bg-accent-blue/20 border border-accent-blue'
                          : 'bg-dark-600 border border-transparent hover:border-gray-600'
                      }`}
                    >
                      <span>{TOKEN_EMOJI[p.token]}</span>
                      <span className="text-sm">{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {selectedPlayer && targetPlayer && (
                <div className="grid grid-cols-2 gap-4">
                  {/* You offer */}
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-accent-blue">You Offer</h3>
                    <div>
                      <label className="text-xs text-gray-400">Money</label>
                      <input
                        type="number"
                        value={offerMoney}
                        onChange={(e) => setOfferMoney(Math.max(0, Number(e.target.value)))}
                        max={currentPlayer?.money || 0}
                        className="input-field text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-400">Properties</label>
                      <div className="space-y-1 max-h-40 overflow-y-auto">
                        {currentPlayer?.properties.map((id) => (
                          <button
                            key={id}
                            onClick={() => toggleOfferProperty(id)}
                            className={`w-full flex items-center gap-2 p-2 rounded text-xs transition-all ${
                              offerProperties.includes(id)
                                ? 'bg-accent-blue/20 border border-accent-blue'
                                : 'bg-dark-600 border border-transparent'
                            }`}
                          >
                            <span style={{ color: BOARD[id]?.type === 'property' || BOARD[id]?.type === 'premium' ? (BOARD[id] as { color: string }).color : undefined }}>
                              {BOARD[id]?.name}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* You request */}
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-accent-gold">You Request</h3>
                    <div>
                      <label className="text-xs text-gray-400">Money</label>
                      <input
                        type="number"
                        value={requestMoney}
                        onChange={(e) => setRequestMoney(Math.max(0, Number(e.target.value)))}
                        max={targetPlayer?.money || 0}
                        className="input-field text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-400">Properties</label>
                      <div className="space-y-1 max-h-40 overflow-y-auto">
                        {targetPlayer?.properties.map((id) => (
                          <button
                            key={id}
                            onClick={() => toggleRequestProperty(id)}
                            className={`w-full flex items-center gap-2 p-2 rounded text-xs transition-all ${
                              requestProperties.includes(id)
                                ? 'bg-accent-gold/20 border border-accent-gold'
                                : 'bg-dark-600 border border-transparent'
                            }`}
                          >
                            <span style={{ color: BOARD[id]?.type === 'property' || BOARD[id]?.type === 'premium' ? (BOARD[id] as { color: string }).color : undefined }}>
                              {BOARD[id]?.name}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-dark-600 flex justify-end gap-2">
              <button onClick={onClose} className="btn-secondary">Cancel</button>
              <button
                onClick={handleSend}
                disabled={!selectedPlayer}
                className="btn-primary disabled:opacity-50"
              >
                Send Offer
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
