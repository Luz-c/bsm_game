// components/StatCard.tsx
import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value }) => (
  <div className="bg-slate-700/80 backdrop-blur-lg rounded-xl p-4 border border-slate-600 shadow-md">
    <div className="text-3xl font-extrabold mb-1 text-blue-400">{value}</div>
    <div className="text-sm text-slate-400">{label}</div>
  </div>
);