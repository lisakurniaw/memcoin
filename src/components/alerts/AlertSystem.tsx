'use client';
import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTerminalStore } from '@/store/useTerminalStore';
import { generateWhaleAlert } from '@/lib/dataService';
import { WhaleAlert } from '@/lib/types';

const SEVERITY_STYLES: Record<WhaleAlert['severity'], { bg: string; border: string; dot: string; icon: string }> = {
  success: { bg: 'rgba(0,255,136,0.06)', border: 'rgba(0,255,136,0.25)', dot: 'var(--profit-green)', icon: '🟢' },
  info: { bg: 'rgba(0,212,255,0.06)', border: 'rgba(0,212,255,0.25)', dot: 'var(--neon-blue)', icon: '🔵' },
  warning: { bg: 'rgba(255,215,0,0.06)', border: 'rgba(255,215,0,0.25)', dot: 'var(--wait-yellow)', icon: '🟡' },
  danger: { bg: 'rgba(255,59,92,0.08)', border: 'rgba(255,59,92,0.3)', dot: 'var(--warning-red)', icon: '🔴' },
  cabal: { bg: 'rgba(168,85,247,0.08)', border: 'rgba(168,85,247,0.3)', dot: 'var(--cabal-purple)', icon: '🟣' },
};

export function AlertSystem() {
  const { alerts, addAlert } = useTerminalStore();
  const visibleAlerts = alerts.slice(0, 4);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Generate alerts at random intervals
    const schedule = () => {
      const delay = Math.random() * 8000 + 4000;
      timerRef.current = setTimeout(() => {
        addAlert(generateWhaleAlert());
        schedule();
      }, delay);
    };
    schedule();
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [addAlert]);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none" style={{ maxWidth: 340 }}>
      <AnimatePresence mode="popLayout">
        {visibleAlerts.map((alert) => {
          const style = SEVERITY_STYLES[alert.severity];
          return (
            <motion.div
              key={alert.id}
              layout
              initial={{ opacity: 0, x: 60, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, scale: 0.9 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="glass-card px-4 py-3 flex items-start gap-3 pointer-events-auto"
              style={{ borderColor: style.border, background: style.bg }}
            >
              <span className="text-sm flex-shrink-0">{style.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold font-mono-terminal" style={{ color: 'var(--text-primary)' }}>
                  {alert.type.replace(/_/g, ' ')}
                </div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {alert.message}
                </div>
                <div className="text-xs mt-1 font-mono-terminal" style={{ color: 'var(--text-muted)' }}>
                  {new Date(alert.timestamp).toLocaleTimeString()}
                </div>
              </div>
              {/* Auto-dismiss progress */}
              <motion.div
                className="absolute bottom-0 left-0 h-0.5 rounded-b-lg"
                style={{ background: style.dot }}
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: 8, ease: 'linear' }}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
