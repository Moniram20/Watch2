import { useEffect, useRef } from 'react';
import { WatchTheme } from '../types';

interface ParticleBackgroundProps {
  theme: WatchTheme;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  baseAlpha: number;
}

export default function ParticleBackground({ theme }: ParticleBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef(theme);

  // Keep theme current in ref so animation loop can access it without restarting the effect
  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Mouse coordinates configuration
    const mouse = { x: -1000, y: -1000, radius: 150 };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initParticles();
    };

    const initParticles = () => {
      particles = [];
      const particleCount = Math.min(60, Math.floor((width * height) / 25000));
      for (let i = 0; i < particleCount; i++) {
        const size = Math.random() * 2.5 + 0.5;
        const alpha = Math.random() * 0.4 + 0.1;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          size,
          alpha,
          baseAlpha: alpha,
        });
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    initParticles();

    // Soft color interpolation state
    let currentColor = theme.particleColor;
    let hexRGBCurrent = hexToRgb(theme.particleColor);

    function hexToRgb(hex: string) {
      const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
      const fullHex = hex.replace(shorthandRegex, (_, r, g, b) => r + r + g + g + b + b);
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex);
      return result
        ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16),
          }
        : { r: 6, g: 182, b: 212 }; // default cyan fallback
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Smoothly interpolate RGB values to transition particle colors with high fidelity
      const targetRGB = hexToRgb(themeRef.current.particleColor);
      hexRGBCurrent.r += (targetRGB.r - hexRGBCurrent.r) * 0.08;
      hexRGBCurrent.g += (targetRGB.g - hexRGBCurrent.g) * 0.08;
      hexRGBCurrent.b += (targetRGB.b - hexRGBCurrent.b) * 0.08;

      particles.forEach((p) => {
        // Drifting animation
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around boundaries
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        // Mouse avoidance vector
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          const angle = Math.atan2(dy, dx);
          // Gently push away from mouse cursor
          p.x += Math.cos(angle) * force * 1.5;
          p.y += Math.sin(angle) * force * 1.5;
          p.alpha = Math.min(0.8, p.baseAlpha + force * 0.4);
        } else {
          // Restore base state
          p.alpha += (p.baseAlpha - p.alpha) * 0.05;
        }

        // Draw glowing particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${Math.floor(hexRGBCurrent.r)}, ${Math.floor(hexRGBCurrent.g)}, ${Math.floor(hexRGBCurrent.b)}, ${p.alpha})`;
        
        // Dynamic faint shadow glow for larger particles
        if (p.size > 1.8) {
          ctx.shadowBlur = 8;
          ctx.shadowColor = `rgb(${hexRGBCurrent.r}, ${hexRGBCurrent.g}, ${hexRGBCurrent.b})`;
        } else {
          ctx.shadowBlur = 0;
        }

        ctx.fill();
      });

      // Clear shadow properties for next render loops to avoid performance degradation
      ctx.shadowBlur = 0;

      // Draw horizontal atmospheric energy bands in the lower third
      ctx.save();
      const gradient = ctx.createRadialGradient(
        width / 2,
        height * 0.85,
        100,
        width / 2,
        height * 0.85,
        Math.max(width, height) * 0.6
      );
      gradient.addColorStop(0, `rgba(${Math.floor(hexRGBCurrent.r)}, ${Math.floor(hexRGBCurrent.g)}, ${Math.floor(hexRGBCurrent.b)}, 0.05)`);
      gradient.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-0"
      style={{ mixBlendMode: 'screen' }}
      id="ambient-particles"
    />
  );
}
