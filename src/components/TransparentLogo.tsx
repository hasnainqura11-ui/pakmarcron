import { useEffect, useState } from 'react';
import { BRAND_ASSETS } from '../data/companyData';

interface TransparentLogoProps {
  className?: string;
  variant?: 'onLight' | 'onDark';
  alt?: string;
}

const processedCache = new Map<string, string>();

/**
 * Processes the uploaded Pak Macron JPEG logo on an offscreen canvas to strip
 * its white background cleanly with edge feathering, producing a true transparent
 * PNG data URL for seamless placement on both light and dark surfaces.
 */
export function TransparentLogo({
  className = 'h-11 w-auto',
  variant = 'onLight',
  alt = 'Pak Macron Engineering Services Pvt. Ltd. Logo',
}: TransparentLogoProps) {
  const cacheKey = `${BRAND_ASSETS.logoPath}_${variant}`;
  const [src, setSrc] = useState<string>(() => processedCache.get(cacheKey) || BRAND_ASSETS.logoPath);

  useEffect(() => {
    const cached = processedCache.get(cacheKey);
    if (cached) {
      setSrc(cached);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = BRAND_ASSETS.logoPath;

    img.onload = () => {
      if (cancelled) return;
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 600;
        canvas.height = img.naturalHeight || 400;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          // Luminance & near-white detection
          const minChannel = Math.min(r, g, b);
          const maxChannel = Math.max(r, g, b);
          const saturation = maxChannel - minChannel;

          if (minChannel > 236 && saturation < 24) {
            // Pure white background -> 100% transparent
            data[i + 3] = 0;
          } else if (minChannel > 205 && saturation < 30) {
            // Soft anti-aliased edge feathering
            const alphaFactor = 1 - (minChannel - 205) / 31;
            data[i + 3] = Math.round(data[i + 3] * Math.max(0, Math.min(1, alphaFactor)));
          }

          // When rendered on dark backgrounds, brighten the deep cobalt blue pixels
          // into luminous ice-sky/electric cobalt while keeping golden sun rays untouched
          if (variant === 'onDark' && data[i + 3] > 20) {
            const isBlueDominant = b > r + 25 && b > g + 10;
            if (isBlueDominant) {
              data[i] = Math.min(255, Math.round(r * 0.4 + 135));
              data[i + 1] = Math.min(255, Math.round(g * 0.5 + 175));
              data[i + 2] = Math.min(255, Math.round(b * 0.6 + 150));
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        const dataUrl = canvas.toDataURL('image/png');
        processedCache.set(cacheKey, dataUrl);
        if (!cancelled) {
          setSrc(dataUrl);
        }
      } catch {
        // Fallback to raw asset if canvas tainted
      }
    };

    return () => {
      cancelled = true;
    };
  }, [cacheKey, variant]);

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={`object-contain select-none ${
        src === BRAND_ASSETS.logoPath && variant === 'onLight' ? 'mix-blend-multiply' : ''
      } ${className}`}
    />
  );
}
