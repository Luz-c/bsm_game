// components/PowerUpButton.tsx
import React from 'react';
import { Target, Zap, Flame } from 'lucide-react';
import { PowerUps } from '../types/game';

interface PowerUpButtonProps {
  icon: React.ReactElement<React.HTMLAttributes<HTMLElement>>; // Correction TypeScript
  label: string;
  type: keyof PowerUps;
  count: number;
  onClick: (type: keyof PowerUps) => void; 
}

export const PowerUpButton: React.FC<PowerUpButtonProps> = ({ icon, label, type, count, onClick }) => (
  <button
    onClick={() => onClick(type)}
    disabled={count <= 0}
    className="shrink-0 bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 disabled:opacity-50 rounded-xl px-4 py-2 border border-blue-500/50 flex items-center gap-2 transition-all shadow-md"
  >
    {React.cloneElement(icon, { className: "w-5 h-5 text-blue-400" })}
    <span className="text-sm font-semibold text-white">{label}</span>
    <span className="bg-blue-600 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold text-white">
      {count}
    </span>
  </button>
);