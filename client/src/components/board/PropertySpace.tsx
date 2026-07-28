import { memo } from 'react';
import type { PropertySpace as PropertySpaceType } from '@worldopoly/shared';

interface Props {
  space: PropertySpaceType;
  isOwned: boolean;
  isCurrentPlayer: boolean;
  onClick?: () => void;
}

function PropertySpaceInner({ space, isOwned, isCurrentPlayer, onClick }: Props) {
  return (
    <div
      onClick={onClick}
      className={`relative flex flex-col h-full cursor-pointer transition-all hover:brightness-110 ${
        isCurrentPlayer ? 'ring-2 ring-accent-gold rounded' : ''
      }`}
    >
      <div
        className="h-2 rounded-t"
        style={{ backgroundColor: space.color }}
      />
      <div className="flex-1 flex flex-col items-center justify-center p-0.5 bg-dark-700">
        <span className="text-[10px] leading-tight text-center font-medium text-gray-200 line-clamp-2">
          {space.name}
        </span>
        <span className="text-[8px] text-gray-400">{space.countryFlag}</span>
        {space.type === 'premium' && (
          <span className="text-[7px] text-accent-gold font-bold">★</span>
        )}
        <span className="text-[8px] text-accent-green font-semibold">${space.price}</span>
      </div>
      {isOwned && (
        <div className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-accent-red" />
      )}
    </div>
  );
}

export const PropertySpace = memo(PropertySpaceInner);
