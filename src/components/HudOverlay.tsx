import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Eye,
  HelpCircle,
  Map as MapIcon,
  Moon,
  Orbit,
  Pause,
  Play,
  Square,
  Sun,
  Sunset,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ARCHITECTURAL_DETAILS, type ArchitecturalDetail } from '../data/architecturalDetails';
import { GUIDED_TOUR_STOPS, type TourStop } from '../data/guidedTour';
import {
  PRESET_ORDER,
  VIEWPOINT_PRESETS,
  type CameraMode,
  type LightingMode,
  type PresetConfig,
  type TelemetrySnapshot,
  type TourStatus,
} from '../scene/types';
import { DetailsDrawer } from './DetailsDrawer';
import { Minimap } from './Minimap';
import { MobileTouchControls } from './MobileTouchControls';
import { TourGuidePanel } from './TourGuidePanel';
import { TourPhotoShowcase } from './TourPhotoShowcase';

type MobileSheetTab = 'none' | 'views' | 'guide' | 'photos' | 'map';

interface HudOverlayProps<TPreset extends string = string> {
  cameraMode: CameraMode;
  lightingMode: LightingMode;
  activePreset: TPreset | null;
  telemetry: TelemetrySnapshot;
  tourStatus: TourStatus;
  toastMessage: string | null;
  dockCollapsed: boolean;
  showMinimap: boolean;
  showHelp: boolean;
  showDetails: boolean;
  guideExpanded: boolean;
  selectedDetailId: string;
  speechMuted: boolean;
  speechSpeaking: boolean;
  speechSupported: boolean;
  monumentTitle?: string;
  monumentMobileTitle?: string;
  monumentSubtitle?: string;
  presets?: Record<string, PresetConfig>;
  presetOrder?: readonly TPreset[];
  tourStops?: TourStop[];
  details?: ArchitecturalDetail[];
  renderMinimap?: (props: {
    telemetry: TelemetrySnapshot;
    onTeleport: (worldX: number, worldZ: number) => void;
  }) => React.ReactNode;
  extraBottomControl?: React.ReactNode;
  onExitToCatalog?: () => void;
  onCameraModeChange: (mode: CameraMode) => void;
  onLightingModeChange: (mode: LightingMode) => void;
  onSelectPreset: (preset: TPreset) => void;
  onSelectDetail: (detail: ArchitecturalDetail) => void;
  onTeleport: (worldX: number, worldZ: number) => void;
  onToggleDock: () => void;
  onToggleMinimap: () => void;
  onToggleHelp: () => void;
  onToggleDetails: () => void;
  onToggleGuideExpand: () => void;
  onToggleSpeechMute: () => void;
  onStartOrToggleTour: () => void;
  onStopTour: () => void;
  onStepTour: (delta: number) => void;
  onSelectTourStop: (index: number) => void;
  onTouchMoveChange: (forward: number, right: number) => void;
  onTouchElevationChange: (up: number) => void;
}

