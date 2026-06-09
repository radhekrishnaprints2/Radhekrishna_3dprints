import React, { useEffect, useState } from 'react';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';

interface Review {
  id: number;
  name: string;
  role: string;
  company: string;
  rating: number;
  text: string;
  avatarInitials: string;
  avatarBg: string;
}

export const Testimonials: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const reviews: Review[] = [
    {
      id: 1,
      name: "Sandeep Kumar",
      role: "Lead Hardware Engineer",
      company: "AeroDynamics India",
      rating: 5,
      text: "Radhe Krishna 3D Printing saved us weeks of prototyping delays. We uploaded our impeller vane design and got a cost estimate immediately. The Carbon Fiber Nylon print was micro-precise and withstands wind tunnel stresses perfectly.",
      avatarInitials: "SK",
      avatarBg: "linear-gradient(135deg, #0066ff, #00f0ff)"
    },
    {
      id: 2,
      name: "Ananya Rao",
      role: "Architectural Associate",
      company: "Rao & Partners",
      rating: 5,
      text: "We needed a scaled cantilever villa model printed for a client showcase. They suggested using Matte White PLA and managed the print supports flawlessly. The finish was organic, smooth, and absolute luxury.",
      avatarInitials: "AR",
      avatarBg: "linear-gradient(135deg, #8b5cf6, #ec4899)"
    },
    {
      id: 3,
      name: "Dr. Vikram Reddy",
      role: "Orthopedic Surgeon",
      company: "AIMS Hyderabad",
      rating: 5,
      text: "We provided vertebra MRI file conversions to verify implant fittings. The team printed it in high-precision matte white PLA. Visualizing the patient's actual bone structure in 3D prior to incisions was a lifesaver.",
      avatarInitials: "VR",
      avatarBg: "linear-gradient(135deg, #10b981, #059669)"
    },
    {
      id: 4,
      name: "Manish Sharma",
      role: "Product Lead",
      company: "IoT Spark Hyderabad",
      rating: 4.9,
      text: "Our initial casing batch order was 250 plastic housings. They completed the FDM print run in 3 days. Excellent consistency across items, perfect fitment for the interior PCB boards, and superb volume discounts.",
      avatarInitials: "MS",
      avatarBg: "linear-gradient(135deg, #f59e0b, #d97706)"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % reviews.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [reviews.length]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % reviews.length);
  };

  return (
    <section id="testimonials" style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
      
      {/* Decorative Glow */}
      <div className="glow-spot-blue" style={{ bottom: '15%', left: '5%', opacity: 0.15 }} />

      {/* Header */}
      <div style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto' }}>
        <span style={{ fontSize: '0.9rem', color: 'var(--accent-cyan)', letterSpacing: '0.15em', fontWeight: 600 }}>TRUST</span>
        <h2 style={{ fontSize: '2.5rem', marginTop: '0.5rem', marginBottom: '1rem' }} className="text-gradient">
          What Our Clients Say
        </h2>
        <p>
          We print solutions for innovators, surgeons, and architectural designers in Hyderabad and beyond. Here is their feedback.
        </p>
      </div>

      {/* Review Box Wrapper */}
      <div style={{ maxWidth: '800px', width: '100%', margin: '0 auto', position: 'relative' }}>
        
        {/* Quote watermark icon */}
        <div style={{ position: 'absolute', top: '-2rem', left: '-1rem', opacity: 0.04, color: 'white', pointerEvents: 'none' }}>
          <Quote size={120} />
        </div>

        {/* Carousel slide box */}
        <div 
          className="glass-panel"
          style={{
            padding: '3rem 2.5rem',
            position: 'relative',
            minHeight: '280px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '1.5rem',
            overflow: 'hidden'
          }}
        >
          {reviews.map((rev, index) => {
            const isActive = index === activeIndex;
            return (
              <div
                key={rev.id}
                style={{
                  display: isActive ? 'flex' : 'none',
                  flexDirection: 'column',
                  gap: '1.25rem',
                  animation: 'fadeIn 0.5s ease-in-out'
                }}
              >
                {/* Rating stars */}
                <div style={{ display: 'flex', gap: '0.2rem', color: 'var(--accent-cyan)' }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star 
                      key={i} 
                      size={18} 
                      fill={i < Math.floor(rev.rating) ? 'var(--accent-cyan)' : 'none'} 
                    />
                  ))}
                  {rev.rating % 1 !== 0 && <Star size={18} fill="url(#star-half-grad)" />}
                </div>

                {/* Review Text */}
                <p style={{ fontSize: '1.1rem', color: '#f1f5f9', fontStyle: 'italic', lineHeight: '1.7' }}>
                  "{rev.text}"
                </p>

                {/* Client Profile details */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                  {/* Avatar Initials Bubble */}
                  <div 
                    style={{
                      width: '46px',
                      height: '46px',
                      borderRadius: '50%',
                      background: rev.avatarBg,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontWeight: 700,
                      fontSize: '0.95rem',
                      boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
                    }}
                  >
                    {rev.avatarInitials}
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 600, color: 'white' }}>{rev.name}</h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {rev.role} &bull; <strong style={{ color: 'var(--accent-cyan)' }}>{rev.company}</strong>
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Next / Prev Navigation Buttons */}
        <div 
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '0.75rem',
            marginTop: '1.5rem',
            paddingRight: '1rem'
          }}
        >
          <button
            onClick={handlePrev}
            style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-light)',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              cursor: 'pointer',
              transition: 'var(--transition-fast)'
            }}
            className="nav-arrow-btn"
          >
            <ChevronLeft size={20} />
          </button>
          
          <button
            onClick={handleNext}
            style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-light)',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              cursor: 'pointer',
              transition: 'var(--transition-fast)'
            }}
            className="nav-arrow-btn"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Slide Indicator Dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '-1rem' }}>
          {reviews.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              style={{
                width: activeIndex === idx ? '24px' : '8px',
                height: '8px',
                borderRadius: '4px',
                backgroundColor: activeIndex === idx ? 'var(--accent-cyan)' : 'rgba(255, 255, 255, 0.15)',
                border: 'none',
                cursor: 'pointer',
                transition: 'width 0.3s ease'
              }}
            />
          ))}
        </div>
      </div>

      <svg style={{ width: 0, height: 0, position: 'absolute' }}>
        <defs>
          <linearGradient id="star-half-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="50%" stopColor="var(--accent-cyan)" />
            <stop offset="50%" stopColor="transparent" stopOpacity="1" />
          </linearGradient>
        </defs>
      </svg>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .nav-arrow-btn:hover {
          background: rgba(0, 240, 255, 0.05) !important;
          border-color: var(--accent-cyan) !important;
          color: var(--accent-cyan) !important;
          box-shadow: 0 0 10px rgba(0, 240, 255, 0.15);
        }
      `}</style>
    </section>
  );
};
