import { useState, useEffect, useCallback } from 'react';
import { StrengthLevel } from '../lib/passwordUtils';

export interface HistoryEntry {
  id: string;
  score: number;
  level: StrengthLevel;
  timestamp: string;
}

export function useHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('cipherscan-history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        // ignore
      }
    }
  }, []);

  const saveHistory = useCallback((historyToSave: HistoryEntry[]) => {
    setHistory(historyToSave);
    localStorage.setItem('cipherscan-history', JSON.stringify(historyToSave));
  }, []);

  const addEntry = useCallback((score: number, level: StrengthLevel) => {
    setHistory((prev) => {
      // Don't add if it's the exact same score/level as the most recent
      if (prev.length > 0 && prev[0].score === score && prev[0].level === level) {
        return prev;
      }
      
      const newEntry: HistoryEntry = {
        id: Math.random().toString(36).substring(2, 9),
        score,
        level,
        timestamp: new Date().toISOString(),
      };
      
      const newHistory = [newEntry, ...prev].slice(0, 5); // keep last 5
      localStorage.setItem('cipherscan-history', JSON.stringify(newHistory));
      return newHistory;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem('cipherscan-history');
  }, []);

  return { history, addEntry, clearHistory };
}
