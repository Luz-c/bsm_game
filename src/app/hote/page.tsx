'use client';

import React from 'react';
import { useGameStore } from '../../store/useGameStore'; 
import { useGameInit } from '../../hooks/useGameInit';
import { HomeScreen } from '../../screens/HomeScreen';
import { GameScreen } from '../../screens/GameScreen';
import { StatsScreen } from '../../screens/StatsScreen';
import { LeaderboardScreen } from '../../screens/LeaderboardScreen';
import { SettingsScreen } from '../../screens/SettingsScreen';
import { Notification } from '../../components/ui/Notification';
import { redirect } from 'next/navigation';

// NOTE: Le composant BsmGroupe original est renommé en App.
const BsmGroupe = () => {
  useGameInit(); // Initialise le store et les effets globaux
  
  const player = useGameStore(state => state.player);
  if (!player.name) {
    // Si le joueur n'est pas connecté, afficher l'écran de connexion
    redirect('/');
  }
  const screen = useGameStore(state => state.screen);
  const notification = useGameStore(state => state.notification);
  const isHydrated = useGameStore(state => state.isHydrated);

  if (!isHydrated) {
    // Écran de chargement pendant l'hydratation des données DB/Local
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <div className="text-xl font-semibold animate-pulse text-blue-400">Chargement des données...</div>
      </div>
    );
  }

  const renderScreen = () => {
    switch (screen) {
      case 'home':
        return <HomeScreen />;
      case 'game':
        return <GameScreen />;
      case 'stats':
        return <StatsScreen />;
      case 'leaderboard':
        return <LeaderboardScreen />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-900">
      <Notification notification={notification} />
      {renderScreen()}
      
      {/* Styles d'animation conservés pour la notification */}
      <style global jsx>{`
        @keyframes slide-down {
          from { transform: translate(-50%, -100%); opacity: 0; }
          to { transform: translate(-50%, 0); opacity: 1; }
        }
        .animate-slide-down {
          animation: slide-down 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default BsmGroupe;