import React from 'react';
import { ArrowRight, MessageSquare } from 'lucide-react';

export const CTA: React.FC = () => {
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
    <section id="cta" style={{ padding: '4rem 2rem' }}>
      <div 
        className="glass-panel text-glow"
        style={{
          padding: '5rem 3rem',
          borderRadius: '24px',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          border: '1px solid rgba(0, 240, 255, 0.25)',
          background: 'linear-gradient(135deg, rgba(10, 10, 20, 0.95), rgba(18, 18, 38, 0.75))',
          boxShadow: '0 15px 45px rgba(0, 240, 255, 0.05)'
        }}
      >
        {/* Background Gradients inside the CTA card */}
        <div 
          style={{
            position: 'absolute',
            width: '400px',
            height: '400px',
            background: 'radial-gradient(circle, rgba(0, 102, 255, 0.12), transparent 70%)',
            top: '-200px',
            left: '-100px',
            pointerEvents: 'none'
          }}
        />
        <div 
          style={{
            position: 'absolute',
            width: '400px',
            height: '400px',
            background: 'radial-gradient(circle, rgba(139, 92, 246, 0.12), transparent 70%)',
            bottom: '-200px',
            right: '-100px',
            pointerEvents: 'none'
          }}
        />
        <div className="technical-grid" />

        <div style={{ position: 'relative', zIndex: 5, maxWidth: '750px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', fontWeight: 700, letterSpacing: '0.2em' }}>
            READY TO BUILD?
          </span>
          
          <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3.2rem)', lineHeight: 1.15, fontWeight: 700 }}>
            Bring Your Complex Digital <br />
            <span className="text-gradient-neon">Designs to Physical Reality</span>
          </h2>
          
          <p style={{ fontSize: 'clamp(0.95rem, 2vw, 1.1rem)', color: 'var(--text-muted)', maxWidth: '550px', margin: '0.5rem auto 1.5rem auto' }}>
            Upload your STL models to receive an immediate cost evaluation, or discuss custom bulk production schedules directly with our engineers.
          </p>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button 
              onClick={() => scrollToSection('estimation')}
              className="btn-glow" 
              style={{ padding: '0.9rem 2.2rem', fontSize: '1rem' }}
            >
              Start Your Project
              <ArrowRight size={18} />
            </button>
            
            <button 
              onClick={() => scrollToSection('contact')}
              className="btn-glow-outline" 
              style={{ padding: '0.9rem 2.2rem', fontSize: '1rem' }}
            >
              <MessageSquare size={16} /> Contact Us
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
