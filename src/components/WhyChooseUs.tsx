import React, { useRef } from 'react';
import { Crosshair, Zap, Database, Percent, Headphones, Settings } from 'lucide-react';

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  glowColor: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon, title, description, glowColor }) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  };

  return (
    <div 
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className="glass-panel interactive-card"
      style={{
        padding: '2.5rem 2rem',
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem',
        zIndex: 5,
        flex: '0 1 290px',
        width: '100%',
        maxWidth: '290px'
      }}
    >
      {/* Light Source Tracking Layer */}
      <div 
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `radial-gradient(400px circle at var(--mouse-x, -1000px) var(--mouse-y, -1000px), ${glowColor}, transparent 40%)`,
          opacity: 0.15,
          zIndex: 1,
          pointerEvents: 'none',
          transition: 'opacity 0.5s'
        }}
        className="card-glow-layer"
      />

      {/* Content wrapper */}
      <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div 
          style={{ 
            alignSelf: 'flex-start',
            padding: '0.85rem', 
            borderRadius: '12px', 
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid var(--border-light)',
            color: 'white',
            boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.1)'
          }}
          className="icon-container"
        >
          {icon}
        </div>
        
        <h3 style={{ fontSize: '1.3rem', fontWeight: 600 }}>{title}</h3>
        <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>{description}</p>
      </div>

      <style>{`
        .interactive-card:hover .icon-container {
          border-color: var(--accent-cyan) !important;
          box-shadow: 0 0 15px rgba(0, 240, 255, 0.3) !important;
          color: var(--accent-cyan) !important;
          transform: scale(1.05);
          transition: var(--transition-smooth);
        }
        .interactive-card {
          transition: var(--transition-smooth);
        }
        .interactive-card:hover {
          transform: translateY(-5px);
          border-color: rgba(255, 255, 255, 0.15) !important;
        }
      `}</style>
    </div>
  );
};

export const WhyChooseUs: React.FC = () => {
  const features = [
    {
      icon: <Crosshair size={26} />,
      title: "High Precision Printing",
      description: "Achieve layer resolutions down to 100 microns, ensuring hyper-detailed and visually striking models.",
      glowColor: "rgba(0, 240, 255, 0.45)"
    },
    {
      icon: <Zap size={26} />,
      title: "Fast Turnaround",
      description: "Receive complete prints within 24-48 hours. Our automated production schedules optimize printing sequences.",
      glowColor: "rgba(139, 92, 246, 0.45)"
    },
    {
      icon: <Database size={26} />,
      title: "Premium Materials",
      description: "Print in premium FDM materials: PLA+, PETG, ABS, tough nylon, flexible TPU, and carbon fiber composites.",
      glowColor: "rgba(0, 102, 255, 0.45)"
    },
    {
      icon: <Percent size={26} />,
      title: "Affordable Pricing",
      description: "Get volume discounts and optimized material rates. We provide clear, transparent billing with no setup surcharges.",
      glowColor: "rgba(236, 72, 153, 0.45)"
    },
    {
      icon: <Headphones size={26} />,
      title: "Expert Support",
      description: "Consult with professional designers and technicians who review models for wall thickness and printability constraints.",
      glowColor: "rgba(16, 185, 129, 0.45)"
    },
    {
      icon: <Settings size={26} />,
      title: "Custom Manufacturing",
      description: "Scale printing from single prototypes to full-batch industrial production lines and tailored custom modifications.",
      glowColor: "rgba(245, 158, 11, 0.45)"
    }
  ];

  return (
    <section id="why-choose-us" style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
      
      {/* Decorative Gradients */}
      <div className="glow-spot-purple" style={{ top: '10%', left: '5%', opacity: 0.2 }} />

      {/* Header */}
      <div style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto' }}>
        <span style={{ fontSize: '0.9rem', color: 'var(--accent-cyan)', letterSpacing: '0.15em', fontWeight: 600 }}>WHY CHOOSE US</span>
        <h2 style={{ fontSize: '2.5rem', marginTop: '0.5rem', marginBottom: '1rem' }} className="text-gradient">
          Uncompromised Additive Quality
        </h2>
        <p>
          We set the gold standard in rapid production. From custom design files to post-processing finishes, we build trust with every layer.
        </p>
      </div>

      {/* Features Flex Grid */}
      <div 
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '1.75rem'
        }}
      >
        {features.map((feat, index) => (
          <FeatureCard 
            key={index} 
            icon={feat.icon} 
            title={feat.title} 
            description={feat.description}
            glowColor={feat.glowColor}
          />
        ))}
      </div>
    </section>
  );
};
