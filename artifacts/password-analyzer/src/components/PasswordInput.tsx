import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordInputProps {
  value: string;
  onChange: (val: string) => void;
}

export function PasswordInput({ value, onChange }: PasswordInputProps) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative group">
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter password..."
        className="w-full bg-background/50 border border-border focus:border-primary focus:ring-1 focus:ring-primary rounded-md px-4 py-3 pr-12 text-foreground font-mono transition-all outline-none"
        data-testid="input-password"
      />
      <button
        onClick={() => setShow(!show)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors focus:outline-none"
        data-testid="button-toggle-visibility"
        title={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
      
      {/* Subtle glow effect when focused */}
      <div className="absolute -inset-0.5 bg-primary/20 rounded-lg blur opacity-0 group-focus-within:opacity-100 transition duration-500 pointer-events-none -z-10"></div>
    </div>
  );
}
