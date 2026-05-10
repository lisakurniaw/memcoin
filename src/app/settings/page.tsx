'use client';
import { useTerminalStore } from '@/store/useTerminalStore';
import { motion } from 'framer-motion';
import { Shield, Swords, TrendingUp, Bell, Database, Info } from 'lucide-react';

const TRADER_MODES = [
  {
    key: 'SAFE' as const,
    icon: Shield,
    color: 'var(--profit-green)',
    label: 'SAFE MODE',
    desc: 'Conservative settings. AI only signals STRONG BUY when all conditions are met. Avoids high-risk plays.',
    features: ['Requires LP Lock', 'Requires Mint OFF', 'Max bundle risk: 30', 'Max rug probability: 20', 'Min AI score: 65'],
  },
  {
    key: 'BALANCED' as const,
    icon: TrendingUp,
    color: 'var(--neon-blue)',
    label: 'BALANCED MODE',
    desc: 'Standard settings. Good risk/reward balance. Suitable for experienced traders.',
    features: ['Bundle risk: <50', 'Rug probability: <40', 'Min AI score: 50', 'Allows scalp plays', 'Moderate alerts'],
  },
  {
    key: 'DEGEN' as const,
    icon: Swords,
    color: 'var(--warning-red)',
    label: 'DEGEN MODE',
    desc: 'Maximum risk tolerance. For experienced degens only. All signals enabled including ultra-high-risk plays.',
    features: ['All signals active', 'No minimum requirements', 'Includes bundle plays', 'EXIT warnings only', 'Maximum alerts'],
  },
];

export default function SettingsPage() {
  const { traderMode, setTraderMode, clearAlerts } = useTerminalStore();

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div>
        <h1 className="text-xl font-bold gradient-text-blue">SETTINGS</h1>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Configure your PONYIN TERMINAL preferences</p>
      </div>

      {/* Trader Mode */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Shield size={14} style={{ color: 'var(--neon-blue)' }} />
          <span className="text-sm font-bold font-mono-terminal" style={{ color: 'var(--text-secondary)' }}>TRADER MODE</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {TRADER_MODES.map(({ key, icon: Icon, color, label, desc, features }) => {
            const isActive = traderMode === key;
            return (
              <motion.button
                key={key}
                onClick={() => setTraderMode(key)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="text-left p-4 rounded-xl transition-all"
                style={{
                  background: isActive ? `${color}10` : 'rgba(255,255,255,0.03)',
                  border: isActive ? `2px solid ${color}50` : '2px solid rgba(255,255,255,0.06)',
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Icon size={16} style={{ color }} />
                  <span className="text-sm font-bold font-mono-terminal" style={{ color }}>{label}</span>
                  {isActive && <span className="ml-auto text-xs px-2 py-0.5 rounded-full font-mono-terminal font-bold" style={{ background: `${color}20`, color }}>ACTIVE</span>}
                </div>
                <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>{desc}</p>
                <div className="flex flex-col gap-1">
                  {features.map((f) => (
                    <div key={f} className="flex items-center gap-1.5">
                      <div className="w-1 h-1 rounded-full flex-shrink-0" style={{ background: color }} />
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{f}</span>
                    </div>
                  ))}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Data & API Info */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Database size={14} style={{ color: 'var(--neon-blue)' }} />
          <span className="text-sm font-bold font-mono-terminal" style={{ color: 'var(--text-secondary)' }}>DATA SOURCES</span>
        </div>
        <div className="flex flex-col gap-3">
          {[
            { name: 'DexScreener API', status: 'CONNECTED', desc: 'Free public API for Solana token pairs', color: 'var(--profit-green)' },
            { name: 'AI Engine', status: 'ACTIVE', desc: 'Proprietary AI scoring algorithm (v1.0)', color: 'var(--neon-blue)' },
            { name: 'Alert System', status: 'ACTIVE', desc: 'Real-time whale & cabal alert monitoring', color: 'var(--cabal-purple)' },
            { name: 'Helius API', status: 'NOT CONFIGURED', desc: 'Add API key for enhanced onchain data', color: 'var(--text-muted)' },
            { name: 'Birdeye API', status: 'NOT CONFIGURED', desc: 'Add API key for holder & wallet data', color: 'var(--text-muted)' },
          ].map(({ name, status, desc, color }) => (
            <div key={name} className="flex items-center gap-3 p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
              <div className="flex-1">
                <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>{name}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{desc}</div>
              </div>
              <span className="text-xs font-bold font-mono-terminal px-2 py-0.5 rounded" style={{ background: `${color}15`, color }}>{status}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Alerts */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Bell size={14} style={{ color: 'var(--neon-blue)' }} />
          <span className="text-sm font-bold font-mono-terminal" style={{ color: 'var(--text-secondary)' }}>ALERTS</span>
        </div>
        <button
          onClick={clearAlerts}
          className="px-4 py-2 rounded-lg text-xs font-bold transition-all"
          style={{ background: 'rgba(255,59,92,0.08)', color: 'var(--warning-red)', border: '1px solid rgba(255,59,92,0.2)' }}
        >
          Clear All Alerts
        </button>
      </div>

      {/* Info */}
      <div className="glass-card p-5" style={{ background: 'rgba(0,212,255,0.04)', borderColor: 'rgba(0,212,255,0.15)' }}>
        <div className="flex items-start gap-3">
          <Info size={16} style={{ color: 'var(--neon-blue)', flexShrink: 0, marginTop: 2 }} />
          <div>
            <div className="text-xs font-bold font-mono-terminal mb-1" style={{ color: 'var(--neon-blue)' }}>PONYIN TERMINAL v1.0</div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              AI scoring and signals are generated by our proprietary algorithm. Real-time data via DexScreener public API.
              Always do your own research. This is not financial advice. Meme coin trading is extremely high risk.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
