// hooks/useGameInit.ts
import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';

export const useGameInit = () => {
    const loadInitialData = useGameStore(state => state.loadInitialData);
    const gameMode = useGameStore(state => state.gameMode);
    const gameState = useGameStore(state => state.gameState);
    const handleGameOver = useGameStore(state => state.handleGameOver);
    
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // EFFET 1: Hydratation (Chargement des données initiales)
    useEffect(() => {
        loadInitialData();
    }, [loadInitialData]);
    
    // EFFET 2: Timer pour mode chrono 
    useEffect(() => {
        if (gameMode === 'chrono' && gameState.active && gameState.timeLeft > 0) {
            if (timerRef.current) clearInterval(timerRef.current);
            timerRef.current = setInterval(() => {
                useGameStore.setState(prev => {
                    if (!prev.gameState.active) {
                        if (timerRef.current) clearInterval(timerRef.current);
                        return prev;
                    }
                    if (prev.gameState.timeLeft <= 1) {
                        handleGameOver(false); 
                        if (timerRef.current) clearInterval(timerRef.current);
                        return { gameState: { ...prev.gameState, timeLeft: 0, active: false } };
                    }
                    return { gameState: { ...prev.gameState, timeLeft: prev.gameState.timeLeft - 1 } };
                });
            }, 1000);
        }

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [gameMode, gameState.active, gameState.timeLeft, handleGameOver]);
};
