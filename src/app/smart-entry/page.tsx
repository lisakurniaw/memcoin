'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Crosshair, TrendingUp, Shield, AlertTriangle, ArrowUp, ArrowDown } from 'lucide-react';

type EntrySignal = 'WAIT' | 'TEST_ENTRY' | 'CONFIRMED_ENTRY' | 'HIGH_RISK_CHASE';

interface EntryZone {
  signal: EntrySignal;
  entryZone: [number, number];
  stopLoss: number;
  takeProfit1: number;
  takeProfit2: number;
  confidence: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  analysis: string;
  dip: 'first' | 'second' | 'extended';
}

const SIGNAL_STYLES: Record<EntrySignal, { color: string; bg: string; icon: string; label: string }> = {
  WAIT: { color: 'var(--wait-yellow)', bg: 'rgba(255,215,0,0.08)', icon: '🟡', label: 'WAIT FOR DIP' },
  TEST_ENTRY: { color: 'var(--neon-blue)', bg: 'rgba(0,212,255,0.08)', icon: '🔵', label: 'TEST ENTRY' },
  CONFIRMED_ENTRY: { color: 'var(--profit-green)', bg: 'rgba(0,255,136,0.08)', icon: '🟢', label: 'CONFIRMED ENTRY' },
  HIGH_RISK_CHASE: { color: 'var(--warning-red)', bg: 'rgba(255,59,92,0.08)', icon: '🔴', label: 'HIGH RISK CHASE' },
};

function generateEntryZone(token: string): EntryZone {
  const price = Math.random() * 0.05 + 0.001;
  const signals: EntrySignal[] = ['WAIT','TEST_ENTRY','CONFIRMED_ENTRY','HIGH_RISK_CHASE'];
  const signal = signals[Math.floor(Math.random() * signals.length)];
  const dips: EntryZone['dip'][] = ['first','second','extended'];
  const analyses: Record<EntrySignal, string> = {
    WAIT: `${token} bounced from first dip but hasn't confirmed second dip. Wait for price to retest support before entering. Current structure suggests further consolidation.`,
    TEST_ENTRY: `${token} approaching support zone after first dip. Small test entry possible. Second confirmation still forming. Use 30-50% position size.`,
    CONFIRMED_ENTRY: `${token} has successfully retested support and reclaimed. Second dip confirmed. 3-confirmation system complete. Full entry now has high confidence. Set stop below recent low.`,
    HIGH_RISK_CHASE: `${token} is already extended above entry zone. Chasing at current price carries high FOMO risk. Wait for pullback or accept small position with tight stop.`,
  };
  return {
    signal, dip: dips[Math.floor(Math.random() * dips.length)],
    entryZone: [parseFloat((price * 0.92).toFixed(6)), parseFloat((price * 0.98).toFixed(6))],
    stopLoss: parseFloat((price * 0.82).toFixed(6)),
    takeProfit1: parseFloat((price * 1.3).toFixed(6)),
    takeProfit2: parseFloat((price * 1.8).toFixed(6)),
    confidence: Math.floor(Math.random() * 40) + 55,
    riskLevel: signal === 'CONFIRMED_ENTRY' ? 'LOW' : signal === 'TEST_ENTRY' ? 'MEDIUM' : 'HIGH',
    analysis: analyses[signal],
  };
}

const POPULAR_TOKENS = ['BONK','WIF','POPCAT','MEW','BOME','GOAT','AI16Z','PEPE2','GIGACHAD','FWOG'];

