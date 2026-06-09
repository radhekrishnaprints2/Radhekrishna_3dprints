import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';

interface FooterProps {
  onAdminUnlock?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onAdminUnlock }) => {
  const [clickCount, setClickCount] = useState(0);
  const [lastClickTime, setLastClickTime] = useState(0);

  const handleCopyrightClick = () => {
    if (!onAdminUnlock) return;
    const now = Date.now();
    if (now - lastClickTime > 2000) {
      setClickCount(1);
    } else {
      const newCount = clickCount + 1;
      if (newCount >= 5) {
        onAdminUnlock();
        setClickCount(0);
      } else {
        setClickCount(newCount);
      }
    }
    setLastClickTime(now);
  };
  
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

  const socials = [
    { 
      icon: (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
        </svg>
      ), 
      url: "https://www.instagram.com/_radhekrishna_prints_?igsh=MTB0YWZzaDQyc3J6aQ==", 
      name: "Instagram" 
    },
    { 
      icon: (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"></path>
          <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"></polygon>
        </svg>
      ), 
      url: "https://youtube.com/@radhekrishna_prints?si=8aPUTnTN1TUgf2LH", 
      name: "YouTube" 
    },
    { 
      icon: <Mail size={20} />, 
      url: "mailto:radhekrishnaprints2@gmail.com", 
      name: "Email" 
    },
    { 
      icon: (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
          <rect x="2" y="9" width="4" height="12"></rect>
          <circle cx="4" cy="4" r="2"></circle>
        </svg>
      ), 
      url: "https://linkedin.com", 
      name: "LinkedIn" 
    }
  ];

  return (
    <footer 
      id="footer"
      style={{
        borderTop: '1px solid var(--border-light)',
        backgroundColor: '#05050b',
        padding: '5rem 2rem 2rem 2rem',
        position: 'relative',
        zIndex: 10
      }}
    >
      <div className="technical-grid" />
      
      <div 
        style={{
          maxWidth: '1300px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '3rem',
          position: 'relative',
          zIndex: 5
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', alignItems: 'center', textAlign: 'center' }}>
          <img 
            src="/assets/images/logo_footer.png" 
            alt="Radhe Krishna 3D Printing" 
            style={{ height: '105px', objectFit: 'contain' }} 
          />
          
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', maxWidth: '340px' }}>
            High-precision FDM & SLA 3D printing services, rapid prototyping, and custom mechanical fabrication. Engineering ideas into physical shapes.
          </p>

          {/* Social Icons Links */}
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', justifyContent: 'center' }}>
            {socials.map((s, idx) => (
              <a 
                key={idx} 
                href={s.url} 
                target="_blank" 
                rel="noopener noreferrer"
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-muted)',
                  transition: 'var(--transition-fast)'
                }}
                className="social-icon-link"
                title={s.name}
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Center: Quick Links */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3 style={{ fontSize: '1.1rem', color: 'white', fontWeight: 600 }}>Quick Links</h3>
          <ul style={{ listStyle: 'none', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', padding: 0 }}>
            {[
              { label: 'Home', id: 'home' },
              { label: 'About Us', id: 'about' },
              { label: 'Services', id: 'services' },
              { label: 'How It Works', id: 'how-it-works' },
              { label: 'Product Store', id: 'store' },
              { label: 'Portfolio', id: 'portfolio' },
              { label: 'Testimonials', id: 'testimonials' },
              { label: 'FAQ', id: 'faq' }
            ].map((link, idx) => (
              <li key={idx}>
                <button
                  onClick={() => scrollToSection(link.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                    padding: 0,
                    textAlign: 'left',
                    transition: 'var(--transition-fast)'
                  }}
                  className="foot-link"
                >
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: Contact Information */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3 style={{ fontSize: '1.1rem', color: 'white', fontWeight: 600 }}>Contact Info</h3>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.85rem', padding: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <MapPin size={18} style={{ color: 'var(--accent-cyan)', flexShrink: 0, marginTop: '0.1rem' }} />
              <span>OU Colony, Shaikpet, Hyderabad, Telangana, 500008, India</span>
            </li>
            <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <Phone size={18} style={{ color: 'var(--accent-cyan)', flexShrink: 0 }} />
              <a href="tel:9492729809" style={{ color: 'inherit' }}>+91 9492729809</a>
            </li>
            <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <Mail size={18} style={{ color: 'var(--accent-cyan)', flexShrink: 0 }} />
              <a href="mailto:radhekrishnaprints2@gmail.com" style={{ color: 'inherit' }}>
                radhekrishnaprints2@gmail.com
              </a>
            </li>
            <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <Clock size={18} style={{ color: 'var(--accent-cyan)', flexShrink: 0, marginTop: '0.1rem' }} />
              <div>
                <p style={{ color: 'white', fontWeight: 500 }}>Mon - Sat: 9:30 AM - 8:00 PM</p>
                <p style={{ fontSize: '0.8rem' }}>Sunday: Closed</p>
              </div>
            </li>
          </ul>
        </div>
      </div>

      <div 
        style={{
          maxWidth: '1300px',
          margin: '3rem auto 0 auto',
          paddingTop: '1.5rem',
          borderTop: '1px solid var(--border-light)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: '1rem',
          fontSize: '0.82rem',
          color: 'var(--text-muted)',
          position: 'relative',
          zIndex: 5
        }}
      >
        <span 
          onClick={handleCopyrightClick}
          style={{ cursor: onAdminUnlock ? 'pointer' : 'default', userSelect: 'none' }}
        >
          © 2026 Radhe Krishna 3D Printing. All Rights Reserved. Hyderabad.
        </span>
        
        <div style={{ display: 'flex', gap: '1.5rem' }}>
          <a href="#" style={{ transition: 'var(--transition-fast)' }} className="foot-link">Terms of Service</a>
          <a href="#" style={{ transition: 'var(--transition-fast)' }} className="foot-link">Privacy Policy</a>
        </div>
      </div>

      <style>{`
        .social-icon-link:hover {
          color: var(--accent-cyan) !important;
          background: rgba(0,240,255,0.08) !important;
          border-color: var(--accent-cyan) !important;
          transform: translateY(-2px);
          box-shadow: 0 0 10px rgba(0, 240, 255, 0.2);
        }
        .foot-link:hover {
          color: white !important;
        }
      `}</style>
    </footer>
  );
};