export function HudOverlay<TPreset extends string = string>({
  cameraMode,
  lightingMode,
  activePreset,
  telemetry,
  tourStatus,
  toastMessage,
  dockCollapsed,
  showMinimap,
  showHelp,
  showDetails,
  guideExpanded,
  selectedDetailId,
  speechMuted,
  speechSpeaking,
  speechSupported,
  monumentTitle = 'Notre-Dame de Paris',
  monumentMobileTitle = 'Notre-Dame 3D',
  monumentSubtitle = 'Scala 1:1 · 128 m × 48 m · Torri 69 m · Guglia 96 m',
  presets = VIEWPOINT_PRESETS,
  presetOrder = PRESET_ORDER as unknown as readonly TPreset[],
  tourStops = GUIDED_TOUR_STOPS,
  details = ARCHITECTURAL_DETAILS,
  renderMinimap,
  extraBottomControl,
  onExitToCatalog,
  onCameraModeChange,
  onLightingModeChange,
  onSelectPreset,
  onSelectDetail,
  onTeleport,
  onToggleDock,
  onToggleMinimap,
  onToggleHelp,
  onToggleDetails,
  onToggleGuideExpand,
  onToggleSpeechMute,
  onStartOrToggleTour,
  onStopTour,
  onStepTour,
  onSelectTourStop,
  onTouchMoveChange,
  onTouchElevationChange,
}: HudOverlayProps<TPreset>) {
  const [mobileSheet, setMobileSheet] = useState<MobileSheetTab>('none');

  const activeStopIndex = tourStatus.active
    ? tourStatus.stopIndex
    : Math.max(
        0,
        tourStops.findIndex((s) => s.id === telemetry.viewedLandmarkId)
      );
  const currentLandmark = tourStops[activeStopIndex] ?? tourStops[0];

  const cycleLightingMode = () => {
    const order: LightingMode[] = ['day', 'sunset', 'night'];
    const next = order[(order.indexOf(lightingMode) + 1) % order.length];
    onLightingModeChange(next);
  };

  const toggleMobileSheet = (tab: MobileSheetTab) => {
    setMobileSheet((prev) => (prev === tab ? 'none' : tab));
  };

  return (
    <>
      {/* =====================================================================
          1. DESKTOP HUD (md and up) — Preserves the exact desktop layout
         ===================================================================== */}
      <div className="pointer-events-none fixed inset-0 z-20 hidden md:flex flex-col justify-between p-5">
        {/* Top Bar: Minimal Editorial Title Lockup, Expandable Virtual Guide OR Photo Details Drawer, & Minimap */}
        <div className="flex items-start justify-between gap-4 min-h-0">
          <div className="flex flex-col gap-2.5 max-w-full min-h-0">
            <div className="pointer-events-auto bg-[#0d111a]/92 border border-[#e4c686]/26 rounded-xl px-4 py-2.5 shadow-xl max-w-md">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h1 className="font-display text-lg font-semibold text-[#f3d89b] tracking-wide leading-tight">
                    {monumentTitle}
                  </h1>
                  <p className="text-[11px] text-[#c7beae] mt-0.5 leading-snug">
                    {monumentSubtitle}
                  </p>
                </div>
                {onExitToCatalog && (
                  <button
                    type="button"
                    onClick={onExitToCatalog}
                    title="Torna al catalogo monumenti"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#e4c686]/28 bg-[#161c2a] px-2.5 py-1.5 text-[11px] font-medium text-[#e8cf97] hover:bg-[#1f273a] hover:text-[#fff6df] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Catalogo</span>
                  </button>
                )}
              </div>
              <div className="mt-1.5 pt-1.5 border-t border-[#e4c686]/15 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[#ded6c7]">
                <span className="font-medium text-[#f5e7c8]">{telemetry.zone}</span>
                <span aria-hidden="true" className="text-[#8d8475]">
                  ·
                </span>
                <span className="font-mono tabular-nums text-[#e8cf97]">
                  {telemetry.altitude.toFixed(1)} m
                </span>
                <span aria-hidden="true" className="text-[#8d8475]">
                  ·
                </span>
                <span className="font-mono tabular-nums text-[#c4bba9]">
                  {Math.round(telemetry.x)}, {Math.round(telemetry.z)}
                </span>
              </div>
            </div>

            {!dockCollapsed && showDetails ? (
              <DetailsDrawer
                selectedDetailId={selectedDetailId}
                details={details}
                monumentTitle={monumentTitle}
                onSelectDetail={onSelectDetail}
                onClose={onToggleDetails}
              />
            ) : (
              !dockCollapsed && (
                <TourGuidePanel
                  tourStatus={tourStatus}
                  viewedLandmarkId={telemetry.viewedLandmarkId}
                  expanded={guideExpanded}
                  speechMuted={speechMuted}
                  speechSpeaking={speechSpeaking}
                  speechSupported={speechSupported}
                  tourStops={tourStops}
                  monumentTitle={monumentTitle}
                  onToggleExpand={onToggleGuideExpand}
                  onToggleSpeechMute={onToggleSpeechMute}
                  onStartOrToggleTour={onStartOrToggleTour}
                  onStopTour={onStopTour}
                  onStepTour={onStepTour}
                  onSelectStop={onSelectTourStop}
                />
              )
            )}
          </div>

          {/* Right Column: Interactive Minimap + Automatic Documentary Photo Showcase */}
          {!dockCollapsed && (
            <div className="flex flex-col items-end gap-3 shrink-0 max-h-[calc(100vh-195px)] overflow-y-auto">
              {showMinimap &&
                (renderMinimap ? (
                  renderMinimap({ telemetry, onTeleport })
                ) : (
                  <Minimap telemetry={telemetry} onTeleport={onTeleport} />
                ))}
              <TourPhotoShowcase tourStatus={tourStatus} tourStops={tourStops} variant="desktop" />
            </div>
          )}
        </div>

        {/* Controls Help Popover (anchored above bottom dock when toggled) */}
        {showHelp && !dockCollapsed && (
          <div className="pointer-events-auto self-center mb-3 w-full max-w-xl bg-[#0d111a]/95 border border-[#e4c686]/32 rounded-xl p-4 shadow-2xl">
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-xs font-semibold text-[#f2d594] tracking-wide">
                Comandi di navigazione
              </h2>
              <button
                type="button"
                onClick={onToggleHelp}
                className="p-1 rounded-md text-[#c9c0b0] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Chiudi guida comandi"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-x-5 gap-y-2 text-xs text-[#dcd4c5]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#b8afa0]">Avanza / Indietreggia</span>
                <span className="font-mono text-[11px] text-[#f4da9c]">↑ ↓ / W S</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#b8afa0]">Ruota / Passo laterale</span>
                <span className="font-mono text-[11px] text-[#f4da9c]">← → / A D</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#b8afa0]">Sali / Scendi quota</span>
                <span className="font-mono text-[11px] text-[#f4da9c]">E Q / Pag↑↓</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#b8afa0]">Guarda attorno 360°</span>
                <span className="font-mono text-[11px] text-[#f4da9c]">Trascina mouse</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#b8afa0]">Zoom / Quota (+Shift)</span>
                <span className="font-mono text-[11px] text-[#f4da9c]">Rotella mouse</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#b8afa0]">Mostra / Nascondi HUD</span>
                <span className="font-mono text-[11px] text-[#f4da9c]">Tasto H</span>
              </div>
            </div>
          </div>
        )}

        {/* Unified Collapsible Bottom Control Dock */}
        <div className="flex flex-col items-center w-full shrink-0">
          <button
            type="button"
            onClick={onToggleDock}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-t-lg bg-[#0d111a]/92 border border-b-0 border-[#e4c686]/30 text-[11px] font-medium text-[#e8cf97] hover:text-white hover:bg-[#171d2c] transition-colors cursor-pointer whitespace-nowrap"
            aria-expanded={!dockCollapsed}
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Mostra controlli</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Nascondi controlli</span>
              </>
            )}
          </button>

          <div
            className={`pointer-events-auto w-full max-w-[1040px] transition-all duration-200 origin-bottom ${
              dockCollapsed
                ? 'opacity-0 translate-y-4 pointer-events-none h-0 overflow-hidden'
                : 'opacity-100 translate-y-0'
            }`}
          >
            <div className="bg-[#0d111a]/92 border border-[#e4c686]/30 rounded-xl px-4 py-3 shadow-2xl flex flex-col gap-2.5">
              {/* Row 1: Guided Tour Primary Action, Camera Mode, Atmosphere Lighting & Utility Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onStartOrToggleTour}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      tourStatus.playing
                        ? 'bg-[#c99e48]/34 border-[#f2d594] text-[#fff6df]'
                        : 'bg-[#c99e48]/22 border-[#e4c686]/55 text-[#f7e4b6] hover:bg-[#c99e48]/35 hover:text-white'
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
                        <span>Tour Guidato</span>
                      </>
                    )}
                  </button>

                  {/* Camera Mode Segmented Control */}
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-[#161c2a] border border-white/8">
                    <button
                      type="button"
                      onClick={() => onCameraModeChange('explore')}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        cameraMode === 'explore'
                          ? 'bg-[#c99e48]/28 text-[#fff4d6] border border-[#e4c686]/55'
                          : 'text-[#c9c0b0] hover:text-white border border-transparent'
                      }`}
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>Esplorazione</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onCameraModeChange('orbit')}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        cameraMode === 'orbit'
                          ? 'bg-[#c99e48]/28 text-[#fff4d6] border border-[#e4c686]/55'
                          : 'text-[#c9c0b0] hover:text-white border border-transparent'
                      }`}
                    >
                      <Orbit className="w-3.5 h-3.5" />
                      <span>Orbita 360°</span>
                    </button>
                  </div>
                </div>

                {/* Lighting Segmented Control */}
                <div className="flex items-center gap-1 p-1 rounded-lg bg-[#161c2a] border border-white/8">
                  <button
                    type="button"
                    onClick={() => onLightingModeChange('day')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      lightingMode === 'day'
                        ? 'bg-[#c99e48]/28 text-[#fff4d6] border border-[#e4c686]/55'
                        : 'text-[#c9c0b0] hover:text-white border border-transparent'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    <span>Giorno</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onLightingModeChange('sunset')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      lightingMode === 'sunset'
                        ? 'bg-[#c99e48]/28 text-[#fff4d6] border border-[#e4c686]/55'
                        : 'text-[#c9c0b0] hover:text-white border border-transparent'
                    }`}
                  >
                    <Sunset className="w-3.5 h-3.5" />
                    <span>Tramonto</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onLightingModeChange('night')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      lightingMode === 'night'
                        ? 'bg-[#c99e48]/28 text-[#fff4d6] border border-[#e4c686]/55'
                        : 'text-[#c9c0b0] hover:text-white border border-transparent'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    <span>Notte</span>
                  </button>
                </div>

                {/* Utility Buttons: Architectural Details & Photos, Minimap & Controls Guide */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onToggleDetails}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      showDetails
                        ? 'bg-[#c99e48]/30 border-[#e4c686]/65 text-[#fff4d6]'
                        : 'bg-[#161c2a] border-[#e4c686]/30 text-[#f2d594] hover:bg-[#c99e48]/18 hover:text-white'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Foto e Dettagli</span>
                  </button>
                  <button
                    type="button"
                    onClick={onToggleMinimap}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      showMinimap
                        ? 'bg-[#c99e48]/22 border-[#e4c686]/50 text-[#f5dfb0]'
                        : 'bg-[#161c2a] border-white/10 text-[#c9c0b0] hover:text-white'
                    }`}
                  >
                    <MapIcon className="w-3.5 h-3.5" />
                    <span>Piantina</span>
                  </button>
                  <button
                    type="button"
                    onClick={onToggleHelp}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      showHelp
                        ? 'bg-[#c99e48]/22 border-[#e4c686]/50 text-[#f5dfb0]'
                        : 'bg-[#161c2a] border-white/10 text-[#c9c0b0] hover:text-white'
                    }`}
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Comandi</span>
                  </button>
                </div>
              </div>

              {/* Optional monument-specific control strip (e.g. Pantheon Oculus Solar Simulation) */}
              {extraBottomControl && (
                <div className="pt-2 border-t border-[#e4c686]/15">{extraBottomControl}</div>
              )}

              {/* Row 2: Quick Viewpoint Presets */}
              <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-[#e4c686]/15">
                {presetOrder.map((id) => {
                  const preset = presets[id];
                  if (!preset) return null;
                  const isActive = activePreset === id && !tourStatus.active;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSelectPreset(id)}
                      className={`flex-1 min-w-max px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-[#c99e48]/26 border-[#e4c686]/60 text-[#fff6df]'
                          : 'bg-white/[0.04] border-white/10 text-[#dfd7c8] hover:bg-[#e4c686]/16 hover:border-[#e4c686]/45 hover:text-white'
                      }`}
                    >
                      {preset.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          2. MOBILE TOUCH-FIRST HUD (< md) — Unobstructed 3D Viewport,
             Dual-Thumb Joystick + Elevation, & Slide-Up Bottom Sheets
         ===================================================================== */}
      <div className="pointer-events-none fixed inset-0 z-20 flex md:hidden flex-col justify-between p-2.5">
        {/* Top Compact Bar + Compact Live Guide Strip */}
        <div className="flex flex-col gap-1.5 w-full">
          {/* Row 1: Brand, Zone/Altitude & Quick Lighting/Mode Toggles */}
          <div className="pointer-events-auto flex items-center justify-between gap-2 bg-[#0d111a]/88 backdrop-blur-md border border-[#e4c686]/30 rounded-xl px-2.5 py-1.5 shadow-lg">
            {onExitToCatalog && (
              <button
                type="button"
                onClick={onExitToCatalog}
                aria-label="Torna al catalogo monumenti"
                className="min-h-[38px] min-w-[38px] rounded-lg bg-[#161c2a] border border-[#e4c686]/30 text-[#f2d594] flex items-center justify-center shrink-0"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="font-display text-sm font-semibold text-[#f3d89b] truncate">
                  {monumentMobileTitle}
                </span>
                <span aria-hidden="true" className="text-[#8d8475] text-xs">
                  ·
                </span>
                <span className="font-mono tabular-nums text-[11px] text-[#e8cf97] shrink-0">
                  {telemetry.altitude.toFixed(1)} m
                </span>
              </div>
              <p className="text-[10.5px] text-[#d6cbb8] truncate">{telemetry.zone}</p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {/* Quick Camera Mode Toggle (Esplorazione vs Orbita 360) */}
              <button
                type="button"
                onClick={() => onCameraModeChange(cameraMode === 'explore' ? 'orbit' : 'explore')}
                aria-label={
                  cameraMode === 'explore' ? 'Passa a Orbita 360°' : 'Passa a Esplorazione libera'
                }
                className="min-h-[38px] px-2.5 rounded-lg bg-[#161c2a] border border-[#e4c686]/35 text-[11px] font-medium text-[#f2d594] flex items-center gap-1 whitespace-nowrap"
              >
                {cameraMode === 'explore' ? (
                  <>
                    <Compass className="w-3.5 h-3.5" />
                    <span>Esplora</span>
                  </>
                ) : (
                  <>
                    <Orbit className="w-3.5 h-3.5" />
                    <span>Orbita</span>
                  </>
                )}
              </button>

              {/* Quick Lighting Cycle Button */}
              <button
                type="button"
                onClick={cycleLightingMode}
                aria-label="Cambia illuminazione (Giorno, Tramonto, Notte)"
                className="min-h-[38px] min-w-[38px] px-2 rounded-lg bg-[#161c2a] border border-[#e4c686]/35 text-[#f2d594] flex items-center justify-center"
              >
                {lightingMode === 'day' && <Sun className="w-4 h-4" />}
                {lightingMode === 'sunset' && <Sunset className="w-4 h-4" />}
                {lightingMode === 'night' && <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Row 2: Compact Live Tour / Gaze Strip (one tap opens full monograph sheet) */}
          <div className="pointer-events-auto flex items-center justify-between gap-1.5 bg-[#0d111a]/88 backdrop-blur-md border border-[#e4c686]/28 rounded-xl px-2.5 py-1.5 shadow-lg">
            <button
              type="button"
              onClick={onStartOrToggleTour}
              className={`min-h-[36px] px-2.5 rounded-lg text-[11px] font-semibold border flex items-center gap-1 shrink-0 whitespace-nowrap ${
                tourStatus.playing
                  ? 'bg-[#c99e48]/36 border-[#f2d594] text-[#fff6df]'
                  : 'bg-[#c99e48]/22 border-[#e4c686]/55 text-[#f7e4b6]'
              }`}
            >
              {tourStatus.playing ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pausa</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Tour</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleMobileSheet('guide')}
              className="min-w-0 flex-1 text-left px-1"
            >
              <div className="flex items-center gap-1 text-[10px] text-[#d6cbb8]">
                <span className="font-mono text-[#e8cf97] font-semibold">
                  {String(activeStopIndex + 1).padStart(2, '0')}/{tourStops.length}
                </span>
                <span>·</span>
                <span className="truncate">{currentLandmark.title}</span>
              </div>
              <p className="text-[10px] text-[#a9a090] truncate">
                {tourStatus.active && tourStatus.stage === 'dwelling' && tourStatus.dwellAngleLabel
                  ? tourStatus.dwellAngleLabel
                  : 'Tocca per scheda storica e artistica'}
              </p>
            </button>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onStepTour(-1)}
                aria-label="Tappa precedente"
                className="w-8 h-8 rounded-lg bg-[#161c2a] border border-white/12 text-[#e8cf97] flex items-center justify-center"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onStepTour(1)}
                aria-label="Tappa successiva"
                className="w-8 h-8 rounded-lg bg-[#161c2a] border border-white/12 text-[#e8cf97] flex items-center justify-center"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              {speechSupported && (
                <button
                  type="button"
                  onClick={onToggleSpeechMute}
                  aria-label={speechMuted ? 'Attiva voce guida' : 'Disattiva voce guida'}
                  className={`w-8 h-8 rounded-lg border flex items-center justify-center ${
                    speechMuted
                      ? 'bg-[#161c2a] border-white/12 text-[#8d8475]'
                      : 'bg-[#161c2a] border-[#e4c686]/40 text-[#f2d594]'
                  }`}
                >
                  {speechMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              )}
              {tourStatus.active && (
                <button
                  type="button"
                  onClick={onStopTour}
                  aria-label="Ferma tour"
                  className="w-8 h-8 rounded-lg bg-[#161c2a] border border-white/12 text-[#e0c896] flex items-center justify-center"
                >
                  <Square className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Automatic Documentary Photo Showcase on Mobile during dwell stops */}
          {mobileSheet === 'none' && (
            <TourPhotoShowcase tourStatus={tourStatus} tourStops={tourStops} variant="mobile" />
          )}
        </div>

        {/* Bottom Zone: Dual-Thumb Virtual Joystick + Slide-Up Bottom Sheet + 4-Tab Thumb Bar */}
        <div className="flex flex-col w-full gap-1.5">
          {/* Show Dual-Thumb Virtual Joystick & Quota Buttons when no bottom sheet is open */}
          {mobileSheet === 'none' && (
            <MobileTouchControls
              onMoveChange={onTouchMoveChange}
              onElevationChange={onTouchElevationChange}
            />
          )}

          {/* Slide-Up Mobile Bottom Sheet when a tab is active */}
          {mobileSheet !== 'none' && (
            <div className="pointer-events-auto w-full max-h-[64dvh] bg-[#0d111a]/96 backdrop-blur-md border border-[#e4c686]/38 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
              {/* Sheet Header with Drag Handle & Close Button */}
              <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#e4c686]/18 shrink-0">
                <span className="font-display text-xs font-semibold text-[#f3d89b]">
                  {mobileSheet === 'views' && 'Inquadrature Rapide e Atmosfera'}
                  {mobileSheet === 'guide' && `Guida Virtuale · ${tourStops.length} Tappe Storiche`}
                  {mobileSheet === 'photos' && 'Confronto Fotografico e Particolari 3D'}
                  {mobileSheet === 'map' && 'Piantina Interattiva · Tocca per spostarti'}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileSheet('none')}
                  aria-label="Chiudi pannello"
                  className="w-8 h-8 rounded-lg bg-[#161c2a] border border-white/12 text-[#dfd7c8] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Sheet Body */}
              <div className="overflow-y-auto p-3 flex flex-col gap-3">
                {mobileSheet === 'views' && (
                  <>
                    <div>
                      <span className="text-[11px] font-medium text-[#cfc6b6] block mb-1.5">
                        Inquadrature Architettoniche
                      </span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {presetOrder.map((id) => {
                          const preset = presets[id];
                          if (!preset) return null;
                          const isActive = activePreset === id && !tourStatus.active;
                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() => {
                                onSelectPreset(id);
                                setMobileSheet('none');
                              }}
                              className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-medium border text-left transition-colors flex items-center justify-between ${
                                isActive
                                  ? 'bg-[#c99e48]/30 border-[#f2d594] text-[#fff6df]'
                                  : 'bg-[#151b28] border-white/10 text-[#dfd7c8]'
                              }`}
                            >
                              <span className="truncate">{preset.shortLabel}</span>
                              <Eye className="w-3.5 h-3.5 text-[#e4c686] shrink-0" />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {extraBottomControl && (
                      <div className="pt-2 border-t border-[#e4c686]/15">{extraBottomControl}</div>
                    )}

                    <div className="pt-2 border-t border-[#e4c686]/15">
                      <span className="text-[11px] font-medium text-[#cfc6b6] block mb-1.5">
                        Illuminazione e Atmosfera
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLightingModeChange('day')}
                          className={`min-h-[42px] rounded-xl text-xs font-medium border flex items-center justify-center gap-1.5 ${
                            lightingMode === 'day'
                              ? 'bg-[#c99e48]/30 border-[#f2d594] text-[#fff6df]'
                              : 'bg-[#151b28] border-white/10 text-[#c9c0b0]'
                          }`}
                        >
                          <Sun className="w-3.5 h-3.5" />
                          <span>Giorno</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onLightingModeChange('sunset')}
                          className={`min-h-[42px] rounded-xl text-xs font-medium border flex items-center justify-center gap-1.5 ${
                            lightingMode === 'sunset'
                              ? 'bg-[#c99e48]/30 border-[#f2d594] text-[#fff6df]'
                              : 'bg-[#151b28] border-white/10 text-[#c9c0b0]'
                          }`}
                        >
                          <Sunset className="w-3.5 h-3.5" />
                          <span>Tramonto</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onLightingModeChange('night')}
                          className={`min-h-[42px] rounded-xl text-xs font-medium border flex items-center justify-center gap-1.5 ${
                            lightingMode === 'night'
                              ? 'bg-[#c99e48]/30 border-[#f2d594] text-[#fff6df]'
                              : 'bg-[#151b28] border-white/10 text-[#c9c0b0]'
                          }`}
                        >
                          <Moon className="w-3.5 h-3.5" />
                          <span>Notte</span>
                        </button>
                      </div>
                    </div>

                    <div className="text-[11px] text-[#bdb4a4] pt-2 border-t border-[#e4c686]/15 leading-relaxed">
                      Usa il <strong className="text-[#f2d594]">joystick a sinistra</strong> per
                      camminare, trascina con un dito sulla scena per guardare a 360° e usa i tasti{' '}
                      <strong className="text-[#f2d594]">Quota ±</strong> a destra per salire o
                      scendere.
                    </div>
                  </>
                )}

                {mobileSheet === 'guide' && (
                  <div className="w-full">
                    <TourGuidePanel
                      tourStatus={tourStatus}
                      viewedLandmarkId={telemetry.viewedLandmarkId}
                      expanded={true}
                      speechMuted={speechMuted}
                      speechSpeaking={speechSpeaking}
                      speechSupported={speechSupported}
                      tourStops={tourStops}
                      monumentTitle={monumentTitle}
                      onToggleExpand={() => setMobileSheet('none')}
                      onToggleSpeechMute={onToggleSpeechMute}
                      onStartOrToggleTour={() => {
                        onStartOrToggleTour();
                        setMobileSheet('none');
                      }}
                      onStopTour={onStopTour}
                      onStepTour={onStepTour}
                      onSelectStop={(idx) => {
                        onSelectTourStop(idx);
                        setMobileSheet('none');
                      }}
                    />
                  </div>
                )}

                {mobileSheet === 'photos' && (
                  <div className="w-full">
                    <DetailsDrawer
                      selectedDetailId={selectedDetailId}
                      details={details}
                      monumentTitle={monumentTitle}
                      onSelectDetail={(detail) => {
                        onSelectDetail(detail);
                        setMobileSheet('none');
                      }}
                      onClose={() => setMobileSheet('none')}
                    />
                  </div>
                )}

                {mobileSheet === 'map' && (
                  <div className="flex flex-col items-center py-1">
                    {renderMinimap ? (
                      renderMinimap({
                        telemetry,
                        onTeleport: (wx, wz) => {
                          onTeleport(wx, wz);
                          setMobileSheet('none');
                        },
                      })
                    ) : (
                      <Minimap
                        telemetry={telemetry}
                        onTeleport={(wx, wz) => {
                          onTeleport(wx, wz);
                          setMobileSheet('none');
                        }}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 4-Tab Thumb-Zone Mobile Bottom Navigation Bar */}
          <nav
            aria-label="Menu mobile"
            className="pointer-events-auto grid grid-cols-4 gap-1.5 bg-[#0d111a]/92 backdrop-blur-md border border-[#e4c686]/32 rounded-2xl p-1.5 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => toggleMobileSheet('views')}
              className={`min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium border transition-colors ${
                mobileSheet === 'views'
                  ? 'bg-[#c99e48]/30 border-[#f2d594] text-[#fff6df]'
                  : 'bg-[#151b27]/80 border-transparent text-[#d8cfc0]'
              }`}
            >
              <Eye className="w-4 h-4 text-[#f2d594]" />
              <span>Viste 3D</span>
            </button>

            <button
              type="button"
              onClick={() => toggleMobileSheet('guide')}
              className={`min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium border transition-colors ${
                mobileSheet === 'guide'
                  ? 'bg-[#c99e48]/30 border-[#f2d594] text-[#fff6df]'
                  : 'bg-[#151b27]/80 border-transparent text-[#d8cfc0]'
              }`}
            >
              <BookOpen className="w-4 h-4 text-[#f2d594]" />
              <span>Guida</span>
            </button>

            <button
              type="button"
              onClick={() => toggleMobileSheet('photos')}
              className={`min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium border transition-colors ${
                mobileSheet === 'photos'
                  ? 'bg-[#c99e48]/30 border-[#f2d594] text-[#fff6df]'
                  : 'bg-[#151b27]/80 border-transparent text-[#d8cfc0]'
              }`}
            >
              <Camera className="w-4 h-4 text-[#f2d594]" />
              <span>Foto 3D</span>
            </button>

            <button
              type="button"
              onClick={() => toggleMobileSheet('map')}
              className={`min-h-[46px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium border transition-colors ${
                mobileSheet === 'map'
                  ? 'bg-[#c99e48]/30 border-[#f2d594] text-[#fff6df]'
                  : 'bg-[#151b27]/80 border-transparent text-[#d8cfc0]'
              }`}
            >
              <MapIcon className="w-4 h-4 text-[#f2d594]" />
              <span>Mappa</span>
            </button>
          </nav>
        </div>
      </div>

      {/* Transient Toast Notification (responsive for both desktop & mobile) */}
      <div
        aria-live="polite"
        className={`fixed top-16 md:top-5 left-1/2 -translate-x-1/2 z-30 transition-opacity duration-300 pointer-events-none max-w-[92vw] ${
          toastMessage ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {toastMessage && (
          <div className="bg-[#0e131e]/94 border border-[#e4c686]/45 text-[#f7e7c2] px-3.5 py-2 rounded-lg text-xs font-medium shadow-2xl truncate">
            {toastMessage}
          </div>
        )}
      </div>
    </>
  );
};
