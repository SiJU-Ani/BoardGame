import { useState } from 'react';
import type { Token } from '@worldopoly/shared';
import { ALL_TOKENS, TOKEN_EMOJI } from '@worldopoly/shared';
import { useSocket } from '../../hooks/useSocket';

interface Props {
  onBack: () => void;
  playerName: string;
}

export default function CreateRoom({ onBack, playerName }: Props) {
  const { emit } = useSocket();
  const [selectedToken, setSelectedToken] = useState<Token>('car');
  const [maxPlayers, setMaxPlayers] = useState(8);
  const [turnTime, setTurnTime] = useState(30);
  const [enableBots, setEnableBots] = useState(true);

  const handleCreate = () => {
    emit('room:create', {
      hostName: playerName,
      hostToken: selectedToken,
      maxPlayers,
      turnTimeSeconds: turnTime,
      enableBots,
    });
  };

  return (
    <div className="card max-w-lg mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="text-gray-400 hover:text-white transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h2 className="text-2xl font-bold">Create Room</h2>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-400 mb-2">Choose Your Token</label>
        <div className="grid grid-cols-4 gap-2">
          {ALL_TOKENS.map((token) => (
            <button
              key={token}
              onClick={() => setSelectedToken(token)}
              className={`p-3 rounded-lg text-2xl transition-all ${
                selectedToken === token
                  ? 'bg-accent-blue/20 border-2 border-accent-blue glow-blue'
                  : 'bg-dark-600 border-2 border-transparent hover:border-gray-600'
              }`}
              title={token}
            >
              {TOKEN_EMOJI[token]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">Max Players</label>
          <select
            value={maxPlayers}
            onChange={(e) => setMaxPlayers(Number(e.target.value))}
            className="input-field"
          >
            {[2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>{n} Players</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">Turn Timer</label>
          <select
            value={turnTime}
            onChange={(e) => setTurnTime(Number(e.target.value))}
            className="input-field"
          >
            {[15, 30, 45, 60, 90, 120].map((n) => (
              <option key={n} value={n}>{n}s</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="enableBots"
          checked={enableBots}
          onChange={(e) => setEnableBots(e.target.checked)}
          className="w-4 h-4 rounded bg-dark-600 border-gray-600 text-accent-blue focus:ring-accent-blue"
        />
        <label htmlFor="enableBots" className="text-sm text-gray-300">Allow AI bots</label>
      </div>

      <button onClick={handleCreate} className="btn-primary w-full text-lg">
        Create Room
      </button>
    </div>
  );
}
