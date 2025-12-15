import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
  PlayerState, GameState, PowerUps, Stats, Achievement, 
  LeaderboardEntry, DailyMission, GameMode, NotificationState , NotificationType
} from '../types/game';

// Constantes d'initialisation (inspirées de votre code)
const INITIAL_PLAYER: PlayerState = { name: '', avatar: '🎮', level: 1, xp: 0, achievements: [], streak: 0 };
const INITIAL_STATS: Stats = { played: 0, won: 0, avgAttempts: 0, bestStreak: 0 };
const INITIAL_POWERUPS: PowerUps = { fifty: 3, hint: 3, freeze: 2, double: 1 };
const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_win', name: 'Premier Succès', desc: 'Gagner une partie', icon: '🎯', unlocked: false },
  { id: 'perfect', name: 'Parfait', desc: 'Gagner en 1 coup', icon: '💎', unlocked: false },
  { id: 'speed', name: 'Éclair', desc: 'Gagner en mode Chrono en < 10s', icon: '⚡', unlocked: false },
  { id: 'streak_5', name: 'Sur une Lancée', desc: '5 victoires d\'affilée', icon: '🔥', unlocked: false }
];
const INITIAL_DAILY_MISSION: DailyMission = { desc: 'Gagne 3 parties', progress: 0, max: 3, reward: 50 };

// ... (calculateDifficulty, playSound, etc.)
// J'ai omis le contenu de ces fonctions pour des raisons de concision, mais elles restent dans ce fichier.

// Fonction pour calculer la difficulté
const calculateDifficulty = (mode: GameMode, level: number) => {
  // ... (Logique de calculateDifficulty)
  const configs = {
    campaign: {
      min: 1,
      max: Math.min(10 + (level - 1) * 5, 100),
      attempts: Math.max(3 - Math.floor((level - 1) / 3), 1),
      time: 0
    },
    chrono: {
      min: 1,
      max: Math.min(50 + (level - 1) * 10, 200),
      attempts: 10,
      time: Math.max(30 - Math.floor((level - 1) / 2) * 2, 10)
    },
    survival: {
      min: 1,
      max: Math.min(100 + (level - 1) * 20, 500),
      attempts: 1,
      time: 0
    },
    zen: {
      min: 1,
      max: 20 + (level - 1) * 5,
      attempts: 999,
      time: 0
    }
  };
  return configs[mode];
};

