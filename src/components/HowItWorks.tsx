import React, { useState } from 'react';
import { UploadCloud, FileText, CheckCircle2, ShieldAlert, Truck } from 'lucide-react';

interface TimelineStep {
  icon: React.ReactNode;
  stepNum: string;
  title: string;
  desc: string;
}

export const HowItWorks: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(0);

  const steps: TimelineStep[] = [
    {
      icon: <UploadCloud size={28} />,
      stepNum: "01",
      title: "Upload Design",
      desc: "Drag & drop your STL, OBJ, or 3MF model files directly into our quote estimator. Enter dimensions and structural requirements."
    },
    {
      icon: <FileText size={28} />,
      stepNum: "02",
      title: "Instant Estimation",
      desc: "Our automated parser reads bounding dimensions and volume to compute an instant printing cost estimation based on materials."
    },
    {
      icon: <CheckCircle2 size={28} />,
      stepNum: "03",
      title: "Approve Order",
      desc: "Our structural engineer audits the file for wall thickness support. You make a secure payment to trigger the production queue."
    },
    {
      icon: <ShieldAlert size={28} />,
      stepNum: "04",
      title: "Printing Process",
      desc: "Your design is assigned to our SLA/FDM printing farm. We perform post-curing, support removal, and surface polishing."
    },
    {
      icon: <Truck size={28} />,
      stepNum: "05",
      title: "Express Delivery",
      desc: "Your custom prints are securely foam-packed and express shipped to your doorstep in Hyderabad or globally with tracking."
    }
  ];

  return (
    <section id="how-it-works" style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
      
      {/* Decorative Glow */}
      <div className="glow-spot-purple" style={{ bottom: '15%', right: '10%', opacity: 0.2 }} />

      {/* Header */}
      <div style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto' }}>
        <span style={{ fontSize: '0.9rem', color: 'var(--accent-cyan)', letterSpacing: '0.15em', fontWeight: 600 }}>WORKFLOW</span>
        <h2 style={{ fontSize: '2.5rem', marginTop: '0.5rem', marginBottom: '1rem' }} className="text-gradient">
          Our Seamless Execution Process
        </h2>
        <p>
          We simplify custom manufacturing. From uploading a raw digital design to physical doorstep delivery, here is how we work.
        </p>
      </div>

      {/* Horizontal Timeline (Desktop) & Vertical (Mobile) */}
      <div 
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '3rem',
          position: 'relative'
        }}
      >
        {/* Timeline Row */}
        <div 
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            width: '100%',
            gap: '1.5rem',
            position: 'relative'
          }}
          className="timeline-grid"
        >
          {/* Connecting Line (Desktop) */}
          <div 
            style={{
              position: 'absolute',
              top: '40px',
              left: '10%',
              right: '10%',
              height: '2px',
              background: 'linear-gradient(90deg, var(--accent-blue) 0%, var(--accent-cyan) 50%, var(--accent-purple) 100%)',
              opacity: 0.2,
              zIndex: 1
            }}
            className="timeline-line"
          />

          {steps.map((step, idx) => {
            const isHovered = activeStep === idx;
            return (
              <div 
                key={idx}
                onMouseEnter={() => setActiveStep(idx)}
                className="glass-panel timeline-card"
                style={{
                  padding: '2rem 1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: '1.25rem',
                  zIndex: 2,
                  cursor: 'pointer',
                  border: isHovered ? '1px solid var(--accent-cyan)' : '1px solid var(--border-light)',
                  boxShadow: isHovered ? '0 10px 25px rgba(0, 240, 255, 0.15)' : 'none',
                  transform: isHovered ? 'translateY(-8px)' : 'translateY(0)',
                  transition: 'var(--transition-smooth)'
                }}
              >
                {/* Step Circle Badge */}
                <div 
                  style={{
                    width: '76px',
                    height: '76px',
                    borderRadius: '50%',
                    background: isHovered ? 'linear-gradient(135deg, var(--accent-blue), var(--accent-cyan))' : 'rgba(255, 255, 255, 0.02)',
                    border: isHovered ? 'none' : '1px solid var(--border-light)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: isHovered ? 'white' : 'var(--text-muted)',
                    boxShadow: isHovered ? '0 0 20px rgba(0, 240, 255, 0.4)' : 'none',
                    transition: 'var(--transition-smooth)'
                  }}
                  className="step-circle"
                >
                  {step.icon}
                </div>

                <div>
                  <span 
                    style={{ 
                      fontSize: '0.8rem', 
                      fontWeight: 700, 
                      color: isHovered ? 'var(--accent-cyan)' : 'var(--text-muted)',
                      letterSpacing: '0.1em'
                    }}
                  >
                    STEP {step.stepNum}
                  </span>
                  <h3 style={{ fontSize: '1.15rem', marginTop: '0.25rem', marginBottom: '0.5rem' }}>{step.title}</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @media (max-width: 992px) {
          .timeline-grid {
            gridTemplateColumns: 1fr !important;
            gap: 2rem !important;
          }
          .timeline-line {
            display: none !important;
          }
          .timeline-card {
            flex-direction: row !important;
            text-align: left !important;
            align-items: center !important;
            padding: 1.5rem !important;
          }
          .step-circle {
            flex-shrink: 0;
            width: 60px !important;
            height: 60px !important;
          }
        }
      `}</style>
    </section>
  );
};
