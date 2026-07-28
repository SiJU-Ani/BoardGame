import { memo } from 'react';
import type { SpecialSpace as SpecialSpaceType, ShortcutSpace } from '@worldopoly/shared';

interface Props {
  space: SpecialSpaceType | ShortcutSpace;
  onClick?: () => void;
}

const SPACE_STYLES: Record<string, { icon: string; bg: string; label: string }> = {
  chance: { icon: '❓', bg: 'from-purple-900 to-purple-700', label: 'CHANCE' },
  communitychest: { icon: '📦', bg: 'from-sky-900 to-sky-700', label: 'CHEST' },
  worldevent: { icon: '🌍', bg: 'from-emerald-900 to-emerald-700', label: 'EVENT' },
  tourism: { icon: '✈️', bg: 'from-cyan-900 to-cyan-700', label: 'TOURISM' },
  stockmarket: { icon: '📈', bg: 'from-yellow-900 to-yellow-700', label: 'STOCKS' },
  business: { icon: '💼', bg: 'from-indigo-900 to-indigo-700', label: 'BIZ' },
  incometax: { icon: '💸', bg: 'from-gray-800 to-gray-600', label: 'TAX $200' },
  luxurytax: { icon: '💎', bg: 'from-gray-800 to-gray-600', label: 'TAX $100' },
  shortcut: { icon: '⚡', bg: 'from-amber-900 to-amber-700', label: 'SHORTCUT' },
};

function SpecialSpaceComponent({ space, onClick }: Props) {
  const style = SPACE_STYLES[space.type] || SPACE_STYLES.chance;
  const label = space.type === 'shortcut' ? (space as ShortcutSpace).shortcutType.toUpperCase() : style.label;

  return (
    <div
      onClick={onClick}
      className={`flex flex-col items-center justify-center h-full bg-gradient-to-br ${style.bg} cursor-pointer transition-all hover:brightness-110 rounded-sm`}
    >
      <span className="text-sm">{style.icon}</span>
      <span className="text-[7px] font-bold text-white text-center leading-tight mt-0.5">{label}</span>
    </div>
  );
}

export const SpecialSpace = memo(SpecialSpaceComponent);
