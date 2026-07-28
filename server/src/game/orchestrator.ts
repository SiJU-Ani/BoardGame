import type { Server } from 'socket.io';
import type { GameState } from '@worldopoly/shared';
import { BOARD, BOARD_SIZE, CORNER_SPACES } from '@worldopoly/shared';
import { createGameState, getCurrentPlayer, movePlayer, rollDice, processPassGo, nextTurn, checkWinner, calculateRent, eliminatePlayer } from './engine.js';
import { buyProperty, declineBuy, auctionBid, resolveAuction, buildHouse, mortgagePropertyAction, unmortgageProperty, payRent, endTurn } from './actions.js';
import { saveGame, loadGameByRoom, logGameEvent, markGameFinished } from '../db/save.js';
import { startTurnTimer, clearTurnTimer } from './timer.js';
import { shouldBotBuyProperty, shouldBotBuild, shouldBotMortgage } from '../ai/bot.js';
import { sendSystemChat } from '../sockets/chat.js';
import { getRoom, setRoomStarted } from '../rooms/manager.js';

const gameStates = new Map<string, GameState>();
const gameTimers = new Map<string, ReturnType<typeof setInterval>>();

export function getGameState(roomCode: string): GameState | undefined {
  return gameStates.get(roomCode);
}

export function startGame(
  roomCode: string,
  io: Server,
  turnTimeSeconds: number
): GameState | null {
  const room = getRoom(roomCode);
  if (!room) return null;

  const state = createGameState(roomCode, room.players);
  gameStates.set(roomCode, state);
  setRoomStarted(roomCode);

  saveGame(state.id, roomCode, state);

  io.to(roomCode).emit('game:started');
  io.to(roomCode).emit('game:state', state);

  sendSystemChat(io, roomCode, 'Game started! Roll the dice to begin.');

  startTurnTimer(roomCode, io, turnTimeSeconds, () => {
    handleTurnTimeout(roomCode, io, turnTimeSeconds);
  });

  return state;
}

export function handleRoll(
  roomCode: string,
  playerId: string,
  io: Server,
  turnTimeSeconds: number
): GameState | { error: string } {
  const state = gameStates.get(roomCode);
  if (!state) return { error: 'No game in progress' };
  if (state.isFinished) return { error: 'Game is finished' };

  const player = getCurrentPlayer(state);
  if (!player || player.id !== playerId) return { error: 'Not your turn' };
  if (state.turnPhase !== 'waiting' && state.turnPhase !== 'jail') return { error: 'Cannot roll now' };

  if (state.isPaused) return { error: 'Game is paused' };

  if (player.inJail) {
    const dice = rollDice();
    state.diceResult = dice;

    if (dice.isDoubles) {
      player.inJail = false;
      player.jailTurns = 0;
      const moveResult = movePlayer(state, player.id, dice.total);
      processPassGo(state, player.id);
      state.turnPhase = 'moved';
      emitAfterMove(state, roomCode, io, moveResult.passedGo);
    } else {
      player.jailTurns++;
      if (player.jailTurns >= 3) {
        player.money -= 50;
        player.inJail = false;
        player.jailTurns = 0;
        const moveResult = movePlayer(state, player.id, dice.total);
        processPassGo(state, player.id);
        state.turnPhase = 'moved';
        sendSystemChat(io, roomCode, `${player.name} paid $50 jail fine and rolled.`);
        emitAfterMove(state, roomCode, io, moveResult.passedGo);
      } else {
        state.turnPhase = 'ended';
        sendSystemChat(io, roomCode, `${player.name} did not roll doubles. Still in jail.`);
        advanceTurn(state, roomCode, io, turnTimeSeconds);
      }
    }
  } else {
    const dice = rollDice();
    state.diceResult = dice;

    if (dice.isDoubles) {
      state.doublesCount++;
      if (state.doublesCount >= 3) {
        player.inJail = true;
        player.jailTurns = 0;
        player.position = CORNER_SPACES.JAIL;
        state.doublesCount = 0;
        state.turnPhase = 'ended';
        sendSystemChat(io, roomCode, `${player.name} rolled doubles 3 times! Go to jail!`);
        advanceTurn(state, roomCode, io, turnTimeSeconds);
      } else {
        const moveResult = movePlayer(state, player.id, dice.total);
        processPassGo(state, player.id);
        state.turnPhase = 'moved';
        emitAfterMove(state, roomCode, io, moveResult.passedGo);
      }
    } else {
      state.doublesCount = 0;
      const moveResult = movePlayer(state, player.id, dice.total);
      processPassGo(state, player.id);
      state.turnPhase = 'moved';
      emitAfterMove(state, roomCode, io, moveResult.passedGo);
    }
  }

  saveGame(state.id, roomCode, state);
  io.to(roomCode).emit('game:state', state);
  return state;
}

