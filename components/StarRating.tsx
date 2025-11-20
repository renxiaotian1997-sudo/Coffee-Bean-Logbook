
import React, { useState } from 'react';

interface StarRatingProps {
  rating: number;
  onRate: (rating: number) => void;
  interactive?: boolean;
  size?: 'sm' | 'lg';
}

export const StarRating: React.FC<StarRatingProps> = ({ rating, onRate, interactive = false, size = 'lg' }) => {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const handleMouseMove = (e: React.MouseEvent, index: number) => {
    if (!interactive) return;
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - left) / width;
    setHoverRating(index + (percent > 0.5 ? 1 : 0.5));
  };

  const handleClick = () => {
    if (interactive && hoverRating !== null) {
      onRate(hoverRating);
    }
  };

  const displayRating = hoverRating ?? rating;
  const starSize = size === 'lg' ? 'w-10 h-10' : 'w-4 h-4';

  return (
    <div className="flex items-center gap-1" onMouseLeave={() => setHoverRating(null)}>
      {[0, 1, 2, 3, 4].map((index) => {
        const filled = displayRating > index;
        const half = displayRating > index && displayRating < index + 1;
        
        return (
          <div 
            key={index}
            className={`relative ${starSize} ${interactive ? 'cursor-pointer' : ''}`}
            onMouseMove={(e) => handleMouseMove(e, index)}
            onClick={handleClick}
          >
            {/* Background Star (Empty) */}
            <svg className={`absolute inset-0 w-full h-full text-gray-300`} fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            
            {/* Half Star */}
            {half && (
                <div className="absolute inset-0 overflow-hidden w-1/2">
                     <svg className={`w-full h-full text-yellow-400`} fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                </div>
            )}
            
            {/* Full Star */}
            {filled && !half && (
                 <svg className={`relative z-10 w-full h-full text-yellow-400`} fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};
