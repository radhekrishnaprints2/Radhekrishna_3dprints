import React, { useState } from 'react';
import { Layers, Sparkles, Box, Compass, Hammer, Star, Copy, X } from 'lucide-react';

interface ServiceItem {
  icon: React.ReactNode;
  title: string;
  shortDesc: string;
  fullDesc: string;
  specs: {
    materials: string;
    precision: string;
    maxSize: string;
    bestFor: string;
  };
}

export const Services: React.FC = () => {
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

  const servicesList: ServiceItem[] = [
    {
      icon: <Box size={24} />,
      title: "Custom 3D Printing",
      shortDesc: "Tailored 3D printing services for architectural models, replacement gears, custom designs, and everyday models.",
      fullDesc: "Our custom printing service caters to unique models. Whether you have a ready-to-print file or a vague concept, we optimize print settings like infill density, perimeter walls, and orientation to ensure your model matches its structural utility.",
      specs: {
        materials: "PLA, PETG, ABS, Wood-fills",
        precision: "100 - 200 microns",
        maxSize: "300 x 300 x 400 mm",
        bestFor: "Enthusiasts, Hobbyists, Custom brackets"
      }
    },
    {
      icon: <Hammer size={24} />,
      title: "Prototype Manufacturing",
      shortDesc: "Accelerate your R&D lifecycle with functional mockups, form-fit checks, and mechanical mechanism prototyping.",
      fullDesc: "Reduce your product development cycle. We build functional prototypes using durable plastics and carbon fiber composites. Test assembly clearance, thread fitment, snap locks, and structural loads before scaling up tooling production.",
      specs: {
        materials: "Nylon, Polycarbonate, TPU (Flexible), Carbon Fiber",
        precision: "80 - 150 microns",
        maxSize: "400 x 400 x 450 mm",
        bestFor: "Engineering verification, functional trials"
      }
    },
    {
      icon: <Layers size={24} />,
      title: "FDM Printing",
      shortDesc: "Cost-effective, highly durable Fused Deposition Modeling for large brackets, structural parts, and housings.",
      fullDesc: "Fused Deposition Modeling (FDM) is the workhorse of additive fabrication. We feed high-grade filament reels into precision direct-drive extruders, building durable end-use components at scale with minimal lead time.",
      specs: {
        materials: "PLA+, PETG, ABS, TPU (Flexible), ASA (UV Resistant)",
        precision: "100 - 300 microns",
        maxSize: "500 x 500 x 500 mm",
        bestFor: "Enclosures, jigs, fixtures, mechanical clamps"
      }
    },
    {
      icon: <Compass size={24} />,
      title: "Product Design & CAD",
      shortDesc: "Convert sketches or physical parts into production-ready 3D CAD meshes and clean step files.",
      fullDesc: "Stuck with a drawing? Our CAD designers recreate, optimize, and engineer components using industry-standard modeling suites. We prepare files with correct tolerances and drafts for standard additive fabrication.",
      specs: {
        materials: "N/A (Digital STEP, STL, OBJ delivery)",
        precision: "Sub-millimeter CAD accuracy",
        maxSize: "Unlimited scale design",
        bestFor: "Reverse engineering, CAD design, conceptualization"
      }
    },
    {
      icon: <Sparkles size={24} />,
      title: "Industrial Manufacturing",
      shortDesc: "High-temperature prints and chemical-resistant components designed for harsh industrial applications.",
      fullDesc: "For heavy-duty plant environments, we print parts capable of withstanding extreme temperatures, tensile stress, and corrosives. Perfect for replacement machinery gears, industrial assembly fixtures, and chemical shields.",
      specs: {
        materials: "PEEK, Ultem, Carbon Fiber Nylon, PC-ABS",
        precision: "50 - 150 microns",
        maxSize: "400 x 400 x 400 mm",
        bestFor: "Harsh environments, chemical/electrical insulators"
      }
    },
    {
      icon: <Star size={24} />,
      title: "Miniature Printing",
      shortDesc: "Precision tabletop characters, board game expansions, figurines, and customized sculpture prints.",
      fullDesc: "Get gaming-ready miniatures printed at ultra-fine 100-micron FDM layer resolution. We clean, de-support, and inspect every model to ensure a clean, smooth, paint-ready surface for your board game figures.",
      specs: {
        materials: "PLA+, Premium Silk PLA",
        precision: "100 - 150 microns",
        maxSize: "200 x 200 x 200 mm",
        bestFor: "Tabletop RPGs (DND), model painters, collection figures"
      }
    },
    {
      icon: <Copy size={24} />,
      title: "Bulk Production",
      shortDesc: "Batch-printing dozens or hundreds of custom parts simultaneously, optimizing prices and delivery times.",
      fullDesc: "Avoid expensive injection mold setups. Our print farm runs 24/7 to turn out short-run manufacturing batches. Print 100 to 1,000 units of custom designs, keychains, housings, or brackets with minimal lead times.",
      specs: {
        materials: "PLA+, PETG, TPU",
        precision: "100 - 200 microns",
        maxSize: "Continuous batch output",
        bestFor: "Low-volume runs, product rollouts, event promo gifts"
      }
    }
  ];

  return (
    <section id="services" style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
      
      {/* Decorative Glow */}
      <div className="glow-spot-blue" style={{ bottom: '10%', left: '20%', opacity: 0.25 }} />

      {/* Header */}
      <div style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto' }}>
        <span style={{ fontSize: '0.9rem', color: 'var(--accent-cyan)', letterSpacing: '0.15em', fontWeight: 600 }}>OUR SERVICES</span>
        <h2 style={{ fontSize: '2.5rem', marginTop: '0.5rem', marginBottom: '1rem' }} className="text-gradient">
          Additive Manufacturing Capabilities
        </h2>
        <p>
          We employ state-of-the-art FDM print farms to handle diverse model requirements, from industrial enclosures to custom retail miniatures.
        </p>
      </div>

      {/* Services Grid */}
      <div 
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '1.75rem'
        }}
      >
        {servicesList.map((service, index) => (
          <div 
            key={index}
            onClick={() => setSelectedService(service)}
            className="glass-panel service-card"
            style={{
              padding: '2.2rem 1.75rem',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem',
              border: '1px solid var(--border-light)'
            }}
          >
            <div 
              style={{
                alignSelf: 'flex-start',
                padding: '0.8rem',
                borderRadius: '12px',
                background: 'rgba(0, 240, 255, 0.05)',
                color: 'var(--accent-cyan)',
                border: '1px solid rgba(0, 240, 255, 0.15)',
              }}
              className="service-icon-box"
            >
              {service.icon}
            </div>

            <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>{service.title}</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', flexGrow: 1 }}>{service.shortDesc}</p>
            
            <button 
              style={{
                alignSelf: 'flex-start',
                background: 'none',
                border: 'none',
                color: 'var(--accent-cyan)',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: 0
              }}
            >
              Learn More &rarr;
            </button>
          </div>
        ))}
      </div>

      {/* Service Detail Modal/Drawer */}
      {selectedService && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(5, 5, 12, 0.85)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem'
          }}
          onClick={() => setSelectedService(null)}
        >
          <div 
            className="glass-panel"
            style={{
              maxWidth: '650px',
              width: '100%',
              padding: '2.5rem',
              position: 'relative',
              boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
              border: '1px solid rgba(0, 240, 255, 0.2)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button 
              onClick={() => setSelectedService(null)}
              style={{
                position: 'absolute',
                top: '1.5rem',
                right: '1.5rem',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--border-light)',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                cursor: 'pointer',
                transition: 'var(--transition-fast)'
              }}
              className="close-modal-btn"
            >
              <X size={18} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <div 
                style={{
                  padding: '1rem',
                  borderRadius: '12px',
                  background: 'rgba(0, 240, 255, 0.1)',
                  color: 'var(--accent-cyan)'
                }}
              >
                {selectedService.icon}
              </div>
              <h3 style={{ fontSize: '1.75rem', fontWeight: 700 }}>{selectedService.title}</h3>
            </div>

            <p style={{ marginBottom: '2rem', fontSize: '1rem', lineHeight: '1.6' }}>{selectedService.fullDesc}</p>

            {/* Specifications Box */}
            <h4 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'white', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.4rem' }}>
              Technical Specifications
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', fontSize: '0.9rem' }}>
              <div>
                <p style={{ fontWeight: 600, color: 'var(--accent-cyan)', marginBottom: '0.2rem' }}>Materials Available</p>
                <p style={{ color: 'white' }}>{selectedService.specs.materials}</p>
              </div>
              <div>
                <p style={{ fontWeight: 600, color: 'var(--accent-cyan)', marginBottom: '0.2rem' }}>Layer Precision</p>
                <p style={{ color: 'white' }}>{selectedService.specs.precision}</p>
              </div>
              <div>
                <p style={{ fontWeight: 600, color: 'var(--accent-cyan)', marginBottom: '0.2rem' }}>Max Build Size</p>
                <p style={{ color: 'white' }}>{selectedService.specs.maxSize}</p>
              </div>
              <div>
                <p style={{ fontWeight: 600, color: 'var(--accent-cyan)', marginBottom: '0.2rem' }}>Ideal For</p>
                <p style={{ color: 'white' }}>{selectedService.specs.bestFor}</p>
              </div>
            </div>

            <button 
              onClick={() => {
                setSelectedService(null);
                const quoteSec = document.getElementById('estimation');
                if (quoteSec) quoteSec.scrollIntoView({ behavior: 'smooth' });
              }}
              className="btn-glow" 
              style={{ width: '100%', justifyContent: 'center', marginTop: '2rem' }}
            >
              Get Quote for {selectedService.title}
            </button>
          </div>
        </div>
      )}

      <style>{`
        .service-card {
          transition: var(--transition-smooth);
        }
        .service-card:hover {
          transform: translateY(-8px);
          border-color: var(--accent-cyan) !important;
          box-shadow: 0 10px 30px rgba(0, 240, 255, 0.1) !important;
        }
        .service-card:hover .service-icon-box {
          background: rgba(0, 240, 255, 0.1) !important;
          color: white !important;
          box-shadow: 0 0 15px rgba(0, 240, 255, 0.3);
        }
        .close-modal-btn:hover {
          background: rgba(0, 240, 255, 0.1) !important;
          border-color: var(--accent-cyan) !important;
          color: var(--accent-cyan) !important;
        }
      `}</style>
    </section>
  );
};
