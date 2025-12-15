// screens/StatsScreen.tsx
'use client';

import React from 'react';
import { Award, TrendingUp, Trophy } from 'lucide-react';
import { useGameStore, GameStore } from '../store/useGameStore'; // Import de GameStore
import { useShallow } from 'zustand/shallow'; // Import pour l'optimisation
import { StatCard } from '../components/StatCard'; 

// Définition de l'interface pour le sélecteur
interface StatsScreenSelector {
    stats: GameStore['stats'];
    achievements: GameStore['achievements'];
    setScreen: GameStore['setScreen'];
}

export const StatsScreen: React.FC = () => {
    // CORRECTION MAJEURE: Application de useShallow au sélecteur
    const { stats, achievements, setScreen }: StatsScreenSelector = useGameStore(
        useShallow(state => ({
            stats: state.stats,
            achievements: state.achievements,
            setScreen: state.setScreen,
        }))
    );

    // Calcul du taux de victoire (mémoïsé)
    const winRate = React.useMemo(() => {
        return stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0;
    }, [stats.played, stats.won]);
    
    const unlockedCount = React.useMemo(() => {
        return achievements.filter(a => a.unlocked).length;
    }, [achievements]);


    return (
        // NETTOYAGE CSS : Retrait de 'min-h-screen bg-slate-900 text-white' si géré dans RootLayout
        <div className="p-4"> 
            <div className="max-w-md mx-auto">
                <button onClick={() => setScreen('home')} className="text-slate-400 hover:text-blue-400 mb-6 flex items-center gap-1 pt-4 transition-colors">
                    ← Retour
                </button>
                
                <h2 className="text-3xl font-extrabold mb-8 flex items-center gap-3 text-blue-400">
                    <TrendingUp className="w-8 h-8" />
                    Statistiques de Carrière
                </h2>
                
                {/* Cartes de Stats Globales */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                    <StatCard label="Parties Jouées" value={stats.played} />
                    <StatCard label="Victoires" value={stats.won} />
                    <StatCard label="Taux de Victoire" value={`${winRate}%`} /> 
                    <StatCard label="Meilleure Série" value={stats.bestStreak} />
                    {/* Exemple d'ajout de la moyenne des tentatives */}
                    <StatCard label="Tent. Moyennes" value={stats.avgAttempts.toFixed(1)} /> 
                </div>

                {/* Achievements */}
                <h3 className="text-2xl font-bold mb-4 flex items-center gap-2 text-yellow-400">
                    <Trophy className="w-6 h-6" />
                    Réussites ({unlockedCount}/{achievements.length})
                </h3>
                <div className="space-y-3">
                    {achievements.map(ach => (
                        <div
                            key={ach.id}
                            className={`bg-slate-800/80 rounded-xl p-4 border transition-all ${
                                ach.unlocked 
                                    ? 'border-yellow-400 shadow-lg shadow-yellow-400/10' 
                                    : 'border-slate-700 opacity-60'
                            }`}
                        >
                            <div className="flex items-center gap-3">
                                <div className="text-3xl">{ach.icon}</div>
                                <div className="flex-1">
                                    <div className="font-bold text-white">{ach.name}</div>
                                    <div className="text-xs text-slate-400">{ach.desc}</div>
                                </div>
                                {ach.unlocked && <Award className="w-8 h-8 text-yellow-400 animate-bounce" />}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};