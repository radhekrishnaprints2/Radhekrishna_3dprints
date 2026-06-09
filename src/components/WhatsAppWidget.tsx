import React, { useState } from 'react';

export const WhatsAppWidget: React.FC = () => {
  const [showTooltip, setShowTooltip] = useState(false);

  // Replace this phone number placeholder with the client's actual WhatsApp business number
  // Format: Country code + Number without '+' or spacing. E.g., '919876543210' for India.
  const whatsappNumber = "919492729809"; 
  const prefilledMessage = encodeURIComponent("Hey, I have a 3D model and would like a printing estimation.");
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${prefilledMessage}`;

  return (
    <div className="whatsapp-widget-container">
      {/* Interactive Chat Tooltip */}
      <div 
        style={{
          opacity: showTooltip ? 1 : 0,
          transform: showTooltip ? 'translateX(0)' : 'translateX(10px)',
          pointerEvents: 'none',
          transition: 'opacity 0.3s, transform 0.3s',
          backgroundColor: 'rgba(10, 10, 20, 0.9)',
          border: '1px solid var(--border-light)',
          backdropFilter: 'blur(8px)',
          color: 'white',
          padding: '0.5rem 0.9rem',
          borderRadius: '8px',
          fontSize: '0.8rem',
          fontWeight: 500,
          boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
          whiteSpace: 'nowrap',
          fontFamily: 'var(--font-headings)'
        }}
      >
        Chat with our Technicians
      </div>

      {/* Floating Badge Button */}
      <a 
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          backgroundColor: '#25D366', // WhatsApp Green
          boxShadow: '0 6px 20px rgba(37, 211, 102, 0.4), 0 0 10px rgba(37, 211, 102, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          cursor: 'pointer',
          transition: 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
        }}
        className="wa-floating-btn animate-bounce-custom"
      >
        <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.625 1.45 5.436 0 9.86-4.42 9.864-9.858.002-2.637-1.03-5.107-2.905-6.98C16.357 1.893 13.882.86 11.24.86c-5.438 0-9.87 4.421-9.875 9.86-.001 1.75.463 3.42 1.343 4.93L1.71 21.082l5.733-1.504z" />
          <path d="M16.71 13.79c-.27-.13-1.61-.79-1.86-.88-.25-.09-.43-.13-.62.14-.18.27-.72.88-.88 1.06-.16.18-.32.2-.59.07-.27-.13-1.15-.42-2.19-1.34-.8-.71-1.34-1.6-1.5-1.87-.16-.27-.02-.42.12-.55.12-.12.27-.32.4-.48.13-.16.18-.27.27-.45.09-.18.05-.34-.02-.48-.07-.14-.62-1.49-.85-2.04-.22-.53-.45-.45-.62-.46-.16-.01-.35-.01-.54-.01-.19 0-.5.07-.76.35-.26.28-1 .98-1 2.38 0 1.4 1.02 2.76 1.16 2.95.14.19 2 3.06 4.85 4.29.68.29 1.21.46 1.63.59.68.22 1.3.19 1.79.11.55-.08 1.61-.66 1.84-1.3.23-.63.23-1.18.16-1.3-.07-.12-.25-.19-.52-.32z" />
        </svg>
      </a>

      <style>{`
        .whatsapp-widget-container {
          position: fixed;
          bottom: 2rem;
          right: 2rem;
          z-index: 999;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          pointer-events: none;
        }
        .whatsapp-widget-container * {
          pointer-events: auto;
        }
        @media (max-width: 768px) {
          .whatsapp-widget-container {
            bottom: 4.5rem;
            right: 1.5rem;
          }
        }
        .wa-floating-btn:hover {
          transform: scale(1.1) rotate(5deg);
        }
        .wa-floating-btn:active {
          transform: scale(0.95);
        }
        .animate-bounce-custom {
          animation: bounceFloat 3.5s ease-in-out infinite;
        }
        @keyframes bounceFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
      `}</style>
    </div>
  );
};
