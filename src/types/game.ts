// src/types/game.ts (CORRIGÉ)
export type GameMode = 'campaign' | 'chrono' | 'survival' | 'zen';
export type Screen = 'home' | 'game' | 'stats' | 'leaderboard' | 'settings'; // 'login' retiré, car l'auth est gérée par Clerk

// Type pour les notifications
export type NotificationType = 'success' | 'error' | 'info';

// Structure du joueur
export interface PlayerState {
  clerkId: string | null; // <--- AJOUT CLERK ID
  name: string;
  avatar: string;
  level: number;
  xp: number;
  achievements: string[]; 
  streak: number;
}

// Structure de l'état du jeu
export interface GameState {
  secret: number;
  attempts: number;
  maxAttempts: number;
  range: { min: number; max: number };
  score: number;
  level: number;
  active: boolean;
  timeLeft: number;
  usedNumbers: number[];
  hints: { num: number; hint: string; proximity: string }[];
}

// Structure des Power-Ups
export interface PowerUps {
  fifty: number;
  hint: number;
  freeze: number;
  double: number;
}

// Structure des Statistiques
export interface Stats {
  played: number;
  won: number;
  avgAttempts: number;
  bestStreak: number;
}

// Structure d'une Réussite (Achievement)
export interface Achievement {
  id: string;
  name: string;
  desc: string;
  icon: string;
  unlocked: boolean;
}

// Structure d'une entrée du Classement
export interface LeaderboardEntry {
  name: string;
  score: number;
  avatar: string;
  date: number;
}

// Structure de la Mission Quotidienne
export interface DailyMission {
  desc: string;
  progress: number;
  max: number;
  reward: number;
}

// Structure de la Notification
export interface NotificationState {
  msg: string;
  type: NotificationType;
}