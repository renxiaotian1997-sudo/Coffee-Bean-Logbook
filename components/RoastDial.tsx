
import React, { useEffect, useRef, useState } from 'react';
import { getRoasts } from '../constants';
import { Language } from '../types';
import { t } from '../translations';

interface RoastDialProps {
  value: string;
  onChange: (value: string) => void;
  language: Language;
}

// Bean Icon: Filled with currentColor, White Stroke
const BeanIcon = ({ className, color, strokeWidth = '1.5px' }: { className?: string; color?: string; strokeWidth?: string }) => (
  <svg viewBox="0 0 24 24" className={className} style={{ color, fill: color, stroke: 'white', strokeWidth: strokeWidth }}>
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
  // Professional scales (Agtron) go roughly 95 (Light) down to 25 (Dark).
  // We map UI 0 -> Lightest, UI 100 -> Darkest.
  
  const getIndex = (roast: string) => {
    const idx = ROASTS.indexOf(roast);
    if (idx === -1) return 50; 
    // Map 5 items to steps: 10, 30, 50, 70, 90 to be safe within 0-100
    return (idx * 20) + 10;
  };

  const getRoastFromPos = (pos: number) => {
    const idx = Math.min(ROASTS.length - 1, Math.max(0, Math.floor(pos / 20)));
    return ROASTS[idx];
  };

  const currentPos = getIndex(value);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
      const scrollLeft = e.currentTarget.scrollLeft;
      // We use a spacer of 50vw.
      // ScrollLeft = 0 means we are at index 0.
      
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
    <div 
        className="w-full h-full flex flex-col items-center justify-center transition-colors duration-500 ease-out"
        style={{ backgroundColor: backgroundColor }}
    >
      <div className="text-center mb-8">
        <div className="text-xs font-bold tracking-widest uppercase opacity-70 text-white">{translations.roast}</div>
        <div className="text-4xl font-black mt-2 text-white drop-shadow-md">
            {value}
        </div>
      </div>

      <div className="relative w-full h-48 overflow-hidden">
        {/* Center Alignment Guides - Subtle */}
        <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-white/10 z-0 transform -translate-x-1/2 pointer-events-none"></div>
        <div className="absolute left-1/2 top-8 w-6 h-6 border-2 border-white/20 rounded-full z-20 transform -translate-x-1/2 pointer-events-none"></div>

        {/* Scrollable Ruler */}
        <div 
            ref={containerRef}
            onScroll={handleScroll}
            className="w-full h-full overflow-x-scroll no-scrollbar flex items-center"
            style={{ scrollSnapType: 'x mandatory' }}
        >
            {/* Spacer for start (Centers 0) */}
            <div className="flex-shrink-0 w-[50vw]"></div>
            
            {/* Ticks and Values */}
            <div className="flex h-full items-center relative pt-10">
                {Array.from({ length: 101 }).map((_, i) => {
                    const isMain = i % 20 === 10; // Center of segments
                    const isSub = i % 10 === 0;
                    const beanColor = getRoastColor(i / 100);
                    const isSelected = i === currentPos;

                    return (
                    <div key={i} className="relative flex flex-col items-center justify-start w-[10px] flex-shrink-0 h-32 snap-center">
                        {/* Bean Icon at key points */}
                        {isMain && (
                            <div 
                                className={`absolute -top-4 z-10 transition-all duration-500 ease-out ${
                                    isSelected 
                                    ? 'transform scale-150 drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]' 
                                    : 'transform scale-125 opacity-70'
                                }`}
                            >
                                <BeanIcon 
                                    className="w-8 h-8 drop-shadow-sm" 
                                    color={beanColor} 
                                    strokeWidth={isSelected ? '2px' : '1.5px'}
                                />
                            </div>
                        )}
                        
                        {/* Numeric Labels */}
                        {i % 10 === 0 && (
                            <div className={`absolute top-24 text-[10px] font-mono font-bold transition-all duration-300 ${isSelected ? 'text-white scale-125 drop-shadow-md' : 'text-white/50'}`}>
                                {95 - Math.round((i/100)*70)} 
                            </div>
                        )}

                        {/* Tick Lines */}
                        <div 
                            className={`rounded-full mt-8 transition-all duration-300 ${
                                isSelected ? 'w-[4px] h-16 bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)]' :
                                isMain ? 'w-[2px] h-12 bg-white/80' : 
                                isSub ? 'w-[2px] h-8 bg-white/40' : 'w-[1px] h-4 bg-white/20'
                            }`}
                        ></div>
                    </div>
                )})}
            </div>

            {/* Spacer for end */}
            <div className="flex-shrink-0 w-[50vw]"></div>
        </div>
      </div>
      
      <div className="flex justify-between w-full max-w-[300px] text-[10px] font-bold uppercase tracking-wider mt-4 text-white/60">
        <span className="flex items-center gap-1"><BeanIcon className="w-3 h-3" color="#e1be82"/> {translations.light}</span>
        <span className="flex items-center gap-1">{translations.dark} <BeanIcon className="w-3 h-3" color="#321e19"/></span>
      </div>
    </div>
  );
};
