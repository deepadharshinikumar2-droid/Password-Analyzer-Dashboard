import React from 'react';
import { Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface RulesChecklistProps {
  rules: {
    length: boolean;
    uppercase: boolean;
    lowercase: boolean;
    number: boolean;
    special: boolean;
  };
}

export function RulesChecklist({ rules }: RulesChecklistProps) {
  const ruleItems = [
    { key: 'length', label: '8+ Characters', met: rules.length },
    { key: 'uppercase', label: 'Uppercase (A-Z)', met: rules.uppercase },
    { key: 'lowercase', label: 'Lowercase (a-z)', met: rules.lowercase },
    { key: 'number', label: 'Number (0-9)', met: rules.number },
    { key: 'special', label: 'Special (!@#$)', met: rules.special },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
      {ruleItems.map((item) => (
        <div 
          key={item.key} 
          className={`flex items-center gap-2 p-2 rounded-md transition-colors duration-300 ${item.met ? 'bg-secondary/10 border border-secondary/20' : 'bg-background/40 border border-transparent'}`}
        >
          <div className={`relative w-5 h-5 flex items-center justify-center rounded-full ${item.met ? 'bg-secondary/20 text-secondary' : 'bg-muted text-muted-foreground'}`}>
            <AnimatePresence mode="wait">
              {item.met ? (
                <motion.div
                  key="check"
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 90 }}
                  transition={{ duration: 0.2 }}
                >
                  <Check size={12} strokeWidth={3} />
                </motion.div>
              ) : (
                <motion.div
                  key="cross"
                  initial={{ scale: 0, rotate: 90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: -90 }}
                  transition={{ duration: 0.2 }}
                >
                  <X size={12} strokeWidth={3} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <span className={`text-sm ${item.met ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}
