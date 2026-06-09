import React, { useState } from 'react';
import { HelpCircle, ChevronDown } from 'lucide-react';

interface FaqItem {
  id: number;
  question: string;
  answer: string;
}

export const FAQ: React.FC = () => {
  const [openId, setOpenId] = useState<number | null>(null);

  const faqs: FaqItem[] = [
    {
      id: 1,
      question: "What file formats do you accept for 3D printing?",
      answer: "We primarily accept STL (.stl) files as they are the industry standard for 3D printing meshes. However, we can also read OBJ (.obj), 3MF (.3mf), and STEP (.step/.stp) files. If you have solid CAD files from SolidWorks or Fusion 360, please export them as STEP format for high-precision conversion."
    },
    {
      id: 2,
      question: "How long does it take to print and deliver a model?",
      answer: "Standard prints typically require 24 to 48 hours to execute, depending on model height, volume, and queue depth. Delivery within Hyderabad takes 1-2 business days once printing is completed. Express delivery options can speed up processing and shipping."
    },
    {
      id: 3,
      question: "What materials can I select for my 3D prints?",
      answer: "We support a wide range of premium materials, including PLA+, PETG, ABS, flexible TPU (rubber-like elastic prints), and Carbon Fiber Nylon (ultra-rigid composite for high-tensile structural mechanical parts)."
    },
    {
      id: 4,
      question: "How is the price calculated for custom print models?",
      answer: "Pricing is calculated based on: (1) Total material weight in grams (computed from the volume of your model, infill density, and specific material density), (2) Machine print-time (which depends on height and layers), and (3) Setup/calibration labor. Bulk orders receive volume discounts up to 30%."
    },
    {
      id: 5,
      question: "Do you support bulk printing or batch production?",
      answer: "Yes, we operate a 24/7 print farm optimized for low-volume and batch manufacturing. We can manufacture anywhere from 50 to 1,000+ units of custom brackets, product enclosures, keychains, and promo gifts without the expensive setup and wait times of steel molds."
    },
    {
      id: 6,
      question: "Can you design or repair a 3D model for me?",
      answer: "Absolutely. If you have a damaged STL mesh (e.g., holes, intersecting faces, or non-manifold edges), our technicians can repair it. We also offer professional CAD design services to transform sketches or physical replacement parts into 3D printable files."
    }
  ];

  const toggleFaq = (id: number) => {
    if (openId === id) {
      setOpenId(null);
    } else {
      setOpenId(id);
    }
  };

  return (
    <section id="faq" style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
      
      {/* Decorative Glow */}
      <div className="glow-spot-blue" style={{ top: '30%', right: '5%', opacity: 0.15 }} />

      {/* Header */}
      <div style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto' }}>
        <span style={{ fontSize: '0.9rem', color: 'var(--accent-cyan)', letterSpacing: '0.15em', fontWeight: 600 }}>SUPPORT</span>
        <h2 style={{ fontSize: '2.5rem', marginTop: '0.5rem', marginBottom: '1rem' }} className="text-gradient">
          Frequently Asked Questions
        </h2>
        <p>
          Need quick answers about tolerances, pricing, bulk orders, or materials? Check our compiled reference guide.
        </p>
      </div>

      {/* Accordion List */}
      <div 
        style={{ 
          maxWidth: '850px', 
          width: '100%', 
          margin: '0 auto', 
          display: 'flex', 
          flexDirection: 'column',
          gap: '1rem' 
        }}
      >
        {faqs.map((faq) => {
          const isOpen = openId === faq.id;
          return (
            <div 
              key={faq.id}
              className="glass-panel"
              style={{
                borderRadius: '12px',
                border: isOpen ? '1px solid var(--accent-cyan)' : '1px solid var(--border-light)',
                overflow: 'hidden',
                transition: 'var(--transition-smooth)'
              }}
            >
              {/* Question Header */}
              <button
                onClick={() => toggleFaq(faq.id)}
                style={{
                  width: '100%',
                  padding: '1.5rem 2rem',
                  background: 'none',
                  border: 'none',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  textAlign: 'left',
                  color: 'white',
                  gap: '1rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <HelpCircle size={20} style={{ color: isOpen ? 'var(--accent-cyan)' : 'var(--accent-purple)', flexShrink: 0 }} />
                  <span style={{ fontSize: '1.05rem', fontWeight: 600, fontFamily: 'var(--font-headings)' }}>
                    {faq.question}
                  </span>
                </div>
                <ChevronDown 
                  size={18} 
                  style={{ 
                    color: 'rgba(255,255,255,0.4)',
                    transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.3s ease'
                  }} 
                />
              </button>

              {/* Answer Content Panel */}
              <div 
                style={{
                  maxHeight: isOpen ? '250px' : '0px',
                  opacity: isOpen ? 1 : 0,
                  overflow: 'hidden',
                  transition: 'max-height 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s',
                  backgroundColor: 'rgba(255,255,255,0.015)'
                }}
              >
                <p 
                  style={{ 
                    padding: '0 2rem 1.5rem 3.25rem', 
                    fontSize: '0.92rem', 
                    color: 'var(--text-muted)',
                    lineHeight: '1.6' 
                  }}
                >
                  {faq.answer}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
