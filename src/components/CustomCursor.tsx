import React, { useEffect, useRef } from 'react';

export const CustomCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;
    let isHovered = false;
    let isHidden = true;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      if (isHidden) {
        isHidden = false;
        dot.style.opacity = '1';
        ring.style.opacity = '1';
      }

      // Update center dot position instantly for zero-latency feedback
      dot.style.transform = `translate(-50%, -50%) translate3d(${mouseX}px, ${mouseY}px, 0)`;
    };

    const handleMouseLeave = () => {
      isHidden = true;
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    };

    const handleMouseEnter = () => {
      isHidden = false;
      dot.style.opacity = '1';
      ring.style.opacity = '1';
    };

    let animationFrameId: number;
    
    // Smooth lerped trailing for the outer ring
    const updateRingPosition = () => {
      const speed = isHovered ? 0.2 : 0.15;
      ringX += (mouseX - ringX) * speed;
      ringY += (mouseY - ringY) * speed;

      ring.style.transform = `translate(-50%, -50%) translate3d(${ringX}px, ${ringY}px, 0)`;
      animationFrameId = requestAnimationFrame(updateRingPosition);
    };

    animationFrameId = requestAnimationFrame(updateRingPosition);

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'A' || 
        target.tagName === 'BUTTON' || 
        target.closest('a') || 
        target.closest('button') ||
        target.closest('.interactive-card') ||
        target.classList.contains('clickable')
      ) {
        isHovered = true;
        dot.style.width = '8px';
        dot.style.height = '8px';
        ring.style.width = '36px';
        ring.style.height = '36px';
        ring.style.backgroundColor = 'rgba(0, 240, 255, 0.05)';
        ring.style.boxShadow = '0 0 10px rgba(0, 240, 255, 0.4)';
      } else {
        isHovered = false;
        dot.style.width = '5px';
        dot.style.height = '5px';
        ring.style.width = '20px';
        ring.style.height = '20px';
        ring.style.backgroundColor = 'transparent';
        ring.style.boxShadow = 'none';
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);
    window.addEventListener('mouseover', handleMouseOver);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      window.removeEventListener('mouseover', handleMouseOver);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div 
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 99999
      }}
    >
      {/* Outer instant glow ring */}
      <div 
        ref={ringRef}
        style={{
          width: '20px',
          height: '20px',
          border: '1.5px solid var(--accent-cyan)',
          borderRadius: '50%',
          position: 'absolute',
          left: 0,
          top: 0,
          opacity: 0,
          pointerEvents: 'none',
          transition: 'width 0.25s ease, height 0.25s ease, background-color 0.25s, box-shadow 0.25s'
        }}
      />
      {/* Center instant precision dot */}
      <div 
        ref={dotRef}
        style={{
          width: '5px',
          height: '5px',
          backgroundColor: 'var(--accent-cyan)',
          borderRadius: '50%',
          position: 'absolute',
          left: 0,
          top: 0,
          opacity: 0,
          pointerEvents: 'none',
          transition: 'width 0.2s ease, height 0.2s ease'
        }}
      />
    </div>
  );
};
