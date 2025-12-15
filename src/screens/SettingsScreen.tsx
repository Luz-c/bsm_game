// screens/SettingsScreen.tsx
'use client';

import React from 'react';
import { Settings, Share2, Volume2, VolumeX, Trash2 } from 'lucide-react';
import { useGameStore, GameStore } from '../store/useGameStore'; // Import de GameStore pour le typage
import { useShallow } from 'zustand/shallow'; // Import pour l'optimisation
import { NotificationType } from '../types/game';

// Définition de l'interface pour le sélecteur
interface SettingsScreenSelector {
    setScreen: GameStore['setScreen'];
    sound: GameStore['sound'];
    setSound: GameStore['setSound'];
    stats: GameStore['stats'];
    showNotification: (msg: string, type: NotificationType) => void;
}

export const SettingsScreen: React.FC = () => {
    // CORRECTION MAJEURE: Application de useShallow au sélecteur
    const { 
        setScreen, sound, setSound, stats, showNotification 
    }: SettingsScreenSelector = useGameStore(useShallow(state => ({
        setScreen: state.setScreen,
        sound: state.sound,
        setSound: state.setSound,
        stats: state.stats,
        // Assurez-vous que le typage pour TypeScript est correct
        showNotification: state.showNotification as (msg: string, type: NotificationType) => void, 
    })));

    const handleReset = () => {
        if (window.confirm('Êtes-vous sûr de vouloir réinitialiser TOUTES les données (profil, stats, classement) ? Cette action est irréversible.')) {
            // 1. Suppression des données locales
            localStorage.clear();
            // 2. Rechargement complet pour réinitialiser l'état de l'application
            window.location.reload();
        }
    };

    const handleShare = () => {
        const text = `J'ai marqué ${stats.won} victoires et atteint une série de ${stats.bestStreak} sur BSM Groupe ! 🎯 Venez me défier !`;
        if (navigator.share) {
            navigator.share({
                title: 'BSM Groupe Score',
                text: text,
                url: window.location.href,
            })
            .then(() => showNotification('Partage réussi !', 'success'))
            .catch(() => showNotification('Échec du partage.', 'error'));
        } else {
            // Fallback pour le bureau
            navigator.clipboard.writeText(text);
            showNotification('Message de partage copié dans le presse-papier !', 'info');
        }
    };

    // Composant local pour le switch (ToggleSwitch)
    // React.memo est une bonne optimisation ici car ce composant est simple et ses props ne changent pas souvent.
    const ToggleSwitch: React.FC<{ checked: boolean, onChange: () => void, label: string }> = React.memo(({ checked, onChange, label }) => (
        <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700 flex items-center justify-between">
            <span className='font-semibold'>{label}</span>
            <button
                onClick={onChange}
                className={`w-14 h-8 rounded-full transition-colors p-1 ${
                    checked ? 'bg-blue-600' : 'bg-slate-600'
                }`}
            >
                <div className={`w-6 h-6 bg-white rounded-full shadow-md transition-transform flex items-center justify-center ${
                    checked ? 'translate-x-6' : 'translate-x-0'
                }`}>
                    {checked ? <Volume2 className="w-4 h-4 text-blue-600" /> : <VolumeX className="w-4 h-4 text-slate-600" />}
                </div>
            </button>
        </div>
    ));

    return (
        // NETTOYAGE CSS : Retrait de 'min-h-screen bg-slate-900 text-white' si géré dans RootLayout
        <div className="p-4"> 
            <div className="max-w-md mx-auto">
                <button onClick={() => setScreen('home')} className="text-slate-400 hover:text-blue-400 mb-6 flex items-center gap-1 pt-4 transition-colors">
                    ← Retour
                </button>
                
                <h2 className="text-3xl font-extrabold mb-8 flex items-center gap-3 text-white">
                    <Settings className="w-8 h-8 text-blue-400" />
                    Paramètres
                </h2>
                
                <div className="space-y-6">
                    
                    {/* Option Son */}
                    <ToggleSwitch
                        checked={sound}
                        onChange={() => setSound(!sound)}
                        label="Effets sonores"
                    />

                    {/* Option Partager */}
                    <button
                        onClick={handleShare}
                        className="w-full bg-blue-600/20 hover:bg-blue-600/30 rounded-xl p-4 border border-blue-500/50 flex items-center justify-center gap-3 font-bold text-blue-400 transition-colors shadow-lg"
                    >
                        <Share2 className="w-6 h-6" />
                        Partager mes exploits
                    </button>
                    
                    {/* Option Réinitialiser */}
                    <button
                        onClick={handleReset}
                        className="w-full bg-red-600/20 hover:bg-red-600/30 rounded-xl p-4 border border-red-500/50 flex items-center justify-center gap-3 font-bold text-red-400 transition-colors"
                    >
                        <Trash2 className="w-6 h-6" />
                        Réinitialiser toutes les données
                    </button>
                    
                </div>
            </div>
        </div>
    );
};