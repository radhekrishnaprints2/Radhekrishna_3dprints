import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);

      // Calculate scroll progress percentage
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        const progress = (window.scrollY / totalScroll) * 100;
        setScrollProgress(progress);
      } else {
        setScrollProgress(0);
      }
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial check
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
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

  const navItems = [
    { label: 'Home', id: 'home' },
    { label: 'About', id: 'about' },
    { label: 'Services', id: 'services' },
    { label: 'How It Works', id: 'how-it-works' },
    { label: 'Store', id: 'store' },
    { label: 'Portfolio', id: 'portfolio' },
    { label: 'Testimonials', id: 'testimonials' },
    { label: 'Estimation', id: 'estimation' },
    { label: 'Contact', id: 'contact' }
  ];

  return (
    <>
      <header 
        style={{
          position: 'fixed',
          top: isScrolled ? '1rem' : '0rem',
          left: '50%',
          transform: 'translateX(-50%)',
          width: isScrolled ? 'calc(100% - 2rem)' : '100%',
          maxWidth: '1300px',
          height: isScrolled ? '64px' : '85px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 2rem',
          zIndex: 1000,
          transition: 'var(--transition-smooth)',
          borderRadius: isScrolled ? '40px' : '0px',
          borderBottom: isScrolled ? '1px solid var(--border-light)' : '1px solid transparent',
          backgroundColor: isScrolled ? 'rgba(10, 10, 20, 0.75)' : 'transparent',
          backdropFilter: isScrolled ? 'blur(16px)' : 'none',
          WebkitBackdropFilter: isScrolled ? 'blur(16px)' : 'none',
          boxShadow: isScrolled ? '0 10px 30px rgba(0, 0, 0, 0.4)' : 'none'
        }}
      >
        {/* Navbar Bottom Scroll Progress Indicator */}
        <div 
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            height: '2.5px',
            width: `${scrollProgress}%`,
            background: 'linear-gradient(90deg, var(--accent-cyan) 0%, var(--accent-purple) 50%, var(--accent-blue) 100%)',
            boxShadow: '0 0 8px var(--accent-cyan), 0 0 14px var(--accent-purple)',
            borderRadius: isScrolled ? '0 0 40px 40px' : '0px',
            transition: 'width 0.08s ease-out',
            pointerEvents: 'none',
            zIndex: 1001
          }}
        />
        <div 
          onClick={() => scrollToSection('home')} 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            cursor: 'pointer'
          }}
        >
          <img 
            src="/assets/images/logo_nav.png" 
            alt="Radhe Krishna 3D Printing" 
            style={{ 
              height: isScrolled ? '48px' : '58px', 
              transition: 'height 0.3s ease', 
              objectFit: 'contain' 
            }} 
          />
        </div>

      {/* Desktop Navigation Link Items (Centered) */}
      <nav 
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          flexGrow: 1,
          height: '100%'
        }}
        className="desktop-menu"
      >
        <ul 
          style={{ 
            display: 'flex', 
            listStyle: 'none', 
            gap: '1.75rem',
            margin: 0,
            padding: 0
          }}
        >
          {navItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => scrollToSection(item.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  padding: '0.5rem 0',
                  position: 'relative',
                  transition: 'var(--transition-fast)'
                }}
                className="nav-link-hover"
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* CTA "Get Quote" Button Container */}
      <div className="desktop-menu" style={{ display: 'flex', alignItems: 'center' }}>
        <button 
          onClick={() => scrollToSection('estimation')}
          className="btn-glow"
          style={{ 
            padding: '0.55rem 1.4rem', 
            fontSize: '0.85rem'
          }}
        >
          Get Quote
        </button>
      </div>

      {/* Hamburger Toggle (Mobile View) */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        style={{
          background: 'none',
          border: 'none',
          color: 'white',
          cursor: 'pointer',
          display: 'none',
          zIndex: 1001
        }}
        className="hamburger-btn"
      >
        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile Menu Panel Drawer */}
      <div
        className="mobile-drawer"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          width: '280px',
          height: '100vh',
          backgroundColor: 'rgba(5, 5, 12, 0.98)',
          borderLeft: '1px solid var(--border-light)',
          backdropFilter: 'blur(20px)',
          padding: '6rem 2rem 2rem 2rem',
          flexDirection: 'column',
          gap: '1.5rem',
          transform: isMobileMenuOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
          zIndex: 999
        }}
      >
        <ul 
          style={{ 
            listStyle: 'none', 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '1.25rem',
            padding: 0 
          }}
        >
          {navItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => scrollToSection(item.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  fontSize: '1.1rem',
                  fontWeight: 500,
                  cursor: 'pointer',
                  textAlign: 'left',
                  width: '100%',
                  padding: '0.5rem 0'
                }}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>

        <button 
          onClick={() => scrollToSection('estimation')}
          className="btn-glow"
          style={{ 
            width: '100%', 
            justifyContent: 'center', 
            marginTop: '1rem' 
          }}
        >
          Get Quote
        </button>
      </div>

      {/* Desktop / Mobile Toggle Styling Script in Style Tag */}
      <style>{`
        .mobile-drawer {
          display: none;
        }
        
        @media (max-width: 992px) {
          .desktop-menu {
            display: none !important;
          }
          .hamburger-btn {
            display: block !important;
          }
          .mobile-drawer {
            display: flex;
          }
        }
        
        .nav-link-hover::after {
          content: '';
          position: absolute;
          width: 0;
          height: 1.5px;
          bottom: 0;
          left: 0;
          background-color: var(--accent-cyan);
          transition: width 0.3s ease;
          box-shadow: 0 0 8px var(--accent-cyan);
        }
        
        .nav-link-hover:hover {
          color: white !important;
        }
        
        .nav-link-hover:hover::after {
          width: 100%;
        }
      `}</style>
    </header>
    </>
  );
};
