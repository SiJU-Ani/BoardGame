import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Notification {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

let notifId = 0;
const notifications: Notification[] = [];
let listeners: Array<(notifs: Notification[]) => void> = [];

export function showNotification(message: string, type: Notification['type'] = 'info') {
  const id = `notif-${++notifId}`;
  const notif = { id, message, type };
  notifications.push(notif);
  listeners.forEach((l) => l([...notifications]));

  setTimeout(() => {
    const idx = notifications.findIndex((n) => n.id === id);
    if (idx !== -1) notifications.splice(idx, 1);
    listeners.forEach((l) => l([...notifications]));
  }, 4000);
}

export function NotificationContainer() {
  const [items, setItems] = useState<Notification[]>([]);

  useEffect(() => {
    listeners.push(setItems);
    return () => {
      listeners = listeners.filter((l) => l !== setItems);
    };
  }, []);

  const typeStyles: Record<string, string> = {
    info: 'bg-accent-blue/20 border-accent-blue text-accent-blue',
    success: 'bg-accent-green/20 border-accent-green text-accent-green',
    warning: 'bg-accent-gold/20 border-accent-gold text-accent-gold',
    error: 'bg-accent-red/20 border-accent-red text-accent-red',
  };

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      <AnimatePresence>
        {items.map((notif) => (
          <motion.div
            key={notif.id}
            initial={{ opacity: 0, x: 100, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.8 }}
            className={`px-4 py-3 rounded-lg border backdrop-blur-sm ${typeStyles[notif.type]}`}
          >
            <span className="text-sm font-medium">{notif.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
