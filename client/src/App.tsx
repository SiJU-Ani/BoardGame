import { useState } from 'react';

export default function App() {
  const [screen, setScreen] = useState<'home' | 'lobby' | 'game'>('home');
  const [roomCode, setRoomCode] = useState('');
  const [playerName, setPlayerName] = useState('');

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center">
      <div className="text-center space-y-8">
        <div>
          <h1 className="text-6xl font-bold text-gradient mb-2">Worldopoly</h1>
          <p className="text-gray-400 text-lg">The Global Property Trading Game</p>
        </div>

        {screen === 'home' && (
          <div className="space-y-4 max-w-md mx-auto">
            <input
              type="text"
              placeholder="Enter your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className="input-field"
            />
            <button
              className="btn-primary w-full text-lg"
              onClick={() => setScreen('lobby')}
              disabled={!playerName.trim()}
            >
              Create Room
            </button>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-700" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-dark-900 text-gray-500">or join with code</span>
              </div>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Room code"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                className="input-field flex-1 text-center text-xl tracking-widest uppercase"
                maxLength={6}
              />
              <button
                className="btn-secondary px-8"
                onClick={() => setScreen('game')}
                disabled={!roomCode || !playerName.trim()}
              >
                Join
              </button>
            </div>
          </div>
        )}

        {screen === 'lobby' && (
          <div className="card max-w-md mx-auto space-y-4">
            <h2 className="text-2xl font-bold">Lobby</h2>
            <p className="text-gray-400">Room: {roomCode || 'XXXXXX'}</p>
            <p className="text-gray-500 text-sm">Multiplayer lobby coming in Stage 3...</p>
            <button className="btn-secondary" onClick={() => setScreen('home')}>
              Back
            </button>
          </div>
        )}

        {screen === 'game' && (
          <div className="card max-w-md mx-auto space-y-4">
            <h2 className="text-2xl font-bold">Game</h2>
            <p className="text-gray-400">Joining room {roomCode}...</p>
            <p className="text-gray-500 text-sm">Full game coming in Stage 6...</p>
            <button className="btn-secondary" onClick={() => setScreen('home')}>
              Back
            </button>
          </div>
        )}

        <div className="flex justify-center gap-6 text-sm text-gray-600">
          <span>Stage 1 of 8</span>
          <span>Project Setup</span>
        </div>
      </div>
    </div>
  );
}
