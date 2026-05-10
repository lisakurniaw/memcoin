'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useTerminalStore } from '@/store/useTerminalStore';
import { generateMockTokens } from '@/lib/dataService';
import { TokenPair } from '@/lib/types';
import { formatUsd, formatPct, getRiskColor } from '@/lib/aiEngine';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { AlertOctagon, Zap, Eye, Users } from 'lucide-react';

const CABAL_SIGNALS = ['CABAL_ACTIVE','COORDINATED_PUMP'] as const;

export default function CabalRadarPage() {
  const { tokens, setTokens } = useTerminalStore();
  const [cabalTokens, setCabalTokens] = useState<TokenPair[]>([]);

  useEffect(() => {
    async function load() {
      let t = tokens;
      if (t.length === 0) {
        try { const res = await fetch('/api/tokens'); t = await res.json(); setTokens(t); }
        catch { t = generateMockTokens(40); setTokens(t); }
      }
      setCabalTokens(t.filter((tok) => CABAL_SIGNALS.includes(tok.cabalSignal as typeof CABAL_SIGNALS[number])).slice(0, 12));
    }
    load();
  }, [tokens]);

  const HIGH_RISK = cabalTokens.filter((t) => t.aiScore.cabalRisk > 60).length;
  const avgRisk = cabalTokens.length ? Math.round(cabalTokens.reduce((s,t) => s + t.aiScore.cabalRisk, 0) / cabalTokens.length) : 0;

  const radarData = cabalTokens.slice(0, 6).map((t) => ({
    subject: t.symbol,
    cabal: t.aiScore.cabalRisk,
    bundle: t.bundleRisk,
    whale: t.aiScore.whaleConfidence,
  }));

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold" style={{ background: 'linear-gradient(135deg, var(--cabal-purple), var(--neon-blue))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          CABAL RADAR
        </h1>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Detecting coordinated wallet movement & cabal plays</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Cabal Detected', value: `${cabalTokens.length}`, color: 'var(--cabal-purple)', icon: AlertOctagon },
          { label: 'High Risk', value: `${HIGH_RISK}`, color: 'var(--warning-red)', icon: Zap },
          { label: 'Avg Cabal Risk', value: `${avgRisk}`, color: getRiskColor(avgRisk), icon: Eye },
          { label: 'Coordinated Pumps', value: `${cabalTokens.filter(t=>t.cabalSignal==='COORDINATED_PUMP').length}`, color: 'var(--momentum-orange)', icon: Users },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} className="glass-card p-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
              <Icon size={16} style={{ color }} />
            </div>
            <div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</div>
              <div className="text-xl font-bold font-mono-terminal" style={{ color }}>{value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Radar Chart */}
        <div className="glass-card p-4">
          <div className="text-xs font-bold font-mono-terminal mb-3" style={{ color: 'var(--text-secondary)' }}>🟣 CABAL RISK RADAR</div>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(168,85,247,0.2)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} />
              <Radar name="Cabal Risk" dataKey="cabal" stroke="var(--cabal-purple)" fill="var(--cabal-purple)" fillOpacity={0.2} />
              <Radar name="Bundle Risk" dataKey="bundle" stroke="var(--warning-red)" fill="var(--warning-red)" fillOpacity={0.1} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Cabal Token List */}
        <div className="glass-card p-4">
          <div className="text-xs font-bold font-mono-terminal mb-3" style={{ color: 'var(--text-secondary)' }}>DETECTED CABAL PLAYS</div>
          <div className="flex flex-col gap-2">
            {cabalTokens.map((token) => (
              <motion.div
                key={token.address}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-3 p-3 rounded-lg"
                style={{
                  background: token.cabalSignal === 'CABAL_ACTIVE' ? 'rgba(168,85,247,0.06)' : 'rgba(255,107,53,0.06)',
                  border: `1px solid ${token.cabalSignal === 'CABAL_ACTIVE' ? 'rgba(168,85,247,0.2)' : 'rgba(255,107,53,0.2)'}`,
                }}
              >
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: `hsl(${(token.symbol.charCodeAt(0) * 47) % 360}, 60%, 20%)`, color: `hsl(${(token.symbol.charCodeAt(0) * 47) % 360}, 80%, 70%)` }}>
                  {token.symbol.slice(0,2)}
                </div>
                <div className="flex-1">
                  <div className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>${token.symbol}</div>
                  <div className="text-xs font-mono-terminal" style={{ color: 'var(--text-muted)' }}>{formatUsd(token.marketCap)}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold font-mono-terminal" style={{ color: getRiskColor(token.aiScore.cabalRisk) }}>
                    {token.aiScore.cabalRisk}% risk
                  </div>
                  <div className="text-xs font-mono-terminal" style={{ color: token.cabalSignal === 'CABAL_ACTIVE' ? 'var(--cabal-purple)' : 'var(--momentum-orange)' }}>
                    {token.cabalSignal.replace(/_/g,' ')}
                  </div>
                </div>
                <div className="text-xs font-bold font-mono-terminal" style={{ color: token.priceChange24h >= 0 ? 'var(--profit-green)' : 'var(--warning-red)' }}>
                  {formatPct(token.priceChange24h)}
                </div>
              </motion.div>
            ))}
            {cabalTokens.length === 0 && (
              <div className="text-xs text-center py-8" style={{ color: 'var(--text-muted)' }}>No cabal activity detected. Market is clean.</div>
            )}
          </div>
        </div>
      </div>

      {/* Cabal Explanation */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { signal: 'SOLO_WHALE', icon: '🔵', label: 'Solo Whale', desc: 'Single large wallet dominates buying. Less coordinated risk.', color: 'var(--neon-blue)' },
          { signal: 'CABAL_ACTIVE', icon: '🟣', label: 'Cabal Active', desc: 'Multiple wallets coordinating. High cabal probability. Extreme caution.', color: 'var(--cabal-purple)' },
          { signal: 'COORDINATED_PUMP', icon: '🔴', label: 'Coordinated Pump', desc: 'Synchronized buying across wallets. Exit liquidity risk high.', color: 'var(--warning-red)' },
          { signal: 'ORGANIC_COMMUNITY', icon: '🟢', label: 'Organic Community', desc: 'No coordination detected. Natural buying from retail investors.', color: 'var(--profit-green)' },
        ].map(({ icon, label, desc, color }) => (
          <div key={label} className="glass-card p-4">
            <div className="text-2xl mb-2">{icon}</div>
            <div className="text-xs font-bold font-mono-terminal mb-1" style={{ color }}>{label}</div>
            <div className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>{desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
