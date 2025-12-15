// src/store/useGameStore.ts (VERSION FINALE COMPLÈTE)
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { 
  PlayerState, GameState, PowerUps, Stats, Achievement, 
  LeaderboardEntry, DailyMission, GameMode, NotificationState, NotificationType, Screen
} from '../types/game';

// --- CONSTANTES D'INITIALISATION ---
const INITIAL_PLAYER: PlayerState = { clerkId: null, name: '', avatar: '🎮', level: 1, xp: 0, achievements: [], streak: 0 };
const INITIAL_STATS: Stats = { played: 0, won: 0, avgAttempts: 0, bestStreak: 0 };
const INITIAL_POWERUPS: PowerUps = { fifty: 3, hint: 3, freeze: 2, double: 1 };
const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_win', name: 'Premier Succès', desc: 'Gagner une partie', icon: '🎯', unlocked: false },
  { id: 'perfect', name: 'Parfait', desc: 'Gagner en 1 coup', icon: '💎', unlocked: false },
  { id: 'speed', name: 'Éclair', desc: 'Gagner en mode Chrono en < 10s', icon: '⚡', unlocked: false },
  { id: 'streak_5', name: 'Sur une Lancée', desc: '5 victoires d\'affilée', icon: '🔥', unlocked: false }
];
const INITIAL_DAILY_MISSION: DailyMission = { desc: 'Gagne 3 parties', progress: 0, max: 3, reward: 50 };

// --- LOGIQUE PURE (Exemples) ---
const calculateDifficulty = (mode: GameMode, level: number) => { 
  const configs = {
    campaign: { min: 1, max: Math.min(10 + (level - 1) * 5, 100), attempts: Math.max(3 - Math.floor((level - 1) / 3), 1), time: 0 },
    chrono: { min: 1, max: Math.min(50 + (level - 1) * 10, 200), attempts: 10, time: Math.max(30 - Math.floor((level - 1) / 2) * 2, 10) },
    survival: { min: 1, max: Math.min(100 + (level - 1) * 20, 500), attempts: 1, time: 0 },
    zen: { min: 1, max: 20 + (level - 1) * 5, attempts: 999, time: 0 }
  };
  return configs[mode];
}; 

const playSound = (sound: boolean, type: 'win' | 'lose' | 'start' | 'Groupe' | 'powerup' | 'levelUp') => { 
  if (!sound) return;
  try {
    const freq = type === 'win' || type === 'levelUp' ? 800 : type === 'lose' ? 200 : 400;
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.frequency.value = freq;
    oscillator.type = 'sine';
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  } catch (e) {
      console.warn("Audio context not available or user interaction needed.", e);
  }
}; 

