import { memo } from 'react';
import { motion } from 'framer-motion';
import type { Player } from '@worldopoly/shared';
import { TOKEN_EMOJI } from '@worldopoly/shared';

interface Props {
  player: Player;
  position: { x: number; y: number };
  isCurrentPlayer: boolean;
}

function PlayerTokenInner({ player, position, isCurrentPlayer }: Props) {
  if (player.isBankrupt) return null;

  return (
    <motion.div
      className="absolute z-20 flex items-center justify-center"
      animate={{
        left: position.x,
        top: position.y,
      }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 25,
        mass: 0.8,
      }}
      style={{
        width: 20,
        height: 20,
        left: position.x,
        top: position.y,
      }}
    >
      <div className={`text-sm ${isCurrentPlayer ? 'drop-shadow-[0_0_6px_rgba(255,215,0,0.8)]' : ''}`}>
        {TOKEN_EMOJI[player.token]}
      </div>
      {isCurrentPlayer && (
        <motion.div
          className="absolute -bottom-1 w-3 h-0.5 bg-accent-gold rounded-full"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}
    </motion.div>
  );
}

export const PlayerToken = memo(PlayerTokenInner);
