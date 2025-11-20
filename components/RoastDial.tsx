
import React, { useEffect, useRef, useState } from 'react';
import { getRoasts } from '../constants';
import { Language } from '../types';
import { t } from '../translations';

interface RoastDialProps {
  value: string;
  onChange: (value: string) => void;
  language: Language;
}

const BeanIcon = ({ className, color, strokeWidth = '1.5px', glow = false }: { className?: string; color?: string; strokeWidth?: string, glow?: boolean }) => (
  <svg viewBox="0 0 24 24" className={className} style={{ 
      color, 
      fill: color, 
      stroke: 'white', 
      strokeWidth: strokeWidth,
      filter: glow ? 'drop-shadow(0 0 6px rgba(255, 255, 255, 0.9))' : 'none',
      transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)'
  }}>
    <path d="M12,2C7.5,2 4,6.5 4,12C4,17.5 7.5,21 12,21C17.5,21 20,16.5 20,12C20,6.5 17.5,2 12,2M12,4C15.5,4 18,7 18,11C18,15 15.5,19 12,19C9,19 6,15 6,11C6,7 9,4 12,4M12.5,6C11.5,6 11,7 11,9C11,11.5 13,13 13,15C13,16.5 12,17 11.5,17.5C13.5,17.5 15,16 15,13.5C15,11 14,9.5 13.5,8.5C13,7.5 13,6.5 12.5,6Z" />
  </svg>
);

// Helper to interpolate color
const getRoastColor = (percentage: number) => {
    const startColor = { r: 225, g: 190, b: 130 }; // Light Yellow/Tan
    const endColor = { r: 50, g: 30, b: 25 };    // Dark Brown
    
    const p = Math.min(1, Math.max(0, percentage));
    
    const r = Math.round(startColor.r + (endColor.r - startColor.r) * p);
    const g = Math.round(startColor.g + (endColor.g - startColor.g) * p);
    const b = Math.round(startColor.b + (endColor.b - startColor.b) * p);
    
    return `rgb(${r}, ${g}, ${b})`;
};

