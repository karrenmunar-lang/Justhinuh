import { useEffect, useState } from 'react';

interface ArtDecoTitleLogoProps {
  src: string;
  alt: string;
  className?: string;
}

const processedCache = new Map<string, string>();

function stripDarkPlumBackground(img: HTMLImageElement): string {
  // Crop out the ~8% gray screenshot sidebars (left ~88px, right ~992px on 1080x510)
  const cropX = Math.round(img.naturalWidth * 0.085);
  const cropW = Math.round(img.naturalWidth * 0.83);
  const cropH = img.naturalHeight;

  const canvas = document.createElement('canvas');
  canvas.width = cropW;
  canvas.height = cropH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return img.src;
  }

  ctx.drawImage(img, cropX, 0, cropW, cropH, 0, 0, cropW, cropH);
  const imageData = ctx.getImageData(0, 0, cropW, cropH);
  const data = imageData.data;

  // Measured dark plum background RGB: [46, 31, 49]
  const bgR = 46;
  const bgG = 31;
  const bgB = 49;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // Gold letters have strong warm red/green dominance over blue
    const goldScore = (r - b) * 0.7 + (g - b) * 0.3;
    const t = Math.max(0, Math.min(1, (goldScore - 14) / 74));

    if (t <= 0) {
      data[i + 3] = 0;
    } else {
      const inv = Math.max(0.28, t);
      data[i] = Math.min(255, Math.max(0, Math.round((r - bgR * (1 - inv)) / inv)));
      data[i + 1] = Math.min(255, Math.max(0, Math.round((g - bgG * (1 - inv)) / inv)));
      data[i + 2] = Math.min(255, Math.max(0, Math.round((b - bgB * (1 - inv)) / inv)));
      data[i + 3] = Math.round(t * 255);
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

export function ArtDecoTitleLogo({ src, alt, className = '' }: ArtDecoTitleLogoProps) {
  const [transparentSrc, setTransparentSrc] = useState<string | null>(
    () => processedCache.get(src) ?? null
  );

  useEffect(() => {
    const cached = processedCache.get(src);
    if (cached) {
      setTransparentSrc(cached);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        const result = stripDarkPlumBackground(img);
        processedCache.set(src, result);
        setTransparentSrc(result);
      } catch {
        setTransparentSrc(src);
      }
    };
    img.onerror = () => {
      if (!cancelled) {
        setTransparentSrc(src);
      }
    };
    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [src]);

  if (!transparentSrc) {
    return (
      <span
        aria-label={alt}
        className={`inline-block aspect-[1.77/1] ${className}`}
      />
    );
  }

  return (
    <img
      src={transparentSrc}
      alt={alt}
      className={`object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] ${className}`}
    />
  );
}
