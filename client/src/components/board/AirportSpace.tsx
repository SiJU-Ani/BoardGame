import { memo } from 'react';
import type { AirportSpace as AirportSpaceType } from '@worldopoly/shared';

interface Props {
  space: AirportSpaceType;
  isOwned: boolean;
  onClick?: () => void;
}

function AirportSpaceComponent({ space, isOwned, onClick }: Props) {
  return (
    <div
      onClick={onClick}
      className={`flex flex-col items-center justify-center h-full bg-dark-700 cursor-pointer transition-all hover:brightness-110 rounded-sm ${
        isOwned ? 'ring-1 ring-accent-gold' : ''
      }`}
    >
      <span className="text-sm">✈️</span>
      <span className="text-[7px] font-bold text-gray-300 text-center leading-tight mt-0.5 line-clamp-2">
        {space.name}
      </span>
      <span className="text-[8px] text-accent-green font-semibold">${space.price}</span>
      {isOwned && (
        <div className="w-1 h-1 rounded-full bg-accent-gold mt-0.5" />
      )}
    </div>
  );
}

export const AirportSpace = memo(AirportSpaceComponent);
