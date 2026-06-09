import React, { useState } from 'react';
import { Intro } from './components/Intro';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { StatusTicker } from './components/StatusTicker';
import { WhoWeAre } from './components/WhoWeAre';
import { WhyChooseUs } from './components/WhyChooseUs';
import { Services } from './components/Services';
import { HowItWorks } from './components/HowItWorks';
import { QuoteSystem } from './components/QuoteSystem';
import { Store } from './components/Store';
import { Portfolio } from './components/Portfolio';
import { Testimonials } from './components/Testimonials';
import { FAQ } from './components/FAQ';
import { Contact } from './components/Contact';
import { CTA } from './components/CTA';
import { WhatsAppWidget } from './components/WhatsAppWidget';
import { Footer } from './components/Footer';
import { AdminPortal } from './components/AdminPortal';

export const App: React.FC = () => {
  const [showIntro, setShowIntro] = useState(true);
  const [showAdminPortal, setShowAdminPortal] = useState(false);

  const handleIntroComplete = () => {
    setShowIntro(false);
  };

  return (
    <>
      {/* Cinematic Intro Reveal */}
      {showIntro ? (
        <Intro onComplete={handleIntroComplete} />
      ) : (
        <div style={{ animation: 'appFadeIn 0.8s ease-out' }}>
          {/* Header Navbar */}
          <Navbar />

          {/* Marketing & Directives Layout */}
          <main>
            {/* Hero Section */}
            <Hero />

            {/* Infinite Scrolling Ticker status bar */}
            <StatusTicker />

            {/* Who We Are Profile */}
            <WhoWeAre />

            {/* Why Choose Us Features */}
            <WhyChooseUs />

            {/* Services List Details */}
            <Services />

            {/* Dynamic Timeline How It Works */}
            <HowItWorks />

            {/* Pricing STL Parser Estimation */}
            <QuoteSystem />

            {/* Shop Product Showcase */}
            <Store />

            {/* Scrolling Portfolio Gallery */}
            <Portfolio />

            {/* Client Reviews Star Carousel */}
            <Testimonials />

            {/* Accordion collapsibles */}
            <FAQ />

            {/* Dedicated Contact Form Page */}
            <Contact />

            {/* Bottom Glow Banner */}
            <CTA />
          </main>

          {/* Floating WhatsApp Action badge */}
          <WhatsAppWidget />

          {/* Contact and Legal info */}
          <Footer onAdminUnlock={() => setShowAdminPortal(true)} />

          {/* Admin Dashboard Portal Overlay */}
          {showAdminPortal && (
            <AdminPortal onClose={() => setShowAdminPortal(false)} />
          )}
        </div>
      )}

      {/* App Fade in transition */}
      <style>{`
        @keyframes appFadeIn {
          from { opacity: 0; filter: blur(5px); }
          to { opacity: 1; filter: blur(0px); }
        }
      `}</style>
    </>
  );
};

export default App;

