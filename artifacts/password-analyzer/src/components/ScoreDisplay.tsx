import React, { useEffect } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';
import { Clock } from 'lucide-react';

interface ScoreDisplayProps {
  score: number;
  crackTime: string;
}

export function ScoreDisplay({ score, crackTime }: ScoreDisplayProps) {
  const springScore = useSpring(0, { bounce: 0, duration: 800 });
  
  useEffect(() => {
    springScore.set(score);
  }, [score, springScore]);

  const displayScore = useTransform(springScore, (latest) => Math.round(latest));

  return (
    <div className="flex gap-4 items-center bg-background/30 p-4 rounded-lg border border-border/50 relative overflow-hidden">
      <div className="flex flex-col items-center justify-center min-w-[80px]">
        <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Score</div>
        <div className="relative">
          <motion.div className="text-4xl font-bold text-primary tabular-nums">
            {displayScore}
          </motion.div>
          {/* Glow effect */}
          <motion.div 
            className="absolute inset-0 text-4xl font-bold text-primary tabular-nums blur-md opacity-50 pointer-events-none"
            style={{ opacity: useTransform(springScore, v => (v / 100) * 0.8) }}
          >
            {displayScore}
          </motion.div>
        </div>
      </div>
      
      <div className="w-px h-12 bg-border"></div>
      
      <div className="flex flex-col flex-1">
        <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1 flex items-center gap-1">
          <Clock size={12} /> Time to crack
        </div>
        <div className="text-lg font-medium text-foreground">
          {score === 0 ? '-' : crackTime}
        </div>
      </div>
    </div>
  );
}
