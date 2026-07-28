import { memo } from 'react';
import type { UtilitySpace as UtilitySpaceType } from '@worldopoly/shared';

interface Props {
  space: UtilitySpaceType;
  isOwned: boolean;
  onClick?: () => void;
}

const UTILITY_ICONS: Record<string, string> = {
  'Electric Company': '⚡',
  'Water Company': '💧',
  'Internet Provider': '🌐',
  'Renewable Energy': '☀️',
};

function UtilitySpaceComponent({ space, isOwned, onClick }: Props) {
  return (
    <div
      onClick={onClick}
      className={`flex flex-col items-center justify-center h-full bg-dark-700 cursor-pointer transition-all hover:brightness-110 rounded-sm ${
        isOwned ? 'ring-1 ring-accent-blue' : ''
      }`}
    >
      <span className="text-sm">{UTILITY_ICONS[space.name] || '⚙️'}</span>
      <span className="text-[7px] font-bold text-gray-300 text-center leading-tight mt-0.5 line-clamp-2">
        {space.name}
      </span>
      <span className="text-[8px] text-accent-green font-semibold">${space.price}</span>
      {isOwned && (
        <div className="w-1 h-1 rounded-full bg-accent-blue mt-0.5" />
      )}
    </div>
  );
}

export const UtilitySpace = memo(UtilitySpaceComponent);
