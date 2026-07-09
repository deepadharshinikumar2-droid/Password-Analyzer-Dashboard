import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Sun, Moon, Shield } from 'lucide-react';
import { analyzePassword, PasswordAnalysis } from '../lib/passwordUtils';
import { useTheme } from '../hooks/useTheme';
import { useHistory } from '../hooks/useHistory';
import { PasswordInput } from '../components/PasswordInput';
import { StrengthBar } from '../components/StrengthBar';
import { ScoreDisplay } from '../components/ScoreDisplay';
import { RulesChecklist } from '../components/RulesChecklist';
import { PasswordGenerator } from '../components/PasswordGenerator';
import { HistoryPanel } from '../components/HistoryPanel';
import { motion, AnimatePresence } from 'framer-motion';

export default function Home() {
  const { theme, toggleTheme } = useTheme();
  const { history, addEntry, clearHistory } = useHistory();
  const [password, setPassword] = useState('');
  
  const analysis = useMemo<PasswordAnalysis>(() => analyzePassword(password), [password]);
  
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-save history after 1.5s of inactivity
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    if (password.length > 0) {
      debounceRef.current = setTimeout(() => {
        addEntry(analysis.score, analysis.level);
      }, 1500);
    }
    
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [password, analysis.score, analysis.level, addEntry]);

  return (
    <div className="min-h-[100dvh] w-full p-4 md:p-8 overflow-y-auto selection:bg-primary/30 relative">
      {/* Background decoration */}
      <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-secondary/5 blur-[120px]" />
        
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,black_40%,transparent_100%)]" />
      </div>

      <div className="max-w-2xl mx-auto w-full space-y-6 pb-20">
        
        {/* Header */}
        <header className="flex items-center justify-between mb-8 mt-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-[0_0_15px_rgba(0,212,255,0.15)]">
              <Shield className="text-primary w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">CipherScan</h1>
              <p className="text-sm text-muted-foreground">Tactical Password Analysis</p>
            </div>
          </div>
          
          <button
            onClick={toggleTheme}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-background/50 border border-border hover:bg-muted transition-colors cursor-pointer"
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </header>

        {/* Main Analysis Card */}
        <main className="glass-card rounded-2xl p-6 md:p-8 space-y-8 shadow-xl relative overflow-hidden">
          {/* Top accent line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-secondary to-primary opacity-80" />
          
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground uppercase tracking-wider block">
              Target String
            </label>
            <PasswordInput value={password} onChange={setPassword} />
          </div>

          <div className="space-y-6">
            <StrengthBar level={analysis.level} score={analysis.score} />
            
            <ScoreDisplay score={analysis.score} crackTime={analysis.crackTime} />
            
            <AnimatePresence>
              {password.length > 0 && analysis.suggestions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-destructive/10 border border-destructive/20 rounded-lg p-4"
                >
                  <h4 className="text-sm font-bold text-destructive mb-2 uppercase tracking-wide flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-destructive inline-block" />
                    Vulnerabilities Detected
                  </h4>
                  <ul className="space-y-1">
                    {analysis.suggestions.map((suggestion, i) => (
                      <li key={i} className="text-sm text-muted-foreground flex gap-2">
                        <span className="text-destructive">•</span> {suggestion}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Protocol Requirements</h4>
              <RulesChecklist rules={analysis.rules} />
            </div>
          </div>
        </main>

        {/* Generator Card */}
        <PasswordGenerator onUsePassword={setPassword} />

        {/* History Card */}
        <HistoryPanel history={history} onClear={clearHistory} />

      </div>
    </div>
  );
}