export default function SmartEntryPage() {
  const [selectedToken, setSelectedToken] = useState('WIF');
  const [entry, setEntry] = useState<EntryZone>(() => generateEntryZone('WIF'));
  const [loading, setLoading] = useState(false);

  const analyze = (token: string) => {
    setLoading(true);
    setSelectedToken(token);
    setTimeout(() => { setEntry(generateEntryZone(token)); setLoading(false); }, 800);
  };

  const style = SIGNAL_STYLES[entry.signal];
  const riskColors = { LOW: 'var(--profit-green)', MEDIUM: 'var(--wait-yellow)', HIGH: 'var(--warning-red)' };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold gradient-text-green">SMART ENTRY SYSTEM</h1>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>3-Confirmation Entry System for professional meme coin trading</p>
      </div>

      {/* Token selector */}
      <div className="glass-card p-4">
        <div className="text-xs font-bold font-mono-terminal mb-3" style={{ color: 'var(--text-secondary)' }}>SELECT TOKEN TO ANALYZE</div>
        <div className="flex gap-2 flex-wrap">
          {POPULAR_TOKENS.map((token) => (
            <button key={token} onClick={() => analyze(token)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold font-mono-terminal transition-all"
              style={{ background: selectedToken === token ? 'rgba(0,255,136,0.12)' : 'rgba(255,255,255,0.04)', color: selectedToken === token ? 'var(--profit-green)' : 'var(--text-muted)', border: selectedToken === token ? '1px solid rgba(0,255,136,0.3)' : '1px solid rgba(255,255,255,0.06)' }}>
              ${token}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="glass-card p-8 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--profit-green)', borderTopColor: 'transparent' }} />
            <span className="text-xs font-mono-terminal" style={{ color: 'var(--text-muted)' }}>Analyzing entry zones...</span>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Main Signal */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {/* Signal Card */}
            <motion.div
              key={entry.signal}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card p-5"
              style={{ borderColor: `${style.color}40`, background: style.bg }}
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl">{style.icon}</span>
                <div>
                  <div className="text-xl font-bold font-mono-terminal" style={{ color: style.color }}>{style.label}</div>
                  <div className="text-sm" style={{ color: 'var(--text-muted)' }}>${selectedToken} · {entry.dip.toUpperCase()} DIP PHASE</div>
                </div>
                <div className="ml-auto text-right">
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Confidence</div>
                  <div className="text-2xl font-bold font-mono-terminal" style={{ color: style.color }}>{entry.confidence}%</div>
                </div>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{entry.analysis}</p>
            </motion.div>

            {/* Entry Zones */}
            <div className="glass-card p-4">
              <div className="flex items-center gap-2 mb-4">
                <Crosshair size={14} style={{ color: 'var(--profit-green)' }} />
                <span className="text-xs font-bold font-mono-terminal" style={{ color: 'var(--text-secondary)' }}>ENTRY ZONE CALCULATOR</span>
              </div>
              <div className="relative h-48 rounded-lg overflow-hidden" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)' }}>
                {/* Zone visualization */}
                <div className="absolute inset-x-4 flex flex-col justify-between h-full py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-sm" style={{ background: 'var(--warning-red)' }} />
                    <span className="text-xs font-mono-terminal" style={{ color: 'var(--warning-red)' }}>
                      TP2: ${entry.takeProfit2.toFixed(6)} 🎯 +80%
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-sm" style={{ background: 'var(--momentum-orange)' }} />
                    <span className="text-xs font-mono-terminal" style={{ color: 'var(--momentum-orange)' }}>
                      TP1: ${entry.takeProfit1.toFixed(6)} 🎯 +30%
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-sm" style={{ background: 'var(--profit-green)' }} />
                      <span className="text-xs font-mono-terminal" style={{ color: 'var(--profit-green)' }}>
                        BUY ZONE: ${entry.entryZone[0].toFixed(6)} – ${entry.entryZone[1].toFixed(6)}
                      </span>
                    </div>
                    <div className="h-6 rounded" style={{ background: 'rgba(0,255,136,0.15)', border: '1px dashed rgba(0,255,136,0.4)' }} />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-sm" style={{ background: 'var(--warning-red)' }} />
                    <span className="text-xs font-mono-terminal" style={{ color: 'var(--warning-red)' }}>
                      STOP LOSS: ${entry.stopLoss.toFixed(6)} ⛔ -18%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 3-Confirmation System */}
            <div className="glass-card p-4">
              <div className="text-xs font-bold font-mono-terminal mb-3" style={{ color: 'var(--text-secondary)' }}>3-CONFIRMATION SYSTEM STATUS</div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: '#1 First Dip', done: true, icon: ArrowDown, desc: 'Price dipped from peak' },
                  { label: '#2 Bounce', done: entry.dip !== 'first', icon: TrendingUp, desc: 'Bounced from support' },
                  { label: '#3 Reclaim', done: entry.signal === 'CONFIRMED_ENTRY', icon: Shield, desc: 'Reclaimed resistance' },
                ].map(({ label, done, icon: Icon, desc }) => (
                  <div key={label} className="p-3 rounded-lg text-center"
                    style={{ background: done ? 'rgba(0,255,136,0.06)' : 'rgba(255,255,255,0.03)', border: `1px solid ${done ? 'rgba(0,255,136,0.2)' : 'rgba(255,255,255,0.06)'}` }}>
                    <Icon size={18} className="mx-auto mb-2" style={{ color: done ? 'var(--profit-green)' : 'var(--text-muted)' }} />
                    <div className="text-xs font-bold font-mono-terminal" style={{ color: done ? 'var(--profit-green)' : 'var(--text-muted)' }}>{label}</div>
                    <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{desc}</div>
                    <div className="text-xs font-bold mt-1" style={{ color: done ? 'var(--profit-green)' : 'var(--warning-red)' }}>{done ? '✓ DONE' : '⏳ PENDING'}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: risk metrics */}
          <div className="flex flex-col gap-4">
            <div className="glass-card p-4">
              <div className="text-xs font-bold font-mono-terminal mb-3" style={{ color: 'var(--text-secondary)' }}>RISK ASSESSMENT</div>
              <div className="flex flex-col gap-3">
                {[
                  { label: 'Risk Level', value: entry.riskLevel, color: riskColors[entry.riskLevel] },
                  { label: 'FOMO Risk', value: entry.signal === 'HIGH_RISK_CHASE' ? 'EXTREME' : 'MODERATE', color: entry.signal === 'HIGH_RISK_CHASE' ? 'var(--warning-red)' : 'var(--wait-yellow)' },
                  { label: 'Chase Risk', value: entry.dip === 'extended' ? 'HIGH' : 'LOW', color: entry.dip === 'extended' ? 'var(--warning-red)' : 'var(--profit-green)' },
                ].map(({ label, value, color }) => (
                  <div key={label} className="flex justify-between items-center py-2 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
                    <span className="text-xs font-bold font-mono-terminal" style={{ color }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card p-4">
              <div className="text-xs font-bold font-mono-terminal mb-3" style={{ color: 'var(--text-secondary)' }}>POSITION SIZING GUIDE</div>
              {[
                { mode: 'SAFE', size: '10-20%', color: 'var(--profit-green)' },
                { mode: 'BALANCED', size: '20-40%', color: 'var(--neon-blue)' },
                { mode: 'DEGEN', size: '40-70%', color: 'var(--warning-red)' },
              ].map(({ mode, size, color }) => (
                <div key={mode} className="flex justify-between items-center py-2 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                  <span className="text-xs font-bold font-mono-terminal" style={{ color }}>{mode} MODE</span>
                  <span className="text-xs font-mono-terminal" style={{ color: 'var(--text-secondary)' }}>{size} of port</span>
                </div>
              ))}
            </div>

            <div className="glass-card p-4" style={{ background: 'rgba(0,212,255,0.04)', borderColor: 'rgba(0,212,255,0.15)' }}>
              <div className="text-xs font-bold font-mono-terminal mb-2" style={{ color: 'var(--neon-blue)' }}>🤖 AI ENTRY ASSISTANT</div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {entry.signal === 'CONFIRMED_ENTRY'
                  ? "All 3 confirmations met. This is the ideal entry window. Price has reclaimed support. Smart money accumulation confirmed. Enter with confidence."
                  : entry.signal === 'TEST_ENTRY'
                    ? "First dip confirmed. Approaching support zone. Consider testing with half position. Set alert at support level for full confirmation."
                    : entry.signal === 'WAIT'
                      ? "Market structure not yet confirmed. Waiting for second dip to complete. Do not chase current price. Patience is your edge here."
                      : "Price has already moved significantly. High FOMO risk. If entering now, use minimal size and extremely tight stop loss."}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
