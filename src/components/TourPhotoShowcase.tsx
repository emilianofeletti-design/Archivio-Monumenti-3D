import React, { useEffect, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, Maximize2, Minimize2, X } from 'lucide-react';
import { GUIDED_TOUR_STOPS, type TourGalleryPhoto, type TourStop } from '../data/guidedTour';
import type { TourStatus } from '../scene/types';
import { CroppedAtlasImage } from './CroppedAtlasImage';

interface TourPhotoShowcaseProps {
  tourStatus: TourStatus;
  variant: 'desktop' | 'mobile';
  tourStops?: TourStop[];
}

export const TourPhotoShowcase: React.FC<TourPhotoShowcaseProps> = ({
  tourStatus,
  variant,
  tourStops = GUIDED_TOUR_STOPS,
}) => {
  const [dismissedForStop, setDismissedForStop] = useState<number | null>(null);
  const [manualPhotoIdx, setManualPhotoIdx] = useState<number | null>(null);
  const [enlarged, setEnlarged] = useState(false);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  const stop = tourStops[tourStatus.stopIndex] ?? tourStops[0];
  const gallery: TourGalleryPhoto[] = stop.gallery ?? [];

  // Reset manual photo override & enlargement when advancing to another stop or leaving dwelling
  useEffect(() => {
    setManualPhotoIdx(null);
    setEnlarged(false);
  }, [tourStatus.stopIndex]);

  useEffect(() => {
    if (tourStatus.stage === 'traveling' || !tourStatus.active) {
      setDismissedForStop(null);
      setManualPhotoIdx(null);
      setEnlarged(false);
    }
  }, [tourStatus.stage, tourStatus.active]);

  const shouldAutoShow =
    tourStatus.active &&
    tourStatus.playing &&
    tourStatus.stage === 'dwelling' &&
    gallery.length > 0;

  if (!shouldAutoShow) return null;

  const isDismissed = dismissedForStop === tourStatus.stopIndex;

  // Automatically cycle through all photos of the stop across the dwell duration
  const autoIdx = Math.min(
    gallery.length - 1,
    Math.floor(Math.min(0.999, Math.max(0, tourStatus.progress)) * gallery.length)
  );
  const activePhotoIdx =
    manualPhotoIdx !== null ? ((manualPhotoIdx % gallery.length) + gallery.length) % gallery.length : autoIdx;
  const activePhoto = gallery[activePhotoIdx] ?? gallery[0];

  const handleStepPhoto = (delta: number) => {
    const next = (activePhotoIdx + delta + gallery.length) % gallery.length;
    setManualPhotoIdx(next);
  };

  if (isDismissed) {
    return (
      <button
        type="button"
        onClick={() => setDismissedForStop(null)}
        className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d111a]/92 border border-[#e4c686]/40 text-xs font-medium text-[#f5dfb0] hover:bg-[#1a2234] shadow-xl cursor-pointer"
      >
        <Camera className="w-3.5 h-3.5 text-[#e4c686]" />
        <span>Riapri foto tappa ({gallery.length})</span>
      </button>
    );
  }

  if (variant === 'mobile') {
    return (
      <div
        aria-label="Galleria fotografica automatica del tour"
        className="pointer-events-auto w-full bg-[#0d111a]/92 backdrop-blur-md border border-[#e4c686]/38 rounded-xl shadow-2xl overflow-hidden transition-all duration-300"
      >
        {enlarged ? (
          <div className="p-2.5 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-semibold text-[#f3d89b] truncate">
                {activePhoto.title} ({activePhotoIdx + 1}/{gallery.length})
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setEnlarged(false)}
                  aria-label="Riduci foto"
                  className="p-1 rounded-md bg-[#161c2a] border border-white/12 text-[#e8cf97]"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDismissedForStop(tourStatus.stopIndex)}
                  aria-label="Chiudi foto"
                  className="p-1 rounded-md bg-[#161c2a] border border-white/12 text-[#ded6c7]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="relative aspect-[16/10] w-full rounded-lg overflow-hidden border border-[#e4c686]/25 bg-[#151b28]">
              {!failedUrls[activePhoto.url] && (
                <CroppedAtlasImage
                  src={activePhoto.url}
                  alt={activePhoto.alt}
                  cropRect={activePhoto.cropRect}
                  onError={() => setFailedUrls((prev) => ({ ...prev, [activePhoto.url]: true }))}
                  className="w-full h-full object-cover"
                />
              )}
              {gallery.length > 1 && (
                <div className="absolute inset-x-2 bottom-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => handleStepPhoto(-1)}
                    aria-label="Foto precedente"
                    className="p-1.5 rounded-lg bg-[#0d111a]/85 border border-[#e4c686]/40 text-[#f2d594]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepPhoto(1)}
                    aria-label="Foto successiva"
                    className="p-1.5 rounded-lg bg-[#0d111a]/85 border border-[#e4c686]/40 text-[#f2d594]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
            <p className="text-[11px] text-[#ded6c7] leading-snug">{activePhoto.caption}</p>
          </div>
        ) : (
          <div className="p-2 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setEnlarged(true)}
              className="relative w-24 h-16 rounded-lg overflow-hidden border border-[#e4c686]/35 bg-[#151b28] shrink-0"
              aria-label="Ingrandisci foto del tour"
            >
              {!failedUrls[activePhoto.url] && (
                <CroppedAtlasImage
                  src={activePhoto.url}
                  alt={activePhoto.alt}
                  cropRect={activePhoto.cropRect}
                  onError={() => setFailedUrls((prev) => ({ ...prev, [activePhoto.url]: true }))}
                  className="w-full h-full object-cover"
                />
              )}
              <span className="absolute bottom-0.5 right-0.5 px-1 py-0.5 rounded bg-black/75 text-[9px] font-mono text-[#f5e7c8]">
                {activePhotoIdx + 1}/{gallery.length}
              </span>
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] uppercase tracking-wider text-[#e8cf97] font-semibold">
                  Foto storica · Tappa {String(tourStatus.stopIndex + 1).padStart(2, '0')}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEnlarged(true)}
                    aria-label="Ingrandisci foto"
                    className="p-1 rounded bg-[#161c2a] text-[#e8cf97]"
                  >
                    <Maximize2 className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDismissedForStop(tourStatus.stopIndex)}
                    aria-label="Chiudi foto"
                    className="p-1 rounded bg-[#161c2a] text-[#c9c0b0]"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <p className="text-xs font-semibold text-[#f7e7c2] truncate mt-0.5">
                {activePhoto.title}
              </p>
              <p className="text-[10.5px] text-[#cfc7b8] line-clamp-2 leading-snug mt-0.5">
                {activePhoto.caption}
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <aside
      aria-label="Galleria fotografica automatica della tappa"
      className={`pointer-events-auto flex flex-col bg-[#0d111a]/94 backdrop-blur-md border border-[#e4c686]/36 rounded-xl shadow-2xl overflow-hidden transition-all duration-300 ${
        enlarged ? 'w-[440px]' : 'w-[348px]'
      }`}
    >
      {/* Card Header */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-[#e4c686]/18 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <Camera className="w-3.5 h-3.5 text-[#e8cf97] shrink-0" />
          <span className="text-[11px] font-semibold text-[#f3d89b] truncate">
            Tavola {activePhotoIdx + 1}/{gallery.length} · Tappa{' '}
            {String(tourStatus.stopIndex + 1).padStart(2, '0')}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setEnlarged((prev) => !prev)}
            title={enlarged ? 'Riduci riquadro foto' : 'Ingrandisci riquadro foto'}
            aria-label={enlarged ? 'Riduci riquadro foto' : 'Ingrandisci riquadro foto'}
            className="p-1 rounded-md text-[#e8cf97] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {enlarged ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setDismissedForStop(tourStatus.stopIndex)}
            title="Chiudi temporaneamente le foto di questa tappa"
            aria-label="Chiudi foto"
            className="p-1 rounded-md text-[#c9c0b0] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Image Frame */}
      <div className="relative aspect-[16/10] w-full bg-[#151b28] overflow-hidden shrink-0">
        {!failedUrls[activePhoto.url] ? (
          <CroppedAtlasImage
            key={`${activePhoto.url}-${activePhotoIdx}`}
            src={activePhoto.url}
            alt={activePhoto.alt}
            cropRect={activePhoto.cropRect}
            onError={() => setFailedUrls((prev) => ({ ...prev, [activePhoto.url]: true }))}
            className="w-full h-full object-cover transition-opacity duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center p-4 text-center text-xs text-[#c7beae]">
            {activePhoto.title}
          </div>
        )}

        {gallery.length > 1 && (
          <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/80 via-black/35 to-transparent flex items-end justify-between px-2.5 pb-2">
            <span className="text-[10px] text-[#f5e7c8] font-mono">
              {stop.era}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleStepPhoto(-1)}
                aria-label="Foto precedente"
                className="p-1 rounded-md bg-[#0d111a]/85 border border-[#e4c686]/35 text-[#f2d594] hover:bg-[#1a2234] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleStepPhoto(1)}
                aria-label="Foto successiva"
                className="p-1 rounded-md bg-[#0d111a]/85 border border-[#e4c686]/35 text-[#f2d594] hover:bg-[#1a2234] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Photo Title, Caption & Thumbnail Switcher */}
      <div className="px-3.5 py-2.5 flex flex-col gap-2">
        <div>
          <h3 className="font-display text-[13px] font-semibold text-[#f7e7c2] leading-snug">
            {activePhoto.title}
          </h3>
          <p className="text-[11px] text-[#d9d0c1] leading-relaxed mt-1">
            {activePhoto.caption}
          </p>
        </div>

        {gallery.length > 1 && (
          <div className="flex items-center gap-1.5 pt-1.5 border-t border-[#e4c686]/15">
            {gallery.map((photo, idx) => {
              const isSelected = idx === activePhotoIdx;
              return (
                <button
                  key={`${photo.url}-${idx}`}
                  type="button"
                  onClick={() => setManualPhotoIdx(idx)}
                  title={photo.title}
                  aria-label={`Mostra tavola ${idx + 1}: ${photo.title}`}
                  className={`relative h-9 flex-1 rounded overflow-hidden border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#f2d594] ring-1 ring-[#f2d594]/60'
                      : 'border-white/15 opacity-65 hover:opacity-100'
                  }`}
                >
                  {!failedUrls[photo.url] ? (
                    <CroppedAtlasImage
                      src={photo.url}
                      alt={photo.title}
                      cropRect={photo.cropRect}
                      onError={() => setFailedUrls((prev) => ({ ...prev, [photo.url]: true }))}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-[10px] font-mono text-[#e8cf97]">{idx + 1}</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
};
