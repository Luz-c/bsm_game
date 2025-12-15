'use client';

import { SignedIn, SignedOut, RedirectToSignIn } from '@clerk/nextjs';
import { useGameStore } from '@/store/useGameStore';
import { useGameWithAuth } from '@/hooks/useGameWithAuth';
import { LoginScreen } from '@/screens/LoginScreen';
import { HomeScreen } from '@/screens/HomeScreen';
import { GameScreen } from '@/screens/GameScreen';
import { StatsScreen } from '@/screens/StatsScreen';
import { LeaderboardScreen } from '@/screens/LeaderboardScreen';
import { SettingsScreen } from '@/screens/SettingsScreen';

export default function Home() {
  const screen = useGameStore(state => state.screen);
  const { isLoaded } = useGameWithAuth();

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Chargement...</div>
      </div>
    );
  }

  return (
    <>
      <SignedOut>
        <RedirectToSignIn />
      </SignedOut>
      <SignedIn>
        {screen === 'login' && <LoginScreen />}
        {screen === 'home' && <HomeScreen />}
        {screen === 'game' && <GameScreen />}
        {screen === 'stats' && <StatsScreen />}
        {screen === 'leaderboard' && <LeaderboardScreen />}
        {screen === 'settings' && <SettingsScreen />}
      </SignedIn>
    </>
  );
}
