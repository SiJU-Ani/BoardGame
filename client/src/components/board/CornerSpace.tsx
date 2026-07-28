import { memo } from 'react';

interface Props {
  name: string;
  variant: 'go' | 'jail' | 'freeparking' | 'gotojail';
  onClick?: () => void;
}

const CORNER_CONFIG = {
  go: { icon: '🚀', bg: 'from-green-900 to-green-700', text: 'GO' },
  jail: { icon: '🔒', bg: 'from-orange-900 to-orange-700', text: 'JAIL' },
  freeparking: { icon: '🅿️', bg: 'from-blue-900 to-blue-700', text: 'FREE' },
  gotojail: { icon: '🚔', bg: 'from-red-900 to-red-700', text: 'JAIL' },
};

function CornerSpaceInner({ name, variant, onClick }: Props) {
  const config = CORNER_CONFIG[variant];

  return (
    <div
      onClick={onClick}
      className={`flex flex-col items-center justify-center h-full bg-gradient-to-br ${config.bg} cursor-pointer transition-all hover:brightness-110 rounded-sm`}
    >
      <span className="text-xl mb-0.5">{config.icon}</span>
      <span className="text-[8px] font-bold text-white tracking-wider">{config.text}</span>
      {variant === 'go' && <span className="text-[7px] text-green-300">$200</span>}
      {variant === 'freeparking' && <span className="text-[7px] text-blue-300">POT</span>}
    </div>
  );
}

export const CornerSpace = memo(CornerSpaceInner);
