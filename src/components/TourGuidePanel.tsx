import React, { useEffect, useState } from 'react';
import { resolveAssetUrl } from '../utils/assetUrl';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Landmark,
  Pause,
  Play,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GUIDED_TOUR_STOPS, type TourStop } from '../data/guidedTour';
import type { TourStatus } from '../scene/types';

type GuideTab = 'architecture' | 'art' | 'history';

interface TourGuidePanelProps {
  tourStatus: TourStatus;
  viewedLandmarkId: string;
  expanded: boolean;
  speechMuted: boolean;
  speechSpeaking: boolean;
  speechSupported: boolean;
  onToggleExpand: () => void;
  onToggleSpeechMute: () => void;
  onStartOrToggleTour: () => void;
  onStopTour: () => void;
  onStepTour: (delta: number) => void;
  onSelectStop: (index: number) => void;
  tourStops?: TourStop[];
  monumentTitle?: string;
}

export const TourGuidePanel: React.FC<TourGuidePanelProps> = ({
  tourStatus,
  viewedLandmarkId,
  expanded,
  speechMuted,
  speechSpeaking,
  speechSupported,
  onToggleExpand,
  onToggleSpeechMute,
  onStartOrToggleTour,
  onStopTour,
  onStepTour,
  onSelectStop,
  tourStops = GUIDED_TOUR_STOPS,
  monumentTitle = 'Notre-Dame de Paris',
}) => {
  const [activeTab, setActiveTab] = useState<GuideTab>('architecture');
  const [failedImg, setFailedImg] = useState<Record<string, boolean>>({});
  const [selectedGalleryIdx, setSelectedGalleryIdx] = useState(0);

  const activeIndex = tourStatus.active
    ? tourStatus.stopIndex
    : Math.max(
        0,
        tourStops.findIndex((s) => s.id === viewedLandmarkId)
      );

  const current: TourStop = tourStops[activeIndex] ?? tourStops[0];

  useEffect(() => {
    setSelectedGalleryIdx(0);
  }, [current.id]);

  const gallery = current.gallery ?? [];
  const activePhoto = gallery[selectedGalleryIdx] ?? gallery[0];

  const tabCopy: Record<GuideTab, string> = {
    architecture: current.architecture,
    art: current.art,
    history: current.history,
  };

  return (
    <aside
      aria-label={`Guida virtuale di ${monumentTitle}`}
      className="pointer-events-auto w-full sm:w-[400px] max-h-[calc(100vh-235px)] flex flex-col bg-[#0d111a]/94 border border-[#e4c686]/32 rounded-xl shadow-2xl overflow-hidden"
    >
      {/* Compact Always-Readable Header Bar */}
      <div className="px-4 py-3 flex flex-col gap-2 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 text-[11px]">
            <span className="font-mono tabular-nums text-[#e8cf97] font-semibold">
              {String(activeIndex + 1).padStart(2, '0')}/{String(tourStops.length).padStart(2, '0')}
            </span>
            <span aria-hidden="true" className="text-[#787062]">
              ·
            </span>
            <span className="text-[#d6cbb8] font-medium truncate">
              {tourStatus.active
                ? tourStatus.stage === 'traveling'
                  ? `Spostamento · ${current.phase}`
                  : speechSpeaking
                    ? `Voce Guida · ${current.phase}`
                    : `Tour Guidato · ${current.phase}`
                : `Stai osservando · ${current.phase}`}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleExpand}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#161c2a] border border-[#e4c686]/30 text-[11px] font-medium text-[#f2d594] hover:bg-[#c99e48]/22 hover:text-white transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <span>{expanded ? 'Riduci' : 'Espandi guida'}</span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Landmark Title, Live Viewing Angle & Brief Teaser */}
        <div>
          <h2 className="font-display text-[15px] font-semibold text-[#f7e7c2] leading-snug">
            {current.title}
          </h2>
          {tourStatus.active && tourStatus.stage === 'dwelling' && tourStatus.dwellAngleLabel && (
            <p className="text-[11px] text-[#e8cf97] mt-0.5 truncate">
              Angolazione: {tourStatus.dwellAngleLabel}
            </p>
          )}
          {!expanded && (
            <p className="text-[11px] text-[#c7beae] mt-0.5 leading-relaxed line-clamp-2">
              {current.teaser}
            </p>
          )}
        </div>

        {/* Inline Guided Tour Transport Controls */}
        <div className="flex items-center gap-1.5 pt-1">
          <button
            type="button"
            onClick={onStartOrToggleTour}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              tourStatus.playing
                ? 'bg-[#c99e48]/30 border-[#e4c686]/65 text-[#fff5dc]'
                : 'bg-[#c99e48]/20 border-[#e4c686]/45 text-[#f7e4b6] hover:bg-[#c99e48]/34 hover:text-white'
            }`}
          >
            {tourStatus.playing ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pausa Tour</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>{tourStatus.active ? 'Riprendi Tour' : 'Avvia Tour Guidato'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onStepTour(-1)}
            title="Tappa precedente"
            aria-label="Tappa precedente"
            className="p-1.5 rounded-lg bg-[#161c2a] border border-white/12 text-[#ded6c7] hover:border-[#e4c686]/50 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onStepTour(1)}
            title="Tappa successiva"
            aria-label="Tappa successiva"
            className="p-1.5 rounded-lg bg-[#161c2a] border border-white/12 text-[#ded6c7] hover:border-[#e4c686]/50 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          {speechSupported && (
            <button
              type="button"
              onClick={onToggleSpeechMute}
              title={speechMuted ? 'Attiva voce guida italiana' : 'Disattiva voce guida'}
              aria-label={speechMuted ? 'Attiva voce guida italiana' : 'Disattiva voce guida'}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                !speechMuted && speechSpeaking
                  ? 'bg-[#c99e48]/28 border-[#e4c686]/65 text-[#fff5dc]'
                  : speechMuted
                    ? 'bg-[#161c2a] border-white/12 text-[#8d8475] hover:text-white'
                    : 'bg-[#161c2a] border-[#e4c686]/35 text-[#f2d594] hover:border-[#e4c686]/60'
              }`}
            >
              {speechMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          )}
          {tourStatus.active && (
            <button
              type="button"
              onClick={onStopTour}
              title="Esci dal tour guidato"
              aria-label="Esci dal tour guidato"
              className="p-1.5 rounded-lg bg-[#161c2a] border border-white/12 text-[#c9c0b0] hover:border-red-400/50 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Subtle Progress Hairline Bar while Tour is Active */}
      {tourStatus.active && (
        <div className="h-[2px] w-full bg-white/8 shrink-0">
          <div
            className="h-full bg-[#e4c686] transition-[width] duration-150"
            style={{ width: `${Math.round(tourStatus.progress * 100)}%` }}
          />
        </div>
      )}

      {/* Expandable Editorial Architectural, Artistic & Historical Monograph */}
      {expanded && (
        <div className="overflow-y-auto border-t border-[#e4c686]/18 px-4 py-3.5 flex flex-col gap-3">
          {/* Documentary Photo Gallery inside Expanded Monograph */}
          {activePhoto && !failedImg[activePhoto.url] && (
            <div className="flex flex-col gap-1.5 shrink-0">
              <div className="relative aspect-[16/10] w-full rounded-lg overflow-hidden border border-[#e4c686]/25 bg-[#151b28]">
                <img
                  src={resolveAssetUrl(activePhoto.url)}
                  alt={activePhoto.alt}
                  referrerPolicy="no-referrer"
                  onError={() => setFailedImg((prev) => ({ ...prev, [activePhoto.url]: true }))}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 h-11 bg-gradient-to-t from-black/80 to-transparent flex items-end justify-between px-2.5 pb-1.5">
                  <span className="text-[10px] text-[#f5e7c8] truncate">
                    {activePhoto.title} · {current.era}
                  </span>
                  {gallery.length > 1 && (
                    <span className="text-[10px] font-mono text-[#e8cf97] shrink-0 ml-2">
                      {selectedGalleryIdx + 1}/{gallery.length}
                    </span>
                  )}
                </div>
              </div>
              {gallery.length > 1 && (
                <div className="flex items-center gap-1">
                  {gallery.map((photo, idx) => (
                    <button
                      key={`${photo.url}-${idx}`}
                      type="button"
                      onClick={() => setSelectedGalleryIdx(idx)}
                      title={photo.title}
                      className={`h-8 flex-1 rounded overflow-hidden border cursor-pointer transition-all ${
                        idx === selectedGalleryIdx
                          ? 'border-[#f2d594] ring-1 ring-[#f2d594]/60'
                          : 'border-white/15 opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={resolveAssetUrl(photo.url)}
                        alt={photo.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Authoritative Metadata Block */}
          <div className="text-[11px] leading-snug flex flex-col gap-1">
            <p className="text-[#ded6c7] font-medium">{current.subtitle}</p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[#bdb4a4]">
              <span className="text-[#e8cf97] font-mono">{current.era}</span>
              <span aria-hidden="true" className="text-[#6e675a]">
                ·
              </span>
              <span>{current.masters}</span>
            </div>
            <div className="text-[#d4c8b4] font-mono text-[10.5px]">{current.dimensions}</div>
          </div>

          {/* 3-Discipline Editorial Tabs: Architecture / Art / History */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#141a26] border border-white/8 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('architecture')}
              className={`inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'architecture'
                  ? 'bg-[#c99e48]/28 text-[#fff5dc] border border-[#e4c686]/50'
                  : 'text-[#c2b9a8] hover:text-white border border-transparent'
              }`}
            >
              <Landmark className="w-3 h-3" />
              <span>Architettura</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('art')}
              className={`inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'art'
                  ? 'bg-[#c99e48]/28 text-[#fff5dc] border border-[#e4c686]/50'
                  : 'text-[#c2b9a8] hover:text-white border border-transparent'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>Arte</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'history'
                  ? 'bg-[#c99e48]/28 text-[#fff5dc] border border-[#e4c686]/50'
                  : 'text-[#c2b9a8] hover:text-white border border-transparent'
              }`}
            >
              <BookOpen className="w-3 h-3" />
              <span>Storia</span>
            </button>
          </div>

          {/* Curated Description Text */}
          <p className="text-xs text-[#e5ddd0] leading-relaxed">{tabCopy[activeTab]}</p>

          {/* Authoritative Source Citation */}
          <div className="text-[10px] text-[#9e9687] pt-2 border-t border-[#e4c686]/15">
            Fonti verificate: {current.source}
          </div>

          {/* Interactive Exterior & Interior Itinerary Selector */}
          <div className="pt-2 border-t border-[#e4c686]/15">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-[#b5ac9c] mb-1.5">
              <span>Itinerario completo ({tourStops.length} tappe)</span>
              <span>Esterno · Interno</span>
            </div>
            <div className="grid grid-cols-6 gap-1">
              {tourStops.map((stop, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => onSelectStop(idx)}
                    title={`${idx + 1}. ${stop.title} (${stop.phase})`}
                    className={`py-1 rounded-md text-[10.5px] font-mono border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#c99e48]/34 border-[#f2d594] text-[#fff8e6] font-semibold'
                        : stop.phase === 'Interno'
                          ? 'bg-[#1a1f2e] border-[#e4c686]/25 text-[#d9ceb9] hover:border-[#e4c686]/60 hover:text-white'
                          : 'bg-[#121722] border-white/12 text-[#b9b09f] hover:border-[#e4c686]/50 hover:text-white'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
