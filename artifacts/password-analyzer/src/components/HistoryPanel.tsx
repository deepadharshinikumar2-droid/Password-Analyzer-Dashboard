import React from 'react';
import { HistoryEntry } from '../hooks/useHistory';
import { formatDistanceToNow } from 'date-fns';
import { Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface HistoryPanelProps {
  history: HistoryEntry[];
  onClear: () => void;
}

export function HistoryPanel({ history, onClear }: HistoryPanelProps) {
  if (history.length === 0) return null;

  return (
    <div className="glass-card rounded-xl p-6 mt-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-foreground">Recent Scans</h3>
        <button
          onClick={onClear}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
          title="Clear history"
        >
          <Trash2 size={14} />
          <span>Clear</span>
        </button>
      </div>

      <div className="space-y-3">
        <AnimatePresence>
          {history.map((entry, index) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: index * 0.1, duration: 0.3 }}
              className="flex items-center justify-between p-3 rounded-lg bg-background/40 border border-border/50"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center font-bold text-sm border border-border">
                  {entry.score}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold">{entry.level}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(entry.timestamp), { addSuffix: true })}
                  </span>
                </div>
              </div>
              
              <div className="w-2 h-2 rounded-full" style={{
                backgroundColor: 
                  entry.level === 'Very Weak' ? '#ef4444' :
                  entry.level === 'Weak' ? '#f97316' :
                  entry.level === 'Medium' ? '#eab308' :
                  entry.level === 'Strong' ? '#22d3ee' :
                  '#00ff88',
                boxShadow: `0 0 8px ${
                  entry.level === 'Very Weak' ? '#ef4444' :
                  entry.level === 'Weak' ? '#f97316' :
                  entry.level === 'Medium' ? '#eab308' :
                  entry.level === 'Strong' ? '#22d3ee' :
                  '#00ff88'
                }`
              }} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