export const useBsmGame = () => {
  // ÉTATS
  const [screen, setScreen] = useState<'home' | 'game' | 'stats' | 'leaderboard' | 'settings'>('home');
  const [player, setPlayer] = useState<PlayerState>(INITIAL_PLAYER);
  const [gameMode, setGameMode] = useState<GameMode>('campaign');
  const [gameState, setGameState] = useState<GameState>(() => ({
    secret: 0, attempts: 0, maxAttempts: 3, range: { min: 1, max: 10 },
    score: 0, level: 1, active: false, timeLeft: 30, usedNumbers: [], hints: []
  }));
  const [powerUps, setPowerUps] = useState<PowerUps>(INITIAL_POWERUPS);
  const [stats, setStats] = useState<Stats>(INITIAL_STATS);
  const [sound, setSound] = useState(true);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
  const [dailyMission, setDailyMission] = useState<DailyMission>(INITIAL_DAILY_MISSION);
  const [notification, setNotification] = useState<NotificationState | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // UTILITAIRES
  const playSound = (type: 'win' | 'lose' | 'start' | 'Groupe' | 'powerup' | 'levelUp') => {
    // ... (Implémentation de playSound)
    if (!sound) return;
    const freq = type === 'win' || type === 'levelUp' ? 800 : type === 'lose' ? 200 : 400;
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    // ... (suite de l'implémentation)
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.frequency.value = freq;
    oscillator.type = 'sine';
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  };

  const showNotification = useCallback((msg: string, type: NotificationType = 'info') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const addXP = useCallback((amount: number) => {
    setPlayer(prev => {
      const newXP = prev.xp + amount;
      const newLevel = Math.floor(newXP / 100) + 1;
      if (newLevel > prev.level) {
        showNotification(`🎉 Niveau ${newLevel} atteint !`, 'success');
        playSound('levelUp');
      }
      return { ...prev, xp: newXP, level: newLevel };
    });
  }, [showNotification]);

  const unlockAchievement = useCallback((id: string) => {
    setAchievements(prev => {
      const ach = prev.find(a => a.id === id);
      if (ach && !ach.unlocked) {
        showNotification(`🏆 ${ach.name} débloqué !`, 'success');
        addXP(50);
        return prev.map(a => a.id === id ? { ...a, unlocked: true } : a);
      }
      return prev;
    });
  }, [showNotification, addXP]);

  // LEADERBOARD
  const loadLeaderboard = useCallback(() => {
    try {
      const stored = localStorage.getItem('bsm_leaderboard') || '[]';
      setLeaderboard(JSON.parse(stored));
    } catch (e) {
      setLeaderboard([]);
    }
  }, []);

  const updateLeaderboard = useCallback((score: number) => {
    const entry: LeaderboardEntry = { name: player.name, score, avatar: player.avatar, date: Date.now() };
    setLeaderboard(prev => {
      const updated = [...prev, entry]
        .sort((a, b) => b.score - a.score)
        .slice(0, 10);
      localStorage.setItem('bsm_leaderboard', JSON.stringify(updated));
      return updated;
    });
  }, [player.name, player.avatar]);

  // LOGIQUE DU JEU
  const nextLevel = useCallback((prevGameState: GameState) => {
    const newLevel = prevGameState.level + 1;
    const config = calculateDifficulty(gameMode, newLevel);

    setGameState({
      secret: Math.floor(Math.random() * (config.max - config.min + 1)) + config.min,
      attempts: 0,
      maxAttempts: config.attempts,
      range: { min: config.min, max: config.max },
      score: prevGameState.score + (prevGameState.active ? prevGameState.score : 0), // Accumule le score
      level: newLevel,
      active: true,
      timeLeft: config.time,
      usedNumbers: [],
      hints: []
    });

    showNotification(`🎯 Niveau ${newLevel} ! Plage: ${config.min}-${config.max}`, 'info');
    playSound('start');
  }, [gameMode, showNotification]);

  const handleGameOver = useCallback((won: boolean) => {
    if (timerRef.current) clearInterval(timerRef.current);

    setGameState(prev => {
      let points = 0;
      let finalScore = prev.score;

      if (won) {
        // Logique de calcul de points plus propre
        const basePoints = 100;
        const attemptBonus = Math.max(0, (prev.maxAttempts - prev.attempts) * 20);
        const speedBonus = gameMode === 'chrono' ? prev.timeLeft * 2 : 0;
        const levelBonus = prev.level * 10;
        points = basePoints + attemptBonus + speedBonus + levelBonus;
        finalScore = prev.score + points;

        // Mise à jour des stats et réussites
        setStats(s => ({
          played: s.played + 1,
          won: s.won + 1,
          avgAttempts: ((s.avgAttempts * s.played) + prev.attempts) / (s.played + 1),
          bestStreak: Math.max(s.bestStreak, player.streak + 1)
        }));
        setPlayer(p => ({ ...p, streak: p.streak + 1 }));

        addXP(points);
        updateLeaderboard(finalScore);

        // Check Achievements
        if (stats.won === 0) unlockAchievement('first_win');
        if (player.streak + 1 >= 5) unlockAchievement('streak_5');
        if (prev.attempts === 1) unlockAchievement('perfect');
        if (gameMode === 'chrono' && (30 - prev.timeLeft) < 10 && prev.level === 1) unlockAchievement('speed');

        showNotification(`🎉 Victoire ! +${points} points`, 'success');
        
        // Mode Campagne/Chrono/Survie: on passe au niveau suivant
        if (gameMode !== 'zen') {
           setTimeout(() => nextLevel(prev), 2000);
        }

      } else {
        setStats(s => ({ ...s, played: s.played + 1 }));
        setPlayer(p => ({ ...p, streak: 0 }));
        showNotification(`💔 Perdu ! C'était ${prev.secret}`, 'error');
      }

      return { ...prev, active: false, score: finalScore };
    });
  }, [gameMode, player.streak, stats.won, nextLevel, addXP, updateLeaderboard, unlockAchievement, showNotification]);

  const startGame = useCallback((mode: GameMode) => {
    if (!player.name) {
      showNotification('Veuillez entrer votre nom', 'error');
      return;
    }

    const config = calculateDifficulty(mode, 1);
    setGameMode(mode);
    setGameState({
      secret: Math.floor(Math.random() * (config.max - config.min + 1)) + config.min,
      attempts: 0,
      maxAttempts: config.attempts,
      range: { min: config.min, max: config.max },
      score: 0,
      level: 1,
      active: true,
      timeLeft: config.time,
      usedNumbers: [],
      hints: []
    });
    setScreen('game');
    playSound('start');
  }, [player.name, showNotification]);

  const makeGroupe = useCallback((num: number) => {
    setGameState(prev => {
      if (!prev.active || prev.usedNumbers.includes(num)) return prev;

      const newUsed = [...prev.usedNumbers, num];
      const newAttempts = prev.attempts + 1;

      if (num === prev.secret) {
        handleGameOver(true);
        playSound('win');
        return prev; // Le handleGameOver s'occupe de la suite
      } else {
        const hint = num < prev.secret ? '⬆️ Plus grand' : '⬇️ Plus petit';
        const distance = Math.abs(num - prev.secret);
        const proximity = distance <= 2 ? '🔥 Très proche !' : distance <= 5 ? '🌡️ Tu chauffes' : '❄️ Encore loin';

        // Perdu si tentatives max atteintes (sauf mode Zen)
        if (newAttempts >= prev.maxAttempts && gameMode !== 'zen') {
          handleGameOver(false);
          playSound('lose');
          return { ...prev, attempts: newAttempts, usedNumbers: newUsed }; // On met à jour les essais avant la fin
        } else {
          playSound('Groupe');
        }

        return {
          ...prev,
          attempts: newAttempts,
          usedNumbers: newUsed,
          hints: [{ num, hint, proximity }]
        };
      }
    });
  }, [handleGameOver, gameMode]);

  // Power-ups
  const usePowerUp = useCallback((type: keyof PowerUps) => {
    if (powerUps[type] <= 0 || !gameState.active) return;

    setPowerUps(prev => ({ ...prev, [type]: prev[type] - 1 }));
    playSound('powerup');

    if (type === 'fifty') {
      setGameState(prev => {
        const available = Array.from(
          { length: prev.range.max - prev.range.min + 1 },
          (_, i) => i + prev.range.min
        ).filter(n => !prev.usedNumbers.includes(n) && n !== prev.secret);

        // Retire 50% des nombres disponibles (arrondi au supérieur)
        const toRemoveCount = Math.ceil(available.length / 2);
        const toRemove = available.sort(() => Math.random() - 0.5).slice(0, toRemoveCount);
        showNotification(`${toRemoveCount} nombres éliminés !`, 'info');
        return { ...prev, usedNumbers: [...prev.usedNumbers, ...toRemove] };
      });
    } else if (type === 'hint') {
      const parity = gameState.secret % 2 === 0 ? 'pair' : 'impair';
      showNotification(`💡 Le nombre est ${parity}`, 'info');
    } else if (type === 'freeze') {
      setGameState(prev => ({ ...prev, maxAttempts: prev.maxAttempts + 1 }));
      showNotification('❄️ Un essai bonus !', 'info');
    }
  }, [powerUps, gameState.active, gameState.secret, showNotification]);

  // EFFETS
  // 1. Chargement des données au montage
  useEffect(() => {
    const saved = localStorage.getItem('bsm_player_data');
    if (saved) {
      const data = JSON.parse(saved);
      setPlayer(data.player || INITIAL_PLAYER);
      setStats(data.stats || INITIAL_STATS);
      setPowerUps(data.powerUps || INITIAL_POWERUPS);
      setAchievements(data.achievements || INITIAL_ACHIEVEMENTS);
    }
    loadLeaderboard();
  }, [loadLeaderboard]);

  // 2. Sauvegarde auto
  useEffect(() => {
    if (player.name) {
      localStorage.setItem('bsm_player_data', JSON.stringify({ player, stats, powerUps, achievements }));
    }
  }, [player, stats, powerUps, achievements]);

  // 3. Timer pour mode chrono
  useEffect(() => {
    if (gameMode === 'chrono' && gameState.active && gameState.timeLeft > 0) {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setGameState(prev => {
          if (prev.timeLeft <= 1) {
            handleGameOver(false); // Fin de partie si temps écoulé
            return { ...prev, timeLeft: 0, active: false };
          }
          return { ...prev, timeLeft: prev.timeLeft - 1 };
        });
      }, 1000);
      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
      };
    }
  }, [gameMode, gameState.active, gameState.timeLeft, handleGameOver]);

  // AVATARS
  const avatars = useMemo(() => ['🎮', '🎯', '🚀', '⚡', '🔥', '💎', '🎨', '🎭', '🎪', '🎬'], []);

  return {
    // States
    screen, setScreen,
    player, setPlayer,
    gameMode, setGameMode,
    gameState, setGameState,
    powerUps, setPowerUps,
    stats, setStats,
    sound, setSound,
    leaderboard, setLeaderboard,
    achievements, setAchievements,
    dailyMission, setDailyMission,
    notification,

    // Fonctions
    avatars,
    startGame,
    makeGroupe,
    usePowerUp,
    showNotification,
    unlockAchievement,
  };
};

export type BsmGameContext = ReturnType<typeof useBsmGame>;
