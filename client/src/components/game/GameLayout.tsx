import { useState, useEffect, useCallback } from 'react';
import Board from '../board/Board';
import { DiceRoller } from '../board/DiceRoller';
import { PropertyCard } from './PropertyCard';
import { TradeWindow } from './TradeWindow';
import { ChatPanel } from '../chat/ChatPanel';
import { NotificationContainer } from '../ui/Notification';
import { Modal } from '../ui/Modal';
import { useGameStore } from '../../stores/gameStore';
import { useLobbyStore } from '../../stores/lobbyStore';
import { useUIStore } from '../../stores/uiStore';
import { useSocket } from '../../hooks/useSocket';
import { playSound, setMuted } from '../../audio/sound';
import { TOKEN_EMOJI } from '@worldopoly/shared';
import { BOARD, CORNER_SPACES } from '@worldopoly/shared';

export default function GameLayout() {
  const { gameState, timer } = useGameStore();
  const { playerId } = useLobbyStore();
  const {
    showTradeWindow, setShowTradeWindow,
    selectedSpace, setSelectedSpace,
    showPropertyCard, setShowPropertyCard,
    isMuted,
  } = useUIStore();
  const { emit } = useSocket();

  const [isRolling, setIsRolling] = useState(false);
  const [zoom, setZoom] = useState(0.55);
  const [showJailModal, setShowJailModal] = useState(false);
  const [showBankruptModal, setShowBankruptModal] = useState(false);
  const [showAuctionModal, setShowAuctionModal] = useState(false);
  const [bidAmount, setBidAmount] = useState(0);
  const [, setLastEvent] = useState<string>('');

  useEffect(() => {
    setMuted(isMuted);
  }, [isMuted]);

  useEffect(() => {
    if (!gameState) return;

    const prevPlayer = gameState.players[gameState.currentPlayerIndex];
    if (prevPlayer?.inJail && gameState.turnPhase === 'jail') {
      setShowJailModal(true);
    }

    if (gameState.turnPhase === 'auctioning') {
      setShowAuctionModal(true);
      if (gameState.auction) {
        setBidAmount(gameState.auction.currentBid + 10);
      }
    }

    // Check for bankruptcy
    const bankruptPlayer = gameState.players.find(
      (p) => p.isBankrupt && p.money <= 0
    );
    if (bankruptPlayer) {
      setShowBankruptModal(true);
      playSound('bankruptcy');
    }

  }, [gameState]);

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
    playSound('dice_roll');
    emit('game:roll');
    setTimeout(() => setIsRolling(false), 1500);
  };

  const handleBuy = useCallback(() => {
    playSound('buy_property');
    emit('game:buy', { spaceId: currentPlayer?.position || 0 });
  }, [emit, currentPlayer]);

  const handleDeclineBuy = useCallback(() => {
    emit('game:declineBuy');
  }, [emit]);

  const handlePayRent = useCallback(() => {
    playSound('pay_rent');
    emit('game:payRent');
  }, [emit]);

  const handleEndTurn = useCallback(() => {
    emit('game:endTurn');
  }, [emit]);

  const handleJailAction = useCallback((action: 'pay' | 'roll') => {
    setShowJailModal(false);
    if (action === 'pay') {
      emit('game:payRent');
    }
    emit('game:roll');
  }, [emit]);

  const handleAuctionBid = useCallback(() => {
    if (gameState.auction && bidAmount > (gameState.auction.currentBid || 0)) {
      playSound('auction_bid');
      emit('game:auctionBid', { amount: bidAmount });
    }
  }, [emit, gameState?.auction, bidAmount]);

  const handleAuctionPass = useCallback(() => {
    emit('game:auctionBid', { amount: 0 });
    setShowAuctionModal(false);
  }, [emit]);

  const handleSpaceClick = (spaceId: number) => {
    setSelectedSpace(spaceId);
    setShowPropertyCard(true);
  };

  const ownerName = (ownerId: string | null) => {
    if (!ownerId) return undefined;
    return gameState?.players.find((p) => p.id === ownerId)?.name;
  };

  return (
    <div className="min-h-screen bg-dark-900 flex flex-col lg:flex-row">
      {/* Top bar (mobile) */}
      <div className="lg:hidden bg-dark-800 p-3 flex items-center justify-between">
        <span className="text-sm text-gray-400">Turn {gameState.turnNumber}</span>
        <span className="text-sm font-semibold text-accent-blue">{currentPlayer?.name}</span>
        <div className="flex items-center gap-1">
          <div className="w-16 h-1.5 bg-dark-600 rounded-full overflow-hidden">
            <div className="h-full bg-accent-blue transition-all duration-1000" style={{ width: `${(timer / 30) * 100}%` }} />
          </div>
          <span className="text-xs font-mono text-gray-400">{timer}s</span>
        </div>
      </div>

      {/* Left sidebar - Players */}
      <div className="w-full lg:w-56 bg-dark-800 border-b lg:border-b-0 lg:border-r border-dark-600 p-3 lg:p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm lg:text-base font-bold text-gradient">Players</h2>
          <span className="text-xs text-gray-500">{gameState.players.filter((p) => !p.isBankrupt).length} alive</span>
        </div>
        <div className="flex lg:flex-col gap-1 lg:gap-2 overflow-x-auto lg:overflow-visible">
          {gameState.players.map((player) => (
            <div
              key={player.id}
              className={`flex-shrink-0 lg:w-full p-2 lg:p-3 rounded-lg transition-all ${
                player.id === currentPlayer?.id
                  ? 'bg-accent-blue/15 border border-accent-blue/30 ring-1 ring-accent-blue/50'
                  : player.isBankrupt
                  ? 'bg-dark-700 opacity-50'
                  : 'bg-dark-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">{TOKEN_EMOJI[player.token]}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="font-semibold text-xs lg:text-sm truncate">{player.name}</span>
                    {player.isAI && <span className="text-[10px] text-accent-purple">AI</span>}
                    {player.id === playerId && <span className="text-[10px] text-accent-gold">YOU</span>}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-accent-green font-mono">${player.money}</span>
                    {player.inJail && <span className="text-[10px] text-accent-red font-bold">JAIL</span>}
                    {player.isBankrupt && <span className="text-[10px] text-gray-500">BANKRUPT</span>}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Center - Board */}
      <div className="flex-1 flex items-center justify-center overflow-auto p-2 lg:p-4 relative min-h-[400px]">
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
        <div className="absolute bottom-4 right-4 flex gap-2 lg:flex-col">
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
          <button
            onClick={() => setZoom(0.55)}
            className="w-8 h-8 bg-dark-700 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-colors text-xs font-bold"
          >
            ↺
          </button>
        </div>
      </div>

      {/* Right sidebar - Actions & Dice */}
      <div className="w-full lg:w-64 bg-dark-800 border-t lg:border-t-0 lg:border-l border-dark-600 p-3 lg:p-4 flex flex-col lg:max-h-screen lg:overflow-y-auto">
        {/* Turn info */}
        <div className="hidden lg:flex items-center justify-between mb-4">
          <div>
            <span className="text-xs text-gray-500">Turn {gameState.turnNumber}</span>
            <div className="text-sm font-semibold">{currentPlayer?.name}</div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-16 h-1.5 bg-dark-600 rounded-full overflow-hidden">
              <div className="h-full bg-accent-blue transition-all duration-1000" style={{ width: `${(timer / 30) * 100}%` }} />
            </div>
            <span className="text-xs font-mono text-gray-400">{timer}s</span>
          </div>
        </div>

        {/* Dice */}
        <div className="flex justify-center mb-4">
          <DiceRoller
            die1={gameState.diceResult?.die1 || 1}
            die2={gameState.diceResult?.die2 || 1}
            isRolling={isRolling}
            onRoll={handleRoll}
            canRoll={canRoll}
          />
        </div>

        {/* Phase indicator */}
        <div className="text-center mb-3">
          <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full ${
            gameState.turnPhase === 'buying' ? 'bg-accent-green/20 text-accent-green' :
            gameState.turnPhase === 'paying' ? 'bg-accent-red/20 text-accent-red' :
            gameState.turnPhase === 'auctioning' ? 'bg-accent-gold/20 text-accent-gold' :
            gameState.turnPhase === 'jail' ? 'bg-orange-500/20 text-orange-400' :
            gameState.turnPhase === 'shortcut' ? 'bg-accent-purple/20 text-accent-purple' :
            'bg-dark-600 text-gray-400'
          }`}>
            {gameState.turnPhase === 'waiting' || gameState.turnPhase === 'rolling' ? 'Roll Dice' :
             gameState.turnPhase === 'moved' ? 'Landed' :
             gameState.turnPhase.toUpperCase()}
          </span>
        </div>

        {/* Action buttons */}
        <div className="space-y-2 flex-1">
          {gameState.turnPhase === 'buying' && isMyTurn && (
            <>
              <button onClick={handleBuy} className="btn-primary w-full text-sm">
                Buy ${'price' in BOARD[currentPlayer?.position ?? 0] ? (BOARD[currentPlayer?.position ?? 0] as { price: number }).price : '?'}
              </button>
              <button onClick={handleDeclineBuy} className="btn-secondary w-full text-sm">
                Decline (Auction)
              </button>
            </>
          )}

          {gameState.turnPhase === 'paying' && isMyTurn && (
            <button onClick={handlePayRent} className="btn-danger w-full text-sm animate-pulse">
              Pay Rent Now
            </button>
          )}

          {(gameState.turnPhase === 'ended' || gameState.turnPhase === 'moved') && isMyTurn && (
            <div className="space-y-2">
              <button onClick={handleEndTurn} className="btn-primary w-full text-sm">
                End Turn
              </button>
              <button onClick={() => setShowTradeWindow(true)} className="btn-secondary w-full text-sm">
                Trade Properties
              </button>
            </div>
          )}

          {gameState.turnPhase === 'shortcut' && isMyTurn && (
            <div className="space-y-2">
              <button onClick={() => emit('game:shortcut', { takeShortcut: true })} className="btn-primary w-full text-sm">
                Take Shortcut ⚡
              </button>
              <button onClick={() => emit('game:shortcut', { takeShortcut: false })} className="btn-secondary w-full text-sm">
                Continue Normally
              </button>
            </div>
          )}

          {gameState.isPaused && (
            <div className="text-center text-accent-gold font-bold animate-pulse py-4">
              ⏸ GAME PAUSED
            </div>
          )}

          {gameState.isFinished && (
            <div className="text-center p-4 bg-accent-gold/10 rounded-lg border border-accent-gold/30">
              <span className="text-3xl">🏆</span>
              <div className="text-accent-gold font-bold mt-2 text-lg">Game Over!</div>
              <div className="text-sm text-gray-400 mt-1">
                Winner: {gameState.players.find((p) => p.id === gameState.winnerId)?.name}
              </div>
            </div>
          )}
        </div>

        {/* Current space info */}
        {currentPlayer && (
          <div className="mt-3 pt-3 border-t border-dark-600">
            <div className="text-[10px] text-gray-500 uppercase font-semibold">Position</div>
            <div className="text-sm font-semibold truncate">
              {BOARD[currentPlayer.position]?.name}
            </div>
            {gameState.diceResult && (
              <div className="text-xs text-gray-500 mt-1">
                Roll: {gameState.diceResult.die1} + {gameState.diceResult.die2} = {gameState.diceResult.total}
                {gameState.diceResult.isDoubles && <span className="text-accent-gold ml-1">DOUBLES!</span>}
              </div>
            )}

            {/* Quick stats */}
            <div className="mt-2 grid grid-cols-2 gap-1 text-[10px]">
              <div className="bg-dark-600 p-1.5 rounded">
                <span className="text-gray-400">Properties: </span>
                <span>{currentPlayer.properties.length}</span>
              </div>
              <div className="bg-dark-600 p-1.5 rounded">
                <span className="text-gray-400">Money: </span>
                <span className="text-accent-green">${currentPlayer.money}</span>
              </div>
            </div>
          </div>
        )}

        {/* Sound toggle */}
        <div className="mt-3 pt-3 border-t border-dark-600">
          <button
            onClick={() => useUIStore.getState().toggleMute()}
            className="flex items-center gap-2 text-gray-500 hover:text-white transition-colors text-xs"
          >
            <span>{isMuted ? '🔇' : '🔊'}</span>
            <span>{isMuted ? 'Sound Off' : 'Sound On'}</span>
          </button>
        </div>
      </div>

      {/* Jail Modal */}
      <Modal isOpen={showJailModal} onClose={() => setShowJailModal(false)} title="You're in Jail!">
        <div className="text-center space-y-4 py-2">
          <span className="text-5xl">🔒</span>
          <p className="text-gray-300 text-sm">
            You are in jail. You can either pay $50 fine or try to roll doubles.
          </p>
          <div className="flex gap-2 justify-center">
            <button onClick={() => handleJailAction('pay')} className="btn-primary text-sm">
              Pay $50 Fine
            </button>
            <button onClick={() => handleJailAction('roll')} className="btn-secondary text-sm">
              Roll for Doubles
            </button>
          </div>
        </div>
      </Modal>

      {/* Bankruptcy Modal */}
      <Modal isOpen={showBankruptModal} onClose={() => setShowBankruptModal(false)} title="Bankrupt!">
        <div className="text-center space-y-4 py-2">
          <span className="text-5xl">💸</span>
          <p className="text-red-400 text-sm">
            You have run out of money and are now bankrupt.
          </p>
          <p className="text-gray-400 text-xs">
            Your properties will be returned to the bank.
          </p>
        </div>
      </Modal>

      {/* Auction Modal */}
      <Modal isOpen={showAuctionModal} onClose={() => {}} title="Property Auction">
        <div className="space-y-4 py-2">
          <p className="text-center text-sm text-gray-300">
            Bidding for: <strong>{BOARD[gameState.auction?.spaceId ?? 0]?.name}</strong>
          </p>
          {gameState.auction && (
            <div className="text-center">
              <span className="text-2xl font-bold text-accent-gold">${gameState.auction.currentBid}</span>
              <div className="text-xs text-gray-400 mt-1">
                Current bidder: {(() => {
                  const a = gameState.auction!;
                  return a.currentBidder
                    ? gameState.players.find((p) => p.id === a.currentBidder)?.name || 'Unknown'
                    : 'None';
                })()}
              </div>
            </div>
          )}
          <div className="flex items-center gap-2 justify-center">
            <input
              type="number"
              value={bidAmount}
              onChange={(e) => setBidAmount(Math.max(1, Number(e.target.value)))}
              className="input-field w-24 text-center"
              min={1}
            />
            <button onClick={handleAuctionBid} className="btn-primary text-sm" disabled={!bidAmount}>
              Bid
            </button>
            <button onClick={handleAuctionPass} className="btn-secondary text-sm">
              Pass
            </button>
          </div>
        </div>
      </Modal>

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