export const RoastDial: React.FC<RoastDialProps> = ({ value, onChange, language }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [backgroundColor, setBackgroundColor] = useState("rgb(139, 69, 19)"); // Default brown
  const ROASTS = getRoasts(language);
  const translations = t(language);

  // Scale mapping: 0 to 100 UI units.
  const getIndex = (roast: string) => {
    const idx = ROASTS.indexOf(roast);
    if (idx === -1) return 50; 
    return (idx * 20) + 10;
  };

  const getRoastFromPos = (pos: number) => {
    const idx = Math.min(ROASTS.length - 1, Math.max(0, Math.floor(pos / 20)));
    return ROASTS[idx];
  };

  const currentPos = getIndex(value);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
      const scrollLeft = e.currentTarget.scrollLeft;
      const unitWidth = 10; // Pixels per unit
      const rawPos = scrollLeft / unitWidth;
      
      const normalized = Math.max(0, Math.min(100, rawPos));
      
      // Update background based on position
      setBackgroundColor(getRoastColor(normalized / 100));

      const newRoast = getRoastFromPos(normalized);
      if (newRoast !== value) {
          onChange(newRoast);
      }
  };

  useEffect(() => {
      if (containerRef.current) {
          const unitWidth = 10;
          containerRef.current.scrollTo({ left: currentPos * unitWidth, behavior: 'smooth' });
          setBackgroundColor(getRoastColor(currentPos / 100));
      }
  }, []); // Initial load

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center">
      {/* Background Layer: Fixed to cover viewport to solve "color separation" issue */}
      <div 
          className="fixed inset-0 -z-10 transition-colors duration-700 ease-out"
          style={{ backgroundColor: backgroundColor }}
      >
           {/* Overlay Gradient for Depth */}
           <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-black/40 mix-blend-overlay"></div>
      </div>

      <div className="text-center mb-12 animate-fade-in relative z-10">
        <div className="text-xs font-bold tracking-[0.2em] uppercase text-white/80 mb-2">{translations.roast}</div>
        <div className="text-5xl font-black text-white drop-shadow-lg tracking-tight transition-all duration-300 transform scale-100">
            {value}
        </div>
      </div>

      <div className="relative w-full h-56 overflow-visible z-10">
        {/* Center Indicator Line (Subtle) */}
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-white/30 to-transparent z-0 transform -translate-x-1/2 pointer-events-none"></div>
        
        {/* Selected Focus Circle */}
        <div className="absolute left-1/2 top-6 w-16 h-16 border-2 border-white rounded-full z-20 transform -translate-x-1/2 pointer-events-none shadow-[0_0_20px_rgba(255,255,255,0.3)] opacity-100 transition-all duration-300"></div>

        {/* Scrollable Ruler */}
        <div 
            ref={containerRef}
            onScroll={handleScroll}
            className="w-full h-full overflow-x-scroll no-scrollbar flex items-center py-10"
            style={{ scrollSnapType: 'x mandatory' }}
        >
            {/* Spacer for start (Centers 0) */}
            <div className="flex-shrink-0 w-[50vw]"></div>
            
            {/* Ticks and Values */}
            <div className="flex h-full items-center relative">
                {Array.from({ length: 101 }).map((_, i) => {
                    const isMain = i % 20 === 10; // Center of segments
                    const isSub = i % 10 === 0;
                    const beanColor = getRoastColor(i / 100);
                    const isSelected = i === currentPos;

                    return (
                    <div key={i} className="relative flex flex-col items-center justify-center w-[10px] flex-shrink-0 h-40 snap-center group">
                        {/* Bean Icon at key points */}
                        {isMain && (
                            <div 
                                className={`absolute -top-8 transition-all duration-500 cubic-bezier(0.34, 1.56, 0.64, 1) ${
                                    isSelected 
                                    ? 'scale-[1.8] z-30 -translate-y-2' 
                                    : 'scale-100 opacity-60 grayscale-[0.3]'
                                }`}
                            >
                                <BeanIcon 
                                    className="w-8 h-8" 
                                    color={beanColor} 
                                    strokeWidth={isSelected ? '2.5px' : '1.5px'}
                                    glow={isSelected}
                                />
                            </div>
                        )}
                        
                        {/* Numeric Labels */}
                        {i % 10 === 0 && (
                            <div className={`absolute top-28 text-[10px] font-mono font-bold transition-all duration-300 ${
                                isSelected 
                                ? 'text-white scale-125 opacity-100 translate-y-1' 
                                : 'text-white/40 scale-90'
                            }`}>
                                {95 - Math.round((i/100)*70)} 
                            </div>
                        )}

                        {/* Tick Lines */}
                        <div 
                            className={`rounded-full transition-all duration-300 ${
                                isSelected 
                                    ? 'w-[4px] h-16 bg-white shadow-[0_0_15px_rgba(255,255,255,1)] scale-y-110' 
                                    : isMain 
                                        ? 'w-[2px] h-10 bg-white/60' 
                                        : isSub 
                                            ? 'w-[1.5px] h-6 bg-white/30' 
                                            : 'w-[1px] h-3 bg-white/10'
                            }`}
                        ></div>
                    </div>
                )})}
            </div>

            {/* Spacer for end */}
            <div className="flex-shrink-0 w-[50vw]"></div>
        </div>
      </div>
      
      <div className="flex justify-between w-full max-w-xs text-[10px] font-bold uppercase tracking-wider mt-8 text-white/50 px-8 relative z-10">
        <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-[#e1be82] shadow-[0_0_5px_#e1be82]"></div> {translations.light}</span>
        <span className="flex items-center gap-2">{translations.dark} <div className="w-2 h-2 rounded-full bg-[#321e19] shadow-[0_0_5px_#321e19]"></div></span>
      </div>
    </div>
  );
};
