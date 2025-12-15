// screens/LeaderboardScreen.tsx
'use client';

import React from 'react';
import { Trophy, Crown } from 'lucide-react';
import { useGameStore, GameStore } from '../store/useGameStore'; // Import de GameStore pour le typage
import { useShallow } from 'zustand/shallow'; // <-- NOUVEAU: Pour l'optimisation

// Définition de l'interface pour le sélecteur
interface LeaderboardScreenSelector {
    leaderboard: GameStore['leaderboard'];
    setScreen: GameStore['setScreen'];
}

export const LeaderboardScreen: React.FC = () => {
    // CORRECTION MAJEURE: Application de useShallow au sélecteur
    const { leaderboard, setScreen }: LeaderboardScreenSelector = useGameStore(
        useShallow(state => ({
            leaderboard: state.leaderboard,
            setScreen: state.setScreen,
        }))
    );
    
    // Logique pour le style des rangs (Mémoïsée pour l'efficacité)
    const getRankStyle = React.useCallback((idx: number) => {
        switch (idx) {
            case 0:
                // Rang 1 : Or/Jaune éclatant
                return 'text-yellow-400 border-yellow-400 bg-yellow-400/10 shadow-xl shadow-yellow-400/20';
            case 1:
                // Rang 2 : Argent/Gris clair
                return 'text-slate-300 border-slate-300 bg-slate-300/10';
            case 2:
                // Rang 3 : Bronze/Ambre foncé
                return 'text-amber-600 border-amber-600 bg-amber-600/10';
            default:
                // Rangs suivants
                return 'text-slate-500 border-slate-700 bg-slate-800/80';
        }
    }, []);

    return (
        // NETTOYAGE CSS : Retrait de 'min-h-screen bg-slate-900 text-white' si géré dans RootLayout
        <div className="p-4"> 
            <div className="max-w-md mx-auto">
                <button onClick={() => setScreen('home')} className="text-slate-400 hover:text-blue-400 mb-6 flex items-center gap-1 pt-4 transition-colors">
                    ← Retour
                </button>
                
                <h2 className="text-3xl font-extrabold mb-8 flex items-center gap-3 text-yellow-400">
                    <Crown className="w-8 h-8" />
                    Classement Mondial
                </h2>
                
                <div className="space-y-3">
                    {leaderboard.map((entry, idx) => (
                        <div
                            key={idx}
                            className={`rounded-xl p-4 border flex items-center gap-4 transition-transform hover:scale-[1.01] ${getRankStyle(idx)}`}
                        >
                            <div className="w-8 text-2xl font-bold">
                                {idx === 0 ? <Crown className="w-6 h-6 fill-yellow-400 text-yellow-400" /> : `#${idx + 1}`}
                            </div>
                            
                            <div className="text-3xl">{entry.avatar}</div>
                            
                            <div className="flex-1">
                                <div className="font-extrabold text-white">{entry.name}</div>
                                <div className="text-xs text-slate-400">
                                    {new Date(entry.date).toLocaleDateString()}
                                </div>
                            </div>
                            
                            <div className="text-2xl font-extrabold text-blue-400">{entry.score}</div>
                        </div>
                    ))}
                </div>

                {leaderboard.length === 0 && (
                    <div className="text-center text-slate-500 py-12 bg-slate-800 rounded-xl border border-slate-700">
                        <Trophy className="w-10 h-10 mx-auto mb-3 text-slate-600" />
                        <p>Aucun score enregistré. Soyez le premier !</p>
                    </div>
                )}
            </div>
        </div>
    );
};