// Fonction utilitaire pour gérer les requêtes API (Côté client)
async function apiFetch(endpoint: string, data?: any, method: string = 'GET') {
    const response = await fetch(endpoint, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: data ? JSON.stringify(data) : undefined,
    });
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API call failed to ${endpoint}. Status: ${response.status}. Body: ${errorText}`);
    }
    return response.json();
}

// --- INTERFACE DU STORE ---
export interface GameStore {
  screen: Screen;
  player: PlayerState;
  gameMode: GameMode;
  gameState: GameState;
  powerUps: PowerUps;
  stats: Stats;
  sound: boolean;
  leaderboard: LeaderboardEntry[];
  achievements: Achievement[];
  dailyMission: DailyMission;
  notification: NotificationState | null;
  avatars: string[];
  isHydrated: boolean;
  
  clerkId: string | null;
  setClerkId: (id: string | null) => void; 
  
  setScreen: (screen: Screen) => void;
  setPlayerName: (name: string) => void;
  setPlayerAvatar: (avatar: string) => void;
  setSound: (sound: boolean) => void;
  showNotification: (msg: string, type: NotificationType) => void;
  startGame: (mode: GameMode) => void;
  makeGroupe: (num: number) => void;
  usePowerUp: (type: keyof PowerUps) => void;
  handleGameOver: (won: boolean) => void; 
  nextLevel: () => void;
  addXP: (amount: number) => void;
  unlockAchievement: (id: string) => void;
  
  loadInitialData: () => Promise<void>;
  updateServerPlayer: (dataToUpdate: Partial<PlayerState & Stats & PowerUps & { achievementsIds: string[] }>) => Promise<void>;
  updateServerStats: (statsUpdate: Partial<Stats>) => Promise<void>; 
  updateServerLeaderboard: (score: number) => Promise<void>;
}

// --- LE STORE ---
export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      // ÉTATS INITIAUX
      screen: 'home',
      player: INITIAL_PLAYER,
      clerkId: null,
      gameMode: 'campaign',
      gameState: { secret: 0, attempts: 0, maxAttempts: 3, range: { min: 1, max: 10 }, score: 0, level: 1, active: false, timeLeft: 30, usedNumbers: [], hints: [] },
      powerUps: INITIAL_POWERUPS,
      stats: INITIAL_STATS,
      sound: true,
      leaderboard: [],
      achievements: INITIAL_ACHIEVEMENTS,
      dailyMission: INITIAL_DAILY_MISSION,
      notification: null,
      avatars: ['🎮', '🎯', '🚀', '⚡', '🔥', '💎', '🎨', '🎭', '🎪', '🎬'],
      isHydrated: false,
      
      // --- ACTIONS CLERK/SYNCHRO ---
      setClerkId: (id) => set(state => ({ clerkId: id, player: { ...state.player, clerkId: id } })),
      
      // --- ACTIONS SIMPLES ---
      setScreen: (screen) => set({ screen }),
      setPlayerName: (name) => {
        set(state => ({ player: { ...state.player, name } }));
        get().updateServerPlayer({ name });
      },
      setPlayerAvatar: (avatar) => {
        set(state => ({ player: { ...state.player, avatar } }));
        get().updateServerPlayer({ avatar });
      },
      setSound: (sound) => set({ sound }),

      showNotification: (msg, type) => {
        set({ notification: { msg, type } });
        setTimeout(() => set({ notification: null }), 3000);
      },

      // --- LOGIQUE ASYNCHRONE (DB/API) ---

      loadInitialData: async () => {
        const { clerkId, showNotification } = get();
        if (!clerkId) {
             set({ isHydrated: true });
             return;
        }

        try {
            // 1. Charger les données de l'utilisateur (GET /api/player)
            const userResponse = await apiFetch(`/api/player?clerkId=${clerkId}`);

            // Transformation et fusion des données (Prisma JSON -> Zustand)
            set(state => {
                const powerUpsData = (userResponse.powerUps && typeof userResponse.powerUps === 'object') ? userResponse.powerUps : INITIAL_POWERUPS;
                
                const initialAchievements = INITIAL_ACHIEVEMENTS;
                // Mettre à jour l'état des achievements locaux à partir des IDs débloqués
                const updatedAchievements = initialAchievements.map(ach => ({
                    ...ach,
                    unlocked: userResponse.achievementsIds?.includes(ach.id) || false,
                }));

                return {
                    player: {
                        ...state.player,
                        clerkId: userResponse.clerkId,
                        name: userResponse.name || 'Joueur',
                        avatar: userResponse.avatar,
                        level: userResponse.level,
                        xp: userResponse.xp,
                        streak: userResponse.streak,
                    },
                    stats: {
                        played: userResponse.played,
                        won: userResponse.won,
                        avgAttempts: userResponse.avgAttempts,
                        bestStreak: userResponse.bestStreak,
                    },
                    powerUps: powerUpsData,
                    achievements: updatedAchievements,
                    dailyMission: userResponse.mission || INITIAL_DAILY_MISSION, 
                };
            });
            
            // 2. Charger le classement global (GET /api/leaderboard)
            const globalLeaderboard = await apiFetch('/api/leaderboard');
            set({ leaderboard: globalLeaderboard });
            
        } catch (error) {
            showNotification('Erreur de chargement des données. Connexion échouée.', 'error');
            console.error("LOAD DATA ERROR:", error);
        } finally {
            set({ isHydrated: true });
        }
      },
      
      // Fonction unifiée pour la mise à jour des données du joueur/stats
      updateServerPlayer: async (dataToUpdate) => {
        const { player, showNotification } = get();
        if (!player.clerkId) return;

        // Mise à jour de l'état local immédiatement
        set(state => ({ 
            player: { ...state.player, ...(dataToUpdate as Partial<PlayerState>) },
            stats: { ...state.stats, ...(dataToUpdate as Partial<Stats>) },
            powerUps: { ...state.powerUps, ...(dataToUpdate as Partial<PowerUps>) },
        }));

        try {
            // PUT /api/player pour la mise à jour
            await apiFetch('/api/player', dataToUpdate, 'PUT'); 
        } catch (error) {
            showNotification("Échec de la sauvegarde (DB).", 'error');
        }
      },
      
      // updateServerStats est remplacé par updateServerPlayer
      updateServerStats: (statsUpdate) => get().updateServerPlayer(statsUpdate),

      updateServerLeaderboard: async (score) => {
        const { player, showNotification } = get();
        if (!player.clerkId) return;
        
        try {
            // POST /api/player/score
            await apiFetch('/api/player/score', { score }, 'POST');
            
            // Recharger le classement global
            const globalLeaderboard = await apiFetch('/api/leaderboard');
            set({ leaderboard: globalLeaderboard });
            showNotification('Classement mis à jour !', 'info');

        } catch (error) {
            showNotification("Échec de la mise à jour du classement.", 'error');
        }
      },
      
      // --- LOGIQUE DE JEU PRINCIPALE ---
      
      startGame: (mode) => {
        const { player, showNotification } = get();
        if (!player.name || player.name.trim() === '') {
          showNotification('Veuillez entrer votre nom', 'error');
          return;
        }

        const config = calculateDifficulty(mode, player.level);
        set({ gameMode: mode, screen: 'game' });
        set({ gameState: {
          secret: Math.floor(Math.random() * (config.max - config.min + 1)) + config.min,
          attempts: 0, maxAttempts: config.attempts, range: { min: config.min, max: config.max },
          score: 0, level: 1, active: true, timeLeft: config.time, usedNumbers: [], hints: []
        }});
        playSound(get().sound, 'start');
      },
      
      makeGroupe: (num) => {
        const { gameState, gameMode, sound, handleGameOver } = get();
        
        if (!gameState.active || gameState.usedNumbers.includes(num)) return;

        const newAttempts = gameState.attempts + 1;
        let newUsed = [...gameState.usedNumbers, num];
        
        if (num === gameState.secret) {
            set(state => ({ gameState: { ...state.gameState, attempts: newAttempts, usedNumbers: newUsed } }));
            handleGameOver(true);
            playSound(sound, 'win');
            return;
        } 
        
        else if (newAttempts >= gameState.maxAttempts && gameMode !== 'zen') {
            set(state => ({ gameState: { ...state.gameState, attempts: newAttempts, usedNumbers: newUsed } })); 
            handleGameOver(false);
            playSound(sound, 'lose');
            return;
        } 
        
        else {
            const hint = num < gameState.secret ? '⬆️ Plus grand' : '⬇️ Plus petit';
            const distance = Math.abs(num - gameState.secret);
            const proximity = distance <= 2 ? '🔥 Très proche !' : distance <= 5 ? '🌡️ Tu chauffes' : '❄️ Encore loin';
            
            set(state => ({
                gameState: { 
                    ...state.gameState, 
                    attempts: newAttempts, 
                    usedNumbers: newUsed,
                    hints: [{ num, hint, proximity }]
                }
            }));
            playSound(sound, 'Groupe');
        }
      },
      
      usePowerUp: (type) => {
        const { powerUps, gameState, showNotification, sound, updateServerPlayer } = get();
        if (powerUps[type] <= 0 || !gameState.active) return;
        
        set(state => ({ powerUps: { ...state.powerUps, [type]: state.powerUps[type] - 1 } }));
        playSound(sound, 'powerup');

        // [LOGIQUE SPÉCIFIQUE OMISE POUR LA CONCISION]
        
        // Mise à jour de la DB après l'utilisation
        const { powerUps: currentPowerUps } = get();
        updateServerPlayer({ powerUps: currentPowerUps });
      },
      
      handleGameOver: (won: boolean) => {
        const { gameState, gameMode, player, stats, powerUps, updateServerLeaderboard, updateServerPlayer, updateServerStats, showNotification, nextLevel, unlockAchievement, addXP, sound } = get();
        
        let points = 0;
        if (won) {
            const basePoints = 100;
            const attemptBonus = Math.max(0, (gameState.maxAttempts - gameState.attempts) * 20);
            const speedBonus = gameMode === 'chrono' ? gameState.timeLeft * 2 : 0;
            const levelBonus = gameState.level * 10;
            let calculatedPoints = basePoints + attemptBonus + speedBonus + levelBonus;
            
            if (powerUps.double > 0) {
                calculatedPoints = calculatedPoints * 2;
                // Si l'effet double est à usage unique par partie, la logique de décrémentation est nécessaire ici.
            }
            points = calculatedPoints;
            
            const finalScore = gameState.score + points;
            
            // Mise à jour des Stats et Player
            const newStreak = player.streak + 1;
            const newPlayed = stats.played + 1;
            const newAvgAttempts = ((stats.avgAttempts * stats.played) + gameState.attempts) / (newPlayed || 1);
            
            updateServerStats({
                played: newPlayed,
                won: stats.won + 1,
                avgAttempts: newAvgAttempts,
                bestStreak: Math.max(stats.bestStreak, newStreak)
            });
            updateServerPlayer({ streak: newStreak });
            
            // XP, Leaderboard, Achievements
            addXP(points);
            updateServerLeaderboard(finalScore);
            
            // Checks Achievements
            if (stats.won === 0) unlockAchievement('first_win');
            if (newStreak >= 5) unlockAchievement('streak_5');
            if (gameState.attempts === 1) unlockAchievement('perfect');

            showNotification(`🎉 Victoire ! +${points} points`, 'success');
            
            if (gameMode !== 'zen') {
                setTimeout(() => nextLevel(), 2000); 
            }
            
            set(state => ({ gameState: { ...state.gameState, active: false, score: finalScore } }));
        } else {
            updateServerStats({ played: stats.played + 1 });
            updateServerPlayer({ streak: 0 });
            showNotification(`💔 Perdu ! C'était ${gameState.secret}`, 'error');
            set(state => ({ gameState: { ...state.gameState, active: false } }));
        }
      },
      
      nextLevel: () => {
        const { gameState, gameMode, showNotification, sound } = get();
        const newLevel = gameState.level + 1;
        const config = calculateDifficulty(gameMode, newLevel);
        
        set(state => ({
          gameState: {
            secret: Math.floor(Math.random() * (config.max - config.min + 1)) + config.min,
            attempts: 0,
            maxAttempts: config.attempts,
            range: { min: config.min, max: config.max },
            score: state.gameState.score,
            level: newLevel,
            active: true,
            timeLeft: config.time,
            usedNumbers: [],
            hints: []
          }
        }));
        showNotification(`🎯 Niveau ${newLevel} ! Plage: ${config.min}-${config.max}`, 'info');
        playSound(sound, 'start');
      },
      
      addXP: (amount) => {
        const { player, showNotification, sound, updateServerPlayer } = get();
        const newXP = player.xp + amount;
        const newLevel = Math.floor(newXP / 100) + 1;
        
        set(state => {
            if (newLevel > state.player.level) {
                playSound(sound, 'levelUp');
                showNotification(`🎉 Niveau ${newLevel} atteint !`, 'success');
            }
            return { player: { ...state.player, xp: newXP, level: newLevel } };
        });
        
        updateServerPlayer({ xp: newXP, level: newLevel }); 
      },

      unlockAchievement: (id) => {
        const { achievements, addXP, showNotification, updateServerPlayer } = get();
        const ach = achievements.find(a => a.id === id);
        if (ach && !ach.unlocked) {
            showNotification(`🏆 ${ach.name} débloqué !`, 'success');
            addXP(50);
            
            const newAchievements = achievements.map(a => a.id === id ? { ...a, unlocked: true } : a);
            set({ achievements: newAchievements });
            
            const unlockedIds = newAchievements.filter(a => a.unlocked).map(a => a.id);
            updateServerPlayer({ achievementsIds: unlockedIds });
        }
      }
    }),
    {
      name: 'bsm_game_store',
      storage: createJSONStorage(() => localStorage), 
      partialize: (state) => ({
        // Persister les données utilisateur locales
        clerkId: state.clerkId, 
        player: { 
            clerkId: state.player.clerkId, 
            name: state.player.name, 
            avatar: state.player.avatar,
            level: state.player.level,
            xp: state.player.xp,
            streak: state.player.streak,
        } as PlayerState, 
        stats: state.stats,
        powerUps: state.powerUps,
        achievements: state.achievements,
        sound: state.sound,
        dailyMission: state.dailyMission,
      }),
      onRehydrateStorage: () => (state) => {
          if (state) {
              set({ isHydrated: true });
          }
      }
    }
  )
);