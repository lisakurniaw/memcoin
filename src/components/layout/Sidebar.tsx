'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useTerminalStore } from '@/store/useTerminalStore';
import {
  LayoutDashboard, Search, LineChart, Fish, Radar,
  Crosshair, Users, Hash, Bookmark, Settings,
  ChevronLeft, ChevronRight, Zap
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/screener', label: 'Screener', icon: Search },
  { href: '/whale-tracker', label: 'Whale Tracker', icon: Fish },
  { href: '/cabal-radar', label: 'Cabal Radar', icon: Radar },
  { href: '/smart-entry', label: 'Smart Entry', icon: Crosshair },
  { href: '/holder-analyzer', label: 'Holder Analyzer', icon: Users },
  { href: '/narrative-scanner', label: 'Narrative Scanner', icon: Hash },
  { href: '/watchlist', label: 'Watchlist', icon: Bookmark },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, setSidebarCollapsed } = useTerminalStore();

  return (
    <motion.aside
      animate={{ width: sidebarCollapsed ? 64 : 220 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="relative flex-shrink-0 flex flex-col h-full border-r"
      style={{ borderColor: 'var(--border-card)', background: 'rgba(11,15,25,0.95)' }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b" style={{ borderColor: 'var(--border-card)' }}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #00D4FF22, #7C3AED22)', border: '1px solid #00D4FF44' }}>
          <Zap size={16} style={{ color: 'var(--neon-blue)' }} />
        </div>
        <AnimatePresence>
          {!sidebarCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div className="font-bold text-sm leading-tight" style={{ fontFamily: 'var(--font-mono)', color: 'var(--neon-blue)' }}>
                PONYIN
              </div>
              <div className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                TERMINAL
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 overflow-y-auto">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/' && pathname.startsWith(href));
          return (
            <Link key={href} href={href}>
              <motion.div
                whileHover={{ x: sidebarCollapsed ? 0 : 3 }}
                className="relative flex items-center gap-3 mx-2 my-0.5 rounded-lg px-3 py-2.5 cursor-pointer transition-all duration-150"
                style={{
                  background: active ? 'rgba(0,212,255,0.08)' : 'transparent',
                  borderLeft: active ? '2px solid var(--neon-blue)' : '2px solid transparent',
                }}
              >
                {active && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute inset-0 rounded-lg"
                    style={{ background: 'rgba(0,212,255,0.05)' }}
                  />
                )}
                <Icon
                  size={16}
                  style={{ color: active ? 'var(--neon-blue)' : 'var(--text-muted)', flexShrink: 0 }}
                />
                <AnimatePresence>
                  {!sidebarCollapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-xs font-medium whitespace-nowrap"
                      style={{ color: active ? 'var(--text-primary)' : 'var(--text-secondary)' }}
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Collapse button */}
      <button
        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        className="flex items-center justify-center py-3 border-t w-full transition-colors"
        style={{ borderColor: 'var(--border-card)', color: 'var(--text-muted)' }}
      >
        {sidebarCollapsed
          ? <ChevronRight size={16} />
          : <><ChevronLeft size={16} /><span className="text-xs ml-1" style={{ opacity: 0.6 }}>Collapse</span></>
        }
      </button>
    </motion.aside>
  );
}
