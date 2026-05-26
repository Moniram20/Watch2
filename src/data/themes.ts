import { WatchTheme } from '../types';

export const WATCH_THEMES: WatchTheme[] = [
  {
    id: 'neon-blue',
    name: 'Neon Blue',
    primaryClass: 'text-cyan-400 border-cyan-400/40 shadow-cyan-500/30',
    primaryColor: '#00e5ff', // Elegant electric cyan from Sleek Interface
    accentColor: '#00b0ff',  
    ambientGlow: 'rgba(0, 229, 255, 0.18)', 
    dialBg: 'radial-gradient(circle, #08121a 0%, #010406 100%)',
    glassBg: 'bg-cyan-950/20 border-cyan-500/20',
    glowColor: '#00e5ff',
    accentGlowColor: '#00b0ff',
    bodyBgGradient: 'from-[#050505] via-[#091522] to-[#02050a]', // Sleek Interface base with rich space hint
    particleColor: '#00e5ff'
  },
  {
    id: 'royal-gold',
    name: 'Royal Gold',
    primaryClass: 'text-amber-400 border-amber-400/30 shadow-amber-500/20',
    primaryColor: '#d4af37', // Royal Gold from Sleek Interface
    accentColor: '#f59e0b',  
    ambientGlow: 'rgba(212, 175, 55, 0.15)',
    dialBg: 'radial-gradient(circle, #1a1508 0%, #030200 100%)',
    glassBg: 'bg-amber-950/20 border-amber-500/20',
    glowColor: '#d4af37',
    accentGlowColor: '#f59e0b',
    bodyBgGradient: 'from-[#050505] via-[#1c1404] to-[#020101]',
    particleColor: '#d4af37'
  },
  {
    id: 'cyber-red',
    name: 'Cyber Red',
    primaryClass: 'text-rose-500 border-rose-500/30 shadow-rose-600/30',
    primaryColor: '#ff2a2a', // Cyber Red from Sleek Interface
    accentColor: '#f43f5e',  
    ambientGlow: 'rgba(255, 42, 42, 0.2)',
    dialBg: 'radial-gradient(circle, #1c0a0f 0%, #040102 100%)',
    glassBg: 'bg-rose-950/20 border-rose-500/20',
    glowColor: '#ff2a2a',
    accentGlowColor: '#f43f5e',
    bodyBgGradient: 'from-[#050505] via-[#24080a] to-[#020000]',
    particleColor: '#ff2a2a'
  },
  {
    id: 'emerald-green',
    name: 'Emerald Green',
    primaryClass: 'text-emerald-400 border-emerald-400/35 shadow-emerald-500/25',
    primaryColor: '#2aff71', // Emerald Green from Sleek Interface
    accentColor: '#10b981',  
    ambientGlow: 'rgba(42, 255, 113, 0.16)',
    dialBg: 'radial-gradient(circle, #081a13 0%, #010403 100%)',
    glassBg: 'bg-emerald-950/20 border-emerald-500/20',
    glowColor: '#2aff71',
    accentGlowColor: '#10b981',
    bodyBgGradient: 'from-[#050505] via-[#052210] to-[#000201]',
    particleColor: '#2aff71'
  },
  {
    id: 'purple-galaxy',
    name: 'Purple Galaxy',
    primaryClass: 'text-purple-400 border-purple-400/30 shadow-purple-500/30',
    primaryColor: '#a22aff', // Purple Galaxy from Sleek Interface
    accentColor: '#8a2be2',  
    ambientGlow: 'rgba(162, 42, 255, 0.22)',
    dialBg: 'radial-gradient(circle, #180d2b 0%, #05020c 100%)',
    glassBg: 'bg-purple-950/20 border-purple-500/20',
    glowColor: '#a22aff',
    accentGlowColor: '#8a2be2',
    bodyBgGradient: 'from-[#050505] via-[#150524] to-[#020004]',
    particleColor: '#a22aff'
  }
];
