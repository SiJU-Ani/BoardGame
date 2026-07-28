import { useState } from 'react';
import Board from '../board/Board';
import { DiceRoller } from '../board/DiceRoller';
import { PropertyCard } from './PropertyCard';
import { TradeWindow } from './TradeWindow';
import { ChatPanel } from '../chat/ChatPanel';
import { NotificationContainer } from '../ui/Notification';
import { useGameStore } from '../../stores/gameStore';
import { useLobbyStore } from '../../stores/lobbyStore';
import { useUIStore } from '../../stores/uiStore';
import { useSocket } from '../../hooks/useSocket';
import { TOKEN_EMOJI } from '@worldopoly/shared';
import { BOARD } from '@worldopoly/shared';

export default function GameLayout() {
  const { gameState, timer } = useGameStore();
  const { playerId } = useLobbyStore();
  const { showTradeWindow, setShowTradeWindow, selectedSpace, setSelectedSpace, showPropertyCard, setShowPropertyCard } = useUIStore();
  const { emit } = useSocket();
  const [isRolling, setIsRolling] = useState(false);
  const [zoom, setZoom] = useState(0.55);

  if (!gameState) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-400">Loading game...</div>
      </div>
    );
  }

  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  const isMyTurn = currentPlayer?.id === playerId;
  const canRoll = isMyTurn && (gameState.turnPhase === 'waiting' || gameState.turnPhase === 'jail') && !gameState.isPaused;

  const handleRoll = () => {
    setIsRolling(true);
    emit('game:roll');
    setTimeout(() => setIsRolling(false), 1500);
  };

  const handleSpaceClick = (spaceId: number) => {
    setSelectedSpace(spaceId);
    setShowPropertyCard(true);
  };

  const ownerName = (ownerId: string | null) => {
    if (!ownerId) return undefined;
    return gameState?.players.find((p) => p.id === ownerId)?.name;
  };

  const die1 = gameState.diceResult?.die1 || 1;
  const die2 = gameState.diceResult?.die2 || 1;

  return (
    <div className="min-h-screen bg-dark-900 flex">
      {/* Left sidebar - Players */}
      <div className="w-64 bg-dark-800 border-r border-dark-600 p-4 flex flex-col">
        <h2 className="text-lg font-bold text-gradient mb-4">Players</h2>
        <div className="space-y-2 flex-1 overflow-y-auto">
          {gameState.players.map((player) => (
            <div
              key={player.id}
              className={`p-3 rounded-lg transition-all ${
                player.id === currentPlayer?.id
                  ? 'bg-accent-blue/15 border border-accent-blue/30'
                  : player.isBankrupt
                  ? 'bg-dark-700 opacity-50'
                  : 'bg-dark-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">{TOKEN_EMOJI[player.token]}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="font-semibold text-sm truncate">{player.name}</span>
                    {player.isAI && <span className="text-[10px] text-accent-purple">BOT</span>}
                    {player.id === playerId && <span className="text-[10px] text-accent-gold">YOU</span>}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-accent-green font-mono">${player.money}</span>
                    <span className="text-xs text-gray-500">{player.properties.length} props</span>
                    {player.inJail && <span className="text-[10px] text-accent-red">JAIL</span>}
                    {player.isBankrupt && <span className="text-[10px] text-gray-500">BANKRUPT</span>}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Turn info */}
        <div className="mt-4 pt-4 border-t border-dark-600">
          <div className="text-sm text-gray-400">
            Turn {gameState.turnNumber} • {currentPlayer?.name || 'Unknown'}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <div className="flex-1 h-2 bg-dark-600 rounded-full overflow-hidden">
              <div
                className="h-full bg-accent-blue transition-all duration-1000"
                style={{ width: `${(timer / 30) * 100}%` }}
              />
            </div>
            <span className="text-xs font-mono text-gray-400">{timer}s</span>
          </div>
        </div>
      </div>

      {/* Center - Board */}
      <div className="flex-1 flex items-center justify-center overflow-auto p-4 relative">
        <div
          className="origin-center"
          style={{ transform: `scale(${zoom})` }}
        >
          <Board
            players={gameState.players}
            currentUserId={playerId}
            boardState={gameState.board}
            onSpaceClick={handleSpaceClick}
          />
        </div>

        {/* Zoom controls */}
        <div className="absolute bottom-4 right-4 flex flex-col gap-2">
          <button
            onClick={() => setZoom((z) => Math.min(1.2, z + 0.1))}
            className="w-8 h-8 bg-dark-700 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-colors"
          >
            +
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(0.3, z - 0.1))}
            className="w-8 h-8 bg-dark-700 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-colors"
          >
            −
          </button>
        </div>
      </div>

      {/* Right sidebar - Actions & Dice */}
      <div className="w-72 bg-dark-800 border-l border-dark-600 p-4 flex flex-col">
        <h2 className="text-lg font-bold text-gradient mb-4">Actions</h2>

        {/* Dice */}
        <div className="flex justify-center mb-6">
          <DiceRoller
            die1={die1}
            die2={die2}
            isRolling={isRolling}
            onRoll={handleRoll}
            canRoll={canRoll}
          />
        </div>

        {/* Phase indicator */}
        <div className="text-center mb-4">
          <span className={`badge ${
            gameState.turnPhase === 'buying' ? 'bg-accent-green/20 text-accent-green' :
            gameState.turnPhase === 'paying' ? 'bg-accent-red/20 text-accent-red' :
            gameState.turnPhase === 'auctioning' ? 'bg-accent-gold/20 text-accent-gold' :
            'bg-dark-600 text-gray-400'
          }`}>
            {gameState.turnPhase.toUpperCase()}
          </span>
        </div>

        {/* Action buttons */}
        <div className="space-y-2 flex-1">
          {gameState.turnPhase === 'buying' && isMyTurn && (
            <>
              <button
                onClick={() => emit('game:buy', { spaceId: currentPlayer?.position || 0 })}
                className="btn-primary w-full"
              >
                Buy Property
              </button>
              <button
                onClick={() => emit('game:declineBuy')}
                className="btn-secondary w-full"
              >
                Decline (Auction)
              </button>
            </>
          )}

          {gameState.turnPhase === 'paying' && isMyTurn && (
            <button
              onClick={() => emit('game:payRent')}
              className="btn-danger w-full"
            >
              Pay Rent
            </button>
          )}

          {gameState.turnPhase === 'ended' && isMyTurn && (
            <div className="space-y-2">
              <button
                onClick={() => emit('game:endTurn')}
                className="btn-primary w-full"
              >
                End Turn
              </button>
              <button
                onClick={() => setShowTradeWindow(true)}
                className="btn-secondary w-full"
              >
                Trade
              </button>
            </div>
          )}

          {gameState.turnPhase === 'shortcut' && isMyTurn && (
            <div className="space-y-2">
              <button
                onClick={() => emit('game:shortcut', { takeShortcut: true })}
                className="btn-primary w-full"
              >
                Take Shortcut
              </button>
              <button
                onClick={() => emit('game:shortcut', { takeShortcut: false })}
                className="btn-secondary w-full"
              >
                Continue Normal
              </button>
            </div>
          )}

          {gameState.isPaused && (
            <div className="text-center text-accent-gold font-bold animate-pulse">
              GAME PAUSED
            </div>
          )}

          {gameState.isFinished && (
            <div className="text-center p-4 bg-accent-gold/10 rounded-lg border border-accent-gold/30">
              <span className="text-2xl">🏆</span>
              <div className="text-accent-gold font-bold mt-2">Game Over!</div>
              <div className="text-sm text-gray-400 mt-1">
                Winner: {gameState.players.find((p) => p.id === gameState.winnerId)?.name}
              </div>
            </div>
          )}
        </div>

        {/* Current space info */}
        {currentPlayer && (
          <div className="mt-4 pt-4 border-t border-dark-600">
            <div className="text-xs text-gray-500 mb-1">Current Position</div>
            <div className="text-sm font-semibold">
              {BOARD[currentPlayer.position]?.name || 'Unknown'}
            </div>
            {gameState.diceResult && (
              <div className="text-xs text-gray-500 mt-1">
                Rolled: {gameState.diceResult.die1} + {gameState.diceResult.die2} = {gameState.diceResult.total}
              </div>
            )}
          </div>
        )}

        {/* Mute button */}
        <div className="mt-4 pt-4 border-t border-dark-600">
          <button
            onClick={() => useUIStore.getState().toggleMute()}
            className="text-gray-500 hover:text-white transition-colors text-sm"
          >
            {useUIStore.getState().isMuted ? '🔇 Unmuted' : '🔊 Sound On'}
          </button>
        </div>
      </div>

      {/* Property Card Modal */}
      <PropertyCard
        spaceId={selectedSpace ?? 0}
        isOpen={showPropertyCard && selectedSpace !== null}
        onClose={() => setShowPropertyCard(false)}
        ownership={selectedSpace !== null ? gameState.board[selectedSpace] : undefined}
        ownerName={selectedSpace !== null ? ownerName(gameState.board[selectedSpace]?.ownerId) : undefined}
      />

      {/* Trade Window */}
      <TradeWindow
        players={gameState.players}
        isOpen={showTradeWindow}
        onClose={() => setShowTradeWindow(false)}
      />

      {/* Chat */}
      <ChatPanel />

      {/* Notifications */}
      <NotificationContainer />
    </div>
  );
}
