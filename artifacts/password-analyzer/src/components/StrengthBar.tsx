import React from 'react';
import { motion } from 'framer-motion';
import { StrengthLevel } from '../lib/passwordUtils';

interface StrengthBarProps {
  level: StrengthLevel;
  score: number;
}

const LEVEL_COLORS: Record<StrengthLevel, string> = {
  'Very Weak': '#ef4444',
  'Weak': '#f97316',
  'Medium': '#eab308',
  'Strong': '#22d3ee',
  'Very Strong': '#00ff88',
};

const LEVEL_SEGMENTS: Record<StrengthLevel, number> = {
  'Very Weak': 1,
  'Weak': 2,
  'Medium': 3,
  'Strong': 4,
  'Very Strong': 5,
};

export function StrengthBar({ level, score }: StrengthBarProps) {
  const activeSegments = score === 0 ? 0 : LEVEL_SEGMENTS[level];
  const activeColor = score === 0 ? 'transparent' : LEVEL_COLORS[level];

  return (
    <div className="w-full space-y-2">
      <div className="flex justify-between items-center text-sm">
        <span className="text-muted-foreground uppercase tracking-wider font-semibold text-xs">Strength</span>
        <span 
          className="font-bold tracking-wide uppercase text-xs" 
          style={{ color: score === 0 ? 'var(--color-muted-foreground)' : activeColor, textShadow: score > 0 ? `0 0 10px ${activeColor}40` : 'none' }}
        >
          {score === 0 ? 'None' : level}
        </span>
      </div>
      <div className="flex gap-2 h-2">
        {[1, 2, 3, 4, 5].map((segment) => {
          const isActive = segment <= activeSegments;
          return (
            <div key={segment} className="flex-1 rounded-full bg-border overflow-hidden relative">
              <motion.div
                initial={false}
                animate={{
                  backgroundColor: isActive ? activeColor : 'transparent',
                  opacity: isActive ? 1 : 0,
                }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="absolute inset-0 rounded-full"
                style={{
                  boxShadow: isActive ? `0 0 10px ${activeColor}` : 'none'
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
