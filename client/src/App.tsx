import { useState, useEffect } from 'react';
import { useSocket } from './hooks/useSocket';
import { useSocketStore } from './stores/socketStore';
import { useLobbyStore } from './stores/lobbyStore';
import { useUIStore } from './stores/uiStore';
import { useGameStore } from './stores/gameStore';
import CreateRoom from './components/lobby/CreateRoom';
import JoinRoom from './components/lobby/JoinRoom';
import RoomLobby from './components/lobby/RoomLobby';

export default function App() {
  const { screen, setScreen } = useUIStore();
  const { isConnected, isReconnecting } = useSocketStore();
  const { roomCode, gameStarted } = useLobbyStore();
  const { gameState } = useGameStore();
  const { emit } = useSocket();
  const [playerName, setPlayerName] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('worldopoly-session');
    if (saved) {
      try {
        const session = JSON.parse(saved);
        emit('room:reconnect', session);
      } catch {
        localStorage.removeItem('worldopoly-session');
      }
    }
  }, []);

  useEffect(() => {
    if (roomCode && !gameStarted && screen !== 'lobby') {
      setScreen('lobby');
    }
  }, [roomCode, gameStarted, screen]);

  useEffect(() => {
    if (gameStarted || gameState?.isStarted) {
      setScreen('game');
    }
  }, [gameStarted, gameState]);

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        {/* Connection status */}
        {isReconnecting && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-accent-red/20 border border-accent-red/50 text-accent-red px-4 py-2 rounded-lg z-50 animate-pulse">
            Reconnecting...
          </div>
        )}

        {/* Home Screen */}
        {screen === 'home' && (
          <div className="text-center space-y-8">
            <div>
              <h1 className="text-6xl font-bold text-gradient mb-2">Worldopoly</h1>
              <p className="text-gray-400 text-lg">The Global Property Trading Game</p>
            </div>

            <div className="space-y-4 max-w-md mx-auto">
              <input
                type="text"
                placeholder="Enter your name"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="input-field"
                maxLength={20}
              />

              <button
                className="btn-primary w-full text-lg"
                onClick={() => setScreen('create')}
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

              <button
                className="btn-secondary w-full text-lg"
                onClick={() => setScreen('join')}
                disabled={!playerName.trim()}
              >
                Join Room
              </button>
            </div>

            <div className="flex justify-center gap-6 text-sm text-gray-600">
              <span>Stage 3 of 8</span>
              <span>Multiplayer</span>
            </div>
          </div>
        )}

        {/* Create Room */}
        {screen === 'create' && (
          <CreateRoom onBack={() => setScreen('home')} playerName={playerName} />
        )}

        {/* Join Room */}
        {screen === 'join' && (
          <JoinRoom onBack={() => setScreen('home')} playerName={playerName} />
        )}

        {/* Lobby */}
        {screen === 'lobby' && (
          <RoomLobby playerName={playerName} />
        )}

        {/* Game (placeholder for Stage 6) */}
        {screen === 'game' && (
          <div className="text-center space-y-6">
            <h1 className="text-4xl font-bold text-gradient">Worldopoly</h1>
            <div className="card max-w-md mx-auto space-y-4">
              <p className="text-gray-400">Game in progress...</p>
              <p className="text-sm text-gray-500">
                Board rendering coming in Stage 5. Full UI in Stage 6.
              </p>
              <p className="text-xs text-gray-600">
                Room: {roomCode} | Players: {gameState?.players.length || 0} | Turn: {gameState?.turnNumber || 0}
              </p>
              <div className="flex gap-2 justify-center">
                <button onClick={() => emit('game:roll')} className="btn-primary">Roll Dice</button>
                <button onClick={() => emit('game:endTurn')} className="btn-secondary">End Turn</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
