import React, { useState, useEffect } from 'react';
import { Film } from 'lucide-react';

interface CinemaImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const CinemaImage: React.FC<CinemaImageProps> = ({ src, alt, className = '' }) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div
        className={`w-full h-full bg-[#F4F4F4] flex flex-col items-center justify-center p-6 text-center select-none ${className}`}
      >
        <Film className="w-7 h-7 text-zinc-400 mb-2" strokeWidth={1.25} />
        <span className="text-xs text-zinc-600 font-medium tracking-wide">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
