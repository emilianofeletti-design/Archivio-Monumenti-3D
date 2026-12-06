import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CHARTRES_TOUR_STOPS,
  detectChartresViewedLandmark,
} from '../../data/chartresTour';
import type { EngineCallbacks } from '../NotreDameEngine';
import type {
  CameraFocusTarget,
  CameraMode,
  LightingMode,
  TelemetrySnapshot,
} from '../types';
import {
  buildChartresCathedral,
  type ChartresBuildResult,
} from './chartresBuilder';
import {
  CHEVET_CENTER_Z,
  isInsideChartresPlan,
  LABYRINTH_CENTER_Z,
  LABYRINTH_RADIUS,
  resolveChartresCollision,
  TRANSEPT_EAST_Z,
  TRANSEPT_WEST_Z,
  WEST_FACADE_Z,
} from './collision';
import {
  buildChartresParvis,
  type ChartresParvisObjects,
} from './parvisBuilder';
import {
  createChartresMaterialLibrary,
  preloadChartresTextureAssets,
  type ChartresMaterialLibrary,
} from './textures';
import {
  CHARTRES_PRESETS,
  type ChartresPresetId,
} from './types';

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function detectChartresZone(x: number, y: number, z: number): string {
  if (y > 42.0) return 'Vista Aerea · Guglie Asimmetriche (105 m e 113 m)';

  if (isInsideChartresPlan(x, z) && y <= 38.0) {
    if (Math.hypot(x, z - LABYRINTH_CENTER_Z) <= LABYRINTH_RADIUS + 2.5) {
      return 'Navata Centrale · Labirinto del 1200 (Ø 12,85 m)';
    }
    if (z >= TRANSEPT_WEST_Z) {
      return 'Navata Centrale · Pilieri Cantonati e Volte (37 m)';
    }
    if (z >= TRANSEPT_EAST_Z) {
      if (x < -12.0) return 'Transetto Nord · Rosone di Bianca di Castiglia';
      if (x > 12.0) return 'Transetto Sud · Rosone dell’Apocalisse';
      return 'Crociera del Transetto · Incrocio Monumentale';
    }
    if (Math.hypot(x - -10.8, z - -11.5) <= 4.5) {
      return 'Deambulatorio Nord · Cappella di Notre-Dame du Pilier';
    }
    if (x > 12.0 && Math.abs(z - -16.5) <= 6.0) {
      return 'Deambulatorio Sud · Notre-Dame de la Belle Verrière';
    }
    if (Math.abs(x) <= 8.4 && z >= CHEVET_CENTER_Z) {
      return 'Coro · Clôture Scolpita e Assunzione di Bridan';
    }
    return 'Doppio Deambulatorio · Cappelle Radiali e Clôture';
  }

  if (x < -31.5 && Math.abs(z - 1.0) <= 12.0) {
    return 'Portico Nord dell’Alleanza · Tre Campate Scolpite';
  }
  if (x > 31.5 && Math.abs(z - 1.0) <= 12.0) {
    return 'Portico Sud del Giudizio Universale';
  }
  if (z >= WEST_FACADE_Z - 2.0 && z <= WEST_FACADE_Z + 12.0 && Math.abs(x) <= 18.5) {
    return 'Portale Reale (1145) & L’Ange au Cadran';
  }

  return 'Parvis & Cloître Notre-Dame · Chartres';
}

interface ChartresLightingTarget {
  mode: LightingMode;
  skyHex: number;
  fogHex: number;
  fogDensity: number;
  sunHex: number;
  sunIntensity: number;
  sunPos: [number, number, number];
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  fillIntensity: number;
  interiorIntensity: number;
  sanctuarySpotIntensity: number;
  belleVerriereIntensity: number;
  glassEmissive: number;
  roseEmissive: number;
  lampIntensity: number;
  candleEmissive: number;
  exposure: number;
}

const CHARTRES_LIGHTING_PRESETS: Record<LightingMode, ChartresLightingTarget> = {
  day: {
    mode: 'day',
    skyHex: 0x8eb8e0,
    fogHex: 0xa6c6e4,
    fogDensity: 0.0014,
    sunHex: 0xfff4df,
    sunIntensity: 2.05,
    sunPos: [92, 136, 112],
    hemiSkyHex: 0xe3f1ff,
    hemiGroundHex: 0x887965,
    hemiIntensity: 0.88,
    fillIntensity: 0.48,
    interiorIntensity: 3.1,
    sanctuarySpotIntensity: 92,
    belleVerriereIntensity: 4.2,
    glassEmissive: 1.16,
    roseEmissive: 1.08,
    lampIntensity: 0.0,
    candleEmissive: 1.6,
    exposure: 1.05,
  },
  sunset: {
    mode: 'sunset',
    skyHex: 0xd98055,
    fogHex: 0xcf7850,
    fogDensity: 0.0018,
    sunHex: 0xff9a4b,
    sunIntensity: 2.2,
    sunPos: [-98, 34, 138], // golden sunset shining directly through the West Rose onto the Labyrinth!
    hemiSkyHex: 0xffc694,
    hemiGroundHex: 0x5c3c2e,
    hemiIntensity: 0.72,
    fillIntensity: 0.36,
    interiorIntensity: 3.4,
    sanctuarySpotIntensity: 102,
    belleVerriereIntensity: 4.8,
    glassEmissive: 1.38,
    roseEmissive: 1.56,
    lampIntensity: 2.2,
    candleEmissive: 2.4,
    exposure: 1.04,
  },
  night: {
    mode: 'night',
    skyHex: 0x0a1122,
    fogHex: 0x0b1428,
    fogDensity: 0.0022,
    sunHex: 0x7a96d1,
    sunIntensity: 0.38,
    sunPos: [74, 118, -68],
    hemiSkyHex: 0x2d4478,
    hemiGroundHex: 0x191410,
    hemiIntensity: 0.44,
    fillIntensity: 0.22,
    interiorIntensity: 4.1,
    sanctuarySpotIntensity: 124,
    belleVerriereIntensity: 3.6,
    glassEmissive: 0.44, // strictly <= 0.55 per visual-audit-and-qa skill!
    roseEmissive: 0.48,
    lampIntensity: 5.2,
    candleEmissive: 3.4,
    exposure: 1.14,
  },
};

