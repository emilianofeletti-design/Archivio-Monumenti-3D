import React, { useEffect, useState } from 'react';
import { resolveAssetUrl } from '../utils/assetUrl';

export type AtlasCropRect = [number, number, number, number];

interface CachedCropEntry {
  url: string;
  aspect: number;
}

const cropCache = new Map<string, CachedCropEntry>();
const pendingCrops = new Map<string, Promise<CachedCropEntry>>();

function cropImageToDataUrl(
  resolvedUrl: string,
  cropRect: AtlasCropRect
): Promise<CachedCropEntry> {
  const key = `${resolvedUrl}|${cropRect.join(',')}`;
  const existing = cropCache.get(key);
  if (existing) return Promise.resolve(existing);

  const pending = pendingCrops.get(key);
  if (pending) return pending;

  const promise = new Promise<CachedCropEntry>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';

    img.onload = () => {
      try {
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;
        if (iw <= 0 || ih <= 0) {
          reject(new Error('Invalid natural image dimensions'));
          return;
        }

        const [nx, ny, nw, nh] = cropRect;
        const sx = Math.max(0, Math.min(iw - 1, Math.round(nx * iw)));
        const sy = Math.max(0, Math.min(ih - 1, Math.round(ny * ih)));
        const sw = Math.max(1, Math.min(iw - sx, Math.round(nw * iw)));
        const sh = Math.max(1, Math.min(ih - sy, Math.round(nh * ih)));

        const maxDim = 1024;
        const scale = Math.min(1, maxDim / Math.max(sw, sh));
        const dw = Math.max(1, Math.round(sw * scale));
        const dh = Math.max(1, Math.round(sh * scale));

        const canvas = document.createElement('canvas');
        canvas.width = dw;
        canvas.height = dh;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 2D context unavailable'));
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
        const entry: CachedCropEntry = { url: dataUrl, aspect: dw / dh };
        cropCache.set(key, entry);
        resolve(entry);
      } catch (err) {
        reject(err);
      } finally {
        pendingCrops.delete(key);
      }
    };

    img.onerror = () => {
      pendingCrops.delete(key);
      reject(new Error(`Failed to load image for crop: ${resolvedUrl}`));
    };

    img.src = resolvedUrl;
  });

  pendingCrops.set(key, promise);
  return promise;
}

export interface CroppedAtlasImageProps {
  src: string;
  alt: string;
  cropRect?: AtlasCropRect;
  className?: string;
  onError?: () => void;
}

export const CroppedAtlasImage: React.FC<CroppedAtlasImageProps> = ({
  src,
  alt,
  cropRect,
  className = 'w-full h-full object-cover',
  onError,
}) => {
  const resolvedUrl = resolveAssetUrl(src);
  const cacheKey = cropRect ? `${resolvedUrl}|${cropRect.join(',')}` : null;
  const cached = cacheKey ? cropCache.get(cacheKey) ?? null : null;

  const [cropped, setCropped] = useState<CachedCropEntry | null>(cached);

  useEffect(() => {
    if (!cropRect || !cacheKey) {
      setCropped(null);
      return;
    }

    const hit = cropCache.get(cacheKey);
    if (hit) {
      setCropped(hit);
      return;
    }

    let cancelled = false;
    setCropped(null);

    cropImageToDataUrl(resolvedUrl, cropRect)
      .then((entry) => {
        if (!cancelled) setCropped(entry);
      })
      .catch(() => {
        if (!cancelled && onError) onError();
      });

    return () => {
      cancelled = true;
    };
  }, [resolvedUrl, cacheKey]);

  if (!cropRect) {
    return (
      <img
        src={resolvedUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={onError}
        className={className}
      />
    );
  }

  if (!cropped) {
    return <div aria-label={alt} className="w-full h-full bg-[#121722] animate-pulse" />;
  }

  let effectiveClassName = className;
  if (cropped.aspect < 0.72 || cropped.aspect > 2.45) {
    effectiveClassName = `${className.replace(/\bobject-cover\b/g, 'object-contain')} bg-[#0e131e]`;
  } else if (cropped.aspect < 0.95) {
    effectiveClassName = `${className} object-top`;
  }

  return (
    <img
      src={cropped.url}
      alt={alt}
      onError={onError}
      className={effectiveClassName}
    />
  );
};
