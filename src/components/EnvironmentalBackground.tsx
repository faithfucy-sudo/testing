import React, { useEffect, useRef } from 'react';

/**
 * EnvironmentalBackground
 * 
 * A subtle, realistic animated flowing-water background:
 * - Resembles gentle, calm water currents seen from above (river deltas / satellite water flow)
 * - Continuous horizontal & gently curved meandering flow from west to east
 * - Multi-layered currents that softly merge, separate, and ripple at differing speeds
 * - Restrained 8–15% opacity with soft gradients and deep navy/muted blue/soft teal palette
 * - Non-intrusive backdrop sitting strictly behind all interactive UI elements
 */
export const EnvironmentalBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Handle high-DPI displays with reasonable cap for smooth 60fps performance
    const handleResize = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    // River Current Streamline Specifications
    // Each stream has its own base Y elevation, vertical amplitude, wave length, flow speed, and color gradient
    interface WaterCurrentStream {
      baseYPercent: number;
      amplitude1: number;
      amplitude2: number;
      wavelength1: number;
      wavelength2: number;
      speed: number;
      thickness: number;
      phaseShift: number;
      secondaryPhaseSpeed: number;
      colorStops: {
        offset: number;
        color: string;
      }[];
      opacity: number;
    }

    const streams: WaterCurrentStream[] = [
      // Deep foundational current (broad, very slow)
      {
        baseYPercent: 0.22,
        amplitude1: 55,
        amplitude2: 25,
        wavelength1: 950,
        wavelength2: 480,
        speed: 0.00018,
        secondaryPhaseSpeed: 0.00025,
        thickness: 240,
        phaseShift: 0.2,
        opacity: 0.12,
        colorStops: [
          { offset: 0, color: 'rgba(8, 127, 140, 0)' },
          { offset: 0.35, color: 'rgba(14, 45, 60, 0.5)' },
          { offset: 0.65, color: 'rgba(32, 184, 176, 0.4)' },
          { offset: 1, color: 'rgba(8, 127, 140, 0)' },
        ],
      },
      // Mid-upper active current (meandering river flow)
      {
        baseYPercent: 0.38,
        amplitude1: 70,
        amplitude2: 35,
        wavelength1: 820,
        wavelength2: 410,
        speed: 0.00028,
        secondaryPhaseSpeed: 0.00038,
        thickness: 180,
        phaseShift: 1.8,
        opacity: 0.14,
        colorStops: [
          { offset: 0, color: 'rgba(20, 50, 70, 0)' },
          { offset: 0.3, color: 'rgba(32, 184, 176, 0.35)' },
          { offset: 0.7, color: 'rgba(56, 217, 208, 0.45)' },
          { offset: 1, color: 'rgba(20, 50, 70, 0)' },
        ],
      },
      // Central main river flow (widest volume, moderate speed)
      {
        baseYPercent: 0.58,
        amplitude1: 85,
        amplitude2: 40,
        wavelength1: 1100,
        wavelength2: 520,
        speed: 0.00022,
        secondaryPhaseSpeed: 0.00031,
        thickness: 260,
        phaseShift: 3.4,
        opacity: 0.13,
        colorStops: [
          { offset: 0, color: 'rgba(6, 30, 42, 0)' },
          { offset: 0.35, color: 'rgba(8, 127, 140, 0.4)' },
          { offset: 0.65, color: 'rgba(32, 184, 176, 0.35)' },
          { offset: 1, color: 'rgba(6, 30, 42, 0)' },
        ],
      },
      // Lower tributary current (diverging & converging)
      {
        baseYPercent: 0.76,
        amplitude1: 60,
        amplitude2: 30,
        wavelength1: 780,
        wavelength2: 390,
        speed: 0.00025,
        secondaryPhaseSpeed: 0.00034,
        thickness: 200,
        phaseShift: 4.9,
        opacity: 0.11,
        colorStops: [
          { offset: 0, color: 'rgba(10, 38, 52, 0)' },
          { offset: 0.4, color: 'rgba(32, 184, 176, 0.3)' },
          { offset: 0.7, color: 'rgba(56, 217, 208, 0.35)' },
          { offset: 1, color: 'rgba(10, 38, 52, 0)' },
        ],
      },
      // Gentle surface light reflection stream (thin, higher frequency shimmer)
      {
        baseYPercent: 0.48,
        amplitude1: 45,
        amplitude2: 20,
        wavelength1: 640,
        wavelength2: 320,
        speed: 0.00035,
        secondaryPhaseSpeed: 0.00048,
        thickness: 90,
        phaseShift: 2.3,
        opacity: 0.08,
        colorStops: [
          { offset: 0, color: 'rgba(56, 217, 208, 0)' },
          { offset: 0.5, color: 'rgba(125, 211, 252, 0.5)' },
          { offset: 1, color: 'rgba(56, 217, 208, 0)' },
        ],
      },
    ];

    // Secondary subtle micro-ripples and water swirls
    interface WaterRipple {
      xPercent: number;
      yPercent: number;
      radiusX: number;
      radiusY: number;
      driftSpeedX: number;
      driftSpeedY: number;
      pulseSpeed: number;
      phase: number;
      opacity: number;
    }

    const ripples: WaterRipple[] = [
      { xPercent: 0.18, yPercent: 0.32, radiusX: 280, radiusY: 110, driftSpeedX: 0.00008, driftSpeedY: 0.00003, pulseSpeed: 0.0006, phase: 0, opacity: 0.08 },
      { xPercent: 0.65, yPercent: 0.45, radiusX: 340, radiusY: 130, driftSpeedX: 0.00010, driftSpeedY: -0.00002, pulseSpeed: 0.0005, phase: 2.1, opacity: 0.09 },
      { xPercent: 0.42, yPercent: 0.72, radiusX: 310, radiusY: 120, driftSpeedX: 0.00007, driftSpeedY: 0.00004, pulseSpeed: 0.0007, phase: 4.2, opacity: 0.07 },
      { xPercent: 0.85, yPercent: 0.25, radiusX: 260, radiusY: 95, driftSpeedX: 0.00009, driftSpeedY: -0.00003, pulseSpeed: 0.0004, phase: 1.3, opacity: 0.08 },
      { xPercent: 0.08, yPercent: 0.80, radiusX: 300, radiusY: 105, driftSpeedX: 0.00006, driftSpeedY: 0.00002, pulseSpeed: 0.0005, phase: 3.5, opacity: 0.07 },
    ];

    let lastTimestamp = performance.now();
    let isVisible = true;

    const handleVisibilityChange = () => {
      isVisible = !document.hidden;
      if (isVisible) {
        lastTimestamp = performance.now();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Main animation loop
    const render = (currentTime: number) => {
      if (!isVisible) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      const elapsed = currentTime;
      ctx.clearRect(0, 0, width, height);

      // --- 1. RENDER SOFT EXPANSIVE WATER CURRENT FLOW STREAMS ---
      // We draw continuous smooth ribbon curves from x = -100 to x = width + 100
      streams.forEach((stream) => {
        const baseY = stream.baseYPercent * height;
        const timeOffset1 = elapsed * stream.speed;
        const timeOffset2 = elapsed * stream.secondaryPhaseSpeed;

        ctx.save();
        ctx.globalAlpha = stream.opacity;

        // Path top and bottom contours for the fluid ribbon
        ctx.beginPath();

        const step = 28; // Step resolution in pixels
        const totalSteps = Math.ceil((width + 200) / step);

        // Top edge of the stream
        for (let i = 0; i <= totalSteps; i++) {
          const x = -100 + i * step;
          // Fluid organic wave formula combining two sinusoidal harmonics + horizontal progression
          const wave1 = Math.sin((x / stream.wavelength1) * Math.PI * 2 - timeOffset1 + stream.phaseShift) * stream.amplitude1;
          const wave2 = Math.cos((x / stream.wavelength2) * Math.PI * 2 + timeOffset2) * stream.amplitude2;
          const y = baseY + wave1 + wave2 - stream.thickness * 0.5;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        // Bottom edge of the stream (reversed for closed polygon)
        for (let i = totalSteps; i >= 0; i--) {
          const x = -100 + i * step;
          // Slightly varied phase on the lower contour creates natural ribbon expansion and contraction
          const wave1 = Math.sin((x / (stream.wavelength1 * 1.08)) * Math.PI * 2 - timeOffset1 + stream.phaseShift + 0.3) * (stream.amplitude1 * 1.1);
          const wave2 = Math.cos((x / (stream.wavelength2 * 0.94)) * Math.PI * 2 + timeOffset2 + 0.4) * (stream.amplitude2 * 0.9);
          // Modulate stream width dynamically
          const dynamicThickness = stream.thickness * (0.85 + 0.3 * Math.sin(x * 0.003 - timeOffset1 * 0.8));
          const y = baseY + wave1 + wave2 + dynamicThickness * 0.5;

          ctx.lineTo(x, y);
        }

        ctx.closePath();

        // Create fluid gradient across the stream's height
        const grad = ctx.createLinearGradient(0, baseY - stream.thickness, 0, baseY + stream.thickness);
        stream.colorStops.forEach((stop) => {
          grad.addColorStop(stop.offset, stop.color);
        });

        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      });

      // --- 2. RENDER SUBTLE SECONDARY RIPPLES & WATER SHIFTING EDDIES ---
      ripples.forEach((ripple) => {
        const pulse = Math.sin(elapsed * ripple.pulseSpeed + ripple.phase);
        const dynamicRadiusX = ripple.radiusX * (1 + 0.12 * pulse);
        const dynamicRadiusY = ripple.radiusY * (1 + 0.15 * Math.cos(elapsed * ripple.pulseSpeed * 0.8 + ripple.phase));
        
        // Slow continuous horizontal drift with smooth wrap-around
        const currentX = (((ripple.xPercent * width + elapsed * ripple.driftSpeedX * width) % (width + 400)) + width + 400) % (width + 400) - 200;
        const currentY = ripple.yPercent * height + Math.sin(elapsed * ripple.driftSpeedY * 50) * 20;

        ctx.save();
        ctx.globalAlpha = ripple.opacity * (0.85 + 0.25 * pulse);

        const rippleGrad = ctx.createRadialGradient(
          currentX,
          currentY,
          dynamicRadiusY * 0.1,
          currentX,
          currentY,
          dynamicRadiusX
        );
        rippleGrad.addColorStop(0, 'rgba(56, 217, 208, 0.35)');
        rippleGrad.addColorStop(0.45, 'rgba(32, 184, 176, 0.18)');
        rippleGrad.addColorStop(0.8, 'rgba(8, 127, 140, 0.06)');
        rippleGrad.addColorStop(1, 'rgba(6, 17, 22, 0)');

        ctx.beginPath();
        ctx.ellipse(currentX, currentY, dynamicRadiusX, dynamicRadiusY, Math.PI * 0.02 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = rippleGrad;
        ctx.fill();
        ctx.restore();
      });

      // --- 3. DELICATE SURFACE SPECULAR SHIMMER NODES (Soft drift along currents) ---
      const shimmerCount = 7;
      for (let s = 0; s < shimmerCount; s++) {
        const sPhase = s * 1.4;
        const sSpeed = 0.00012 + (s % 3) * 0.00005;
        const sX = (((s * 290 + elapsed * sSpeed * width) % (width + 300)) + width + 300) % (width + 300) - 150;
        const sY = (0.2 + (s * 0.11) % 0.65) * height + Math.sin(sX * 0.002 + elapsed * 0.0004) * 35;
        const sRadius = 110 + (s % 4) * 30;
        const sPulse = 0.5 + 0.5 * Math.sin(elapsed * 0.0008 + sPhase);

        ctx.save();
        ctx.globalAlpha = 0.06 * sPulse;
        const sGrad = ctx.createRadialGradient(sX, sY, 0, sX, sY, sRadius);
        sGrad.addColorStop(0, 'rgba(125, 211, 252, 0.45)');
        sGrad.addColorStop(0.5, 'rgba(56, 217, 208, 0.15)');
        sGrad.addColorStop(1, 'rgba(8, 127, 140, 0)');

        ctx.beginPath();
        ctx.ellipse(sX, sY, sRadius, sRadius * 0.45, -0.08, 0, Math.PI * 2);
        ctx.fillStyle = sGrad;
        ctx.fill();
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div 
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Dynamic Flowing Water Canvas (Continuous gentle currents & meandering river ribbons) */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />

      {/* Atmospheric Deep Water Soft Vignette (Centers focus and gives calm depth) */}
      <div className="absolute inset-0 bg-radial-[ellipse_at_center,_transparent_55%,_rgba(4,13,18,0.55)_100%] pointer-events-none" />
    </div>
  );
};