const _fwd = new THREE.Vector3();
const _right = new THREE.Vector3();
const _lookDir = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _offset = new THREE.Vector3();
const _worldDir = new THREE.Vector3();
const _tmpColor = new THREE.Color();
const _targetSunPos = new THREE.Vector3();
const _splinePoint = new THREE.Vector3();
const _splineAhead = new THREE.Vector3();
const _curLook = new THREE.Vector3();

function shortestAngleDiff(current: number, target: number): number {
  let diff = (target - current) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

export class ChartresEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;

  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private envTex: THREE.Texture | null = null;
  private mats: ChartresMaterialLibrary | null = null;
  private cathedral: ChartresBuildResult | null = null;
  private parvis: ChartresParvisObjects | null = null;

  private hemiLight: THREE.HemisphereLight | null = null;
  private sunLight: THREE.DirectionalLight | null = null;
  private fillLight: THREE.DirectionalLight | null = null;
  private nightSpotLights: THREE.SpotLight[] = [];
  private initialized = false;

  private lightingTarget: ChartresLightingTarget = CHARTRES_LIGHTING_PRESETS.day;
  private mode: CameraMode = 'explore';

  // Default camera: Parvis facing Royal Portal & Asymmetrical Spires
  private pos = new THREE.Vector3(-4.5, 4.2, 98.0);
  private yaw = -0.09;
  private pitch = 0.24;
  private velForward = 0;
  private velRight = 0;
  private velUp = 0;

  private orbitTarget = new THREE.Vector3(0, 32, 12);
  private orbitRadius = 132;
  private targetOrbitRadius = 132;
  private orbitTheta = 0.62;
  private orbitPhi = 0.96;

  private transitionActive = false;
  private goalPos = new THREE.Vector3();
  private goalYaw = 0;
  private goalPitch = 0;
  private goalOrbitTarget = new THREE.Vector3();
  private goalOrbitRadius = 132;
  private goalOrbitTheta = 0.62;
  private goalOrbitPhi = 0.96;

  // Guided Tour State
  private tourActive = false;
  private tourPlaying = false;
  private tourHoldForSpeech = false;
  private tourStopIndex = 0;
  private tourStage: 'traveling' | 'dwelling' = 'dwelling';
  private tourCurve: THREE.CatmullRomCurve3 | null = null;
  private tourDwellPosCurve: THREE.CatmullRomCurve3 | null = null;
  private tourDwellLookCurve: THREE.CatmullRomCurve3 | null = null;
  private tourTravelElapsed = 0;
  private tourTravelDuration = 4.0;
  private tourDwellElapsed = 0;
  private tourStartLookAt = new THREE.Vector3(0, 38, 62);
  private tourEndLookAt = new THREE.Vector3(0, 38, 62);
  private lastTourEmitAt = 0;

  private keys: Record<string, boolean> = {};
  private isDragging = false;
  private activeLookPointerId: number | null = null;
  private activeTouchCount = 0;
  private lastX = 0;
  private lastY = 0;
  private lastPinchDist = 0;

  private touchMoveForward = 0;
  private touchMoveRight = 0;
  private touchMoveUp = 0;

  private clock = new THREE.Clock();
  private frameId = 0;
  private isDisposed = false;
  private lastTelemetryAt = 0;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(CHARTRES_LIGHTING_PRESETS.day.skyHex);
    this.scene.fog = new THREE.FogExp2(
      CHARTRES_LIGHTING_PRESETS.day.fogHex,
      CHARTRES_LIGHTING_PRESETS.day.fogDensity
    );

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(56, width / height, 0.25, 780);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = CHARTRES_LIGHTING_PRESETS.day.exposure;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.56;
    roomEnv.dispose();
    pmremGenerator.dispose();

    this.bindViewportEvents();
    void this.initializeScene();
  }

  private yieldToPaint(): Promise<void> {
    return new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        resolve();
      };
      requestAnimationFrame(done);
      window.setTimeout(done, 60);
    });
  }

  private async initializeScene() {
    this.callbacks.onLoadProgress?.(6, 'Caricamento vetrate Blu di Chartres, Labirinto e sculture…');

    const fontReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? Promise.race([
            document.fonts.ready.then(() => undefined),
            new Promise<void>((resolve) => window.setTimeout(resolve, 350)),
          ])
        : Promise.resolve();

    await Promise.all([
      preloadChartresTextureAssets((loaded, total) => {
        if (this.isDisposed) return;
        const pct = 6 + Math.round((loaded / Math.max(1, total)) * 68);
        this.callbacks.onLoadProgress?.(
          pct,
          'Caricamento vetrate Blu di Chartres, Labirinto e sculture…'
        );
      }),
      fontReady,
    ]);

    if (this.isDisposed) return;

    this.callbacks.onLoadProgress?.(
      78,
      'Costruzione Notre-Dame de Chartres, Guglie Asimmetriche e Labirinto 1:1…'
    );
    await this.yieldToPaint();
    if (this.isDisposed) return;

    const maxAniso = Math.min(this.renderer.capabilities.getMaxAnisotropy(), 16);
    const mats = createChartresMaterialLibrary(maxAniso);
    this.mats = mats;

    const cathedral = buildChartresCathedral(mats);
    this.cathedral = cathedral;
    this.scene.add(cathedral.group);

    const parvis = buildChartresParvis(mats);
    this.parvis = parvis;
    this.scene.add(parvis.group);

    const t = this.lightingTarget;
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.setHex(t.skyHex);
    }
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.setHex(t.fogHex);
      this.scene.fog.density = t.fogDensity;
    }
    this.renderer.toneMappingExposure = t.exposure;

    const hemiLight = new THREE.HemisphereLight(
      t.hemiSkyHex,
      t.hemiGroundHex,
      t.hemiIntensity
    );
    this.hemiLight = hemiLight;
    this.scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(t.sunHex, t.sunIntensity);
    sunLight.position.set(...t.sunPos);
    _targetSunPos.set(...t.sunPos);
    sunLight.castShadow = !this.isSoftwareGl;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 12;
    sunLight.shadow.camera.far = 420;
    sunLight.shadow.camera.left = -110;
    sunLight.shadow.camera.right = 110;
    sunLight.shadow.camera.top = 125;
    sunLight.shadow.camera.bottom = -110;
    sunLight.shadow.bias = -0.0007;
    sunLight.shadow.normalBias = 0.04;
    this.sunLight = sunLight;
    this.scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0xb8d4f4, t.fillIntensity);
    fillLight.position.set(-85, 68, 110);
    this.fillLight = fillLight;
    this.scene.add(fillLight);

    // Architectural night spotlights illuminating Royal Portal, Spires & Transept Porches
    const spotConfigs: Array<[number, number, number, number, number, number]> = [
      [0, 10, 88, 0, 28, 65],
      [-22, 32, 82, -12.2, 74, 59.5],
      [22, 32, 82, 12.2, 70, 59.5],
      [-48, 12, 1, -35, 14, 1],
    ];
    spotConfigs.forEach(([sx, sy, sz, tx, ty, tz]) => {
      const sp = new THREE.SpotLight(0xffd088, 0, 180, Math.PI / 3.0, 0.55, 1.0);
      sp.position.set(sx, sy, sz);
      sp.target.position.set(tx, ty, tz);
      this.scene.add(sp);
      this.scene.add(sp.target);
      this.nightSpotLights.push(sp);
    });

    mats.belleVerriereMat.emissiveIntensity = t.glassEmissive;
    mats.chartresLancetMat.emissiveIntensity = t.glassEmissive;
    mats.westRoseMat.emissiveIntensity = t.roseEmissive;
    mats.transeptRoseMat.emissiveIntensity = t.roseEmissive;
    mats.candleGlowMat.emissiveIntensity = t.candleEmissive;
    cathedral.sanctuarySpotLight.intensity = t.sanctuarySpotIntensity;
    cathedral.belleVerriereLight.intensity = t.belleVerriereIntensity;

    this.syncCameraImmediate();

    this.callbacks.onLoadProgress?.(94, 'Compilazione shader e vetrate di Chartres…');
    await this.yieldToPaint();
    if (this.isDisposed) return;

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.renderer.render(this.scene, this.camera);

    this.initialized = true;
    this.bindInteractiveEvents();
    this.clock.start();
    this.lastTelemetryAt = 0;
    this.emitTelemetry(performance.now());
    this.callbacks.onLoadProgress?.(100, 'Pronto');
    this.callbacks.onReady?.();

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  private syncCameraImmediate() {
    this.camera.position.copy(this.pos);
    _lookDir.set(
      -Math.sin(this.yaw) * Math.cos(this.pitch),
      Math.sin(this.pitch),
      -Math.cos(this.yaw) * Math.cos(this.pitch)
    );
    _lookTarget.copy(this.pos).add(_lookDir);
    this.camera.lookAt(_lookTarget);
  }

  private syncYawPitchFromLookAt(from: THREE.Vector3, target: THREE.Vector3) {
    _lookDir.copy(target).sub(from);
    const len = _lookDir.length();
    if (len < 0.0001) return;
    _lookDir.divideScalar(len);
    this.yaw = Math.atan2(-_lookDir.x, -_lookDir.z);
    this.pitch = Math.asin(THREE.MathUtils.clamp(_lookDir.y, -0.95, 0.95));
  }

  public setTourHoldForSpeech(hold: boolean) {
    this.tourHoldForSpeech = hold;
  }

  private buildDwellCurves(stopIndex: number) {
    const stop = CHARTRES_TOUR_STOPS[stopIndex];
    const posPts: THREE.Vector3[] = [new THREE.Vector3(...stop.cameraPos)];
    const lookPts: THREE.Vector3[] = [new THREE.Vector3(...stop.lookAt)];

    for (const angle of stop.dwellAngles) {
      const p = new THREE.Vector3(...angle.cameraPos);
      const l = new THREE.Vector3(...angle.lookAt);
      const prevP = posPts[posPts.length - 1];
      const prevL = lookPts[lookPts.length - 1];
      if (p.distanceToSquared(prevP) > 0.09 || l.distanceToSquared(prevL) > 0.09) {
        if (p.distanceToSquared(prevP) <= 0.01) p.x += 0.05;
        if (l.distanceToSquared(prevL) <= 0.01) l.x += 0.05;
        posPts.push(p);
        lookPts.push(l);
      }
    }

    if (posPts.length >= 2) {
      this.tourDwellPosCurve = new THREE.CatmullRomCurve3(posPts, false, 'centripetal', 0.4);
      this.tourDwellLookCurve = new THREE.CatmullRomCurve3(lookPts, false, 'centripetal', 0.4);
    } else {
      this.tourDwellPosCurve = null;
      this.tourDwellLookCurve = null;
    }
  }

  private getCurrentDwellAngleLabel(stopIndex: number, dwellProgress: number): string | undefined {
    const stop = CHARTRES_TOUR_STOPS[stopIndex];
    if (!stop.dwellAngles.length) return undefined;
    if (dwellProgress < 0.08) return 'Inquadratura principale';
    const sweepU = THREE.MathUtils.clamp((dwellProgress - 0.08) / 0.92, 0, 0.999);
    const angleIdx = Math.floor(sweepU * stop.dwellAngles.length);
    return stop.dwellAngles[angleIdx]?.label;
  }

  private emitTourStatus(force = false) {
    const now = performance.now();
    if (!force && now - this.lastTourEmitAt < 90) return;
    this.lastTourEmitAt = now;

    const stop = CHARTRES_TOUR_STOPS[this.tourStopIndex];
    const progress =
      this.tourStage === 'traveling'
        ? THREE.MathUtils.clamp(
            this.tourTravelElapsed / Math.max(0.1, this.tourTravelDuration),
            0,
            1
          )
        : THREE.MathUtils.clamp(this.tourDwellElapsed / Math.max(1, stop.dwellSeconds), 0, 1);

    this.callbacks.onTourStatus?.({
      active: this.tourActive,
      playing: this.tourPlaying,
      stopIndex: this.tourStopIndex,
      stage: this.tourStage,
      progress,
      dwellAngleLabel:
        this.tourStage === 'dwelling'
          ? this.getCurrentDwellAngleLabel(this.tourStopIndex, progress)
          : undefined,
    });
  }

  private buildSafeTourCurve(fromIndex: number, toIndex: number): THREE.CatmullRomCurve3 | null {
    const targetStop = CHARTRES_TOUR_STOPS[toIndex];
    const pts: THREE.Vector3[] = [];

    if (toIndex === fromIndex + 1) {
      pts.push(this.pos.clone());
      targetStop.approachFromPrev.forEach(([wx, wy, wz]) => {
        pts.push(new THREE.Vector3(wx, wy, wz));
      });
      pts.push(new THREE.Vector3(...targetStop.cameraPos));
    } else if (toIndex === fromIndex - 1) {
      const prevStop = CHARTRES_TOUR_STOPS[fromIndex];
      pts.push(this.pos.clone());
      for (let i = prevStop.approachFromPrev.length - 1; i >= 0; i--) {
        const [wx, wy, wz] = prevStop.approachFromPrev[i];
        pts.push(new THREE.Vector3(wx, wy, wz));
      }
      pts.push(new THREE.Vector3(...targetStop.cameraPos));
    } else if (toIndex === 0 && fromIndex === CHARTRES_TOUR_STOPS.length - 1) {
      pts.push(this.pos.clone());
      pts.push(new THREE.Vector3(-36, 38, 86));
      pts.push(new THREE.Vector3(...targetStop.cameraPos));
    } else {
      const fromStop = CHARTRES_TOUR_STOPS[fromIndex];
      if (fromStop && fromStop.phase === 'Esterno' && targetStop.phase === 'Esterno') {
        const midX = (this.pos.x + targetStop.cameraPos[0]) * 0.5;
        const midZ = (this.pos.z + targetStop.cameraPos[2]) * 0.5;
        const safeY = Math.max(this.pos.y, targetStop.cameraPos[1], 56);
        pts.push(this.pos.clone());
        pts.push(new THREE.Vector3(midX, safeY, midZ));
        pts.push(new THREE.Vector3(...targetStop.cameraPos));
      } else {
        return null;
      }
    }

    const filtered: THREE.Vector3[] = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      if (pts[i].distanceToSquared(filtered[filtered.length - 1]) > 0.25) {
        filtered.push(pts[i]);
      }
    }

    if (filtered.length < 2) return null;
    return new THREE.CatmullRomCurve3(filtered, false, 'centripetal', 0.35);
  }

  public startGuidedTour(stopIndex = 0) {
    if (this.mode !== 'explore') {
      this.setCameraMode('explore', true);
    }
    this.cancelTransition();
    this.tourActive = true;
    this.tourPlaying = true;
    this.navigateToTourStop(stopIndex, true, false);
    this.callbacks.onToast?.('Tour Guidato avviato · Dal Parvis al Labirinto e alle Guglie di Chartres');
  }

  public toggleTourPlayPause() {
    if (!this.tourActive) {
      this.startGuidedTour(this.tourStopIndex);
      return;
    }
    this.tourPlaying = !this.tourPlaying;
    if (this.tourPlaying && this.mode !== 'explore') {
      this.setCameraMode('explore', true);
    }
    this.emitTourStatus(true);
    this.callbacks.onToast?.(
      this.tourPlaying ? 'Tour Guidato ripreso' : 'Tour Guidato in pausa — esplora liberamente'
    );
  }

  public stopGuidedTour() {
    this.tourActive = false;
    this.tourPlaying = false;
    this.tourHoldForSpeech = false;
    this.tourCurve = null;
    this.tourDwellPosCurve = null;
    this.tourDwellLookCurve = null;
    this.emitTourStatus(true);
  }

  public navigateToTourStop(nextIndex: number, keepPlaying = this.tourPlaying, usePath = true) {
    const clamped =
      ((nextIndex % CHARTRES_TOUR_STOPS.length) + CHARTRES_TOUR_STOPS.length) %
      CHARTRES_TOUR_STOPS.length;
    const prevIndex = this.tourStopIndex;
    const targetStop = CHARTRES_TOUR_STOPS[clamped];

    if (this.mode !== 'explore') {
      this.setCameraMode('explore', true);
    }
    this.cancelTransition();
    this.velForward = 0;
    this.velRight = 0;
    this.velUp = 0;

    this.camera.getWorldDirection(_worldDir);
    this.tourStartLookAt.copy(this.pos).addScaledVector(_worldDir, 22);
    this.tourEndLookAt.set(...targetStop.lookAt);

    this.tourStopIndex = clamped;
    this.tourActive = true;
    this.tourPlaying = keepPlaying;
    this.tourDwellElapsed = 0;

    const curve = usePath ? this.buildSafeTourCurve(prevIndex, clamped) : null;
    if (curve) {
      const pathLen = curve.getLength();
      this.tourCurve = curve;
      this.tourDwellPosCurve = null;
      this.tourDwellLookCurve = null;
      this.tourTravelElapsed = 0;
      this.tourTravelDuration = THREE.MathUtils.clamp(pathLen / 10.5, 2.6, 8.8);
      this.tourStage = 'traveling';
    } else {
      this.tourCurve = null;
      this.pos.set(...targetStop.cameraPos);
      this.syncYawPitchFromLookAt(this.pos, this.tourEndLookAt);
      this.syncCameraImmediate();
      this.buildDwellCurves(clamped);
      this.tourStage = 'dwelling';
    }

    this.emitTourStatus(true);
    this.callbacks.onToast?.(
      `Tappa ${clamped + 1}/${CHARTRES_TOUR_STOPS.length} · ${targetStop.title}`
    );
  }

  public stepTour(delta: number) {
    this.navigateToTourStop(this.tourStopIndex + delta, this.tourPlaying, true);
  }

  private pauseTourOnManualControl() {
    if (this.tourPlaying) {
      this.tourPlaying = false;
      this.tourCurve = null;
      this.tourStage = 'dwelling';
      this.emitTourStatus(true);
    }
  }

  private cancelTransition() {
    this.transitionActive = false;
  }

  public setLightingMode(mode: LightingMode) {
    this.lightingTarget = CHARTRES_LIGHTING_PRESETS[mode];
    _targetSunPos.set(...this.lightingTarget.sunPos);
  }

  public setCameraMode(mode: CameraMode, silent = false) {
    this.cancelTransition();
    if (mode === 'orbit') {
      this.pauseTourOnManualControl();
    }
    this.mode = mode;

    if (mode === 'orbit') {
      _offset.copy(this.pos).sub(this.orbitTarget);
      this.orbitRadius = THREE.MathUtils.clamp(_offset.length(), 30, 240);
      this.targetOrbitRadius = this.orbitRadius;
      this.orbitTheta = Math.atan2(_offset.x, _offset.z);
      this.orbitPhi = THREE.MathUtils.clamp(
        Math.acos(THREE.MathUtils.clamp(_offset.y / this.orbitRadius, -0.95, 0.95)),
        0.18,
        1.48
      );
      if (!silent) {
        this.callbacks.onToast?.('Modalità Orbita 360°: trascina o usa le Frecce per ruotare');
      }
    } else {
      this.camera.getWorldDirection(_worldDir);
      this.yaw = Math.atan2(-_worldDir.x, -_worldDir.z);
      this.pitch = Math.asin(THREE.MathUtils.clamp(_worldDir.y, -0.95, 0.95));
      this.pos.copy(this.camera.position);
      if (!silent) {
        this.callbacks.onToast?.('Modalità Esplorazione: Frecce o WASD per camminare sul Labirinto e nella Cattedrale');
      }
    }
    this.callbacks.onModeChange?.(mode);
  }

  public focusCamera(target: CameraFocusTarget) {
    this.pauseTourOnManualControl();
    this.velForward = 0;
    this.velRight = 0;
    this.velUp = 0;

    if (target.mode === 'orbit') {
      if (this.mode !== 'orbit') {
        this.setCameraMode('orbit', true);
      }
      this.goalOrbitTarget.set(target.target![0], target.target![1], target.target![2]);
      this.goalOrbitRadius = target.radius!;
      this.targetOrbitRadius = target.radius!;
      this.goalOrbitTheta = target.theta!;
      this.goalOrbitPhi = target.phi!;
      this.transitionActive = true;
    } else {
      if (this.mode !== 'explore') {
        this.setCameraMode('explore', true);
      }
      this.goalPos.set(target.pos![0], target.pos![1], target.pos![2]);
      this.goalYaw = target.yaw!;
      this.goalPitch = target.pitch!;
      this.transitionActive = true;
    }

    this.callbacks.onToast?.(target.toastLabel);
  }

  public applyPreset(presetId: ChartresPresetId) {
    const p = CHARTRES_PRESETS[presetId];
    if (!p) return;
    this.focusCamera(p);
  }

  public teleportFromMinimap(worldX: number, worldZ: number) {
    const clampedX = THREE.MathUtils.clamp(worldX, -53, 53);
    const clampedZ = THREE.MathUtils.clamp(worldZ, -68, 110);

    const insideFootprint = isInsideChartresPlan(clampedX, clampedZ);
    const targetY = insideFootprint ? 2.9 : 3.8;

    const safePos = new THREE.Vector3(clampedX, targetY, clampedZ);
    resolveChartresCollision(safePos);

    let yaw = 0;
    let pitch = 0.14;
    let toastLabel = 'Teletrasporto sul Parvis di Chartres';

    if (insideFootprint) {
      if (Math.hypot(safePos.x, safePos.z - LABYRINTH_CENTER_Z) <= LABYRINTH_RADIUS + 2.0) {
        yaw = 0;
        pitch = -0.22;
        toastLabel = 'Teletrasporto sul Labirinto Pavimentale (Ø 12,85 m)';
      } else if (safePos.z < TRANSEPT_EAST_Z) {
        yaw = 0;
        pitch = 0.14;
        toastLabel = 'Teletrasporto nel Coro e Doppio Deambulatorio';
      } else {
        yaw = 0;
        pitch = 0.18;
        toastLabel = 'Teletrasporto nella Navata di Chartres';
      }
    } else {
      yaw = Math.atan2(safePos.x, safePos.z - WEST_FACADE_Z);
    }

    this.focusCamera({
      mode: 'explore',
      pos: [safePos.x, safePos.y, safePos.z],
      yaw,
      pitch,
      toastLabel,
    });
  }

  private onKeyDown = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (
      [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'Space',
        'PageUp',
        'PageDown',
      ].includes(e.code)
    ) {
      e.preventDefault();
    }
    this.keys[e.code] = true;
    if (
      [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'KeyW',
        'KeyA',
        'KeyS',
        'KeyD',
        'KeyQ',
        'KeyE',
        'PageUp',
        'PageDown',
      ].includes(e.code)
    ) {
      this.cancelTransition();
      this.pauseTourOnManualControl();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    this.cancelTransition();
    this.pauseTourOnManualControl();
    const delta = (Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 120)) / 100;
    if (this.mode === 'orbit') {
      this.targetOrbitRadius = THREE.MathUtils.clamp(
        this.targetOrbitRadius + delta * 12.0,
        30,
        240
      );
    } else if (e.shiftKey) {
      this.velUp -= delta * 10.0;
    } else {
      this.velForward -= delta * 15.0;
    }
  };

  public setTouchMove(forward: number, right: number, up?: number) {
    this.touchMoveForward = THREE.MathUtils.clamp(forward, -1, 1);
    this.touchMoveRight = THREE.MathUtils.clamp(right, -1, 1);
    if (up !== undefined) {
      this.touchMoveUp = THREE.MathUtils.clamp(up, -1, 1);
    }
    if (
      Math.abs(this.touchMoveForward) > 0.01 ||
      Math.abs(this.touchMoveRight) > 0.01 ||
      Math.abs(this.touchMoveUp) > 0.01
    ) {
      this.cancelTransition();
      this.pauseTourOnManualControl();
    }
  }

  public setTouchElevation(up: number) {
    this.touchMoveUp = THREE.MathUtils.clamp(up, -1, 1);
    if (Math.abs(this.touchMoveUp) > 0.01) {
      this.cancelTransition();
      this.pauseTourOnManualControl();
    }
  }

  private onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (this.activeLookPointerId !== null) return;
    this.cancelTransition();
    this.pauseTourOnManualControl();
    this.isDragging = true;
    this.activeLookPointerId = e.pointerId;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
  };

  private onPointerUp = (e: PointerEvent) => {
    if (this.activeLookPointerId === e.pointerId) {
      this.isDragging = false;
      this.activeLookPointerId = null;
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    if (!this.isDragging || e.pointerId !== this.activeLookPointerId) return;
    if (this.activeTouchCount >= 2) return;
    const dx = e.clientX - this.lastX;
    const dy = e.clientY - this.lastY;
    this.lastX = e.clientX;
    this.lastY = e.clientY;

    const sensitivity = e.pointerType === 'touch' ? 0.0055 : 0.0045;
    if (this.mode === 'explore') {
      this.yaw -= dx * sensitivity;
      this.pitch = THREE.MathUtils.clamp(this.pitch - dy * sensitivity, -1.35, 1.48);
    } else {
      this.orbitTheta -= dx * (sensitivity * 1.3);
      this.orbitPhi = THREE.MathUtils.clamp(this.orbitPhi - dy * (sensitivity * 1.3), 0.16, 1.5);
    }
  };

  private onTouchStart = (e: TouchEvent) => {
    this.activeTouchCount = e.touches.length;
    if (e.touches.length === 2) {
      this.cancelTransition();
      this.pauseTourOnManualControl();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      this.lastPinchDist = Math.hypot(dx, dy);
    }
  };

  private onTouchEnd = (e: TouchEvent) => {
    this.activeTouchCount = e.touches.length;
    if (e.touches.length < 2) {
      this.lastPinchDist = 0;
    }
  };

  private onTouchMove = (e: TouchEvent) => {
    this.activeTouchCount = e.touches.length;
    if (e.touches.length === 2) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      if (this.lastPinchDist > 0) {
        const diff = this.lastPinchDist - dist;
        if (this.mode === 'orbit') {
          this.targetOrbitRadius = THREE.MathUtils.clamp(
            this.targetOrbitRadius + diff * 0.4,
            30,
            240
          );
        } else {
          this.velForward -= diff * 0.5;
        }
      }
      this.lastPinchDist = dist;
    }
  };

  private onResize = () => {
    if (this.isDisposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onContextLost?.();
  };

  private onContextRestored = () => {
    this.callbacks.onContextRestored?.();
  };

  private bindViewportEvents() {
    const dom = this.renderer.domElement;
    window.addEventListener('resize', this.onResize);
    dom.addEventListener('webglcontextlost', this.onContextLost);
    dom.addEventListener('webglcontextrestored', this.onContextRestored);
  }

  private bindInteractiveEvents() {
    const dom = this.renderer.domElement;
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    window.addEventListener('pointermove', this.onPointerMove);
    dom.addEventListener('wheel', this.onWheel, { passive: false });
    dom.addEventListener('pointerdown', this.onPointerDown);
    dom.addEventListener('touchstart', this.onTouchStart, { passive: true });
    dom.addEventListener('touchend', this.onTouchEnd, { passive: true });
    dom.addEventListener('touchcancel', this.onTouchEnd, { passive: true });
    dom.addEventListener('touchmove', this.onTouchMove, { passive: false });
  }

  private unbindEvents() {
    const dom = this.renderer.domElement;
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('resize', this.onResize);
    dom.removeEventListener('wheel', this.onWheel);
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('touchstart', this.onTouchStart);
    dom.removeEventListener('touchend', this.onTouchEnd);
    dom.removeEventListener('touchcancel', this.onTouchEnd);
    dom.removeEventListener('touchmove', this.onTouchMove);
    dom.removeEventListener('webglcontextlost', this.onContextLost);
    dom.removeEventListener('webglcontextrestored', this.onContextRestored);
  }

  private updateLighting(dt: number) {
    if (
      !this.mats ||
      !this.cathedral ||
      !this.parvis ||
      !this.sunLight ||
      !this.hemiLight ||
      !this.fillLight
    ) {
      return;
    }

    const t = this.lightingTarget;
    const alpha = 1 - Math.exp(-3.6 * dt);

    if (this.scene.background instanceof THREE.Color) {
      _tmpColor.setHex(t.skyHex);
      this.scene.background.lerp(_tmpColor, alpha);
    }
    if (this.scene.fog instanceof THREE.FogExp2) {
      _tmpColor.setHex(t.fogHex);
      this.scene.fog.color.lerp(_tmpColor, alpha);
      this.scene.fog.density = THREE.MathUtils.damp(this.scene.fog.density, t.fogDensity, 3.6, dt);
    }

    _tmpColor.setHex(t.sunHex);
    this.sunLight.color.lerp(_tmpColor, alpha);
    this.sunLight.intensity = THREE.MathUtils.damp(
      this.sunLight.intensity,
      t.sunIntensity,
      3.6,
      dt
    );

    if (this.sunLight.position.distanceToSquared(_targetSunPos) > 0.01) {
      this.sunLight.position.lerp(_targetSunPos, alpha);
    } else {
      this.sunLight.position.copy(_targetSunPos);
    }

    _tmpColor.setHex(t.hemiSkyHex);
    this.hemiLight.color.lerp(_tmpColor, alpha);
    _tmpColor.setHex(t.hemiGroundHex);
    this.hemiLight.groundColor.lerp(_tmpColor, alpha);
    this.hemiLight.intensity = THREE.MathUtils.damp(
      this.hemiLight.intensity,
      t.hemiIntensity,
      3.6,
      dt
    );
    this.fillLight.intensity = THREE.MathUtils.damp(
      this.fillLight.intensity,
      t.fillIntensity,
      3.6,
      dt
    );

    for (let i = 0; i < this.cathedral.interiorLights.length; i++) {
      this.cathedral.interiorLights[i].intensity = THREE.MathUtils.damp(
        this.cathedral.interiorLights[i].intensity,
        t.interiorIntensity,
        3.6,
        dt
      );
    }

    this.cathedral.sanctuarySpotLight.intensity = THREE.MathUtils.damp(
      this.cathedral.sanctuarySpotLight.intensity,
      t.sanctuarySpotIntensity,
      3.6,
      dt
    );

    this.cathedral.belleVerriereLight.intensity = THREE.MathUtils.damp(
      this.cathedral.belleVerriereLight.intensity,
      t.belleVerriereIntensity,
      3.6,
      dt
    );

    for (let i = 0; i < this.parvis.lampLights.length; i++) {
      this.parvis.lampLights[i].intensity = THREE.MathUtils.damp(
        this.parvis.lampLights[i].intensity,
        t.lampIntensity,
        3.6,
        dt
      );
    }

    const spotGoal = t.mode === 'night' ? 4.4 : t.mode === 'sunset' ? 1.2 : 0;
    for (let i = 0; i < this.nightSpotLights.length; i++) {
      this.nightSpotLights[i].intensity = THREE.MathUtils.damp(
        this.nightSpotLights[i].intensity,
        spotGoal,
        3.6,
        dt
      );
    }

    this.mats.belleVerriereMat.emissiveIntensity = THREE.MathUtils.damp(
      this.mats.belleVerriereMat.emissiveIntensity,
      t.glassEmissive,
      3.6,
      dt
    );
    this.mats.chartresLancetMat.emissiveIntensity = THREE.MathUtils.damp(
      this.mats.chartresLancetMat.emissiveIntensity,
      t.glassEmissive,
      3.6,
      dt
    );
    this.mats.westRoseMat.emissiveIntensity = THREE.MathUtils.damp(
      this.mats.westRoseMat.emissiveIntensity,
      t.roseEmissive,
      3.6,
      dt
    );
    this.mats.transeptRoseMat.emissiveIntensity = THREE.MathUtils.damp(
      this.mats.transeptRoseMat.emissiveIntensity,
      t.roseEmissive,
      3.6,
      dt
    );
    this.mats.candleGlowMat.emissiveIntensity = THREE.MathUtils.damp(
      this.mats.candleGlowMat.emissiveIntensity,
      t.candleEmissive,
      3.6,
      dt
    );

    this.renderer.toneMappingExposure = THREE.MathUtils.damp(
      this.renderer.toneMappingExposure,
      t.exposure,
      3.6,
      dt
    );
  }

  private updateGuidedTour(dt: number): boolean {
    if (!this.tourActive || this.mode !== 'explore') return false;

    const stop = CHARTRES_TOUR_STOPS[this.tourStopIndex];

    if (this.tourStage === 'traveling' && this.tourCurve) {
      this.tourTravelElapsed += dt;
      const rawT = THREE.MathUtils.clamp(
        this.tourTravelElapsed / Math.max(0.1, this.tourTravelDuration),
        0,
        1
      );
      const easedT = easeInOutCubic(rawT);

      this.tourCurve.getPoint(easedT, _splinePoint);
      this.pos.copy(_splinePoint);

      const lookAheadT = Math.min(1, easedT + 0.08);
      this.tourCurve.getPoint(lookAheadT, _splineAhead);

      if (rawT < 0.72) {
        const corridorBlend = Math.sin((rawT / 0.72) * Math.PI) * 0.45;
        _curLook.copy(this.tourStartLookAt).lerp(this.tourEndLookAt, easedT);
        _curLook.lerp(_splineAhead, corridorBlend);
      } else {
        const arriveBlend = (rawT - 0.72) / 0.28;
        _curLook.copy(this.tourStartLookAt).lerp(this.tourEndLookAt, easedT);
        _curLook.lerp(this.tourEndLookAt, easeInOutCubic(arriveBlend));
      }

      this.syncYawPitchFromLookAt(this.pos, _curLook);
      this.syncCameraImmediate();
      this.emitTourStatus(false);

      if (rawT >= 1) {
        this.pos.set(...stop.cameraPos);
        this.syncYawPitchFromLookAt(this.pos, this.tourEndLookAt);
        this.syncCameraImmediate();
        this.tourCurve = null;
        this.buildDwellCurves(this.tourStopIndex);
        this.tourStage = 'dwelling';
        this.tourDwellElapsed = 0;
        this.emitTourStatus(true);
      }
      return true;
    }

    if (this.tourPlaying && this.tourStage === 'dwelling') {
      this.tourDwellElapsed += dt;
      const rawProgress = THREE.MathUtils.clamp(
        this.tourDwellElapsed / Math.max(1, stop.dwellSeconds),
        0,
        1
      );

      if (this.tourDwellPosCurve && this.tourDwellLookCurve) {
        const sweepT = rawProgress < 0.08 ? 0 : easeInOutSine((rawProgress - 0.08) / 0.92);
        this.tourDwellPosCurve.getPoint(sweepT, _splinePoint);
        this.tourDwellLookCurve.getPoint(sweepT, _curLook);

        this.pos.copy(_splinePoint);
        if (this.tourDwellElapsed > stop.dwellSeconds) {
          const overtime = this.tourDwellElapsed - stop.dwellSeconds;
          const hoverSway = Math.sin(overtime * 0.45) * 0.24;
          _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
          this.pos.addScaledVector(_right, hoverSway);
        }
        resolveChartresCollision(this.pos);
        this.syncYawPitchFromLookAt(this.pos, _curLook);
      } else {
        const sway = Math.sin(this.tourDwellElapsed * 0.42) * 0.35;
        _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
        this.pos.set(...stop.cameraPos).addScaledVector(_right, sway);
        resolveChartresCollision(this.pos);
        this.syncYawPitchFromLookAt(this.pos, this.tourEndLookAt);
      }

      this.syncCameraImmediate();
      this.emitTourStatus(false);

      const minTimeReached = this.tourDwellElapsed >= stop.dwellSeconds;
      const overtimeExceeded = this.tourDwellElapsed >= stop.dwellSeconds + 26;
      if (minTimeReached && (!this.tourHoldForSpeech || overtimeExceeded)) {
        const nextIdx = (this.tourStopIndex + 1) % CHARTRES_TOUR_STOPS.length;
        this.navigateToTourStop(nextIdx, true, true);
      }
      return true;
    }

    return false;
  }

  private updateCamera(dt: number) {
    if (this.updateGuidedTour(dt)) return;

    const k = this.keys;
    const shift = Boolean(k.ShiftLeft || k.ShiftRight);

    if (this.mode === 'explore') {
      if (this.transitionActive) {
        const lambda = 4.8;
        this.pos.x = THREE.MathUtils.damp(this.pos.x, this.goalPos.x, lambda, dt);
        this.pos.y = THREE.MathUtils.damp(this.pos.y, this.goalPos.y, lambda, dt);
        this.pos.z = THREE.MathUtils.damp(this.pos.z, this.goalPos.z, lambda, dt);

        const yawDiff = shortestAngleDiff(this.yaw, this.goalYaw);
        this.yaw += yawDiff * (1 - Math.exp(-lambda * dt));
        this.pitch = THREE.MathUtils.damp(this.pitch, this.goalPitch, lambda, dt);

        if (
          this.pos.distanceToSquared(this.goalPos) < 0.04 &&
          Math.abs(yawDiff) < 0.008 &&
          Math.abs(this.pitch - this.goalPitch) < 0.008
        ) {
          this.pos.copy(this.goalPos);
          this.yaw = this.goalYaw;
          this.pitch = this.goalPitch;
          this.transitionActive = false;
        }
      } else {
        const speed = shift ? 24.0 : 11.5;
        const turnSpeed = 1.65;
        let moveF = 0;
        let moveR = 0;
        let moveU = 0;

        if (k.ArrowUp || k.KeyW) moveF += 1;
        if (k.ArrowDown || k.KeyS) moveF -= 1;
        if (k.ArrowLeft) {
          if (shift) moveR -= 1;
          else this.yaw += turnSpeed * dt;
        }
        if (k.ArrowRight) {
          if (shift) moveR += 1;
          else this.yaw -= turnSpeed * dt;
        }
        if (k.KeyA) moveR -= 1;
        if (k.KeyD) moveR += 1;
        if (k.KeyE || k.PageUp) moveU += 1;
        if (k.KeyQ || k.PageDown) moveU -= 1;

        moveF += this.touchMoveForward;
        moveR += this.touchMoveRight;
        moveU += this.touchMoveUp;

        _fwd.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
        _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

        this.pos.addScaledVector(_fwd, (moveF * speed + this.velForward) * dt);
        this.pos.addScaledVector(_right, (moveR * speed + this.velRight) * dt);
        this.pos.y += (moveU * speed * 0.85 + this.velUp) * dt;

        const damp = Math.exp(-7.5 * dt);
        this.velForward *= damp;
        this.velRight *= damp;
        this.velUp *= damp;

        resolveChartresCollision(this.pos);
      }

      this.syncCameraImmediate();
    } else {
      if (this.transitionActive) {
        const lambda = 4.6;
        this.orbitTarget.x = THREE.MathUtils.damp(
          this.orbitTarget.x,
          this.goalOrbitTarget.x,
          lambda,
          dt
        );
        this.orbitTarget.y = THREE.MathUtils.damp(
          this.orbitTarget.y,
          this.goalOrbitTarget.y,
          lambda,
          dt
        );
        this.orbitTarget.z = THREE.MathUtils.damp(
          this.orbitTarget.z,
          this.goalOrbitTarget.z,
          lambda,
          dt
        );
        this.orbitRadius = THREE.MathUtils.damp(
          this.orbitRadius,
          this.goalOrbitRadius,
          lambda,
          dt
        );
        const thetaDiff = shortestAngleDiff(this.orbitTheta, this.goalOrbitTheta);
        this.orbitTheta += thetaDiff * (1 - Math.exp(-lambda * dt));
        this.orbitPhi = THREE.MathUtils.damp(this.orbitPhi, this.goalOrbitPhi, lambda, dt);

        if (
          this.orbitTarget.distanceToSquared(this.goalOrbitTarget) < 0.05 &&
          Math.abs(this.orbitRadius - this.goalOrbitRadius) < 0.2 &&
          Math.abs(thetaDiff) < 0.008
        ) {
          this.transitionActive = false;
        }
      } else {
        if (k.ArrowLeft || k.KeyA) this.orbitTheta -= 1.35 * dt;
        if (k.ArrowRight || k.KeyD) this.orbitTheta += 1.35 * dt;
        if (k.ArrowUp || k.KeyW) {
          this.orbitPhi = THREE.MathUtils.clamp(this.orbitPhi - 1.0 * dt, 0.16, 1.5);
        }
        if (k.ArrowDown || k.KeyS) {
          this.orbitPhi = THREE.MathUtils.clamp(this.orbitPhi + 1.0 * dt, 0.16, 1.5);
        }
        if (k.KeyE || k.PageUp) {
          this.orbitTarget.y = THREE.MathUtils.clamp(this.orbitTarget.y + 16 * dt, 4, 95);
        }
        if (k.KeyQ || k.PageDown) {
          this.orbitTarget.y = THREE.MathUtils.clamp(this.orbitTarget.y - 16 * dt, 4, 95);
        }
        if (Math.abs(this.touchMoveRight) > 0.01) {
          this.orbitTheta += this.touchMoveRight * 1.45 * dt;
        }
        if (Math.abs(this.touchMoveForward) > 0.01) {
          this.targetOrbitRadius = THREE.MathUtils.clamp(
            this.targetOrbitRadius - this.touchMoveForward * 36 * dt,
            30,
            240
          );
        }
        if (Math.abs(this.touchMoveUp) > 0.01) {
          this.orbitTarget.y = THREE.MathUtils.clamp(
            this.orbitTarget.y + this.touchMoveUp * 16 * dt,
            4,
            95
          );
        }
        this.orbitRadius = THREE.MathUtils.damp(this.orbitRadius, this.targetOrbitRadius, 7.5, dt);
      }

      const sinPhi = Math.sin(this.orbitPhi);
      this.camera.position.set(
        this.orbitTarget.x + this.orbitRadius * sinPhi * Math.sin(this.orbitTheta),
        Math.max(2.0, this.orbitTarget.y + this.orbitRadius * Math.cos(this.orbitPhi)),
        this.orbitTarget.z + this.orbitRadius * sinPhi * Math.cos(this.orbitTheta)
      );
      this.camera.lookAt(this.orbitTarget);
      this.pos.copy(this.camera.position);
    }
  }

  private emitTelemetry(now: number) {
    if (now - this.lastTelemetryAt < 100) return;
    this.lastTelemetryAt = now;

    const cPos = this.camera.position;
    this.camera.getWorldDirection(_worldDir);

    const viewedLandmarkId = this.tourActive
      ? CHARTRES_TOUR_STOPS[this.tourStopIndex]?.id ?? CHARTRES_TOUR_STOPS[0].id
      : detectChartresViewedLandmark(
          cPos.x,
          cPos.y,
          cPos.z,
          _worldDir.x,
          _worldDir.y,
          _worldDir.z
        );

    const snapshot: TelemetrySnapshot = {
      zone: detectChartresZone(cPos.x, cPos.y, cPos.z),
      altitude: Number(cPos.y.toFixed(1)),
      x: Math.round(cPos.x),
      z: Math.round(cPos.z),
      dirX: Number(_worldDir.x.toFixed(3)),
      dirY: Number(_worldDir.y.toFixed(3)),
      dirZ: Number(_worldDir.z.toFixed(3)),
      viewedLandmarkId,
    };
    this.callbacks.onTelemetry(snapshot);
  }

  private afterDraw(cb: (now: number) => void) {
    window.setTimeout(() => {
      if (this.isDisposed) return;
      this.frameId = requestAnimationFrame(cb);
    }, 16);
  }

  private tick = (now: number) => {
    if (this.isDisposed || !this.initialized) return;
    const dt = Math.min(this.clock.getDelta(), 0.1);
    this.updateCamera(dt);
    this.updateLighting(dt);
    this.renderer.render(this.scene, this.camera);
    this.emitTelemetry(now);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.isDisposed = true;
    cancelAnimationFrame(this.frameId);
    this.unbindEvents();
    this.cathedral?.dispose();
    this.parvis?.dispose();
    this.mats?.dispose();
    this.envTex?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
