// components/NavButton.tsx (Version Tab-style)
import React from 'react';

interface NavButtonProps {
  icon: React.ReactElement<React.HTMLAttributes<HTMLElement>>;
  label: string;
  onClick: () => void;
  isActive: boolean; // Ajout de la prop isActive
}

export const NavButton: React.FC<NavButtonProps> = ({ icon, label, onClick, isActive }) => (
  <button
    onClick={onClick}
    className={`flex-1 flex flex-col items-center p-2 transition-all duration-300 ${
      isActive ? 'text-blue-400' : 'text-slate-500 hover:text-blue-300'
    }`}
  >
    {/* Icône avec ajustement de couleur selon l'état actif */}
    {React.cloneElement(icon, { className: `w-6 h-6 ${isActive ? 'text-blue-400' : 'text-slate-500'}` })}
    <span className="text-xs mt-1 font-medium">{label}</span>
    {isActive && <div className="h-1 w-6 bg-blue-400 rounded-full mt-1 transition-all"></div>}
  </button>
);