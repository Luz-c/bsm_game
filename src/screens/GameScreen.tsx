// screens/GameScreen.tsx
'use client';

import React, { useState } from 'react';
import { Clock, Volume2, VolumeX, Target, Zap, Flame, ArrowUp } from 'lucide-react';
import { useGameStore, GameStore } from '../store/useGameStore'; 
import { useShallow } from 'zustand/shallow';
import { PowerUpButton } from '../components/PowerUpButton';

interface GameScreenSelector {
    gameState: GameStore['gameState'];
    gameMode: GameStore['gameMode'];
    setScreen: GameStore['setScreen'];
    sound: GameStore['sound'];
    setSound: GameStore['setSound'];
    makeGroupe: GameStore['makeGroupe'];
    powerUps: GameStore['powerUps'];
    usePowerUp: GameStore['usePowerUp'];
    startGame: GameStore['startGame'];
    nextLevel: GameStore['nextLevel'];
}

export const GameScreen: React.FC = () => {
    const { 
        gameState, gameMode, setScreen, sound, setSound, makeGroupe, 
        powerUps, usePowerUp, startGame, nextLevel 
    }: GameScreenSelector = useGameStore(useShallow(state => ({
        gameState: state.gameState,
        gameMode: state.gameMode,
        setScreen: state.setScreen,
        sound: state.sound,
        setSound: state.setSound,
        makeGroupe: state.makeGroupe,
        powerUps: state.powerUps,
        usePowerUp: state.usePowerUp,
        startGame: state.startGame,
        nextLevel: state.nextLevel,
    })));

    const [inputValue, setInputValue] = useState('');
    const [inputError, setInputError] = useState('');

    const numbers = React.useMemo(() => Array.from(
        { length: gameState.range.max - gameState.range.min + 1 },
        (_, i) => i + gameState.range.min
    ), [gameState.range.min, gameState.range.max]);

    const shouldUseInput = numbers.length > 25;
    const isWon = gameState.usedNumbers.includes(gameState.secret);

    const getColorClass = React.useCallback(() => {
        if (gameMode === 'chrono') {
            return gameState.timeLeft <= 5 ? 'text-red-400' : 'text-green-400';
        }
        
        const ratio = gameState.attempts / gameState.maxAttempts;
        if (ratio >= 0.8) return 'text-red-400';
        if (ratio >= 0.5) return 'text-yellow-400';
        return 'text-green-400';
    }, [gameMode, gameState.timeLeft, gameState.attempts, gameState.maxAttempts]);

    const handleInputSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setInputError('');

        const num = parseInt(inputValue, 10);

        if (isNaN(num)) {
            setInputError('Veuillez entrer un nombre valide');
            return;
        }

        if (num < gameState.range.min || num > gameState.range.max) {
            setInputError(`Le nombre doit être entre ${gameState.range.min} et ${gameState.range.max}`);
            return;
        }

        makeGroupe(num);
        setInputValue('');
    };


    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 p-4 flex flex-col">
            <div className="max-w-md mx-auto flex-1 flex flex-col w-full">
                {/* Header */}
                <div className="flex items-center justify-between mb-6 pt-4">
                    <button 
                        onClick={() => setScreen('home')} 
                        className="px-3 py-2 text-slate-300 hover:text-blue-400 flex items-center gap-1 transition-colors hover:bg-slate-800/50 rounded-lg text-sm"
                    >
                        ← Retour
                    </button>
                    <div className="text-xl font-bold text-blue-400">
                        Niveau {gameState.level} • {gameMode.toUpperCase()}
                    </div>
                    <button 
                        onClick={() => setSound(!sound)} 
                        className="px-3 py-2 text-blue-400 hover:text-white hover:bg-slate-800/50 rounded-lg transition-colors"
                    >
                        {sound ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    </button>
                </div>

                {/* Main Content */}
                <div className="flex-1 flex flex-col gap-4">
                    {/* Stats Cards */}
                    <div className="grid grid-cols-2 gap-3">
                        {/* Plage */}
                        <div className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 rounded-2xl p-4 border border-blue-700/30">
                            <div className="text-xs font-semibold text-blue-300 uppercase mb-2">Plage</div>
                            <div className="text-3xl font-black text-blue-400">
                                {gameState.range.min}-{gameState.range.max}
                            </div>
                            <div className="text-xs text-slate-400 mt-1">{numbers.length} choix</div>
                        </div>

                        {/* Essais ou Temps */}
                        {gameMode === 'chrono' ? (
                            <div className="bg-gradient-to-br from-red-900/40 to-red-800/20 rounded-2xl p-4 border border-red-700/30">
                                <div className="text-xs font-semibold text-red-300 uppercase mb-2">Temps</div>
                                <div className={`text-3xl font-black flex items-center gap-2 ${getColorClass()}`}>
                                    <Clock className="w-6 h-6" />
                                    {gameState.timeLeft}s
                                </div>
                            </div>
                        ) : (
                            <div className="bg-gradient-to-br from-yellow-900/40 to-yellow-800/20 rounded-2xl p-4 border border-yellow-700/30">
                                <div className="text-xs font-semibold text-yellow-300 uppercase mb-2">Essais</div>
                                <div className={`text-3xl font-black ${getColorClass()}`}>
                                    {gameState.maxAttempts - gameState.attempts}/{gameState.maxAttempts}
                                </div>
                            </div>
                        )}

                        {/* Score */}
                        <div className="bg-gradient-to-br from-green-900/40 to-green-800/20 rounded-2xl p-4 border border-green-700/30 col-span-2">
                            <div className="text-xs font-semibold text-green-300 uppercase mb-2">Score</div>
                            <div className="text-3xl font-black text-green-400">{gameState.score} pts</div>
                        </div>
                    </div>

                    {/* Indice */}
                    {gameState.hints.length > 0 && gameState.active && (
                        <div className="bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-2xl p-4 border border-cyan-500/30">
                            <div className="text-xl font-bold text-cyan-300 mb-1">
                                {gameState.hints[gameState.hints.length - 1].hint}
                            </div>
                            <div className="text-sm text-cyan-200">
                                {gameState.hints[gameState.hints.length - 1].proximity}
                            </div>
                        </div>
                    )}

                    {/* Power-ups - NO SCROLLBAR */}
                    <div className="bg-slate-800/30 rounded-2xl p-3 border border-slate-700/30">
                        <div className="text-xs font-semibold text-slate-400 uppercase mb-2">Pouvoirs</div>
                        <div className="flex gap-2">
                            <PowerUpButton icon={<Target />} label="50/50" type="fifty" count={powerUps.fifty} onClick={usePowerUp} />
                            <PowerUpButton icon={<Zap />} label="Indice" type="hint" count={powerUps.hint} onClick={usePowerUp} />
                            {gameMode !== 'survival' && gameMode !== 'zen' && (
                                <PowerUpButton icon={<Flame />} label="Essai+" type="freeze" count={powerUps.freeze} onClick={usePowerUp} />
                            )}
                        </div>
                    </div>

                    {/* Saisie */}
                    {gameState.active && (
                        <>
                            {shouldUseInput ? (
                                <form onSubmit={handleInputSubmit} className="space-y-2 flex-1 flex flex-col justify-center">
                                    <input
                                        type="number"
                                        value={inputValue}
                                        onChange={(e) => {
                                            setInputValue(e.target.value);
                                            setInputError('');
                                        }}
                                        placeholder={`${gameState.range.min}-${gameState.range.max}`}
                                        className="px-4 py-3 bg-slate-800 border-2 border-slate-700 rounded-xl text-white text-xl font-bold placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-center"
                                        autoFocus
                                    />
                                    {inputError && (
                                        <p className="text-red-400 text-xs text-center">⚠️ {inputError}</p>
                                    )}
                                    <button
                                        type="submit"
                                        className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-lg"
                                    >
                                        Proposer
                                    </button>
                                </form>
                            ) : (
                                <div className="bg-slate-800/30 rounded-2xl p-3 border border-slate-700/30 flex-1 flex flex-col justify-center">
                                    <div className="grid grid-cols-5 gap-2">
                                        {numbers.map(num => (
                                            <button
                                                key={num}
                                                onClick={() => makeGroupe(num)}
                                                disabled={gameState.usedNumbers.includes(num)}
                                                className={`aspect-square rounded-lg font-bold text-xs transition-all border ${
                                                    gameState.usedNumbers.includes(num)
                                                        ? 'bg-slate-700 text-slate-500 cursor-not-allowed border-slate-700'
                                                        : 'bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 border-blue-400 hover:border-blue-300 hover:scale-110 shadow-lg text-white'
                                                }`}
                                            >
                                                {num}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Modal de fin de partie */}
                {!gameState.active && gameState.secret > 0 && (
                    <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                        <div className={`${isWon ? 'bg-gradient-to-br from-green-900/40 to-blue-900/40 border-green-500/50' : 'bg-gradient-to-br from-red-900/40 to-slate-900/40 border-red-500/50'} rounded-3xl p-8 text-center border-2 shadow-2xl max-w-sm w-full`}>
                            <div className="text-6xl mb-4 animate-bounce">
                                {isWon ? '🎉' : '💔'}
                            </div>
                            
                            <h2 className={`text-3xl font-black mb-3 ${isWon ? 'text-green-400' : 'text-red-400'}`}>
                                {isWon ? 'Victoire !' : 'Défaite !'}
                            </h2>

                            <div className="bg-slate-800/60 rounded-xl p-3 mb-5 border border-slate-700">
                                <p className="text-slate-400 text-xs mb-1">Le nombre était</p>
                                <p className="text-4xl font-black text-blue-400">{gameState.secret}</p>
                            </div>

                            {isWon && (
                                <div className="bg-gradient-to-r from-yellow-900/40 to-orange-900/40 rounded-xl p-3 mb-5 border border-yellow-700/30">
                                    <p className="text-slate-300 text-xs mb-1">Points gagnés</p>
                                    <p className="text-3xl font-black text-yellow-400">
                                        +{Math.max(0, (gameState.maxAttempts - gameState.attempts) * 20 + 100)}
                                    </p>
                                </div>
                            )}

                            <div className="space-y-2">
                                {isWon ? (
                                    <button
                                        onClick={() => nextLevel()}
                                        className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold rounded-xl transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2 shadow-lg"
                                    >
                                        <ArrowUp className="w-5 h-5" />
                                        Niveau Suivant
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => startGame(gameMode)}
                                        className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-lg"
                                    >
                                        Réessayer
                                    </button>
                                )}
                                
                                <button
                                    onClick={() => setScreen('home')}
                                    className="w-full py-3 bg-slate-700 hover:bg-slate-600 rounded-xl text-slate-200 font-bold transition-colors text-sm"
                                >
                                    Accueil
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};