// components/GameModeCard.tsx (Version Glow/Minimaliste)
import React from 'react';

interface GameModeCardProps {
  icon: React.ReactElement<React.HTMLAttributes<HTMLElement>>;
  title: string;
  desc: string;
  color: string; // Ex: 'blue', 'yellow', 'red'
  onClick: () => void;
}

export const GameModeCard: React.FC<GameModeCardProps> = ({ icon, title, desc, color, onClick }) => {
  const primaryColor = `text-${color}-400`;
  const bgColor = `bg-slate-800/80 hover:bg-slate-700/80`;
  const shadowColor = `shadow-${color}-500/30`;

  return (
    <button
      onClick={onClick}
      className={`w-full ${bgColor} backdrop-blur-md rounded-xl p-4 transition-all duration-300 text-left 
                  border border-slate-700 hover:border-${color}-500 
                  hover:shadow-lg ${shadowColor}`}
    >
      <div className="flex items-center gap-4">
        {/* Icône avec effet de lumière */}
        <div className={`w-10 h-10 rounded-lg bg-slate-900 flex items-center justify-center border border-${color}-600/50 shadow-inner shadow-${color}-500/10`}>
          {React.cloneElement(icon, { className: `w-5 h-5 ${primaryColor}` })}
        </div>
        
        <div className="flex-1">
          <div className="font-bold text-lg text-white">{title}</div>
          <div className="text-sm text-slate-400">{desc}</div>
        </div>
        
        {/* Flèche de navigation subtile */}
        <span className={`text-xl ${primaryColor}`}>›</span>
      </div>
    </button>
  );
};