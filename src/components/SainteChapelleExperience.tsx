import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { ArchitecturalDetail } from '../data/architecturalDetails';
import { SAINTE_CHAPELLE_DETAILS } from '../data/sainteChapelleDetails';
import { SAINTE_CHAPELLE_TOUR_STOPS } from '../data/sainteChapelleTour';
import { SainteChapelleEngine } from '../scene/sainteChapelle/SainteChapelleEngine';
import {
  SAINTE_CHAPELLE_PRESET_ORDER,
  SAINTE_CHAPELLE_PRESETS,
  type SainteChapellePresetId,
} from '../scene/sainteChapelle/types';
import type {
  CameraMode,
  LightingMode,
  TelemetrySnapshot,
  TourStatus,
} from '../scene/types';
import { screenWakeLock } from '../utils/screenWakeLock';
import { tourNarrator } from '../utils/tourSpeech';
import { HudOverlay } from './HudOverlay';
import { SainteChapelleMinimap } from './SainteChapelleMinimap';

const INITIAL_SAINTE_CHAPELLE_TELEMETRY: TelemetrySnapshot = {
  zone: 'Cour du Mai · Palais de la Cité',
  altitude: 4.4,
  x: -3.2,
  z: 41.0,
  dirX: 0.08,
  dirY: 0.24,
  dirZ: -0.97,
  viewedLandmarkId: SAINTE_CHAPELLE_TOUR_STOPS[0].id,
};

const INITIAL_TOUR_STATUS: TourStatus = {
  active: false,
  playing: false,
  stopIndex: 0,
  stage: 'dwelling',
  progress: 0,
};

interface SainteChapelleExperienceProps {
  autoStartTour?: boolean;
  onExitToCatalog: () => void;
}

