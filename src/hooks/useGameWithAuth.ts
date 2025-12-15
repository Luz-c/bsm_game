// hooks/useGameWithAuth.ts
'use client';

import { useEffect, useCallback } from 'react';
import { useUser } from '@clerk/nextjs';
import { useGameStore } from '@/store/useGameStore';

/**
 * Hook pour synchroniser le store Zustand avec Clerk et la base de données
 */
export function useGameWithAuth() {
  const { user, isLoaded } = useUser();
  const { setPlayerName, setPlayerAvatar, loadInitialData, updateServerPlayer } = useGameStore();

  // Charger les données du joueur depuis la DB au montage
  useEffect(() => {
    if (!isLoaded) return;

    if (user) {
      // Synchroniser les infos de Clerk
      setPlayerName(user.fullName || user.username || 'Joueur');
      
      // Charger les données de la DB
      loadInitialData();
    }
  }, [isLoaded, user, setPlayerName, loadInitialData]);

  return { user, isLoaded };
}
