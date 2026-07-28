import { useState, useEffect, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  die1: number;
  die2: number;
  isRolling: boolean;
  onRoll: () => void;
  canRoll: boolean;
}

const DICE_FACES: Record<number, string[]> = {
  1: ['center'],
  2: ['top-right', 'bottom-left'],
  3: ['top-right', 'center', 'bottom-left'],
  4: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
  5: ['top-left', 'top-right', 'center', 'bottom-left', 'bottom-right'],
  6: ['top-left', 'top-right', 'middle-left', 'middle-right', 'bottom-left', 'bottom-right'],
};

const DOT_POSITIONS: Record<string, string> = {
  'top-left': 'top-1 left-1',
  'top-right': 'top-1 right-1',
  'middle-left': 'top-1/2 left-1 -translate-y-1/2',
  'middle-right': 'top-1/2 right-1 -translate-y-1/2',
  'center': 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
  'bottom-left': 'bottom-1 left-1',
  'bottom-right': 'bottom-1 right-1',
};

function DieFace({ value, size = 'w-12 h-12' }: { value: number; size?: string }) {
  const dots = DICE_FACES[value] || [];

  return (
    <div className={`${size} bg-white rounded-lg shadow-lg flex items-center justify-center relative`}>
      {dots.map((pos) => (
        <div
          key={pos}
          className={`absolute w-1.5 h-1.5 bg-gray-900 rounded-full ${DOT_POSITIONS[pos]}`}
        />
      ))}
    </div>
  );
}

function DiceRollerInner({ die1, die2, isRolling, onRoll, canRoll }: Props) {
  const [displayDie1, setDisplayDie1] = useState(1);
  const [displayDie2, setDisplayDie2] = useState(1);

  useEffect(() => {
    if (isRolling) {
      const interval = setInterval(() => {
        setDisplayDie1(Math.floor(Math.random() * 6) + 1);
        setDisplayDie2(Math.floor(Math.random() * 6) + 1);
      }, 80);
      return () => clearInterval(interval);
    } else {
      setDisplayDie1(die1);
      setDisplayDie2(die2);
    }
  }, [isRolling, die1, die2]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${displayDie1}-${isRolling ? 'rolling' : 'stopped'}`}
            animate={isRolling ? {
              rotate: [0, 90, 180, 270, 360],
              scale: [1, 1.1, 1, 1.1, 1],
            } : {
              rotate: 0,
              scale: 1,
            }}
            transition={{ duration: isRolling ? 0.3 : 0.2 }}
          >
            <DieFace value={displayDie1} />
          </motion.div>
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${displayDie2}-${isRolling ? 'rolling' : 'stopped'}`}
            animate={isRolling ? {
              rotate: [0, -90, -180, -270, -360],
              scale: [1, 1.1, 1, 1.1, 1],
            } : {
              rotate: 0,
              scale: 1,
            }}
            transition={{ duration: isRolling ? 0.3 : 0.2 }}
          >
            <DieFace value={displayDie2} />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-gray-400 text-sm font-mono">
          {displayDie1 + displayDie2}
        </span>
        {displayDie1 === displayDie2 && !isRolling && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="text-accent-gold text-xs font-bold"
          >
            DOUBLES!
          </motion.span>
        )}
      </div>

      <button
        onClick={onRoll}
        disabled={!canRoll || isRolling}
        className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {isRolling ? 'Rolling...' : 'Roll Dice'}
      </button>
    </div>
  );
}

export const DiceRoller = memo(DiceRollerInner);
