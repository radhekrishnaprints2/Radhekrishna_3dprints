import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface IntroProps {
  onComplete: () => void;
}

export const Intro: React.FC<IntroProps> = ({ onComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const fgLogoRef = useRef<HTMLImageElement>(null);
  const laserRef = useRef<HTMLDivElement>(null);
  const nozzleRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoError, setVideoError] = useState(false);

  const startFadeOut = () => {
    gsap.to(containerRef.current, {
      opacity: 0,
      duration: 1,
      ease: 'power2.out',
      onComplete: onComplete,
    });
  };

  useEffect(() => {
    if (videoError) {
      const laser = laserRef.current;
      const nozzle = nozzleRef.current;
      const fgLogo = fgLogoRef.current;
      const status = statusRef.current;

      if (!laser || !nozzle || !fgLogo || !status) {
        const timer = setTimeout(startFadeOut, 5500);
        return () => clearTimeout(timer);
      }

      const printProgress = { y: 100 };

      const timeline = gsap.timeline({
        onComplete: () => {
          // Logo fully printed: Final celebratory glow burst
          gsap.to('.logo-foreground', {
            filter: 'drop-shadow(0 0 25px rgba(0, 240, 255, 0.75))',
            scale: 1.04,
            duration: 0.5,
            yoyo: true,
            repeat: 1,
            ease: 'power2.inOut',
            onComplete: () => {
              if (status) {
                status.innerText = "SYSTEM INITIALIZATION COMPLETE | ONLINE";
                status.style.color = "#10b981";
                status.style.textShadow = "0 0 10px rgba(16, 185, 129, 0.4)";
                status.style.borderColor = "rgba(16, 185, 129, 0.3)";
              }
              setTimeout(startFadeOut, 1500);
            }
          });

          // Fade out extruder head and laser line
          gsap.to([nozzle, laser], {
            opacity: 0,
            duration: 0.4,
            ease: 'power2.out'
          });
        }
      });

      // 1. Initial State Setups
      gsap.set([nozzle, laser], { opacity: 0 });
      gsap.set('.logo-blueprint', { opacity: 0 });
      gsap.set(fgLogo, { clipPath: 'inset(100% 0% 0% 0%)' });

      // 2. Blueprint projection outline fades in
      timeline.to('.logo-blueprint', {
        opacity: 0.12,
        duration: 1.0,
        ease: 'power2.out'
      });

      // 3. Show laser line & nozzle tip at bottom of printbed
      timeline.to([nozzle, laser], {
        opacity: 1,
        duration: 0.5,
        ease: 'power2.in'
      }, "-=0.4");

      // 4. Animate the Layer Printing (y goes from 100% down to 0%)
      timeline.to(printProgress, {
        y: 0,
        duration: 4.0,
        ease: 'power1.inOut',
        onUpdate: () => {
          const yVal = printProgress.y;
          
          // Reveal full-color printed logo layer-by-layer
          fgLogo.style.clipPath = `inset(${yVal}% 0% 0% 0%)`;
          
          // Align laser and nozzle vertical position to current layer
          laser.style.top = `${yVal}%`;
          nozzle.style.top = `${yVal}%`;

          // Calculate progress numbers
          const percent = Math.round(100 - yVal);
          const layer = Math.round(195 - (yVal * 1.95));
          
          status.innerText = `STATUS: PRINTING LOGO LAYER ${layer}/195 | ${percent}%`;
        }
      });

      // 5. Rapid left-to-right sweep oscillation of the nozzle print head
      gsap.to(nozzle, {
        left: '88%',
        duration: 0.2, // 200ms sweep time
        yoyo: true,
        repeat: 20, // 20 sweeps * 0.2s = 4.0s print time
        ease: 'power1.inOut'
      });

      return () => {
        timeline.kill();
      };
    } else {
      // If video loads successfully, let it play to end. Added 10s safety timeout.
      const safetyTimer = setTimeout(() => {
        console.log("Intro video safety timeout triggered.");
        startFadeOut();
      }, 10000);

      return () => {
        clearTimeout(safetyTimer);
      };
    }
  }, [videoError]);

  const handleVideoEnded = () => {
    startFadeOut();
  };

  const handleVideoError = () => {
    setVideoError(true);
  };

  return (
    <div 
      ref={containerRef} 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: '#030307',
        zIndex: 99999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden'
      }}
    >
      {/* Background Cinematic Video */}
      {!videoError && (
        <video
          ref={videoRef}
          src="/assets/videos/intro_video.mp4"
          autoPlay
          muted
          playsInline
          onEnded={handleVideoEnded}
          onError={handleVideoError}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.9,
            zIndex: 1
          }}
        />
      )}

      {/* Futuristic Mesh Overlay */}
      <div 
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'radial-gradient(circle at center, transparent 30%, #030307 80%)',
          zIndex: 2
        }}
      />
      <div className="technical-grid" style={{ zIndex: 2 }} />

      {/* 3D Printer Animation Stage wrapper (Rendered only as fallback if video fails) */}
      {videoError && (
        <div 
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '2.5rem',
            zIndex: 3,
            width: '100%',
            maxWidth: '400px',
            padding: '0 2rem'
          }}
        >
          {/* Printbed Area (Relative container for logo and nozzle) */}
          <div 
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '350px',
              aspectRatio: '699/390',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {/* 1. Holographic Blueprint Background Outline */}
            <img 
              className="logo-blueprint"
              src="/assets/images/logo.png" 
              alt="Logo Blueprint"
              style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                opacity: 0,
                filter: 'brightness(0) saturate(100%) invert(80%) sepia(50%) saturate(3000%) hue-rotate(160deg) contrast(100%)',
                pointerEvents: 'none'
              }}
            />

            {/* 2. Full Color Printed Foreground (revealed layer-by-layer) */}
            <img 
              ref={fgLogoRef}
              className="logo-foreground"
              src="/assets/images/logo.png" 
              alt="Logo Printed"
              style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                pointerEvents: 'none',
                filter: 'drop-shadow(0px 0px 8px rgba(0, 240, 255, 0.25))'
              }}
            />

            {/* 3. Glowing Print Layer Line (Laser) */}
            <div 
              ref={laserRef}
              style={{
                position: 'absolute',
                left: 0,
                width: '100%',
                height: '1.5px',
                background: 'linear-gradient(90deg, transparent, #00f0ff, transparent)',
                boxShadow: '0 0 8px #00f0ff, 0 0 15px #00f0ff',
                transform: 'translateY(-50%)',
                opacity: 0,
                pointerEvents: 'none',
                zIndex: 4
              }}
            />

            {/* 4. Active Extruder Nozzle */}
            <div
              ref={nozzleRef}
              style={{
                position: 'absolute',
                width: '24px',
                height: '24px',
                left: '12%',
                transform: 'translate(-50%, -90%)',
                opacity: 0,
                pointerEvents: 'none',
                zIndex: 5
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M6 2 L18 2 L12 16 Z" fill="#94a3b8" />
                <path d="M11 16 L13 16 L12 20 Z" fill="#00f0ff" />
                <circle cx="12" cy="20" r="2.5" fill="#00f0ff" style={{ filter: 'drop-shadow(0 0 5px #00f0ff)' }} />
              </svg>
            </div>
          </div>

          {/* 3D Printer Console Log status */}
          <div 
            ref={statusRef}
            style={{
              fontFamily: 'monospace',
              fontSize: '0.8rem',
              letterSpacing: '0.15em',
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              textAlign: 'center',
              minHeight: '1.5rem',
              border: '1px solid var(--border-light)',
              padding: '0.5rem 1.25rem',
              borderRadius: '6px',
              backgroundColor: 'rgba(255, 255, 255, 0.01)',
              backdropFilter: 'blur(4px)',
              transition: 'color 0.3s, text-shadow 0.3s, border-color 0.3s'
            }}
          >
            STATUS: INITIALIZING EXTRUDER...
          </div>
        </div>
      )}

      {/* Skip Button */}
      <button
        ref={skipRef}
        onClick={startFadeOut}
        className="btn-glow-outline"
        style={{
          position: 'absolute',
          bottom: '2.5rem',
          zIndex: 3,
          fontSize: '0.8rem',
          padding: '0.5rem 1.25rem',
          letterSpacing: '0.1em'
        }}
      >
        Skip Intro
      </button>
    </div>
  );
};