function emitAfterMove(state: GameState, roomCode: string, io: Server, passedGo: boolean): void {
  const player = getCurrentPlayer(state);
  if (!player) return;

  const space = BOARD[player.position];

  if (player.position === CORNER_SPACES.GO_TO_JAIL) {
    player.inJail = true;
    player.jailTurns = 0;
    player.position = CORNER_SPACES.JAIL;
    state.turnPhase = 'ended';
    sendSystemChat(io, roomCode, `${player.name} landed on Go To Jail!`);
    return;
  }

  if (space.type === 'property' || space.type === 'premium' || space.type === 'airport' || space.type === 'utility') {
    const ownership = state.board[player.position];
    if (!ownership.ownerId) {
      state.turnPhase = 'buying';
    } else if (ownership.ownerId !== player.id && !ownership.isMortgaged) {
      state.turnPhase = 'paying';
    } else {
      state.turnPhase = 'ended';
    }
  } else if (space.type === 'incometax') {
    player.money -= 200;
    state.freeParkingPot += 200;
    state.turnPhase = 'ended';
    sendSystemChat(io, roomCode, `${player.name} paid $200 income tax.`);
  } else if (space.type === 'luxurytax') {
    player.money -= 100;
    state.freeParkingPot += 100;
    state.turnPhase = 'ended';
    sendSystemChat(io, roomCode, `${player.name} paid $100 luxury tax.`);
  } else if (space.type === 'freeparking') {
    const pot = state.freeParkingPot;
    player.money += pot;
    state.freeParkingPot = 0;
    state.turnPhase = 'ended';
    if (pot > 0) {
      sendSystemChat(io, roomCode, `${player.name} collects $${pot} from Free Parking!`);
    }
  } else if (space.type === 'shortcut') {
    state.turnPhase = 'shortcut';
  } else {
    state.turnPhase = 'ended';
  }

  if (player.money < 0) {
    eliminatePlayer(state, player.id);
    const winner = checkWinner(state);
    if (winner) {
      state.isFinished = true;
      state.winnerId = winner;
      markGameFinished(state.id, winner);
      sendSystemChat(io, roomCode, `Game over! Winner: ${state.players.find((p) => p.id === winner)?.name}`);
    }
  }
}

function advanceTurn(state: GameState, roomCode: string, io: Server, turnTimeSeconds: number): void {
  clearTurnTimer(roomCode);
  nextTurn(state);
  io.to(roomCode).emit('game:state', state);

  if (state.isFinished) return;

  startTurnTimer(roomCode, io, turnTimeSeconds, () => {
    handleTurnTimeout(roomCode, io, turnTimeSeconds);
  });

  const nextPlayer = getCurrentPlayer(state);
  if (nextPlayer?.isAI) {
    setTimeout(() => handleBotTurn(roomCode, io, turnTimeSeconds), 1000);
  }
}

function handleTurnTimeout(roomCode: string, io: Server, turnTimeSeconds: number): void {
  const state = gameStates.get(roomCode);
  if (!state || state.isFinished || state.isPaused) return;

  sendSystemChat(io, roomCode, 'Turn timed out. Advancing to next player.');
  state.turnPhase = 'ended';
  advanceTurn(state, roomCode, io, turnTimeSeconds);
}

function handleBotTurn(roomCode: string, io: Server, turnTimeSeconds: number): void {
  const state = gameStates.get(roomCode);
  if (!state || state.isFinished || state.isPaused) return;

  const player = getCurrentPlayer(state);
  if (!player || !player.isAI) return;

  if (state.turnPhase === 'waiting' || state.turnPhase === 'jail') {
    handleRoll(roomCode, player.id, io, turnTimeSeconds);
  }

  setTimeout(() => {
    if (state.turnPhase === 'buying') {
      if (shouldBotBuyProperty(state, player.id)) {
        handleBuy(roomCode, player.id, player.position, io, turnTimeSeconds);
      } else {
        handleDeclineBuy(roomCode, player.id, io, turnTimeSeconds);
      }
    } else if (state.turnPhase === 'paying') {
      handlePayRent(roomCode, player.id, io, turnTimeSeconds);
    } else if (state.turnPhase === 'ended' || state.diceResult?.isDoubles) {
      const build = shouldBotBuild(state, player.id);
      if (build) {
        handleBuild(roomCode, player.id, build.spaceId, io, turnTimeSeconds);
      } else {
        const mortgage = shouldBotMortgage(state, player.id);
        if (mortgage) {
          handleMortgage(roomCode, player.id, mortgage.spaceId, io);
        }
        endBotTurn(roomCode, io, turnTimeSeconds);
      }
    }
  }, 800);
}

