export interface WatchTheme {
  id: string;
  name: string;
  primaryClass: string; // Tailind class for text and border primary (e.g. text-cyan-400)
  primaryColor: string; // Hex or HSL color for SVG/Canvas
  accentColor: string;  // Companion color for dual styling
  ambientGlow: string;  // Glow shadow style
  dialBg: string;       // Dial gradient classes
  glassBg: string;      // Glassmorphism classes
  glowColor: string;    // Raw color for box-shadows
  accentGlowColor: string;  // Raw color for accent box-shadows
  bodyBgGradient: string; // Full body background gradient
  particleColor: string; // Particle canvas fill style
}

export type ThemeId = 'neon-blue' | 'royal-gold' | 'cyber-red' | 'emerald-green' | 'purple-galaxy';
