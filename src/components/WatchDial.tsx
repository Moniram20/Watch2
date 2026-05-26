import { WatchTheme } from '../types';

interface WatchDialProps {
  time: Date;
  theme: WatchTheme;
  isTickTockEnabled: boolean;
  tickSoundMuted: boolean;
}

export default function WatchDial({ time, theme, isTickTockEnabled, tickSoundMuted }: WatchDialProps) {
  // Extract date components
  const hours = time.getHours();
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();

  // 1. Calculations for exact tick-tick step movement:
  // Hour hand: jumps smoothly or in step-increments. Let's do stepped increments:
  const hourAngle = ((hours % 12) * 30) + (minutes * 0.5);
  // Minute hand: updates based on discrete minutes for a vintage step-feel, or minute + second steps:
  const minuteAngle = (minutes * 6) + (seconds * 0.1);
  // Second hand: moves in absolute step clicks (6 degrees per second):
  const secondAngle = seconds * 6;

  // Render day & date details
  const weekdays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  const curDayName = weekdays[time.getDay()];
  const curMonthName = months[time.getMonth()];
  const curDateNum = time.getDate().toString().padStart(2, '0');
  const curYear = time.getFullYear();
  
  // Format standard digital aspects
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = (hours % 12 || 12).toString().padStart(2, '0');
  const displayMinutes = minutes.toString().padStart(2, '0');
  const displaySeconds = seconds.toString().padStart(2, '0');

  // Sub-dial calculations:
  // A. Weekday sub-dial: 7 increments clockwise pointing to current day
  const weekdayAngle = (time.getDay() * 360) / 7;

  // B. Day/Night Sun/Moon gauge: represents rotation based on 24 hour cycle
  const dayPercentage = ((hours * 60 + minutes) / 1440) * 360; // 0 to 360 degrees

  return (
    <div className="relative flex items-center justify-center select-none w-full max-w-[460px] aspect-square mx-auto px-4 z-10" id="wristwatch-container">
      {/* Outer Case / Bezel Ring - Expensive 3D Metallic shadow look */}
      <div 
        className="relative w-full h-full rounded-full flex items-center justify-center border-4 border-[#1f2024] p-[10px] transition-all duration-1000"
        style={{
          background: 'linear-gradient(145deg, #2e3037, #151618)',
          boxShadow: `
            inset 0 2px 5px rgba(255,255,255,0.15),
            inset 0 -2px 5px rgba(0,0,0,0.4),
            0 15px 40px rgba(0, 0, 0, 0.7),
            0 0 40px ${theme.ambientGlow}
          `
        }}
        id="bezel-ring"
      >
        {/* Tachymeter Outer Ring with metallic texturing */}
        <div 
          className="absolute inset-[3px] rounded-full border border-neutral-800 pointer-events-none transition-transform"
          style={{
            background: 'conic-gradient(from 180deg, #1f2022 0%, #3e414c 25%, #18191b 50%, #3a3d46 75%, #1f2022 100%)',
            boxShadow: 'inset 0 0 10px rgba(0,0,0,0.8)'
          }}
        />

        {/* Polished inner silver rim */}
        <div className="absolute inset-[15px] rounded-full bg-[#0a0a0c] border border-neutral-700 pointer-events-none" />

        {/* Watch Face Screen Wrapper (Glassmorphic) */}
        <div className="relative w-full h-full rounded-full overflow-hidden flex items-center justify-center bg-black">
          {/* Carbon Fiber / Grid Pattern Dial Overlay for premium carbon look */}
          <div className="absolute inset-0 opacity-[0.06] pointer-events-none"
               style={{
                 backgroundImage: 'radial-gradient(ellipse at center, rgba(255,255,255,0.1) 0%, rgba(0,0,0,0) 80%), repeating-linear-gradient(0deg, #fff, #fff 1px, transparent 1px, transparent 4px), repeating-linear-gradient(90deg, #fff, #fff 1px, transparent 1px, transparent 4px)',
                 backgroundSize: '100% 100%, 4px 4px, 4px 4px'
               }}
          />

          {/* Core SVG Face Container for Vector Precision */}
          <svg viewBox="0 0 500 500" className="absolute inset-0 w-full h-full z-10 pointer-events-none">
            {/* Hour Markers (1 to 12) + Minute Ticks */}
            <g id="dial-markers">
              {Array.from({ length: 12 }).map((_, i) => {
                const angle = i * 30;
                const isMajor = i % 3 === 0; // 12, 3, 6, 9
                const angleRad = (angle * Math.PI) / 180;
                
                // Hour lines/wedges
                const rStart = isMajor ? 200 : 210;
                const rEnd = 225;
                const x1 = 250 + rStart * Math.sin(angleRad);
                const y1 = 250 - rStart * Math.cos(angleRad);
                const x2 = 250 + rEnd * Math.sin(angleRad);
                const y2 = 250 - rEnd * Math.cos(angleRad);

                // Highlight glows on primary indices
                return (
                  <g key={`hour-${i}`}>
                    {/* Shadow Layer for depth */}
                    <line 
                      x1={x1} y1={y1 + 1} x2={x2} y2={y2 + 1} 
                      stroke="#000000" strokeWidth={isMajor ? 4 : 2} strokeLinecap="round" opacity="0.6" 
                    />
                    {/* Glowing Hour Index */}
                    <line 
                      x1={x1} y1={y1} x2={x2} y2={y2} 
                      stroke={isMajor ? theme.primaryColor : '#ffffff'} 
                      strokeWidth={isMajor ? 3.5 : 1.5} 
                      strokeLinecap="round" 
                      opacity={isMajor ? 0.95 : 0.6}
                      style={{
                        filter: isMajor ? `drop-shadow(0 0 4px ${theme.glowColor})` : 'none',
                        transition: 'stroke 1s, filter 1s'
                      }}
                    />
                  </g>
                );
              })}

              {/* Sub-ticks for minutes (60 notches) */}
              {Array.from({ length: 60 }).map((_, i) => {
                if (i % 5 === 0) return null; // skip hour ticks
                const angle = i * 6;
                const angleRad = (angle * Math.PI) / 180;
                const x1 = 250 + 218 * Math.sin(angleRad);
                const y1 = 250 - 218 * Math.cos(angleRad);
                const x2 = 250 + 225 * Math.sin(angleRad);
                const y2 = 250 - 225 * Math.cos(angleRad);

                return (
                  <line 
                    key={`min-${i}`}
                    x1={x1} y1={y1} x2={x2} y2={y2} 
                    stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeLinecap="round" 
                  />
                );
              })}
            </g>

            {/* Dial Hour Digit Labels in Space Grotesk/Inter vibe */}
            <g id="dial-numbers" fill="#ffffff" fontSize="22" fontWeight="bold" textAnchor="middle" dominantBaseline="middle" style={{ fontFamily: 'sans-serif' }}>
              {/* Gold, Neon or Slate color accents */}
              <text x="250" y="70" fill={theme.primaryColor} style={{ filter: `drop-shadow(0 0 3px ${theme.glowColor})`, transition: 'fill 1s, filter 1s' }}>12</text>
              <text x="430" y="250" fill={theme.primaryColor} style={{ filter: `drop-shadow(0 0 3px ${theme.glowColor})`, transition: 'fill 1s, filter 1s' }}>3</text>
              <text x="250" y="430" fill={theme.primaryColor} style={{ filter: `drop-shadow(0 0 3px ${theme.glowColor})`, transition: 'fill 1s, filter 1s' }}>6</text>
              <text x="70" y="250" fill={theme.primaryColor} style={{ filter: `drop-shadow(0 0 3px ${theme.glowColor})`, transition: 'fill 1s, filter 1s' }}>9</text>
            </g>


            {/* ==============================================
                COMPLICATION LEFT: WEEKDAY SUB-DIAL 
                ============================================== */}
            <g id="complication-days" transform="translate(145, 250)">
              {/* Outer dial ring */}
              <circle r="42" fill="rgba(0,0,0,0.4)" stroke="rgba(255,255,255,0.06)" strokeWidth="2" />
              <circle r="42" fill="none" stroke={theme.primaryColor} strokeWidth="1" opacity="0.15" style={{ transition: 'stroke 1s' }} />
              
              {/* Day lettering arcs (Mon, Tue, Wed, Thu, Fri, Sat, Sun) */}
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, dIdx) => {
                const angle = (dIdx * 360) / 7;
                const rad = (angle * Math.PI) / 180;
                const tx = 31 * Math.sin(rad);
                const ty = -31 * Math.cos(rad);
                const isSelected = dIdx === time.getDay();

                return (
                  <text 
                    key={`day-letter-${dIdx}`}
                    x={tx} y={ty} 
                    fill={isSelected ? theme.primaryColor : 'rgba(255, 255, 255, 0.4)'} 
                    fontSize="7" 
                    fontWeight={isSelected ? 'bold' : 'normal'}
                    textAnchor="middle" 
                    dominantBaseline="middle"
                    style={{
                      transition: 'fill 1s, font-weight 0.3s',
                      filter: isSelected ? `drop-shadow(0 0 2px ${theme.glowColor})` : 'none'
                    }}
                  >
                    {day}
                  </text>
                );
              })}

              {/* Sub-dial physical gear hand */}
              <g transform={`rotate(${weekdayAngle})`}>
                {/* Micro copper gauge hand pointer */}
                <path d="M 0 5 L -2 0 L 0 -34 L 2 0 Z" fill="#b45309" stroke="rgba(0,0,0,0.4)" strokeWidth="0.5" />
                <circle r="4" fill="#f59e0b" />
                <circle r="1" fill="#fff" />
              </g>

              {/* Text label underneath */}
              <text x="0" y="16" fill="rgba(255,255,255,0.3)" fontSize="6" fontWeight="bold" textAnchor="middle">WEEKDAY</text>
            </g>


            {/* ==============================================
                COMPLICATION RIGHT: SUN / MOON DAY & NIGHT DIAL 
                ============================================== */}
            <g id="complication-solar" transform="translate(355, 250)">
              <circle r="42" fill="rgba(0,0,0,0.4)" stroke="rgba(255,255,255,0.06)" strokeWidth="2" />
              <circle r="42" fill="none" stroke={theme.accentColor} strokeWidth="1" opacity="0.15" style={{ transition: 'stroke 1s' }} />

              {/* Sun & Moon background half rotating */}
              <g transform={`rotate(${dayPercentage})`}>
                {/* Sun half */}
                <circle cx="0" cy="-22" r="7" fill="#f59e0b" style={{ filter: 'drop-shadow(0 0 5px #f59e0b)' }} />
                <line x1="0" y1="-32" x2="0" y2="-12" stroke="#f59e0b" strokeWidth="1" strokeDasharray="2 1" />
                <line x1="-10" y1="-22" x2="10" y2="-22" stroke="#f59e0b" strokeWidth="1" strokeDasharray="2 1" />

                {/* Moon half */}
                <path d="M 0 17 A 6 6 0 1 0 10 27 A 5 5 0 1 1 0 17" fill="#e2e8f0" style={{ filter: 'drop-shadow(0 0 2px #94a3b8)' }} />
                {/* Mini stars surrounding moon */}
                <circle cx="-13" cy="24" r="0.6" fill="#fff" opacity="0.8" />
                <circle cx="12" cy="18" r="0.8" fill="#fff" opacity="0.6" />
              </g>

              {/* Foreground mask cutout to simulate day/night horizon */}
              <path d="M -42 0 A 42 42 0 0 0 42 0 Z" fill="#08080a" opacity="0.5" />
              
              {/* Subtle lines across horizon */}
              <line x1="-42" y1="0" x2="42" y2="0" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
              
              <text x="0" y="16" fill="rgba(255,255,255,0.3)" fontSize="6" fontWeight="bold" textAnchor="middle">ENVIRONMENT</text>
            </g>


            {/* ==============================================
                CORE HANDS (HOUR & MINUTE DECORATIVE SHADOWS)
                ============================================== */}
            {/* Hour hand shadow */}
            <line 
              x1="250" y1="250" 
              x2={250 + 105 * Math.sin(((hourAngle) * Math.PI) / 180)} 
              y2={250 - 105 * Math.cos(((hourAngle) * Math.PI) / 180)} 
              stroke="#000000" strokeWidth="8" strokeLinecap="round" opacity="0.25"
            />
            {/* Minute hand shadow */}
            <line 
              x1="250" y1="250" 
              x2={250 + 155 * Math.sin(((minuteAngle) * Math.PI) / 180)} 
              y2={250 - 155 * Math.cos(((minuteAngle) * Math.PI) / 180)} 
              stroke="#000000" strokeWidth="5" strokeLinecap="round" opacity="0.25"
            />

            {/* Hour Hand Core */}
            <g transform={`rotate(${hourAngle} 250 250)`}>
              {/* Sword Shape Hour Hand */}
              <path 
                d="M 245,255 L 246,145 L 250,135 L 254,145 L 255,255 Z" 
                fill="#ffffff" 
                stroke="#1f2022" 
                strokeWidth="1.5" 
              />
              {/* Accent Lume strip down center */}
              <line 
                x1="250" y1="240" x2="250" y2="150" 
                stroke={theme.primaryColor} 
                strokeWidth="2.5" 
                strokeLinecap="round"
                style={{ transition: 'stroke 1.s' }}
              />
            </g>

            {/* Minute Hand Core */}
            <g transform={`rotate(${minuteAngle} 250 250)`}>
              {/* Slender sword Shape Minute Hand */}
              <path 
                d="M 246,255 L 247,95 L 250,85 L 253,95 L 254,255 Z" 
                fill="#ffffff" 
                stroke="#1f2022" 
                strokeWidth="1.5" 
              />
              {/* Accent Lume strip */}
              <line 
                x1="250" y1="235" x2="250" y2="105" 
                stroke={theme.primaryColor} 
                strokeWidth="2" 
                strokeLinecap="round"
                style={{ transition: 'stroke 1.s' }}
              />
            </g>

            {/* ==============================================
                TICK-TICK SECOND HAND (Sleek custom wire pointer) 
                ============================================== */}
            {/* Second hand shadow */}
            <line 
              x1={250 - 35 * Math.sin((secondAngle * Math.PI) / 180)}
              y1={250 + 35 * Math.cos((secondAngle * Math.PI) / 180)}
              x2={250 + 195 * Math.sin((secondAngle * Math.PI) / 180)} 
              y2={250 - 195 * Math.cos((secondAngle * Math.PI) / 180)} 
              stroke="#000000" strokeWidth="3" strokeLinecap="round" opacity="0.3"
            />
            {/* Seconds Hand Needle Body */}
            <g transform={`rotate(${secondAngle} 250 250)`} style={{ transition: 'transform 0.1s cubic-bezier(0.1, 0.9, 0.2, 1)' }}>
              {/* Balance Counterweight Ring */}
              <circle cx="250" cy="280" r="8" fill="none" stroke={theme.accentColor} strokeWidth="1.5" style={{ transition: 'stroke 1s' }} />
              <line x1="250" y1="288" x2="250" y2="250" stroke={theme.accentColor} strokeWidth="1.5" style={{ transition: 'stroke 1s' }} />
              
              {/* Needle core extending to markers */}
              <line x1="250" y1="250" x2="250" y2="60" stroke={theme.accentColor} strokeWidth="1.5" strokeLinecap="round" style={{ transition: 'stroke 1s' }} />
              <line x1="250" y1="60" x2="250" y2="52" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
            </g>


            {/* Central Cap Hub - Anchoring the physical clock hands */}
            <circle cx="250" cy="250" r="11" fill="url(#metallic-hub)" stroke="#1a1c1e" strokeWidth="2.5" />
            <circle cx="250" cy="250" r="4" fill="#0c0d0e" />
            <circle cx="250" cy="250" r="1.5" fill="#ffffff" />

            {/* Defining Gradients */}
            <defs>
              <radialGradient id="metallic-hub" cx="50%" cy="50%" r="50%" fx="30%" fy="30%">
                <stop offset="0%" stopColor="#8d94a2" />
                <stop offset="60%" stopColor="#3a3e47" />
                <stop offset="100%" stopColor="#181a1d" />
              </radialGradient>
            </defs>
          </svg>

          {/* ==============================================
              INTEGRATED LIQUID OLED GLASS DIGITAL SCREEN (Lower Dial)
              ============================================== */}
          <div 
            className="absolute bottom-[20%] left-1/2 -translate-x-1/2 w-[62%] py-2.5 px-3 rounded-lg border flex flex-col items-center justify-center z-20 transition-all duration-1000 select-none overflow-hidden"
            style={{
              backgroundColor: 'rgba(5, 6, 8, 0.88)',
              borderColor: `${theme.primaryColor}25`,
              boxShadow: `
                inset 0 1px 3px rgba(255,255,255,0.06),
                inset 0 0 15px ${theme.primaryColor}10,
                0 0 12px ${theme.primaryColor}12
              `,
              backdropFilter: 'blur(10px)'
            }}
            id="watch-oled-screen"
          >
            {/* Fine digital stripe noise for cyber styling */}
            <div className="absolute inset-0 bg-linear-to-b from-transparent via-[rgba(255,255,255,0.01)] to-transparent pointer-events-none bg-[size:100%_3px]" />

            {/* Row 1: Day Name & Date Num with high-contrast text */}
            <div className="flex items-center gap-1.5 mb-1 z-10 font-mono tracking-widest text-[9.5px]">
              <span className="font-bold uppercase opacity-95" style={{ color: theme.accentColor, filter: `drop-shadow(0 0 1px ${theme.accentGlowColor}80)` }}>
                {curDayName}
              </span>
              <span className="text-white opacity-40">|</span>
              <span className="text-white font-medium opacity-90 letter-spacing-1">
                {curMonthName} {curDateNum}, {curYear}
              </span>
            </div>

            {/* Row 2: Clock time displaying standard metrics */}
            <div className="flex items-baseline font-mono font-black z-10 text-xl leading-none">
              <span style={{ color: '#ffffff', filter: 'drop-shadow(0 0 2px rgba(255,255,255,0.4))' }}>
                {displayHours}
                <span className="animate-pulse opacity-95 mx-0.5" style={{ color: theme.primaryColor }}>:</span>
                {displayMinutes}
              </span>
              <span className="text-[11.5px] font-bold ml-1" style={{ color: theme.primaryColor, filter: `drop-shadow(0 0 2px ${theme.glowColor}50)` }}>
                :{displaySeconds}
              </span>
              <span className="text-[9.5px] font-extrabold tracking-tight ml-2 border px-[3px] py-[1px] rounded-[3px] leading-none" 
                    style={{ 
                      borderColor: `${theme.accentColor}40`, 
                      color: theme.accentColor, 
                      filter: `drop-shadow(0 0 1px ${theme.accentGlowColor}30)`
                    }}>
                {ampm}
              </span>
            </div>

            {/* Row 3: Dial status ticker, e.g. mechanical or tactile feedback indicators */}
            <div className="mt-1 flex items-center gap-2 text-[6.5px] uppercase font-bold tracking-widest opacity-40 text-neutral-400 z-10">
              <div className="flex items-center gap-1">
                <span className={`inline-block w-1.5 h-1.5 rounded-full ${isTickTockEnabled ? 'animate-ping' : ''} bg-emerald-500`} />
                <span>QUARTZ STEP</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1">
                <span className={`inline-block w-1 h-1 rounded-full ${tickSoundMuted ? 'bg-rose-500' : 'bg-blue-400'}`} />
                <span>SOUND {tickSoundMuted ? 'OFF' : 'ON'}</span>
              </div>
            </div>
          </div>


          {/* ==============================================
              HEAVY CURVED SAPPHIRE REFLECTION GLASS (The 3D lens illusion)
              ============================================== */}
          <div 
            className="absolute inset-0 rounded-full pointer-events-none z-30"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.04) 30%, rgba(255,255,255,0) 50%, rgba(255,255,255,0) 70%, rgba(255,255,255,0.02) 80%, rgba(255,255,255,0.1) 100%)',
              boxShadow: 'inset 0 10px 25px rgba(255,255,255,0.2), inset 0 -10px 25px rgba(0,0,0,0.4)'
            }}
          />

          {/* Luxury watch glare reflections */}
          <div 
            className="absolute top-[-20%] left-[-20%] w-[140%] h-[140%] pointer-events-none z-35"
            style={{
              background: 'radial-gradient(ellipse at 35% 25%, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0) 45%)',
              mixBlendMode: 'overlay'
            }}
          />
        </div>
      </div>
    </div>
  );
}
