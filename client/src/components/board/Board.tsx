import { useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { BOARD, BOARD_SIZE } from '@worldopoly/shared';
import type { BoardSpace, PropertySpace, Player } from '@worldopoly/shared';
import { PropertySpace as PropertySpaceComponent } from './PropertySpace';
import { CornerSpace } from './CornerSpace';
import { SpecialSpace as SpecialSpaceComponent } from './SpecialSpace';
import { AirportSpace as AirportSpaceComponent } from './AirportSpace';
import { UtilitySpace as UtilitySpaceComponent } from './UtilitySpace';
import { PlayerToken } from './PlayerToken';

interface Props {
  players: Player[];
  currentUserId: string;
  boardState: Array<{ ownerId: string | null; houses: number; hasHotel: boolean; isMortgaged: boolean }>;
  onSpaceClick?: (spaceId: number) => void;
}

const SIDE_SIZE = 24;
const SPACE_SIZE = 64;

function getTokenPosition(spaceId: number, offsetIndex: number): { x: number; y: number } {
  const side = Math.floor(spaceId / SIDE_SIZE);
  const pos = spaceId % SIDE_SIZE;
  const offset = offsetIndex * 22;

  const boardPx = SIDE_SIZE * SPACE_SIZE;

  switch (side) {
    case 0: {
      const x = boardPx - SPACE_SIZE - pos * SPACE_SIZE;
      const y = boardPx - SPACE_SIZE;
      return { x: x + offset % 20, y: y + 4 + offsetIndex * 6 };
    }
    case 1: {
      const x = 0;
      const y = boardPx - SPACE_SIZE - pos * SPACE_SIZE;
      return { x: 4 + offsetIndex * 6, y: y + offset % 20 };
    }
    case 2: {
      const x = pos * SPACE_SIZE;
      const y = 0;
      return { x: x + offset % 20, y: 4 + offsetIndex * 6 };
    }
    case 3: {
      const x = boardPx - SPACE_SIZE;
      const y = pos * SPACE_SIZE;
      return { x: 4 + offsetIndex * 6, y: y + offset % 20 };
    }
    default:
      return { x: 0, y: 0 };
  }
}

function getSpaceGridPosition(spaceId: number): { side: 'top' | 'right' | 'bottom' | 'left'; index: number } {
  const side = Math.floor(spaceId / SIDE_SIZE);
  const pos = spaceId % SIDE_SIZE;
  const sides: Array<'top' | 'right' | 'bottom' | 'left'> = ['bottom', 'left', 'top', 'right'];
  return { side: sides[side], index: pos };
}

function SpaceRenderer({ space, ownership, onSpaceClick, playerTokens }: {
  space: BoardSpace;
  ownership?: { ownerId: string | null; houses: number; hasHotel: boolean; isMortgaged: boolean };
  onSpaceClick?: (spaceId: number) => void;
  playerTokens?: Player[];
}) {
  const isOwned = !!ownership?.ownerId;
  const handleClick = () => onSpaceClick?.(space.id);

  switch (space.type) {
    case 'property':
    case 'premium':
      return (
        <PropertySpaceComponent
          space={space as PropertySpace}
          isOwned={isOwned}
          isCurrentPlayer={false}
          onClick={handleClick}
        />
      );
    case 'airport':
      return (
        <AirportSpaceComponent
          space={space}
          isOwned={isOwned}
          onClick={handleClick}
        />
      );
    case 'utility':
      return (
        <UtilitySpaceComponent
          space={space}
          isOwned={isOwned}
          onClick={handleClick}
        />
      );
    default:
      return (
        <SpecialSpaceComponent
          space={space}
          onClick={handleClick}
        />
      );
  }
}

export default function Board({ players, currentUserId, boardState, onSpaceClick }: Props) {
  const boardPx = SIDE_SIZE * SPACE_SIZE;

  const sideSpaces = useMemo(() => {
    const bottom: BoardSpace[] = [];
    const right: BoardSpace[] = [];
    const top: BoardSpace[] = [];
    const left: BoardSpace[] = [];

    for (let i = 0; i < SIDE_SIZE; i++) bottom.push(BOARD[i]);
    for (let i = SIDE_SIZE; i < SIDE_SIZE * 2; i++) right.push(BOARD[i]);
    for (let i = SIDE_SIZE * 2; i < SIDE_SIZE * 3; i++) top.push(BOARD[i]);
    for (let i = SIDE_SIZE * 3; i < BOARD_SIZE; i++) left.push(BOARD[i]);

    return { bottom, right, top, left };
  }, []);

  const playersOnSide = useMemo(() => {
    const map = new Map<number, Player[]>();
    players.forEach((p) => {
      if (p.isBankrupt) return;
      const existing = map.get(p.position) || [];
      existing.push(p);
      map.set(p.position, existing);
    });
    return map;
  }, [players]);

  const renderCorner = useCallback((space: BoardSpace, side: 'top' | 'right' | 'bottom' | 'left') => {
    const variant = space.name === 'GO' ? 'go' as const :
      space.name === 'Jail' ? 'jail' as const :
      space.name === 'Free Parking' ? 'freeparking' as const :
      'gotojail' as const;

    return (
      <div key={space.id} className={`absolute ${getCornerStyle(side)}`} style={{ width: SPACE_SIZE, height: SPACE_SIZE }}>
        <CornerSpace name={space.name} variant={variant} onClick={() => onSpaceClick?.(space.id)} />
      </div>
    );
  }, [onSpaceClick]);

  return (
    <div className="relative select-none" style={{ width: boardPx + 8, height: boardPx + 8 }}>
      {/* Center area */}
      <div
        className="absolute bg-dark-800 rounded-lg border border-dark-600"
        style={{
          left: SPACE_SIZE + 4,
          top: SPACE_SIZE + 4,
          width: (SIDE_SIZE - 2) * SPACE_SIZE,
          height: (SIDE_SIZE - 2) * SPACE_SIZE,
        }}
      >
        <div className="flex flex-col items-center justify-center h-full gap-2">
          <span className="text-4xl font-bold text-gradient">WORLDOPOLY</span>
          <span className="text-gray-500 text-sm">96 Spaces • 7 Countries • 1 World</span>
        </div>
      </div>

      {/* Bottom side */}
      <div className="absolute" style={{ left: SPACE_SIZE + 4, bottom: 4, width: (SIDE_SIZE - 2) * SPACE_SIZE, height: SPACE_SIZE }}>
        <div className="flex h-full">
          {sideSpaces.bottom.map((space, i) => (
            <div key={space.id} style={{ width: SPACE_SIZE, height: SPACE_SIZE }} className="border border-dark-600">
              <SpaceRenderer
                space={space}
                ownership={boardState[space.id]}
                onSpaceClick={onSpaceClick}
                playerTokens={playersOnSide.get(space.id)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Top side */}
      <div className="absolute" style={{ left: SPACE_SIZE + 4, top: 4, width: (SIDE_SIZE - 2) * SPACE_SIZE, height: SPACE_SIZE }}>
        <div className="flex h-full">
          {sideSpaces.top.map((space, i) => (
            <div key={space.id} style={{ width: SPACE_SIZE, height: SPACE_SIZE }} className="border border-dark-600">
              <SpaceRenderer
                space={space}
                ownership={boardState[space.id]}
                onSpaceClick={onSpaceClick}
                playerTokens={playersOnSide.get(space.id)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Left side */}
      <div className="absolute" style={{ left: 4, top: SPACE_SIZE + 4, width: SPACE_SIZE, height: (SIDE_SIZE - 2) * SPACE_SIZE }}>
        <div className="flex flex-col h-full">
          {sideSpaces.left.map((space, i) => (
            <div key={space.id} style={{ width: SPACE_SIZE, height: SPACE_SIZE }} className="border border-dark-600">
              <SpaceRenderer
                space={space}
                ownership={boardState[space.id]}
                onSpaceClick={onSpaceClick}
                playerTokens={playersOnSide.get(space.id)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Right side */}
      <div className="absolute" style={{ right: 4, top: SPACE_SIZE + 4, width: SPACE_SIZE, height: (SIDE_SIZE - 2) * SPACE_SIZE }}>
        <div className="flex flex-col h-full">
          {sideSpaces.right.map((space, i) => (
            <div key={space.id} style={{ width: SPACE_SIZE, height: SPACE_SIZE }} className="border border-dark-600">
              <SpaceRenderer
                space={space}
                ownership={boardState[space.id]}
                onSpaceClick={onSpaceClick}
                playerTokens={playersOnSide.get(space.id)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Corners */}
      {renderCorner(BOARD[0], 'bottom')}
      {renderCorner(BOARD[24], 'left')}
      {renderCorner(BOARD[48], 'top')}
      {renderCorner(BOARD[72], 'right')}

      {/* Player tokens overlay */}
      {players.map((player, idx) => {
        if (player.isBankrupt) return null;
        const pos = getTokenPosition(player.position, idx);
        return (
          <PlayerToken
            key={player.id}
            player={player}
            position={pos}
            isCurrentPlayer={player.id === currentUserId}
          />
        );
      })}
    </div>
  );
}

function getCornerStyle(side: 'top' | 'right' | 'bottom' | 'left'): string {
  switch (side) {
    case 'bottom': return 'right-4 bottom-4';
    case 'left': return 'left-4 bottom-4';
    case 'top': return 'left-4 top-4';
    case 'right': return 'right-4 top-4';
  }
}
