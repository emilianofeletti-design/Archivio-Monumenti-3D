import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, X } from 'lucide-react';
import { ARCHITECTURAL_DETAILS, type ArchitecturalDetail } from '../data/architecturalDetails';
import { resolveAssetUrl } from '../utils/assetUrl';

interface DetailsDrawerProps {
  selectedDetailId: string;
  onSelectDetail: (detail: ArchitecturalDetail) => void;
  onClose: () => void;
  details?: ArchitecturalDetail[];
  monumentTitle?: string;
}

export const DetailsDrawer: React.FC<DetailsDrawerProps> = ({
  selectedDetailId,
  onSelectDetail,
  onClose,
  details = ARCHITECTURAL_DETAILS,
  monumentTitle = 'Notre-Dame de Paris',
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const currentIndex = Math.max(
    0,
    details.findIndex((d) => d.id === selectedDetailId)
  );
  const current = details[currentIndex] ?? details[0];

  const handleStep = (delta: number) => {
    const nextIdx = (currentIndex + delta + details.length) % details.length;
    onSelectDetail(details[nextIdx]);
  };

  return (
    <aside
      aria-label={`Particolari architettonici di ${monumentTitle}`}
      className="pointer-events-auto w-full sm:w-[390px] max-h-[calc(100vh-225px)] flex flex-col bg-[#0d111a]/95 border border-[#e4c686]/32 rounded-xl shadow-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#e4c686]/18 shrink-0">
        <div>
          <h2 className="font-display text-sm font-semibold text-[#f3d89b] tracking-wide">
            Particolari Architettonici
          </h2>
          <p className="text-[11px] text-[#b9b09f] mt-0.5 tabular-nums">
            {String(currentIndex + 1).padStart(2, '0')} /{' '}
            {String(details.length).padStart(2, '0')} · Confronto fotografico e 3D
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-md text-[#c9c0b0] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="Chiudi galleria particolari"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="overflow-y-auto p-4 flex flex-col gap-3.5">
        {/* Documentary Photograph Frame */}
        <div className="relative aspect-[4/3] w-full rounded-lg overflow-hidden border border-[#e4c686]/24 bg-[#151b28] shrink-0">
          {!failedImages[current.id] ? (
            <img
              src={resolveAssetUrl(current.imageUrl)}
              alt={current.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setFailedImages((prev) => ({ ...prev, [current.id]: true }))}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[#141a26]">
              <span className="font-display text-sm text-[#f3d89b]">{current.title}</span>
              <span className="text-xs text-[#b5ac9c] mt-1">{current.dimension}</span>
            </div>
          )}

          {/* Subtle bottom scrim for photo navigation */}
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/75 via-black/30 to-transparent flex items-end justify-between px-3 pb-2.5">
            <span className="text-[11px] font-medium text-[#f5e7c8]">{current.era}</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                className="p-1 rounded-md bg-[#0d111a]/85 border border-[#e4c686]/35 text-[#f2d594] hover:bg-[#1a2234] transition-colors cursor-pointer"
                aria-label="Dettaglio precedente"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                className="p-1 rounded-md bg-[#0d111a]/85 border border-[#e4c686]/35 text-[#f2d594] hover:bg-[#1a2234] transition-colors cursor-pointer"
                aria-label="Dettaglio successivo"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Title & Clean Unboxed Metadata */}
        <div>
          <h3 className="font-display text-[15px] font-semibold text-[#f7e7c2] leading-snug">
            {current.title}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#c7beae]">
            <span>{current.master}</span>
            <span aria-hidden="true" className="text-[#7e7668]">
              ·
            </span>
            <span className="text-[#e8cf97]">{current.dimension}</span>
          </div>
        </div>

        {/* Editorial Architecture Notes */}
        <p className="text-xs text-[#e0d8c8] leading-relaxed">{current.summary}</p>
        <p className="text-xs text-[#bfb6a5] leading-relaxed pt-2 border-t border-[#e4c686]/15">
          {current.craftNote}
        </p>

        {/* Primary Action: Focus 3D Camera on this exact detail */}
        <button
          type="button"
          onClick={() => onSelectDetail(current)}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#c99e48]/28 border border-[#e4c686]/60 text-xs font-semibold text-[#fff5dc] hover:bg-[#c99e48]/42 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Inquadra questo particolare in 3D</span>
        </button>

        {/* Thumbnail Filmstrip Selector */}
        <div className="pt-2 border-t border-[#e4c686]/15">
          <div className="grid grid-cols-6 gap-1.5">
            {details.map((item, index) => {
              const active = item.id === current.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectDetail(item)}
                  title={item.title}
                  className={`relative aspect-square rounded-md overflow-hidden border transition-all cursor-pointer ${
                    active
                      ? 'border-[#f2d594] ring-1 ring-[#f2d594]/60'
                      : 'border-white/15 opacity-70 hover:opacity-100 hover:border-[#e4c686]/50'
                  }`}
                >
                  {!failedImages[item.id] ? (
                    <img
                      src={resolveAssetUrl(item.imageUrl)}
                      alt={`Anteprima ${index + 1}: ${item.title}`}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="w-full h-full flex items-center justify-center bg-[#182030] text-[10px] font-mono text-[#e8cf97]">
                      {index + 1}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
};