export const SainteChapelleExperience: React.FC<SainteChapelleExperienceProps> = ({
  autoStartTour = false,
  onExitToCatalog,
}) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SainteChapelleEngine | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const autoStartHandledRef = useRef(false);

  const [cameraMode, setCameraMode] = useState<CameraMode>('explore');
  const [lightingMode, setLightingMode] = useState<LightingMode>('day');
  const [activePreset, setActivePreset] = useState<SainteChapellePresetId | null>('courtyard');
  const [telemetry, setTelemetry] = useState<TelemetrySnapshot>(INITIAL_SAINTE_CHAPELLE_TELEMETRY);
  const [tourStatus, setTourStatus] = useState<TourStatus>(INITIAL_TOUR_STATUS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [showMinimap, setShowMinimap] = useState(true);
  const [showHelp, setShowHelp] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [guideExpanded, setGuideExpanded] = useState(false);
  const [selectedDetailId, setSelectedDetailId] = useState<string>(SAINTE_CHAPELLE_DETAILS[0].id);
  const [contextLost, setContextLost] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [curtainMounted, setCurtainMounted] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [loadLabel, setLoadLabel] = useState('Preparazione Sainte-Chapelle de Paris 3D…');
  const [speechMuted, setSpeechMuted] = useState(false);
  const [speechSpeaking, setSpeechSpeaking] = useState(false);
  const speechSupported = tourNarrator.isSupported();
  const lastSpokenStopRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  useEffect(() => {
    const unsubscribe = tourNarrator.subscribe((speaking) => {
      setSpeechSpeaking(speaking);
      engineRef.current?.setTourHoldForSpeech(speaking);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!tourStatus.active) {
      tourNarrator.stop(true);
      lastSpokenStopRef.current = null;
      return;
    }

    if (!tourStatus.playing) {
      tourNarrator.pause();
      return;
    }

    if (tourStatus.stage === 'traveling') {
      tourNarrator.stop(true);
      lastSpokenStopRef.current = null;
      return;
    }

    if (speechMuted) {
      tourNarrator.stop(false);
      return;
    }

    if (lastSpokenStopRef.current !== tourStatus.stopIndex) {
      const stop = SAINTE_CHAPELLE_TOUR_STOPS[tourStatus.stopIndex];
      if (stop) {
        lastSpokenStopRef.current = tourStatus.stopIndex;
        tourNarrator.speak(stop.narrationScript);
      }
    } else {
      tourNarrator.resume();
    }
  }, [tourStatus.active, tourStatus.playing, tourStatus.stopIndex, tourStatus.stage, speechMuted]);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    let curtainFadeTimer: number | null = null;
    autoStartHandledRef.current = false;
    setSceneReady(false);
    setCurtainMounted(true);
    setLoadProgress(0);

    const engine = new SainteChapelleEngine(mount, {
      onTelemetry: (snap) => setTelemetry(snap),
      onTourStatus: (status) => setTourStatus(status),
      onModeChange: (mode) => setCameraMode(mode),
      onToast: (msg) => showToast(msg),
      onLoadProgress: (progress, label) => {
        setLoadProgress(progress);
        setLoadLabel(label);
      },
      onReady: () => {
        setLoadProgress(100);
        setSceneReady(true);
        curtainFadeTimer = window.setTimeout(() => {
          setCurtainMounted(false);
        }, 520);

        if (autoStartTour && !autoStartHandledRef.current) {
          autoStartHandledRef.current = true;
          setActivePreset(null);
          engine.toggleTourPlayPause();
        } else {
          showToast('Esplora la Sainte-Chapelle in scala 1:1 o avvia il Tour Guidato');
        }
      },
      onContextLost: () => setContextLost(true),
      onContextRestored: () => setContextLost(false),
    });

    engineRef.current = engine;
    screenWakeLock.start();

    return () => {
      if (curtainFadeTimer !== null) {
        window.clearTimeout(curtainFadeTimer);
      }
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      screenWakeLock.stop();
      tourNarrator.dispose();
      engine.dispose();
      engineRef.current = null;
    };
  }, [autoStartTour, showToast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'KeyH' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleCameraModeChange = useCallback((mode: CameraMode) => {
    setCameraMode(mode);
    engineRef.current?.setCameraMode(mode);
  }, []);

  const handleLightingModeChange = useCallback((mode: LightingMode) => {
    setLightingMode(mode);
    engineRef.current?.setLightingMode(mode);
  }, []);

  const handleSelectPreset = useCallback((preset: SainteChapellePresetId) => {
    setActivePreset(preset);
    engineRef.current?.stopGuidedTour();
    engineRef.current?.applyPreset(preset);
  }, []);

  const handleSelectDetail = useCallback((detail: ArchitecturalDetail) => {
    setSelectedDetailId(detail.id);
    setActivePreset(null);
    engineRef.current?.stopGuidedTour();
    engineRef.current?.focusCamera(detail.cameraFocus);
  }, []);

  const handleToggleDetails = useCallback(() => {
    setShowDetails((prev) => {
      const next = !prev;
      if (next) {
        setShowHelp(false);
      }
      return next;
    });
  }, []);

  const handleStartOrToggleTour = useCallback(() => {
    setShowDetails(false);
    setShowHelp(false);
    setActivePreset(null);
    void screenWakeLock.ensureActive();

    if (!tourStatus.active && !speechMuted) {
      const firstStop = SAINTE_CHAPELLE_TOUR_STOPS[tourStatus.stopIndex] ?? SAINTE_CHAPELLE_TOUR_STOPS[0];
      lastSpokenStopRef.current = tourStatus.stopIndex;
      tourNarrator.speak(firstStop.narrationScript);
    } else if (tourStatus.active && !tourStatus.playing && !speechMuted) {
      tourNarrator.unlockOnUserGesture();
    }

    engineRef.current?.toggleTourPlayPause();
  }, [tourStatus.active, tourStatus.playing, tourStatus.stopIndex, speechMuted]);

  const handleStopTour = useCallback(() => {
    tourNarrator.stop(true);
    lastSpokenStopRef.current = null;
    engineRef.current?.stopGuidedTour();
    showToast('Tour Guidato concluso · Esplorazione libera attiva');
  }, [showToast]);

  const handleStepTour = useCallback(
    (delta: number) => {
      setShowDetails(false);
      setActivePreset(null);
      if (!speechMuted) {
        tourNarrator.unlockOnUserGesture();
      }
      engineRef.current?.stepTour(delta);
    },
    [speechMuted]
  );

  const handleSelectTourStop = useCallback(
    (index: number) => {
      setShowDetails(false);
      setActivePreset(null);
      if (!speechMuted) {
        tourNarrator.unlockOnUserGesture();
      }
      engineRef.current?.navigateToTourStop(index, true, true);
    },
    [speechMuted]
  );

  const handleToggleSpeechMute = useCallback(() => {
    setSpeechMuted((prev) => {
      const next = !prev;
      tourNarrator.setMuted(next);
      if (
        !next &&
        tourStatus.active &&
        tourStatus.playing &&
        tourStatus.stage === 'dwelling'
      ) {
        const stop = SAINTE_CHAPELLE_TOUR_STOPS[tourStatus.stopIndex];
        if (stop) {
          lastSpokenStopRef.current = tourStatus.stopIndex;
          tourNarrator.speak(stop.narrationScript);
        }
      }
      showToast(next ? 'Voce guida disattivata' : 'Voce guida italiana attivata');
      return next;
    });
  }, [tourStatus.active, tourStatus.playing, tourStatus.stage, tourStatus.stopIndex, showToast]);

  const handleTeleport = useCallback(
    (worldX: number, worldZ: number, floor?: 'lower' | 'upper') => {
      setActivePreset(null);
      engineRef.current?.stopGuidedTour();
      engineRef.current?.teleportFromMinimap(worldX, worldZ, floor);
    },
    []
  );

  const handleTouchMoveChange = useCallback((forward: number, right: number) => {
    engineRef.current?.setTouchMove(forward, right);
  }, []);

  const handleTouchElevationChange = useCallback((up: number) => {
    engineRef.current?.setTouchElevation(up);
  }, []);

  return (
    <main className="relative w-screen h-screen h-[100dvh] overflow-hidden bg-[#0b0f17] touch-none select-none">
      {/* Dedicated isolated WebGL mount container */}
      <div
        ref={canvasMountRef}
        className="fixed inset-0 w-full h-full cursor-grab active:cursor-grabbing touch-none"
        aria-label="Vista 3D interattiva della Sainte-Chapelle de Paris"
      />

      {contextLost && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0b0f17]/95 p-6 text-center">
          <div className="max-w-md border border-[#e4c686]/35 rounded-xl bg-[#111724] p-6">
            <h2 className="font-display text-lg text-[#f2d594]">
              Contesto grafico WebGL sospeso
            </h2>
            <p className="mt-2 text-sm text-[#cfc7b8]">
              Il browser ha temporaneamente interrotto il rendering 3D. Ricarica la pagina se la
              vista non riprende automaticamente.
            </p>
          </div>
        </div>
      )}

      {/* Single-pass loading curtain */}
      {curtainMounted && (
        <div
          aria-live="polite"
          aria-busy={!sceneReady}
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0b0f17] px-6 transition-opacity duration-500 ${
            sceneReady ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div className="w-full max-w-md text-center">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#c8b282]/80">
              Parigi · Palais de la Cité · Scala 1:1
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-wide text-[#f2d594]">
              Sainte-Chapelle
            </h1>
            <div className="mt-6 h-[2px] w-full overflow-hidden rounded-full bg-[#1e2636]">
              <div
                className="h-full bg-[#e4c686] transition-[width] duration-200 ease-out"
                style={{ width: `${Math.max(4, Math.min(100, loadProgress))}%` }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-[#cfc7b8]/85">
              <span className="truncate pr-3">{loadLabel}</span>
              <span className="tabular-nums font-medium text-[#f2d594]">{loadProgress}%</span>
            </div>
          </div>
        </div>
      )}

      {sceneReady && (
        <HudOverlay<SainteChapellePresetId>
          cameraMode={cameraMode}
          lightingMode={lightingMode}
          activePreset={activePreset}
          telemetry={telemetry}
          tourStatus={tourStatus}
          toastMessage={toastMessage}
          dockCollapsed={dockCollapsed}
          showMinimap={showMinimap}
          showHelp={showHelp}
          showDetails={showDetails}
          guideExpanded={guideExpanded}
          selectedDetailId={selectedDetailId}
          speechMuted={speechMuted}
          speechSpeaking={speechSpeaking}
          speechSupported={speechSupported}
          monumentTitle="Sainte-Chapelle de Paris"
          monumentMobileTitle="Sainte-Chapelle"
          monumentSubtitle="Scala 1:1 · 36 m · 15 Vetrate da 15,4 m · Guglia 75 m"
          presets={SAINTE_CHAPELLE_PRESETS}
          presetOrder={SAINTE_CHAPELLE_PRESET_ORDER}
          tourStops={SAINTE_CHAPELLE_TOUR_STOPS}
          details={SAINTE_CHAPELLE_DETAILS}
          renderMinimap={({ telemetry: snap }) => (
            <SainteChapelleMinimap telemetry={snap} onTeleport={handleTeleport} />
          )}
          onExitToCatalog={onExitToCatalog}
          onCameraModeChange={handleCameraModeChange}
          onLightingModeChange={handleLightingModeChange}
          onSelectPreset={handleSelectPreset}
          onSelectDetail={handleSelectDetail}
          onTeleport={handleTeleport}
          onToggleDock={() => setDockCollapsed((prev) => !prev)}
          onToggleMinimap={() => setShowMinimap((prev) => !prev)}
          onToggleHelp={() => {
            setShowHelp((prev) => {
              const next = !prev;
              if (next) setShowDetails(false);
              return next;
            });
          }}
          onToggleDetails={handleToggleDetails}
          onToggleGuideExpand={() => setGuideExpanded((prev) => !prev)}
          onToggleSpeechMute={handleToggleSpeechMute}
          onStartOrToggleTour={handleStartOrToggleTour}
          onStopTour={handleStopTour}
          onStepTour={handleStepTour}
          onSelectTourStop={handleSelectTourStop}
          onTouchMoveChange={handleTouchMoveChange}
          onTouchElevationChange={handleTouchElevationChange}
        />
      )}
    </main>
  );
};
