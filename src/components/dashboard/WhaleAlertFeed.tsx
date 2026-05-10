'use client';
import { WhaleAlert } from '@/lib/types';
import { formatUsd } from '@/lib/aiEngine';
import { motion } from 'framer-motion';

const SEV_COLOR: Record<WhaleAlert['severity'], string> = {
  success: 'var(--profit-green)',
  info: 'var(--neon-blue)',
  warning: 'var(--wait-yellow)',
  danger: 'var(--warning-red)',
  cabal: 'var(--cabal-purple)',
};
const SEV_BG: Record<WhaleAlert['severity'], string> = {
  success: 'rgba(0,255,136,0.06)',
  info: 'rgba(0,212,255,0.06)',
  warning: 'rgba(255,215,0,0.06)',
  danger: 'rgba(255,59,92,0.08)',
  cabal: 'rgba(168,85,247,0.08)',
};
const SEV_ICON: Record<WhaleAlert['severity'], string> = {
  success: '🟢', info: '🔵', warning: '🟡', danger: '🔴', cabal: '🟣',
};

function timeAgo(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

export function WhaleAlertFeed({ alerts }: { alerts: WhaleAlert[] }) {
  if (alerts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 gap-2">
        <div className="text-2xl">🐳</div>
        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Monitoring whale activity...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      {alerts.slice(0, 20).map((alert) => {
        const color = SEV_COLOR[alert.severity];
        return (
          <motion.div
            key={alert.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-start gap-2.5 p-2.5 rounded-lg"
            style={{ background: SEV_BG[alert.severity], border: `1px solid ${color}22` }}
          >
            <span className="text-sm flex-shrink-0 mt-0.5">{SEV_ICON[alert.severity]}</span>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium leading-tight" style={{ color: 'var(--text-primary)' }}>
                {alert.message}
              </div>
              <div className="flex items-center gap-2 mt-1">
                {alert.value && (
                  <span className="text-xs font-bold font-mono-terminal" style={{ color }}>
                    {formatUsd(alert.value)}
                  </span>
                )}
                <span className="text-xs font-mono-terminal" style={{ color: 'var(--text-muted)' }}>
                  {timeAgo(alert.timestamp)}
                </span>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
