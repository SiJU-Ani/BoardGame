import { useState } from 'react';
import type { Token } from '@worldopoly/shared';
import { ALL_TOKENS, TOKEN_EMOJI } from '@worldopoly/shared';
import { useSocket } from '../../hooks/useSocket';

interface Props {
  onBack: () => void;
  playerName: string;
}

export default function JoinRoom({ onBack, playerName }: Props) {
  const { emit } = useSocket();
  const [roomCode, setRoomCode] = useState('');
  const [selectedToken, setSelectedToken] = useState<Token>('dog');

  const handleJoin = () => {
    if (!roomCode.trim()) return;
    emit('room:join', {
      roomCode: roomCode.toUpperCase(),
      playerName,
      playerToken: selectedToken,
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
        <h2 className="text-2xl font-bold">Join Room</h2>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-400 mb-2">Room Code</label>
        <input
          type="text"
          placeholder="Enter 6-digit code"
          value={roomCode}
          onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
          className="input-field text-center text-2xl tracking-[0.5em] uppercase font-mono"
          maxLength={6}
        />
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

      <button
        onClick={handleJoin}
        disabled={!roomCode.trim()}
        className="btn-primary w-full text-lg disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Join Game
      </button>
    </div>
  );
}
