import React, { useState } from 'react';
import { Eye, X, Search, Grid } from 'lucide-react';

interface GalleryItem {
  id: number;
  title: string;
  category: string;
  image: string;
  description: string;
  dimensions: string;
}

export const Portfolio: React.FC = () => {
  const [isGridModalOpen, setIsGridModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);

  const categories = ['All', 'Spiritual', 'Art & Decor', 'Customized & Lamps'];

  const galleryItems: GalleryItem[] = [
    {
      id: 1,
      title: "Good luck Ganapathi",
      category: "Spiritual",
      image: "1_ganapati.png",
      description: "An elegant, highly detailed 3D-printed Lord Ganapathi idol. Perfect for spiritual settings, home mandir placement, and gifting for good fortune.",
      dimensions: "90 x 75 x 120 mm"
    },
    {
      id: 2,
      title: "Stylish fish sculpture",
      category: "Art & Decor",
      image: "2_fish.png",
      description: "A modern, flowing stylized fish sculpture showing hydrodynamic abstract lines. Adds an artistic marine touch to office desks or display shelves.",
      dimensions: "180 x 60 x 140 mm"
    },
    {
      id: 3,
      title: "Sai Baba of Shirdi",
      category: "Spiritual",
      image: "3_saibaba.png",
      description: "A serene, detailed 3D sculpture of Shirdi Sai Baba in his classic seated posture. Crafted with high-fidelity layers for spiritual environments.",
      dimensions: "80 x 80 x 110 mm"
    },
    {
      id: 4,
      title: "Lord Shiva with cow",
      category: "Spiritual",
      image: "4_shiva.png",
      description: "A majestic rendering of Lord Shiva seated beside a sacred cow, showcasing detailed drapery and iconographical elements.",
      dimensions: "110 x 95 x 135 mm"
    },
    {
      id: 5,
      title: "Fish hexa sculpture",
      category: "Art & Decor",
      image: "5_hexafish.png",
      description: "A unique geometric low-poly fish sculpture integrated within a hexagonal lattice. A stunning demonstration of modern digital fabrication art.",
      dimensions: "150 x 150 x 45 mm"
    },
    {
      id: 6,
      title: "Divine baby Krishna",
      category: "Spiritual",
      image: "6_divinekrishna.png",
      description: "Adorable 3D sculpture of baby Krishna with his butter pot, capturing playful spiritual innocence in a glowing matte finish.",
      dimensions: "85 x 85 x 105 mm"
    },
    {
      id: 7,
      title: "Indian elephants",
      category: "Art & Decor",
      image: "7_elephants.png",
      description: "A set of detailed traditional Indian elephants adorned with ceremonial details. A majestic representation of Indian heritage.",
      dimensions: "140 x 70 x 95 mm"
    },
    {
      id: 8,
      title: "Goddess Mahalaxmi",
      category: "Spiritual",
      image: "8_lakshmi.png",
      description: "Goddess Mahalaxmi seated on a lotus flower, holding lotus buds, symbolizing wealth, prosperity, and spiritual purity.",
      dimensions: "95 x 95 x 130 mm"
    },
    {
      id: 9,
      title: "Indian cow and calf",
      category: "Art & Decor",
      image: "9_cowcalf.png",
      description: "A beautiful sculpture representing the sacred bond between an Indian Kamadhenu cow and her calf. A peaceful addition to any living space.",
      dimensions: "120 x 80 x 100 mm"
    },
    {
      id: 10,
      title: "Radha Krishna",
      category: "Spiritual",
      image: "10_radhakrishna.png",
      description: "The divine couple Radha and Krishna standing in union under a tree, representing eternal love and absolute spiritual devotion.",
      dimensions: "100 x 90 x 150 mm"
    },
    {
      id: 11,
      title: "Little Krishna",
      category: "Spiritual",
      image: "11_littlekrishna.png",
      description: "A detailed 3D miniature of young Krishna holding his flute, featuring intricate dress ornaments and a calm, smiling expression.",
      dimensions: "75 x 70 x 115 mm"
    },
    {
      id: 12,
      title: "Shreenathji",
      category: "Spiritual",
      image: "12_sreenathji.png",
      description: "A highly detailed 3D representation of Shreenathji in his traditional posture with his left arm raised. Beautifully optimized for wall or table placement.",
      dimensions: "110 x 35 x 145 mm"
    },
    {
      id: 13,
      title: "Laughing Buddha",
      category: "Spiritual",
      image: "13_budha.png",
      description: "The traditional Laughing Buddha figure holding gold ingots, symbolizing wealth, happiness, and ultimate spiritual abundance.",
      dimensions: "95 x 90 x 95 mm"
    },
    {
      id: 14,
      title: "Lord Venkateshwara swami",
      category: "Spiritual",
      image: "14_venky.png",
      description: "An intricate 3D icon of Lord Venkateshwara (Tirupati Balaji) showing complete traditional armor, crown, and weapons.",
      dimensions: "105 x 65 x 150 mm"
    },
    {
      id: 15,
      title: "Mahakal",
      category: "Spiritual",
      image: "15_mahakal.png",
      description: "A powerful, stylized design of Mahakal Lord Shiva. Captures the intense and supreme meditative expression of Shiva.",
      dimensions: "115 x 85 x 135 mm"
    },
    {
      id: 16,
      title: "Name customized keychains",
      category: "Customized & Lamps",
      image: "16_keychain.png",
      description: "Fully personalized keychains with custom 3D-extruded names and graphics. Excellent lightweight branding or personal gift items.",
      dimensions: "60 x 20 x 5 mm (Variable)"
    },
    {
      id: 17,
      title: "Lithopane lamps",
      category: "Customized & Lamps",
      image: "17_lithopane.png",
      description: "A stunning 3D-printed photo lamp that reveals a highly detailed photo when lit from behind. The perfect personalized photo gift.",
      dimensions: "120 x 120 x 150 mm"
    },
    {
      id: 18,
      title: "Aesthetic lamps mini",
      category: "Customized & Lamps",
      image: "18_lamp.png",
      description: "A mini geometric accent lamp designed with complex computational patterns, projecting beautiful light shadows on walls.",
      dimensions: "90 x 90 x 120 mm"
    }
  ];

  const getGlowColor = (category: string) => {
    switch (category) {
      case 'Spiritual':
        return 'radial-gradient(circle, rgba(255, 191, 0, 0.28) 0%, rgba(255, 120, 0, 0.08) 55%, transparent 70%)';
      case 'Art & Decor':
        return 'radial-gradient(circle, rgba(0, 240, 255, 0.24) 0%, rgba(0, 102, 255, 0.06) 55%, transparent 70%)';
      case 'Customized & Lamps':
        return 'radial-gradient(circle, rgba(139, 92, 246, 0.28) 0%, rgba(236, 72, 153, 0.08) 55%, transparent 70%)';
      default:
        return 'radial-gradient(circle, rgba(0, 240, 255, 0.2) 0%, transparent 70%)';
    }
  };

  const filteredItems = galleryItems.filter(item => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="portfolio" style={{ display: 'flex', flexDirection: 'column', gap: '4rem', overflow: 'hidden' }}>
      
      {/* Decorative Glow Spot */}
      <div className="glow-spot-purple" style={{ top: '25%', left: '15%', opacity: 0.15 }} />

      {/* Header */}
      <div style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto' }}>
        <span style={{ fontSize: '0.9rem', color: 'var(--accent-cyan)', letterSpacing: '0.15em', fontWeight: 600 }}>PORTFOLIO SHOWCASE</span>
        <h2 style={{ fontSize: '2.5rem', marginTop: '0.5rem', marginBottom: '1rem' }} className="text-gradient">
          Recent Fabrication Works
        </h2>
        <p>
          Inspect our custom printing models. High-resolution gallery demonstrating our detailed print qualities across PLA+, PETG, and composite materials.
        </p>
      </div>

      {/* Auto-Scrolling Infinite Product Ticker */}
      <div 
        style={{
          width: '100vw',
          position: 'relative',
          left: '50%',
          right: '50%',
          marginLeft: '-50vw',
          marginRight: '-50vw',
          overflow: 'hidden',
          padding: '1.5rem 0',
          cursor: 'pointer'
        }}
      >
        {/* Faded edges gradients */}
        <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: '15%', background: 'linear-gradient(90deg, #030307 10%, transparent 100%)', zIndex: 5, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '15%', background: 'linear-gradient(270deg, #030307 10%, transparent 100%)', zIndex: 5, pointerEvents: 'none' }} />

        {/* Scrolling row */}
        <div 
          className="portfolio-ticker"
          style={{
            display: 'flex',
            gap: '1.5rem',
            width: 'max-content'
          }}
        >
          {/* Double list for smooth loop */}
          {[...galleryItems, ...galleryItems].map((item, idx) => (
            <div
              key={idx}
              className="glass-panel ticker-card"
              onClick={() => {
                setSelectedImage(item);
                setIsGridModalOpen(true);
              }}
              style={{
                width: '240px',
                flexShrink: 0,
                borderRadius: '16px',
                padding: '1.25rem',
                border: '1px solid var(--border-light)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              {/* Image box with soft backglow */}
              <div 
                style={{
                  height: '165px',
                  backgroundColor: 'rgba(5, 5, 12, 0.4)',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  overflow: 'hidden',
                  border: '1px solid rgba(255,255,255,0.02)'
                }}
              >
                <div style={{ position: 'absolute', width: '90px', height: '90px', background: getGlowColor(item.category), filter: 'blur(10px)', borderRadius: '50%', opacity: 0.6 }} />
                <img 
                  src={`/assets/images/${item.image}`} 
                  alt={item.title} 
                  style={{
                    maxHeight: '85%',
                    maxWidth: '85%',
                    objectFit: 'contain',
                    position: 'relative',
                    zIndex: 2,
                    filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.55))'
                  }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--accent-purple)', fontWeight: 700, letterSpacing: '0.05em' }}>{item.category.toUpperCase()}</span>
                <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'white' }}>{item.title}</h4>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action button below ticker */}
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
        <button 
          onClick={() => setIsGridModalOpen(true)}
          className="btn-glow"
          style={{
            padding: '0.8rem 2.5rem',
            fontSize: '0.95rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem'
          }}
        >
          <Grid size={18} /> View Gallery
        </button>
      </div>

      {/* Grid Modal Pop-up (Displays all 18 images) */}
      {isGridModalOpen && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(5, 5, 12, 0.92)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem'
          }}
          onClick={() => {
            // Close grid modal if click is on background and no detail image is open
            if (!selectedImage) setIsGridModalOpen(false);
          }}
        >
          <div 
            className="glass-panel"
            style={{
              maxWidth: '1100px',
              width: '100%',
              height: '85vh',
              padding: '2.5rem',
              position: 'relative',
              boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
              border: '1px solid rgba(0, 240, 255, 0.25)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.5rem',
              overflow: 'hidden'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'white' }}>Recent Fabrication Gallery</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Browse through our completed high-quality 3D prints</p>
              </div>
              <button 
                onClick={() => setIsGridModalOpen(false)}
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid var(--border-light)',
                  borderRadius: '50%',
                  width: '38px',
                  height: '38px',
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
            </div>

            {/* Filtering & Search Row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
              {/* Category tabs */}
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    style={{
                      padding: '0.4rem 1rem',
                      borderRadius: '15px',
                      border: '1px solid',
                      borderColor: selectedCategory === cat ? 'var(--accent-cyan)' : 'var(--border-light)',
                      backgroundColor: selectedCategory === cat ? 'rgba(0, 240, 255, 0.05)' : 'transparent',
                      color: selectedCategory === cat ? 'var(--accent-cyan)' : 'var(--text-muted)',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'var(--transition-fast)'
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Search */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0.9rem', borderRadius: '15px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-light)', width: '250px' }}>
                <Search size={14} style={{ color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  placeholder="Search gallery..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ background: 'none', border: 'none', color: 'white', fontSize: '0.8rem', width: '100%' }}
                />
              </div>
            </div>

            {/* Grid Container */}
            <div style={{ flexGrow: 1, overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '1.5rem', paddingRight: '0.5rem' }}>
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedImage(item)}
                  className="glass-panel gallery-grid-card"
                  style={{
                    borderRadius: '12px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    border: '1px solid var(--border-light)',
                    padding: '1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem',
                    position: 'relative'
                  }}
                >
                  <div style={{ height: '140px', backgroundColor: 'rgba(5, 5, 12, 0.4)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', width: '80px', height: '80px', background: getGlowColor(item.category), filter: 'blur(8px)', borderRadius: '50%', opacity: 0.5 }} />
                    <img 
                      src={`/assets/images/${item.image}`} 
                      alt={item.title} 
                      style={{ maxHeight: '85%', maxWidth: '85%', objectFit: 'contain', position: 'relative', zIndex: 2, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))' }} 
                    />
                    
                    {/* Hover Inspect Overlay */}
                    <div className="inspect-overlay" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'opacity 0.25s' }}>
                      <div style={{ padding: '0.5rem', borderRadius: '50%', background: 'var(--accent-cyan)', color: 'black' }}>
                        <Eye size={16} />
                      </div>
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.6rem', color: 'var(--accent-purple)', fontWeight: 700 }}>{item.category.toUpperCase()}</span>
                    <h4 style={{ fontSize: '0.8rem', fontWeight: 600, color: 'white', marginTop: '0.1rem' }}>{item.title}</h4>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Detail Image Lightbox Modal Layer */}
      {selectedImage && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(5, 5, 12, 0.96)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            zIndex: 100000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem'
          }}
          onClick={() => setSelectedImage(null)}
        >
          <div 
            className="glass-panel"
            style={{
              maxWidth: '700px',
              width: '100%',
              padding: '2.5rem',
              position: 'relative',
              boxShadow: '0 25px 60px rgba(0,0,0,0.7)',
              border: '1px solid rgba(0, 240, 255, 0.3)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.5rem'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button 
              onClick={() => setSelectedImage(null)}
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
                cursor: 'pointer'
              }}
            >
              <X size={18} />
            </button>

            {/* High-res Image Wrapper with backglow */}
            <div 
              style={{ 
                height: '320px', 
                backgroundColor: 'rgba(5, 5, 12, 0.6)', 
                borderRadius: '12px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                border: '1px solid var(--border-light)',
                position: 'relative',
                overflow: 'hidden'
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
                  background: getGlowColor(selectedImage.category),
                  filter: 'blur(20px)',
                  zIndex: 1,
                  borderRadius: '50%',
                  pointerEvents: 'none',
                  opacity: 0.8
                }}
              />
              <img 
                src={`/assets/images/${selectedImage.image}`} 
                alt={selectedImage.title} 
                style={{ 
                  position: 'relative',
                  zIndex: 2,
                  maxHeight: '90%',
                  maxWidth: '90%',
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 10px 25px rgba(0,0,0,0.65)) drop-shadow(0 0 15px rgba(255,255,255,0.08))'
                }} 
              />
            </div>

            {/* Product description details */}
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--accent-purple)', fontWeight: 700, letterSpacing: '0.05em' }}>
                {selectedImage.category.toUpperCase()} PRINT DETAILS
              </span>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 700, margin: '0.2rem 0 0.5rem 0' }}>{selectedImage.title}</h3>
              <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '1rem' }}>
                {selectedImage.description}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
              <button 
                onClick={() => {
                  setSelectedImage(null);
                  setIsGridModalOpen(false);
                  const quoteSec = document.getElementById('estimation');
                  if (quoteSec) quoteSec.scrollIntoView({ behavior: 'smooth' });
                }}
                className="btn-glow" 
                style={{ flexGrow: 1, justifyContent: 'center' }}
              >
                Inquire For Custom Fabrication
              </button>
              <button 
                onClick={() => setSelectedImage(null)}
                className="btn-glow-outline"
                style={{ justifyContent: 'center' }}
              >
                Back to Gallery
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scroll Marquee Styles */}
      <style>{`
        @keyframes portfolioTickerScroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .portfolio-ticker {
          animation: portfolioTickerScroll 35s linear infinite;
        }
        .portfolio-ticker:hover {
          animation-play-state: paused;
        }
        .ticker-card {
          transition: border-color 0.3s ease, box-shadow 0.3s ease, transform 0.3s ease;
        }
        .ticker-card:hover {
          border-color: rgba(0, 240, 255, 0.25) !important;
          box-shadow: 0 10px 25px rgba(0, 240, 255, 0.08) !important;
          transform: scale(1.02);
        }
        .gallery-grid-card {
          transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
        }
        .gallery-grid-card:hover {
          transform: translateY(-4px);
          border-color: rgba(0, 240, 255, 0.25) !important;
          box-shadow: 0 8px 20px rgba(0, 240, 255, 0.06) !important;
        }
        .gallery-grid-card:hover .inspect-overlay {
          opacity: 1 !important;
        }
      `}</style>
    </section>
  );
};