function endBotTurn(roomCode: string, io: Server, turnTimeSeconds: number): void {
  const state = gameStates.get(roomCode);
  if (!state || state.isFinished) return;

  const player = getCurrentPlayer(state);
  if (!player?.isAI) return;

  const result = endTurn(state);
  if (result.success) {
    advanceTurn(state, roomCode, io, turnTimeSeconds);
  }
}

export function handleBuy(
  roomCode: string,
  playerId: string,
  spaceId: number,
  io: Server,
  turnTimeSeconds: number
): { state?: GameState; error?: string } {
  const state = gameStates.get(roomCode);
  if (!state) return { error: 'No game' };

  const result = buyProperty(state, spaceId);
  if (!result.success) return { error: result.error };

  io.to(roomCode).emit('game:state', state);
  logGameEvent(state.id, 'buy', playerId, { spaceId });
  saveGame(state.id, roomCode, state);

  return { state };
}

export function handleDeclineBuy(
  roomCode: string,
  playerId: string,
  io: Server,
  turnTimeSeconds: number
): { state?: GameState; error?: string } {
  const state = gameStates.get(roomCode);
  if (!state) return { error: 'No game' };

  const result = declineBuy(state);
  if (!result.success) return { error: result.error };

  io.to(roomCode).emit('game:state', state);
  return { state };
}

export function handleAuctionBid(
  roomCode: string,
  playerId: string,
  amount: number,
  io: Server
): { state?: GameState; error?: string } {
  const state = gameStates.get(roomCode);
  if (!state) return { error: 'No game' };

  const result = auctionBid(state, playerId, amount);
  if (!result.success) return { error: result.error };

  io.to(roomCode).emit('game:state', state);
  return { state };
}

export function handleBuild(
  roomCode: string,
  playerId: string,
  spaceId: number,
  io: Server,
  turnTimeSeconds: number
): { state?: GameState; error?: string } {
  const state = gameStates.get(roomCode);
  if (!state) return { error: 'No game' };

  const result = buildHouse(state, spaceId);
  if (!result.success) return { error: result.error };

  io.to(roomCode).emit('game:state', state);
  logGameEvent(state.id, 'build', playerId, { spaceId });
  saveGame(state.id, roomCode, state);

  return { state };
}

export function handleMortgage(
  roomCode: string,
  playerId: string,
  spaceId: number,
  io: Server
): { state?: GameState; error?: string } {
  const state = gameStates.get(roomCode);
  if (!state) return { error: 'No game' };

  const result = mortgagePropertyAction(state, spaceId);
  if (!result.success) return { error: result.error };

  io.to(roomCode).emit('game:state', state);
  saveGame(state.id, roomCode, state);

  return { state };
}

export function handleUnmortgage(
  roomCode: string,
  playerId: string,
  spaceId: number,
  io: Server
): { state?: GameState; error?: string } {
  const state = gameStates.get(roomCode);
  if (!state) return { error: 'No game' };

  const result = unmortgageProperty(state, spaceId);
  if (!result.success) return { error: result.error };

  io.to(roomCode).emit('game:state', state);
  saveGame(state.id, roomCode, state);

  return { state };
}

export function handlePayRent(
  roomCode: string,
  playerId: string,
  io: Server,
  turnTimeSeconds: number
): { state?: GameState; error?: string } {
  const state = gameStates.get(roomCode);
  if (!state) return { error: 'No game' };

  const result = payRent(state);
  if (!result.success) return { error: result.error };

  if (state.isFinished && state.winnerId) {
    markGameFinished(state.id, state.winnerId);
  }

  io.to(roomCode).emit('game:state', state);
  saveGame(state.id, roomCode, state);

  return { state };
}

export function handleEndTurn(
  roomCode: string,
  playerId: string,
  io: Server,
  turnTimeSeconds: number
): { state?: GameState; error?: string } {
  const state = gameStates.get(roomCode);
  if (!state) return { error: 'No game' };

  const player = getCurrentPlayer(state);
  if (!player || player.id !== playerId) return { error: 'Not your turn' };

  const result = endTurn(state);
  if (!result.success) return { error: result.error };

  advanceTurn(state, roomCode, io, turnTimeSeconds);

  return { state };
}

export function handlePause(roomCode: string, io: Server): { state?: GameState; error?: string } {
  const state = gameStates.get(roomCode);
  if (!state) return { error: 'No game' };

  state.isPaused = !state.isPaused;
  io.to(roomCode).emit('game:state', state);

  if (state.isPaused) {
    clearTurnTimer(roomCode);
    sendSystemChat(io, roomCode, 'Game paused by host.');
  } else {
    const room = getRoom(roomCode);
    if (room) {
      startTurnTimer(roomCode, io, room.turnTimeSeconds, () => {
        handleTurnTimeout(roomCode, io, room.turnTimeSeconds);
      });
    }
    sendSystemChat(io, roomCode, 'Game resumed by host.');
  }

  return { state };
}
