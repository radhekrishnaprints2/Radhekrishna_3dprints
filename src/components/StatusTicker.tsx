import React from 'react';

export const StatusTicker: React.FC = () => {
  const tickerItems = [
    "SYSTEM STATUS: ONLINE",
    "RADHE KRISHNA HYDERABAD HUB: ACTIVE",
    "ACTIVE PRINTERS: 18/20",
    "FDM CAPABILITY: 100 MICRONS",
    "SLA PRECISION: 25 MICRONS",
    "POST-PROCESSING CHAMBERS: IN OPERATION",
    "COURIER SHIPMENT SCHEDULE: COMPLYING",
    "RAW FILAMENT STOCK: 94%",
    "CURRENT EST. QUEUE TIME: 1.8 HOURS",
    "FABRICATION QUALITY METRICS: AEROSPACE STABLE",
    "SYSTEM ERROR VALUE: <0.01%"
  ];

  // Duplicate items for a seamless, glitch-free loop
  const scrollList = [...tickerItems, ...tickerItems];

  return (
    <div 
      style={{
        width: '100%',
        backgroundColor: 'rgba(5, 5, 12, 0.45)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderTop: '1px solid var(--border-light)',
        borderBottom: '1px solid var(--border-light)',
        padding: '0.75rem 0',
        overflow: 'hidden',
        position: 'relative',
        zIndex: 5,
        display: 'flex',
        alignItems: 'center'
      }}
    >
      <div 
        style={{
          display: 'flex',
          whiteSpace: 'nowrap',
          width: 'max-content',
          animation: 'tickerScroll 35s linear infinite'
        }}
      >
        {scrollList.map((item, idx) => (
          <div 
            key={idx} 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.75rem',
              marginRight: '3rem',
              fontFamily: 'monospace',
              fontSize: '0.8rem',
              letterSpacing: '0.15em',
              fontWeight: 500
            }}
          >
            <span 
              style={{ 
                width: '6px', 
                height: '6px', 
                backgroundColor: 'var(--accent-cyan)', 
                borderRadius: '50%',
                display: 'inline-block',
                boxShadow: '0 0 8px var(--accent-cyan)'
              }} 
            />
            <span style={{ color: 'var(--text-main)' }}>{item.split(":")[0]}:</span>
            <span style={{ color: 'var(--accent-cyan)', textShadow: '0 0 6px rgba(0, 240, 255, 0.3)' }}>
              {item.split(":")[1]}
            </span>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes tickerScroll {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
      `}</style>
    </div>
  );
};
