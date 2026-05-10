'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useTerminalStore } from '@/store/useTerminalStore';
import { generateMockTokens } from '@/lib/dataService';
import { TokenPair, NarrativeCategory } from '@/lib/types';
import { formatUsd, formatPct } from '@/lib/aiEngine';
import { BarChart, Bar, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Hash, TrendingUp, Zap } from 'lucide-react';

const NARRATIVE_INFO: Record<NarrativeCategory, { label: string; emoji: string; color: string; desc: string }> = {
  AI_MEME: { label: 'AI MEME', emoji: '🤖', color: 'var(--neon-blue)', desc: 'AI-themed meme coins riding the artificial intelligence narrative wave.' },
  CULT_MEME: { label: 'CULT MEME', emoji: '🐸', color: 'var(--cabal-purple)', desc: 'Strong community cult following. High conviction holders.' },
  POLITICAL_MEME: { label: 'POLITICAL', emoji: '🇺🇸', color: 'var(--warning-red)', desc: 'Political figures and events driving meme coin narratives.' },
  TREND_NARRATIVE: { label: 'TREND', emoji: '📈', color: 'var(--momentum-orange)', desc: 'Current market trend narratives. Fast moving, high volatility.' },
  UTILITY_TOKEN: { label: 'UTILITY', emoji: '⚙️', color: '#64748b', desc: 'Tokens with actual use cases beyond speculation.' },
  MEME_COIN: { label: 'PURE MEME', emoji: '😂', color: 'var(--wait-yellow)', desc: 'Classic meme coins. Pure speculation and community driven.' },
  HYBRID_TOKEN: { label: 'HYBRID', emoji: '🔀', color: 'var(--profit-green)', desc: 'Mix of meme and utility. Dual-narrative strength.' },
};

export default function NarrativeScannerPage() {
  const { tokens, setTokens } = useTerminalStore();
  const [selectedNarrative, setSelectedNarrative] = useState<NarrativeCategory>('AI_MEME');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      let t = tokens;
      if (t.length === 0) {
        try { const res = await fetch('/api/tokens'); t = await res.json(); setTokens(t); }
        catch { t = generateMockTokens(40); setTokens(t); }
      }
      setIsLoading(false);
    }
    load();
  }, []);

  const narrativeCounts = Object.keys(NARRATIVE_INFO).reduce((acc, key) => {
    acc[key as NarrativeCategory] = tokens.filter((t) => t.narrativeCategory === key).length;
    return acc;
  }, {} as Record<NarrativeCategory, number>);

  const chartData = Object.entries(narrativeCounts).map(([key, count]) => ({
    name: NARRATIVE_INFO[key as NarrativeCategory].emoji + ' ' + NARRATIVE_INFO[key as NarrativeCategory].label,
    count,
    color: NARRATIVE_INFO[key as NarrativeCategory].color,
  }));

  const filteredTokens = tokens.filter((t) => t.narrativeCategory === selectedNarrative).slice(0, 10);
  const info = NARRATIVE_INFO[selectedNarrative];

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold" style={{ background: 'linear-gradient(135deg, var(--momentum-orange), var(--cabal-purple))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          NARRATIVE SCANNER
        </h1>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>AI-powered narrative classification and trend velocity analysis</p>
      </div>

      {/* Narrative overview chart */}
      <div className="glass-card p-4">
        <div className="flex items-center gap-2 mb-3">
          <Hash size={14} style={{ color: 'var(--momentum-orange)' }} />
          <span className="text-xs font-bold font-mono-terminal" style={{ color: 'var(--text-secondary)' }}>NARRATIVE DISTRIBUTION</span>
        </div>
        {isLoading ? <div className="skeleton h-40 w-full" /> : (
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={chartData} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 9 }} />
              <YAxis hide />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} opacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Narrative selector */}
      <div className="flex gap-2 flex-wrap">
        {Object.entries(NARRATIVE_INFO).map(([key, { label, emoji, color }]) => {
          const isActive = selectedNarrative === key;
          return (
            <motion.button
              key={key}
              onClick={() => setSelectedNarrative(key as NarrativeCategory)}
              whileHover={{ scale: 1.04 }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold font-mono-terminal transition-all"
              style={{ background: isActive ? `${color}15` : 'rgba(255,255,255,0.04)', color: isActive ? color : 'var(--text-muted)', border: isActive ? `1px solid ${color}40` : '1px solid rgba(255,255,255,0.06)' }}>
              <span>{emoji}</span>
              {label}
              <span className="ml-1 opacity-60">({narrativeCounts[key as NarrativeCategory]})</span>
            </motion.button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Narrative info */}
        <div className="glass-card p-4" style={{ borderColor: `${info.color}30` }}>
          <div className="text-4xl mb-3">{info.emoji}</div>
          <div className="text-lg font-bold font-mono-terminal mb-2" style={{ color: info.color }}>{info.label}</div>
          <p className="text-xs leading-relaxed mb-4" style={{ color: 'var(--text-secondary)' }}>{info.desc}</p>
          <div className="flex flex-col gap-2">
            {[
              { label: 'Tokens in Narrative', value: narrativeCounts[selectedNarrative] },
              { label: 'Avg AI Score', value: Math.round(filteredTokens.reduce((s,t) => s + t.aiScore.finalScore, 0) / Math.max(filteredTokens.length,1)) },
              { label: 'Social Growth', value: Math.round(filteredTokens.reduce((s,t) => s + t.socialGrowth, 0) / Math.max(filteredTokens.length,1)) + '%' },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between">
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
                <span className="text-xs font-bold font-mono-terminal" style={{ color: info.color }}>{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Token list */}
        <div className="lg:col-span-2 glass-card p-4">
          <div className="text-xs font-bold font-mono-terminal mb-3" style={{ color: 'var(--text-secondary)' }}>
            {info.emoji} {info.label} TOKENS ({filteredTokens.length})
          </div>
          {filteredTokens.length === 0 ? (
            <div className="text-xs text-center py-8" style={{ color: 'var(--text-muted)' }}>No tokens in this narrative currently.</div>
          ) : (
            <div className="flex flex-col gap-2">
              {filteredTokens.map((token) => (
                <motion.div
                  key={token.address}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-3 p-3 rounded-lg"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}
                >
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{ background: `hsl(${(token.symbol.charCodeAt(0) * 47) % 360}, 60%, 20%)`, color: `hsl(${(token.symbol.charCodeAt(0) * 47) % 360}, 80%, 70%)` }}>
                    {token.symbol.slice(0,2)}
                  </div>
                  <div className="flex-1">
                    <span className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>${token.symbol}</span>
                    <div className="text-xs font-mono-terminal" style={{ color: 'var(--text-muted)' }}>{formatUsd(token.marketCap)} · {formatUsd(token.volume24h)} vol</div>
                  </div>
                  <div className="text-xs font-bold font-mono-terminal" style={{ color: token.priceChange24h >= 0 ? 'var(--profit-green)' : 'var(--warning-red)' }}>
                    {formatPct(token.priceChange24h)}
                  </div>
                  <div className="text-xs font-bold font-mono-terminal" style={{ color: info.color }}>
                    {token.socialGrowth}% social
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
