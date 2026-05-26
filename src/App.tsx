import { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Eye, Info, RefreshCw, Compass, Moon, Sun, ShieldAlert, Award, Sliders, Play, RotateCcw } from 'lucide-react';
import { WATCH_THEMES } from './data/themes';
import { WatchTheme } from './types';
import WatchDial from './components/WatchDial';
import ParticleBackground from './components/ParticleBackground';
import { tickEngine } from './components/AudioEngine';

export default function App() {
  // Theme state
  const [activeTheme, setActiveTheme] = useState<WatchTheme>(WATCH_THEMES[0]);
  const [time, setTime] = useState<Date>(new Date());
  
  // Sound controls
  const [isMuted, setIsMuted] = useState<boolean>(true); // Default muted to respect autoplay criteria
  const [tickVolume, setTickVolume] = useState<number>(0.3);

  // Advanced configurations
  const [timezoneOffset, setTimezoneOffset] = useState<number>(0); // manual timezone offset adjustment
  const [showConfigInfo, setShowConfigInfo] = useState<boolean>(false);
  const [isWindingMode, setIsWindingMode] = useState<boolean>(false);
  const [windingPower, setWindingPower] = useState<number>(100); // simulated spring tension/battery power

  const prevSecondRef = useRef<number>(-1);

  // Synchronize tick engine parameters
  useEffect(() => {
    tickEngine.setMute(isMuted);
    tickEngine.setVolume(tickVolume);
  }, [isMuted, tickVolume]);

  // High-fidelity clock update loop
  useEffect(() => {
    const timerId = setInterval(() => {
      const baseDate = new Date();
      if (timezoneOffset !== 0) {
        // Adjust timezone offset in hours
        baseDate.setHours(baseDate.getHours() + timezoneOffset);
      }
      setTime(baseDate);

      // Perform tick-tock mechanical sound synthesis
      const currentSecond = baseDate.getSeconds();
      if (currentSecond !== prevSecondRef.current) {
        prevSecondRef.current = currentSecond;
        // Synthesizer: Tick (odd) vs Tock (even)
        tickEngine.playTick(currentSecond % 2 === 0);

        // Gradually decay winding power over time
        if (!isWindingMode) {
          setWindingPower(prev => Math.max(12, +(prev - 0.05).toFixed(2)));
        }
      }
    }, 100); // 100ms precision ensures perfect sync

    return () => clearInterval(timerId);
  }, [timezoneOffset, isWindingMode]);

  // Handle manual wind action (interactive crown dial click)
  const handleWindWatch = () => {
    setIsWindingMode(true);
    // Play quick winding sound indices
    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        tickEngine.playTick(true);
      }, i * 110);
    }
    setWindingPower(100);
    setTimeout(() => {
      setIsWindingMode(false);
    }, 600);
  };

  // Convert offset to neat label
  const getOffsetLabel = () => {
    if (timezoneOffset === 0) return 'Local Time';
    return timezoneOffset > 0 ? `UTC +${timezoneOffset}h` : `UTC ${timezoneOffset}h`;
  };

  return (
    <div className={`relative min-h-screen w-full select-none overflow-x-hidden p-4 md:p-8 flex flex-col justify-between transition-colors duration-1000 bg-gradient-to-tr ${activeTheme.bodyBgGradient}`}>
      
      {/* Floating Particles background rendering based on current theme */}
      <ParticleBackground theme={activeTheme} />

      {/* Extreme ambient back glow element */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full pointer-events-none z-0 blur-[130px] opacity-25 transition-all duration-1000 animate-ambient-glow"
        style={{
          background: `radial-gradient(circle, ${activeTheme.primaryColor} 0%, rgba(0,0,0,0) 70%)`
        }}
      />

      {/* TOP HEADER: Branding & Metadata */}
      <header className="relative w-full max-w-7xl mx-auto flex items-center justify-between z-10 border-b border-white/5 pb-4">
        <div className="flex items-center gap-2.5">
          <div 
            className="w-9 h-9 rounded-lg border flex items-center justify-center font-bold tracking-wider text-sm transition-all duration-500"
            style={{
              borderColor: `${activeTheme.primaryColor}40`,
              boxShadow: `0 0 10px ${activeTheme.primaryColor}20`,
              color: activeTheme.primaryColor
            }}
          >
            Ω
          </div>
          <div>
            <h1 className="text-white font-medium text-sm tracking-widest font-mono uppercase">
              Chronograph <span className="text-[10px] opacity-40">HURACÁN</span>
            </h1>
            <p className="text-[10px] text-neutral-400 font-medium tracking-tight uppercase flex items-center gap-1">
              <span>Calibre Antigravity v4.2</span>
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </p>
          </div>
        </div>

        {/* Quick status flags */}
        <div className="hidden sm:flex items-center gap-4 text-xs font-mono">
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-neutral-500 uppercase tracking-wider">Simulated Power Reserve</span>
            <div className="flex items-center gap-1.5">
              <span className="text-white font-bold text-xs" style={{ color: windingPower < 20 ? '#ef4444' : activeTheme.primaryColor }}>
                {Math.round(windingPower)}%
              </span>
              <div className="w-16 h-1.5 bg-neutral-900 border border-neutral-800 rounded-sm overflow-hidden">
                <div 
                  className="h-full transition-all duration-500 rounded-sm"
                  style={{ 
                    width: `${windingPower}%`,
                    backgroundColor: windingPower < 20 ? '#ef4444' : activeTheme.primaryColor
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* CORE WORKSPACE GRID: Left: Analog Smartwatch representation; Right: Settings controls dashboard */}
      <main className="relative max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center my-6 lg:my-10 z-10">
        
        {/* LEFT COLUMN (Lg: 7/12) - WRISTWATCH WITH STRAPS AND COMPLICATIONS */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center p-2 relative h-full">
          
          {/* Authentic Matte Black Leather Watch Straps (Physical Illusion of lying flat) */}
          <div className="absolute w-[150px] sm:w-[170px] h-[640px] flex flex-col justify-between pointer-events-none select-none z-0">
            {/* Top Strap Piece */}
            <div 
              className="w-full h-[180px] rounded-t-3xl relative overflow-hidden"
              style={{
                background: 'linear-gradient(90deg, #111 0%, #262626 25%, #0d0d0d 50%, #262626 75%, #111 100%)',
                boxShadow: '0 8px 16px rgba(0,0,0,0.6)'
              }}
            >
              {/* Strap Stitch Lines */}
              <div className="absolute left-[8px] right-[8px] top-4 bottom-0 border-l-2 border-dashed border-neutral-800 opacity-60" />
              <div className="absolute left-[11px] right-[11px] top-4 bottom-0 border-r-2 border-dashed border-neutral-800 opacity-60" />
              {/* Micro Leather Embossed rib styles */}
              <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#fff_1px,transparent_1px)] bg-[size:10px_10px]" />
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[80%] h-3 border-t-2 border-neutral-900/40" />
            </div>

            {/* Bottom Strap Piece */}
            <div 
              className="w-full h-[220px] rounded-b-3xl relative overflow-hidden"
              style={{
                background: 'linear-gradient(90deg, #111 0%, #262626 25%, #0d0d0d 50%, #262626 75%, #111 100%)',
                boxShadow: '0 -8px 16px rgba(0,0,0,0.6)'
              }}
            >
              {/* Strap Stitch Lines */}
              <div className="absolute left-[8px] right-[8px] top-0 bottom-6 border-l-2 border-dashed border-neutral-800 opacity-60" />
              <div className="absolute left-[11px] right-[11px] top-0 bottom-6 border-r-2 border-dashed border-neutral-800 opacity-60" />
              {/* Strap Buckle Pin Holes */}
              <div className="absolute left-1/2 -translate-x-1/2 top-10 flex flex-col gap-6 items-center">
                <div className="w-3.5 h-3.5 rounded-full bg-black border border-neutral-800 shadow-[inset_0_2px_4px_rgba(0,0,0,0.9)]" />
                <div className="w-3.5 h-3.5 rounded-full bg-black border border-neutral-800 shadow-[inset_0_2px_4px_rgba(0,0,0,0.9)]" />
                <div className="w-3.5 h-3.5 rounded-full bg-black border border-neutral-800 shadow-[inset_0_2px_4px_rgba(0,0,0,0.9)]" />
                <div className="w-3.5 h-3.5 rounded-full bg-[#050510] border border-neutral-900 shadow-[inset_0_2px_4px_rgba(0,0,0,0.9)] opacity-30" />
              </div>
              <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#fff_1px,transparent_1px)] bg-[size:10px_10px]" />
            </div>
          </div>

          {/* Interactive Mechanical Crown Dial (Right side connector protrusion simulation on outer case) */}
          <button 
            onClick={handleWindWatch}
            className="absolute left-[calc(50%+195px)] sm:left-[calc(50%+210px)] top-1/2 -translate-y-1/2 w-4 h-11 rounded-r-[5px] active:scale-95 cursor-pointer z-20 flex flex-col justify-between py-1 transition-all duration-300"
            style={{
              background: 'linear-gradient(180deg, #445 0%, #2a2a2f 30%, #556 50%, #151518 70%, #445 100%)',
              border: '1px solid #1a1a1f',
              boxShadow: isWindingMode 
                ? `0 0 20px ${activeTheme.primaryColor}, 0 0 8px rgba(0,0,0,0.9)`
                : `0 4px 10px rgba(0,0,0,0.8)`,
            }}
            title="Interactive Crown: Click to wind spring / recharge battery power!"
          >
            {/* Crown ridge notches */}
            {Array.from({ length: 5 }).map((_, rIdx) => (
              <div key={`ridge-${rIdx}`} className="w-full h-[2px] bg-neutral-950 opacity-60" />
            ))}
          </button>

          {/* Core SVG Wrist Watch Face Component */}
          <WatchDial 
            time={time} 
            theme={activeTheme} 
            isTickTockEnabled={!isMuted}
            tickSoundMuted={isMuted}
          />

          {/* Short Instruction hint */}
          <p className="mt-4 text-xs font-mono tracking-widest text-neutral-500 flex items-center gap-1">
            <span>TACHYMETER DESIGN</span>
            <span>•</span>
            <span>STEEL CASING</span>
          </p>
        </div>


        {/* RIGHT COLUMN (Lg: 5/12) - SETTINGS, THEME CHANGER, COMPANION TOOLS */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          
          {/* Glassmorphic Brand Introduction */}
          <div className="p-5 rounded-2xl glass-panel border border-white/5 bg-white/[0.02]/30 flex flex-col gap-2 relative overflow-hidden">
            <span className="text-[10px] font-mono tracking-wider text-neutral-400 flex items-center gap-1 uppercase">
              <Compass className="w-3.5 h-3.5" style={{ color: activeTheme.primaryColor }} />
              Luxury Smart Companion
            </span>
            <h2 className="text-xl font-bold font-mono tracking-wide text-white">
              HAUTE HOLOGERIE
            </h2>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Experience dynamic fusion of mechanical weight, classic step-motor escapement, and quantum luminescence. Configure atmospheric parameters below.
            </p>
          </div>

          {/* THEME SELECTION PANEL */}
          <div className="p-5 rounded-2xl glass-panel border border-white/5 bg-white/[0.02]/30 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-neutral-300 flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5" style={{ color: activeTheme.primaryColor }} />
                Switch Aesthetics
              </span>
              <span className="text-[10px] bg-white/5 border border-white/10 text-white font-mono px-2 py-0.5 rounded-full">
                5 Themes
              </span>
            </div>

            {/* Custom Interactive Theme Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              {WATCH_THEMES.map((t) => {
                const isSelected = t.id === activeTheme.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      setActiveTheme(t);
                      // Play swift theme selection double-sound ticks
                      tickEngine.playTick(false);
                      setTimeout(() => tickEngine.playTick(true), 80);
                    }}
                    className={`relative w-full rounded-xl p-3.5 text-left transition-all duration-500 border overflow-hidden flex items-center justify-between cursor-pointer group ${
                      isSelected 
                        ? 'bg-white/[0.1] border-white/20 shadow-md' 
                        : 'bg-black/30 border-white/5 hover:bg-white/[0.03] hover:border-white/10'
                    }`}
                  >
                    {/* Glowing side accent line for selected one */}
                    <div 
                      className="absolute left-0 top-0 bottom-0 w-1 transition-all duration-500"
                      style={{ 
                        backgroundColor: t.primaryColor,
                        opacity: isSelected ? 1 : 0.1,
                        filter: isSelected ? `drop-shadow(0 0 4px ${t.glowColor})` : 'none'
                      }}
                    />

                    <div className="flex items-center gap-3">
                      {/* Round core indicator with halo ring */}
                      <div 
                        className="w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-500"
                        style={{ 
                          borderColor: isSelected ? t.primaryColor : 'rgba(255,255,255,0.2)',
                          backgroundColor: isSelected ? `${t.primaryColor}1a` : 'transparent',
                          boxShadow: isSelected ? `0 0 10px ${t.glowColor}40` : 'none'
                        }}
                      >
                        <div 
                          className="w-2 h-2 rounded-full transition-transform duration-500 group-hover:scale-130"
                          style={{ backgroundColor: t.primaryColor }}
                        />
                      </div>

                      <div className="flex flex-col">
                        <span className="text-xs font-semibold text-white tracking-wide">{t.name}</span>
                        <span className="text-[10px] text-neutral-400 uppercase tracking-tight font-mono">{t.id.replace('-', ' ')}</span>
                      </div>
                    </div>

                    {/* Preview mini palette block */}
                    <div className="flex items-center gap-1">
                      <div className="w-4 h-2 rounded-sm" style={{ backgroundColor: t.primaryColor }} />
                      <div className="w-2.5 h-2 rounded-sm opacity-60" style={{ backgroundColor: t.accentColor }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* AUDIO CONTROLS & COMPACT PARAMETERS */}
          <div className="p-5 rounded-2xl glass-panel border border-white/5 bg-white/[0.02]/30 flex flex-col gap-4">
            <span className="text-xs font-mono uppercase tracking-wider text-neutral-300 flex items-center gap-2">
              <Sliders className="w-3.5 h-3.5" style={{ color: activeTheme.primaryColor }} />
              Escapement Chrono Sound
            </span>

            {/* Mute/Unmute Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-black/40 p-3.5 rounded-xl border border-white/5">
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center border cursor-pointer transition-all duration-300 ${
                    isMuted 
                      ? 'bg-neutral-900 border-rose-500/20 text-rose-400 hover:bg-neutral-800' 
                      : 'bg-emerald-950/20 border-emerald-500/30 text-emerald-400 hover:bg-emerald-900/30'
                  }`}
                  style={{
                    boxShadow: !isMuted ? '0 0 8px rgba(16, 185, 129, 0.2)' : 'none'
                  }}
                  id="mute-sound-btn"
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 animate-bounce" />}
                </button>
                <div>
                  <p className="text-xs font-semibold text-white">Escapement Tick Sound</p>
                  <p className="text-[10px] text-neutral-400 font-mono">
                    {isMuted ? 'Muted (Click to unmute)' : 'Active mechanical frequency'}
                  </p>
                </div>
              </div>

              {/* Volume Slider */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-[10px] text-neutral-500 font-mono">0%</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={tickVolume}
                  disabled={isMuted}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setTickVolume(val);
                    if (isMuted && val > 0) setIsMuted(false);
                  }}
                  className={`w-full sm:w-28 accent-cyan-400 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer ${
                    isMuted ? 'opacity-30 pointer-events-none' : 'opacity-100'
                  }`}
                  style={{
                    accentColor: activeTheme.primaryColor
                  }}
                />
                <span className="text-[10px] text-neutral-300 font-mono">{Math.round(tickVolume * 100)}%</span>
              </div>
            </div>

            {/* Interactive Crown winding instructions and simulated offset */}
            <div className="grid grid-cols-2 gap-3.5">
              {/* Manual wind pill button */}
              <button 
                onClick={handleWindWatch}
                disabled={isWindingMode}
                className="p-3 bg-black/40 hover:bg-black/60 active:scale-95 text-left border border-white/5 rounded-xl flex flex-col justify-between h-[85px] transition-all duration-300 cursor-pointer text-white disabled:opacity-50"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-[9px] font-mono tracking-wider opacity-50 uppercase">Crown Winder</span>
                  <RotateCcw className={`w-3.5 h-3.5 ${isWindingMode ? 'animate-spin' : ''}`} style={{ color: activeTheme.accentColor }} />
                </div>
                <div>
                  <h3 className="text-xs font-bold leading-none mb-1">Wind Watch</h3>
                  <p className="text-[7.5px] font-mono text-neutral-400 leading-normal">
                    Recharge spring coil to 100% capacity.
                  </p>
                </div>
              </button>

              {/* Direct Timezone offset toggler */}
              <div className="p-3 bg-black/40 border border-white/5 rounded-xl flex flex-col justify-between h-[85px] relative">
                <div className="flex items-center justify-between w-full">
                  <span className="text-[9px] font-mono tracking-wider opacity-50 uppercase">Offset Selector</span>
                  <Compass className="w-3.5 h-3.5 animate-spin-slow text-neutral-500" />
                </div>
                
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <button 
                      onClick={() => setTimezoneOffset(prev => Math.max(-12, prev - 1))}
                      className="px-1 py-0.5 bg-white/5 rounded hover:bg-white/10 text-[9px] text-white cursor-pointer active:scale-90 font-mono"
                    >
                      -1h
                    </button>
                    <span className="text-[10px] font-bold text-center flex-1 font-mono tracking-tighter" style={{ color: activeTheme.primaryColor }}>
                      {getOffsetLabel()}
                    </span>
                    <button 
                      onClick={() => setTimezoneOffset(prev => Math.min(12, prev + 1))}
                      className="px-1 py-0.5 bg-white/5 rounded hover:bg-white/10 text-[9px] text-white cursor-pointer active:scale-90 font-mono"
                    >
                      +1h
                    </button>
                  </div>
                  
                  {timezoneOffset !== 0 && (
                    <button 
                      onClick={() => setTimezoneOffset(0)}
                      className="text-[7px] text-rose-400 hover:text-rose-300 font-mono uppercase text-center cursor-pointer underline tracking-tight"
                    >
                      Reset Offset
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* CHRONOMETER SPECS - TACTILE COMPLICATIONS DETAILS */}
          <div className="p-4 rounded-xl glass-panel border border-white/5 bg-white/[0.01]/10 flex flex-col gap-2">
            <button 
              onClick={() => setShowConfigInfo(!showConfigInfo)}
              className="flex items-center justify-between text-left cursor-pointer text-white w-full"
            >
              <span className="text-xs font-mono uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5" style={{ color: activeTheme.accentColor }} />
                Mechanical Specifications
              </span>
              <span className="text-[10px] text-neutral-500 font-mono hover:text-white">
                {showConfigInfo ? '[ Hide ]' : '[ Expand ]'}
              </span>
            </button>

            {showConfigInfo && (
              <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-white/5 text-[9.5px] font-mono text-neutral-400 transition-all duration-300">
                <div className="space-y-1">
                  <p>Escapement: <span className="text-white">Quartz/Mechanical Hybrid</span></p>
                  <p>Frequency: <span className="text-white">28,800 bph / 4Hz</span></p>
                  <p>Jewels: <span className="text-white">25 Synthetic Rubies</span></p>
                </div>
                <div className="space-y-1">
                  <p>Case: <span className="text-white">904L Satin Stainless</span></p>
                  <p>Glass: <span className="text-white">Double-Dome Sapphire</span></p>
                  <p>Strap: <span className="text-white">Exotic Alcantara Matte Black</span></p>
                </div>
                <div className="col-span-2 text-[8px] bg-black/40 p-2 rounded border border-white/5 text-center mt-2">
                  To experience mechanical escapement tick-tock sounds, toggle the audio sound control on.
                </div>
              </div>
            )}
          </div>

        </div>
      </main>

      {/* FOOTER METRICS AND CREDITS */}
      <footer className="relative w-full max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] text-neutral-500 font-mono border-t border-white/5 pt-4 z-10 mt-auto">
        <div className="flex items-center gap-1.5">
          <span>COSMIC HOROLOGIST PLATFORM</span>
          <span>•</span>
          <span>RESPONSIVE DIAL</span>
        </div>
        <div>
          <span>REPLICATED STEPS ENGINE v4</span>
        </div>
      </footer>
    </div>
  );
}
