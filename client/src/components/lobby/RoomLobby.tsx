import { useSocket } from '../../hooks/useSocket';
import { useLobbyStore } from '../../stores/lobbyStore';
import { useUIStore } from '../../stores/uiStore';
import PlayerList from './PlayerList';

interface Props {
  playerName: string;
}

export default function RoomLobby({ playerName }: Props) {
  const { emit } = useSocket();
  const { roomCode, roomState, playerId } = useLobbyStore();
  const { setScreen } = useUIStore();

  const isHost = roomState?.hostId === playerId;
  const players = roomState?.players || [];
  const allReady = players.length >= 2 && players.every((p) => p.isReady || p.isAI);

  const handleReady = () => emit('room:ready');
  const handleStart = () => emit('room:start');
  const handleAddBot = () => emit('room:addBot');
  const handleLeave = () => {
    emit('room:leave');
    setScreen('home');
  };

  return (
    <div className="card max-w-lg mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Game Lobby</h2>
        <div className="inline-flex items-center gap-2 bg-dark-600 px-4 py-2 rounded-lg">
          <span className="text-gray-400 text-sm">Room Code:</span>
          <span className="text-xl font-mono font-bold text-accent-gold tracking-widest">{roomCode}</span>
          <button
            onClick={() => navigator.clipboard.writeText(roomCode)}
            className="text-gray-400 hover:text-white transition-colors ml-2"
            title="Copy code"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </button>
        </div>
      </div>

      <PlayerList players={players} currentUserId={playerId} isHost={isHost} />

      <div className="flex flex-col gap-3">
        {isHost && (
          <>
            <button
              onClick={handleStart}
              disabled={!allReady}
              className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Start Game ({players.length} players)
            </button>
            <button
              onClick={handleAddBot}
              disabled={players.length >= (roomState?.maxPlayers || 8)}
              className="btn-secondary w-full disabled:opacity-50"
            >
              Add AI Bot
            </button>
          </>
        )}

        {!isHost && (
          <button onClick={handleReady} className="btn-primary w-full">
            Ready Up
          </button>
        )}

        <button onClick={handleLeave} className="btn-danger w-full">
          Leave Room
        </button>
      </div>

      <p className="text-center text-gray-500 text-sm">
        Share the room code with friends to play together!
      </p>
    </div>
  );
}
