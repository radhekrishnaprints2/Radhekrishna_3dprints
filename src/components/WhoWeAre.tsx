import React, { useEffect, useRef, useState } from 'react';
import { Target, Eye, ShieldCheck } from 'lucide-react';

interface CounterProps {
  end: number;
  suffix?: string;
  duration?: number;
}

const StatCounter: React.FC<CounterProps> = ({ end, suffix = "", duration = 2000 }) => {
  const [count, setCount] = useState(0);
  const elementRef = useRef<HTMLSpanElement>(null);
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setHasStarted(true);
        }
      },
      { threshold: 0.1 }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!hasStarted) return;

    let startTimestamp: number | null = null;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }, [hasStarted, end, duration]);

  return <span ref={elementRef}>{count.toLocaleString()}{suffix}</span>;
};

export const WhoWeAre: React.FC = () => {
  return (
    <section id="about" style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
      
      {/* Glow effect elements */}
      <div className="glow-spot-blue" style={{ top: '40%', right: '10%', opacity: 0.3 }} />

      {/* Header */}
      <div style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto' }}>
        <span style={{ fontSize: '0.9rem', color: 'var(--accent-cyan)', letterSpacing: '0.15em', fontWeight: 600 }}>WHO WE ARE</span>
        <h2 style={{ fontSize: '2.5rem', marginTop: '0.5rem', marginBottom: '1rem' }} className="text-gradient">
          Pioneering the Future of Digital Fabrication
        </h2>
        <p>
          Founded in Hyderabad, Radhe Krishna 3D Printing bridges the gap between digital design ideas and physical reality. We are dedicated to providing state-of-the-art additive manufacturing for global creators.
        </p>
      </div>

      {/* Visual/Story Layout */}
      <div 
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '2.5rem',
          alignItems: 'stretch'
        }}
      >
        {/* Column 1: Brand Story Card */}
        <div className="glass-panel" style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h3 style={{ fontSize: '1.75rem', marginBottom: '1.25rem', color: 'var(--accent-cyan)' }}>Our Journey</h3>
          <p style={{ marginBottom: '1rem' }}>
            We started with a simple belief: prototyping and custom manufacturing should be accessible, lightning-fast, and micro-precise. Today, Radhe Krishna 3D Printing operates industrial-grade printing systems catering to engineering prototypes, medical anatomical models, architectural layouts, and retail products.
          </p>
          <p>
            Whether it's a single customized visual prototype or batch production of FDM parts, we approach every build with aerospace-level rigorous quality control.
          </p>
        </div>

        {/* Column 2: Brand Logo Showcase with glowing background */}
        <div 
          className="glass-panel" 
          style={{ 
            padding: '2.5rem 2rem', 
            display: 'flex', 
            flexDirection: 'column',
            alignItems: 'center', 
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden',
            minHeight: '320px'
          }}
        >
          <div 
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '240px',
              height: '240px',
              background: 'radial-gradient(circle, rgba(0, 240, 255, 0.32) 0%, rgba(139, 92, 246, 0.2) 55%, transparent 70%)',
              filter: 'blur(20px)',
              zIndex: 1,
              borderRadius: '50%',
              animation: 'aboutGlowPulse 4s ease-in-out infinite'
            }}
          />
          <img 
            src="/assets/images/mainlogo.png" 
            alt="Radhe Krishna Logo" 
            style={{ 
              position: 'relative', 
              zIndex: 2, 
              width: '90%', 
              maxWidth: '290px', 
              height: 'auto', 
              objectFit: 'contain',
              filter: 'drop-shadow(0 0 20px rgba(0, 240, 255, 0.3))',
              display: 'block',
              margin: '0 auto'
            }} 
          />
        </div>

        {/* Column 3: Vision, Mission & Values */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
            <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'rgba(0, 240, 255, 0.1)', color: 'var(--accent-cyan)' }}>
              <Eye size={24} />
            </div>
            <div>
              <h4 style={{ fontSize: '1.15rem', marginBottom: '0.4rem' }}>Our Vision</h4>
              <p style={{ fontSize: '0.9rem' }}>To become India's premier high-tech rapid fabrication hub, driving innovation across aerospace, medical devices, automotive, and creative designs.</p>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
            <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'rgba(139, 92, 246, 0.1)', color: 'var(--accent-purple)' }}>
              <Target size={24} />
            </div>
            <div>
              <h4 style={{ fontSize: '1.15rem', marginBottom: '0.4rem' }}>Our Mission</h4>
              <p style={{ fontSize: '0.9rem' }}>Delivering industry-grade precision, fast delivery, and scalable printing services while fostering seamless client collaboration and workflow transparency.</p>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
            <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'rgba(0, 102, 255, 0.1)', color: 'var(--accent-blue)' }}>
              <ShieldCheck size={24} />
            </div>
            <div>
              <h4 style={{ fontSize: '1.15rem', marginBottom: '0.4rem' }}>Our Values</h4>
              <p style={{ fontSize: '0.9rem' }}>Precision in delivery, uncompromising material durability, open customer collaboration, and constant technological evolution.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Counters Grid */}
      <div 
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1.5rem',
          marginTop: '2rem'
        }}
      >
        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
          <h4 style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--accent-cyan)', marginBottom: '0.5rem' }}>
            <StatCounter end={1200} suffix="+" />
          </h4>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Projects Completed</p>
        </div>

        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
          <h4 style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--accent-purple)', marginBottom: '0.5rem' }}>
            <StatCounter end={450} suffix="+" />
          </h4>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Happy Clients</p>
        </div>

        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
          <h4 style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--accent-blue)', marginBottom: '0.5rem' }}>
            <StatCounter end={8500} suffix="+" />
          </h4>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Models Printed</p>
        </div>

        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
          <h4 style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
            <StatCounter end={99.8} suffix="%" />
          </h4>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Delivery Success Rate</p>
        </div>
      </div>

      <style>{`
        @keyframes aboutGlowPulse {
          0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.85; }
          50% { transform: translate(-50%, -50%) scale(1.15); opacity: 1; }
        }
      `}</style>
    </section>
  );
};
