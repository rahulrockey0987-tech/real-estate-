import { useState } from 'react';
import { Building2 } from 'lucide-react';
import { sanitizeSafeUrl } from '../lib/validation';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  loading = 'lazy',
  fallbackLabel,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeSafeUrl(src, '');

  if (failed || !safeSrc) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1B36] via-[#13294B] to-[#1D3A66] text-white/80 p-6 text-center ${className}`}
      >
        <Building2 className="w-8 h-8 text-[#CFA556] mb-3" aria-hidden="true" />
        <span className="font-display text-sm tracking-wide text-white/90">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
