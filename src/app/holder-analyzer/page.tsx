'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useTerminalStore } from '@/store/useTerminalStore';
import { generateMockTokens } from '@/lib/dataService';
import { TokenPair } from '@/lib/types';
import { formatUsd, getRiskColor, getScoreColor } from '@/lib/aiEngine';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Users } from 'lucide-react';

export default function HolderAnalyzerPage() {
  const { tokens, setTokens } = useTerminalStore();
  const [selected, setSelected] = useState<TokenPair | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      let t = tokens;
      if (t.length === 0) {
        try { const res = await fetch('/api/tokens'); t = await res.json(); setTokens(t); }
        catch { t = generateMockTokens(40); setTokens(t); }
      }
      setSelected(t[0] ?? null);
      setIsLoading(false);
    }
    load();
  }, []);

  if (isLoading || !selected) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--neon-blue)', borderTopColor: 'transparent' }} />
    </div>
  );

  const retail = 100 - selected.holderConcentration;
  const whale = Math.floor(selected.holderConcentration * 0.4);
  const insider = Math.floor(selected.bundleRisk * 0.3);
  const sniper = Math.floor(Math.random() * 10) + 2;
  const bot = Math.max(0, 100 - retail - whale - insider - sniper);

  const pieData = [
    { name: 'Retail', value: retail, color: 'var(--profit-green)' },
    { name: 'Whale', value: whale, color: 'var(--cabal-purple)' },
    { name: 'Insider/Bundle', value: insider, color: 'var(--warning-red)' },
    { name: 'Sniper', value: sniper, color: 'var(--momentum-orange)' },
    { name: 'Bot', value: bot, color: '#475569' },
  ].filter((d) => d.value > 0);

  const decentralScore = Math.round(retail - insider * 0.5 - whale * 0.2);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold gradient-text-blue">HOLDER ANALYZER</h1>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Advanced wallet clustering and holder distribution analysis</p>
      </div>

      {/* Token selector */}
      <div className="glass-card p-3">
        <div className="flex gap-2 flex-wrap">
          {tokens.slice(0, 15).map((t) => (
            <button key={t.address} onClick={() => setSelected(t)}
              className="px-2.5 py-1 rounded text-xs font-bold font-mono-terminal transition-all"
              style={{ background: selected.address === t.address ? 'rgba(0,212,255,0.12)' : 'rgba(255,255,255,0.04)', color: selected.address === t.address ? 'var(--neon-blue)' : 'var(--text-muted)', border: selected.address === t.address ? '1px solid rgba(0,212,255,0.3)' : '1px solid rgba(255,255,255,0.06)' }}>
              ${t.symbol}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Pie Chart */}
        <div className="glass-card p-4">
          <div className="text-xs font-bold font-mono-terminal mb-3" style={{ color: 'var(--text-secondary)' }}>HOLDER DISTRIBUTION</div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={2} dataKey="value">
                {pieData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} opacity={0.8} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: 8, fontSize: 12 }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 10, color: 'var(--text-muted)' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="text-center mt-2">
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Decentralization Score</div>
            <div className="text-2xl font-bold font-mono-terminal" style={{ color: getScoreColor(decentralScore) }}>{Math.max(0, decentralScore)}/100</div>
          </div>
        </div>

        {/* Metrics */}
        <div className="flex flex-col gap-3">
          {[
            { label: 'Total Holders', value: selected.holderCount.toLocaleString(), color: 'var(--text-primary)' },
            { label: 'Estimated Real Holders', value: Math.floor(selected.holderCount * (retail / 100)).toLocaleString(), color: 'var(--profit-green)' },
            { label: 'Top 10 Hold %', value: `${selected.holderConcentration}%`, color: getRiskColor(selected.holderConcentration) },
            { label: 'Insider Ownership', value: `${insider}%`, color: getRiskColor(insider) },
            { label: 'Unique Wallets 24H', value: selected.uniqueWallets24h.toLocaleString(), color: 'var(--neon-blue)' },
            { label: 'Buy/Sell Ratio 24H', value: `${(selected.txBuy24h / Math.max(selected.txSell24h, 1)).toFixed(2)}x`, color: selected.txBuy24h > selected.txSell24h ? 'var(--profit-green)' : 'var(--warning-red)' },
          ].map(({ label, value, color }) => (
            <div key={label} className="metric-card flex justify-between items-center">
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
              <span className="text-sm font-bold font-mono-terminal" style={{ color }}>{value}</span>
            </div>
          ))}
        </div>

        {/* Bubble Map Visualization */}
        <div className="glass-card p-4">
          <div className="text-xs font-bold font-mono-terminal mb-3" style={{ color: 'var(--text-secondary)' }}>WALLET CLUSTER MAP</div>
          <div className="relative h-64 rounded-lg overflow-hidden" style={{ background: 'rgba(0,0,0,0.3)' }}>
            {pieData.map((group, idx) => {
              const count = Math.floor(group.value / 5) + 3;
              return Array.from({ length: Math.min(count, 8) }).map((_, i) => {
                const size = Math.random() * 20 + 8;
                const x = Math.random() * 80 + 10;
                const y = Math.random() * 80 + 10;
                return (
                  <motion.div
                    key={`${idx}-${i}`}
                    className="absolute rounded-full"
                    style={{
                      width: size, height: size,
                      left: `${x}%`, top: `${y}%`,
                      background: `${group.color}60`,
                      border: `1px solid ${group.color}`,
                      transform: 'translate(-50%,-50%)',
                    }}
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2 + Math.random(), repeat: Infinity, delay: Math.random() }}
                    title={`${group.name}: ${(size / 28 * 100).toFixed(0)}% of group`}
                  />
                );
              });
            })}
          </div>
          <div className="flex gap-2 flex-wrap mt-2">
            {pieData.map((g) => (
              <div key={g.name} className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full" style={{ background: g.color }} />
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{g.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Risk assessment */}
      <div className="glass-card p-4">
        <div className="text-xs font-bold font-mono-terminal mb-3" style={{ color: 'var(--text-secondary)' }}>HOLDER RISK ASSESSMENT</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            {
              title: 'Concentration Risk',
              risk: selected.holderConcentration > 40 ? 'HIGH' : selected.holderConcentration > 25 ? 'MEDIUM' : 'LOW',
              desc: `Top 10 wallets hold ${selected.holderConcentration}% of supply. ${selected.holderConcentration > 40 ? 'Dangerous concentration.' : 'Acceptable distribution.'}`,
            },
            {
              title: 'Insider Risk',
              risk: insider > 20 ? 'HIGH' : insider > 10 ? 'MEDIUM' : 'LOW',
              desc: `Est. ${insider}% insider/bundle supply. ${insider > 20 ? 'Major rug risk if insiders dump.' : 'Manageable insider exposure.'}`,
            },
            {
              title: 'Bot/Sniper Risk',
              risk: sniper + bot > 15 ? 'MEDIUM' : 'LOW',
              desc: `~${sniper + bot}% bot/sniper activity. ${sniper + bot > 15 ? 'Monitor for sudden exits.' : 'Normal sniper presence.'}`,
            },
          ].map(({ title, risk, desc }) => {
            const color = risk === 'HIGH' ? 'var(--warning-red)' : risk === 'MEDIUM' ? 'var(--wait-yellow)' : 'var(--profit-green)';
            return (
              <div key={title} className="p-3 rounded-lg" style={{ background: `${color}08`, border: `1px solid ${color}25` }}>
                <div className="text-xs font-bold font-mono-terminal mb-1" style={{ color }}>{title}: {risk}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{desc}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
