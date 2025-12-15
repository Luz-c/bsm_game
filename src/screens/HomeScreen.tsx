// screens/HomeScreen.tsx
'use client';

import React from 'react';
import { Target, Crown, Clock, Zap, Sparkles, Gift, Flame, Trophy, Settings, TrendingUp } from 'lucide-react';
import { useGameStore, GameStore } from '../store/useGameStore';
import { GameModeCard } from '../components/GameModeCard';
import { useShallow } from 'zustand/shallow';
import { NavButton } from '../components/NavButton'; 

interface HomeScreenSelector {
    player: GameStore['player'];
    startGame: GameStore['startGame'];
    setScreen: GameStore['setScreen'];
    dailyMission: GameStore['dailyMission'];
    screen: GameStore['screen'];
}

const calculateDifficultyText = (mode: string, level: number) => {
    if (mode === 'campaign') return `Niv. ${level} | Max: ${Math.min(10 + (level - 1) * 5, 100)}`;
    if (mode === 'chrono') return `30s max | Max: 1-${Math.min(50 + (level - 1) * 10, 200)}`;
    if (mode === 'survival') return `1 essai | Max: 1-${Math.min(100 + (level - 1) * 20, 500)}`;
    return `Illimité | Max: 1-${20 + (level - 1) * 5}`;
};

export const HomeScreen: React.FC = () => {
    const { 
        player, startGame, setScreen, dailyMission, screen
    }: HomeScreenSelector = useGameStore(
        useShallow(state => ({
            player: state.player,
            startGame: state.startGame,
            setScreen: state.setScreen,
            dailyMission: state.dailyMission,
            screen: state.screen,
        }))
    );

    return (
        <div className="relative pb-20"> 
            <div className="max-w-md mx-auto p-4">
                
                {/* Header */}
                <div className="flex items-center justify-between pt-4 pb-6 border-b border-slate-800">
                    <h1 className="text-2xl font-extrabold text-blue-400 tracking-wider">BSM Groupe</h1>
                    <div className="text-slate-500 text-sm">Devine. Gagne. Domine.</div>
                </div>

                {/* Profil du joueur - LECTURE SEULE */}
                <div className="bg-slate-800/80 backdrop-blur-sm rounded-xl p-4 my-6 border border-slate-700 shadow-xl shadow-slate-900/50">
                    <div className="flex items-center gap-3">
                        <div className="text-5xl">{player.avatar}</div>
                        <div className="flex-1">
                            <div className="font-extrabold text-lg text-white flex items-center justify-between">
                                <span>{player.name}</span>
                                <div className="flex items-center gap-1 text-orange-400 text-sm">
                                    <Flame className="w-4 h-4" />
                                    <span className="font-bold">{player.streak}</span>
                                </div>
                            </div>
                            <div className="text-xs text-blue-400 font-semibold mt-1">Niveau {player.level}</div>
                            <div className="bg-slate-700 rounded-full h-1.5 mt-2 overflow-hidden">
                                <div 
                                    className="bg-linear-to-r from-blue-500 to-purple-500 h-full transition-all duration-500"
                                    style={{ width: `${(player.xp % 100)}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mission Quotidienne */}
                <div className="bg-slate-800/80 rounded-xl p-4 mb-6 border border-yellow-700 shadow-md shadow-yellow-500/10">
                    <div className="flex items-center gap-2 mb-2">
                        <Gift className="w-5 h-5 text-yellow-400" />
                        <span className="font-bold text-yellow-300">Mission du Jour</span>
                    </div>
                    <p className="text-sm text-slate-300 mb-2">{dailyMission.desc}</p>
                    <div className="bg-slate-700 rounded-full h-1.5 overflow-hidden">
                        <div 
                            className="bg-linear-to-r from-yellow-400 to-orange-400 h-full"
                            style={{ width: `${(dailyMission.progress / dailyMission.max) * 100}%` }}
                        />
                    </div>
                    <div className="text-xs text-slate-500 mt-1 flex justify-between">
                        <span>{dailyMission.progress}/{dailyMission.max}</span>
                        <span className="text-orange-300">+ {dailyMission.reward} XP</span>
                    </div>
                </div>

                {/* Modes de Jeu */}
                <h2 className="text-xl font-bold mb-4 text-white border-l-4 border-blue-500 pl-2">Modes de Jeu</h2>
                <div className="space-y-3 mb-6">
                    <GameModeCard
                        icon={<Crown />}
                        title="Campagne"
                        desc={calculateDifficultyText('campaign', player.level)}
                        color="yellow"
                        onClick={() => startGame('campaign')}
                    />
                    <GameModeCard
                        icon={<Clock />}
                        title="Chrono"
                        desc={calculateDifficultyText('chrono', player.level)}
                        color="red"
                        onClick={() => startGame('chrono')}
                    />
                    <GameModeCard
                        icon={<Zap />}
                        title="Survie"
                        desc={calculateDifficultyText('survival', player.level)}
                        color="purple"
                        onClick={() => startGame('survival')}
                    />
                    <GameModeCard
                        icon={<Sparkles />}
                        title="Zen"
                        desc={calculateDifficultyText('zen', player.level)}
                        color="green"
                        onClick={() => startGame('zen')}
                    />
                </div>
            </div>
            
            {/* Barre de navigation fixe en bas */}
            <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-slate-800/90 backdrop-blur-md border-t border-slate-700 shadow-2xl shadow-slate-900/50">
                <div className="flex justify-around p-2">
                    <NavButton icon={<Target />} label="Accueil" onClick={() => setScreen('home')} isActive={screen === 'home'} />
                    <NavButton icon={<TrendingUp />} label="Stats" onClick={() => setScreen('stats')} isActive={screen === 'stats'} />
                    <NavButton icon={<Trophy />} label="Classement" onClick={() => setScreen('leaderboard')} isActive={screen === 'leaderboard'} />
                    <NavButton icon={<Settings />} label="Paramètres" onClick={() => setScreen('settings')} isActive={screen === 'settings'} />
                </div>
            </div>
        </div>
    );
};