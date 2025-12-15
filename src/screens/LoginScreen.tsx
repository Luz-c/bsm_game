// screens/LoginScreen.tsx
'use client';

import React, { useState } from 'react';
import { redirect } from 'next/navigation';
import { ArrowRight, Gamepad2 } from 'lucide-react';
import { useGameStore, GameStore } from '../store/useGameStore';
import { useShallow } from 'zustand/shallow';

interface LoginScreenSelector {
    setPlayerName: GameStore['setPlayerName'];
    setScreen: GameStore['setScreen'];
}

export const LoginScreen: React.FC = () => {
    const { setPlayerName, setScreen }: LoginScreenSelector = useGameStore(
        useShallow(state => ({
            setPlayerName: state.setPlayerName,
            setScreen: state.setScreen,
        }))
    );

    const [name, setName] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!name.trim()) {
            setError('Le nom ne peut pas être vide');
            return;
        }
        
        if (name.trim().length < 2) {
            setError('Le nom doit faire au moins 2 caractères');
            return;
        }

        setPlayerName(name.trim());
        redirect('/hote'); // Rediriger vers la page principale après la connexion
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Header */}
                <div className="text-center mb-12">
                    <div className="flex justify-center mb-6">
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full blur-xl opacity-75"></div>
                            <div className="relative bg-slate-900 p-6 rounded-full">
                                <Gamepad2 className="w-12 h-12 text-blue-400" />
                            </div>
                        </div>
                    </div>
                    
                    <h1 className="text-5xl font-black mb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                        BSM Groupe
                    </h1>
                    <p className="text-slate-400 text-lg">Devinez. Gagnez. Dominez.</p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-semibold text-slate-300 mb-3">
                            Quel est votre nom de joueur ?
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                                setError('');
                            }}
                            placeholder="Entrez votre pseudo..."
                            className="w-full px-4 py-3 bg-slate-800 border-2 border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                            autoFocus
                        />
                        {error && (
                            <p className="mt-2 text-red-400 text-sm flex items-center gap-1">
                                ⚠️ {error}
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold rounded-xl transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20"
                    >
                        Commencer l'aventure
                        <ArrowRight className="w-5 h-5" />
                    </button>
                </form>

                {/* Footer */}
                <div className="mt-12 text-center text-slate-500 text-sm">
                    <p>🎯 Trouvez le nombre secret</p>
                    <p className="mt-1">⚡ Progressez de niveau en niveau</p>
                    <p className="mt-1">🏆 Montez dans le classement</p>
                </div>
            </div>
        </div>
    );
};
