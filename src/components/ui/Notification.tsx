// components/ui/Notification.tsx
import { NotificationState } from '../../types/game';

interface NotificationProps {
  notification: NotificationState | null;
}

export const Notification: React.FC<NotificationProps> = ({ notification }) => {
  if (!notification) return null;

  const colors = {
    success: 'from-green-500 to-emerald-500',
    error: 'from-red-500 to-pink-500',
    info: 'from-blue-500 to-purple-500'
  };

  // Le style est inclus dans le composant racine dans la version finale
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-slide-down">
      <div className={`bg-linear-to-r ${colors[notification.type]} text-white px-6 py-3 rounded-xl shadow-2xl`}>
        {notification.msg}
      </div>
    </div>
  );
};