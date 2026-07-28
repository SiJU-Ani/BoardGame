import type { RoomPlayer } from '@worldopoly/shared';
import { TOKEN_EMOJI } from '@worldopoly/shared';

interface Props {
  players: RoomPlayer[];
  currentUserId: string;
  isHost: boolean;
}

export default function PlayerList({ players, currentUserId, isHost }: Props) {
  return (
    <div className="space-y-2">
      {players.map((player) => (
        <div
          key={player.id}
          className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
            player.id === currentUserId
              ? 'bg-accent-blue/10 border border-accent-blue/30'
              : 'bg-dark-600 border border-transparent'
          }`}
        >
          <span className="text-2xl">{TOKEN_EMOJI[player.token]}</span>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold">{player.name}</span>
              {player.isHost && (
                <span className="badge bg-accent-gold/20 text-accent-gold">HOST</span>
              )}
              {player.isAI && (
                <span className="badge bg-accent-purple/20 text-accent-purple">BOT</span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-1">
              {player.isConnected ? (
                <span className="w-2 h-2 rounded-full bg-accent-green" />
              ) : (
                <span className="w-2 h-2 rounded-full bg-accent-red" />
              )}
              <span className={`text-xs ${player.isReady ? 'text-accent-green' : 'text-gray-500'}`}>
                {player.isReady ? 'Ready' : 'Not Ready'}
              </span>
            </div>
          </div>
          {isHost && !player.isHost && !player.isAI && (
            <button
              onClick={() => {/* kick handled by parent */}}
              className="text-xs text-accent-red hover:text-red-400 transition-colors"
            >
              Kick
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
