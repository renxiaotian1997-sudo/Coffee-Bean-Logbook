import React, { useEffect, useRef, useState } from 'react';

interface WheelPickerProps {
  items: string[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  allowCustom?: boolean;
}

export const WheelPicker: React.FC<WheelPickerProps> = ({ items, value, onChange, label, allowCustom }) => {
  const scrollRef = useRef<HTMLUListElement>(null);
  const [customInput, setCustomInput] = useState("");
  const [isCustom, setIsCustom] = useState(false);
  const ITEM_HEIGHT = 48; // Height of each item in px

  // Sync scroll position with value prop
  useEffect(() => {
    if (scrollRef.current) {
      const index = items.indexOf(value);
      if (index !== -1) {
        scrollRef.current.scrollTop = index * ITEM_HEIGHT;
        setIsCustom(false);
      } else if (value && allowCustom) {
        // Custom value case
        setIsCustom(true);
        setCustomInput(value);
        // Scroll to end
        scrollRef.current.scrollTop = items.length * ITEM_HEIGHT;
      }
    }
  }, [value, items, allowCustom]);

  const handleScroll = (e: React.UIEvent<HTMLUListElement>) => {
    const scrollTop = e.currentTarget.scrollTop;
    const index = Math.round(scrollTop / ITEM_HEIGHT);
    
    if (index < items.length) {
      const newValue = items[index];
      if (newValue !== value) {
        onChange(newValue);
        setIsCustom(false);
      }
    } else if (allowCustom) {
      if (!isCustom) {
        setIsCustom(true);
        onChange(customInput);
      }
    }
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomInput(e.target.value);
    onChange(e.target.value);
  };

  return (
    <div className="relative flex flex-col items-center w-full max-w-[300px]">
      {label && <div className="mb-4 text-sm font-bold text-coffee-400 uppercase tracking-widest">{label}</div>}
      
      <div className="relative w-full h-[240px] overflow-hidden bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
        
        {/* Selection Overlay/Lens */}
        <div className="absolute top-1/2 left-0 right-0 h-[48px] -mt-[24px] bg-coffee-800/10 border-y border-coffee-800/20 pointer-events-none z-10"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-coffee-50/90 via-transparent to-coffee-50/90 pointer-events-none z-10"></div>

        <ul 
          ref={scrollRef}
          onScroll={handleScroll}
          className="w-full h-full overflow-y-scroll scroll-smooth snap-y snap-mandatory no-scrollbar py-[96px]" // py = (container_height - item_height) / 2
          style={{ scrollSnapType: 'y mandatory' }}
        >
          {items.map((item) => (
            <li 
              key={item} 
              className={`h-[48px] flex items-center justify-center text-lg transition-all duration-200 snap-center cursor-pointer ${item === value ? 'font-bold text-coffee-900 scale-110' : 'text-coffee-400 scale-90'}`}
              onClick={() => {
                if (scrollRef.current) {
                    const idx = items.indexOf(item);
                    scrollRef.current.scrollTo({ top: idx * ITEM_HEIGHT, behavior: 'smooth' });
                }
              }}
            >
              {item}
            </li>
          ))}
          
          {allowCustom && (
             <li className={`h-[48px] flex items-center justify-center text-lg snap-center transition-all duration-200 ${isCustom ? 'font-bold text-coffee-900 scale-110' : 'text-coffee-400 scale-90'}`}>
               Custom / Other
             </li>
          )}
        </ul>
      </div>

      {/* Custom Input appears below if selected */}
      <div className={`mt-4 w-full transition-all duration-300 ${isCustom ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}>
        <input
            type="text"
            value={customInput}
            onChange={handleCustomChange}
            placeholder="Type custom value..."
            className="w-full text-center bg-transparent border-b-2 border-coffee-500 py-2 text-coffee-900 font-medium focus:outline-none focus:border-crema placeholder-coffee-300"
        />
      </div>
    </div>
  );
};
