import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowRight, Layers } from 'lucide-react';

export const Hero: React.FC = () => {
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subheadlineRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // GSAP Reveal Animations
    const tl = gsap.timeline();
    tl.fromTo(headlineRef.current,
      { opacity: 0, y: 50, filter: 'blur(10px)' },
      { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, ease: 'power4.out', delay: 0.2 }
    );
    tl.fromTo(subheadlineRef.current,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' },
      '-=0.6'
    );
    tl.fromTo(ctaRef.current,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
      '-=0.4'
    );
  }, []);

  // Interactive Particle Grid Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      color: string;
    }> = [];

    const mouse = { x: -1000, y: -1000, radius: 180 };

    // Initialize particles
    const particleCount = Math.min(Math.floor((width * height) / 9000), 120);
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 2 + 1,
        color: Math.random() > 0.4 ? 'rgba(0, 240, 255, 0.45)' : 'rgba(139, 92, 246, 0.45)'
      });
    }

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];
        
        // Update positions
        p1.x += p1.vx;
        p1.y += p1.vy;

        // Bounce walls
        if (p1.x < 0 || p1.x > width) p1.vx *= -1;
        if (p1.y < 0 || p1.y > height) p1.vy *= -1;

        // Mouse gravity pull (subtle)
        const dxMouse = mouse.x - p1.x;
        const dyMouse = mouse.y - p1.y;
        const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
        if (distMouse < mouse.radius) {
          const force = (mouse.radius - distMouse) / mouse.radius;
          p1.x -= dxMouse * force * 0.02;
          p1.y -= dyMouse * force * 0.02;
        }

        // Draw particle
        ctx.beginPath();
        ctx.arc(p1.x, p1.y, p1.radius, 0, Math.PI * 2);
        ctx.fillStyle = p1.color;
        ctx.fill();

        // Connect nearby particles
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 110) {
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            const alpha = (110 - dist) / 110 * 0.15;
            ctx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section 
      id="home" 
      style={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '8rem 2rem 4rem 2rem',
        overflow: 'hidden',
        textAlign: 'center'
      }}
    >
      {/* Background Interactive Particles */}
      <canvas 
        ref={canvasRef} 
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 1
        }}
      />

      {/* Decorative Blur Background Gradients */}
      <div className="glow-spot-blue animate-pulse-glow" style={{ top: '15%', left: '15%', opacity: 0.5 }} />
      <div className="glow-spot-purple animate-pulse-glow" style={{ bottom: '20%', right: '15%', opacity: 0.4 }} />
      <div className="technical-grid" />

      {/* Hero Content Container */}
      <div style={{ position: 'relative', zIndex: 10, maxWidth: '900px' }}>
        
        {/* Floating Futuristic Micro-Badge */}
        <div 
          className="animate-float" 
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.4rem 1rem',
            borderRadius: '20px',
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            marginBottom: '2rem',
            fontSize: '0.8rem',
            fontWeight: 500,
            letterSpacing: '0.05em',
            color: 'var(--accent-cyan)'
          }}
        >
          <Layers size={14} className="animate-pulse-glow" />
          Next-Gen 3D Printing & Manufacturing
        </div>

        {/* Headline */}
        <h1 
          ref={headlineRef}
          style={{
            fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
            lineHeight: 1.1,
            marginBottom: '1.5rem',
            fontWeight: 700
          }}
        >
          Transforming Digital Ideas Into <br />
          <span className="text-gradient-neon text-glow">Real-World Creations</span>
        </h1>

        {/* Subheadline */}
        <p 
          ref={subheadlineRef}
          style={{
            fontSize: 'clamp(1rem, 2.5vw, 1.25rem)',
            color: 'var(--text-muted)',
            maxWidth: '650px',
            margin: '0 auto 3rem auto',
            fontWeight: 400
          }}
        >
          Industrial-grade precision 3D printing and custom rapid manufacturing. We bring aerospace, medical, architectural, and creative designs to life with unparalleled turnaround.
        </p>

        {/* Call to Actions */}
        <div 
          ref={ctaRef}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '1.25rem'
          }}
        >
          <button 
            onClick={() => scrollToSection('estimation')} 
            className="btn-glow"
            style={{ padding: '0.9rem 2.2rem', fontSize: '1rem' }}
          >
            Upload Your Design
            <ArrowRight size={18} />
          </button>
          
          <button 
            onClick={() => scrollToSection('store')} 
            className="btn-glow-outline"
            style={{ padding: '0.9rem 2.2rem', fontSize: '1rem' }}
          >
            Explore Our Store
          </button>
        </div>
      </div>

      {/* Smooth Scroll Mouse Indicator */}
      <div 
        onClick={() => scrollToSection('about')}
        style={{
          position: 'absolute',
          bottom: '2.5rem',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.5rem',
          cursor: 'pointer',
          zIndex: 10,
          color: 'var(--text-muted)'
        }}
      >
        <span style={{ fontSize: '0.75rem', letterSpacing: '0.15em', fontWeight: 500 }}>SCROLL</span>
        <div 
          style={{
            width: '20px',
            height: '34px',
            borderRadius: '10px',
            border: '2px solid rgba(255, 255, 255, 0.2)',
            position: 'relative',
            display: 'flex',
            justifyContent: 'center',
            paddingTop: '6px'
          }}
        >
          <div 
            style={{
              width: '4px',
              height: '8px',
              borderRadius: '2px',
              backgroundColor: 'var(--accent-cyan)',
              boxShadow: '0 0 5px var(--accent-cyan)'
            }}
            className="scroll-wheel"
          />
        </div>
      </div>

      {/* Keyframe animation for mouse scroll wheel */}
      <style>{`
        .scroll-wheel {
          animation: scrollMouse 1.8s ease-in-out infinite;
        }
        @keyframes scrollMouse {
          0% { transform: translateY(0); opacity: 0; }
          30% { opacity: 1; }
          100% { transform: translateY(14px); opacity: 0; }
        }
      `}</style>
    </section>
  );
};
