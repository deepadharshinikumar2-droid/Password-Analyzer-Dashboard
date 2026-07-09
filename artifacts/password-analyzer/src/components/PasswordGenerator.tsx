import React, { useState } from 'react';
import { Copy, RefreshCw, ChevronRight, Check } from 'lucide-react';
import { generatePassword } from '../lib/passwordUtils';
import { motion } from 'framer-motion';

interface PasswordGeneratorProps {
  onUsePassword: (password: string) => void;
}

export function PasswordGenerator({ onUsePassword }: PasswordGeneratorProps) {
  const [generated, setGenerated] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    setGenerated(generatePassword());
    setCopied(false);
  };

  const handleCopy = () => {
    if (!generated) return;
    navigator.clipboard.writeText(generated);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass-card rounded-xl p-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-4">
        <h3 className="text-lg font-bold text-foreground">Secure Generator</h3>
        <button
          onClick={handleGenerate}
          className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-md text-sm font-bold transition-all shadow-[0_0_15px_rgba(0,212,255,0.3)] hover:shadow-[0_0_20px_rgba(0,212,255,0.5)] cursor-pointer"
          data-testid="button-generate"
        >
          <RefreshCw size={16} />
          <span>Generate</span>
        </button>
      </div>

      <div className="relative mt-2">
        <input
          type="text"
          readOnly
          value={generated}
          placeholder="Click generate for a secure password..."
          className="w-full bg-background/80 border border-border rounded-md px-4 py-3 pr-24 text-foreground font-mono text-center tracking-wider outline-none"
        />
        
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
          {generated && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={handleCopy}
              className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors cursor-pointer"
              title="Copy to clipboard"
            >
              {copied ? <Check size={18} className="text-secondary" /> : <Copy size={18} />}
            </motion.button>
          )}
        </div>
      </div>

      {generated && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-4 flex justify-end"
        >
          <button
            onClick={() => onUsePassword(generated)}
            className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors font-medium cursor-pointer group"
          >
            Use this password 
            <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>
      )}
    </div>
  );
}
