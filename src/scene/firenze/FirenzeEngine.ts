import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectFirenzeViewedLandmark, FIRENZE_TOUR_STOPS } from '../../data/firenzeTour';
import type { EngineCallbacks } from '../NotreDameEngine';
import type {
  CameraFocusTarget,
  CameraMode,
  LightingMode,
  TelemetrySnapshot,
} from '../types';
import { resolveFirenzeCollision } from './collision';
import {
  buildDuomoDiFirenze,
  DUOMO_FACADE_Z,
  DUOMO_OCTAGON_CENTER_Z,
  type DuomoBuildResult,
} from './duomoBuilder';
import {
  BAPTISTERY_CENTER_Z,
  buildPiazzaDelDuomo,
  CAMPANILE_CENTER_X,
  CAMPANILE_CENTER_Z,
  type FirenzePiazzaObjects,
} from './piazzaBuilder';
import {
  createFirenzeMaterialLibrary,
  preloadFirenzeTextureAssets,
  type FirenzeMaterialLibrary,
} from './textures';
import { FIRENZE_PRESETS, type FirenzePresetId } from './types';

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

export function detectFirenzeZone(x: number, y: number, z: number): string {
  if (y > 46.5) return 'Vista Aerea · Cupola del Brunelleschi';

  const rBapt = Math.hypot(x, z - BAPTISTERY_CENTER_Z);
  if (rBapt <= 14.8 && y <= 28.0) {
    return 'Battistero di San Giovanni · Interno';
  }

  const dxOct = x;
  const dzOct = z - DUOMO_OCTAGON_CENTER_Z;
  const rOct = Math.hypot(dxOct, dzOct);
  if (rOct <= 34.0 && z < -34.0) {
    if (rOct < 8.4 && y < 6.0) return 'Coro del Bandinelli · Altare Maggiore';
    if (y > 22.0) return 'Crociera · Tamburo e Volta del Vasari';
    if (dxOct > 19.5) return 'Tribuna Meridionale · 5 Cappelle';
    if (dxOct < -19.5) return 'Tribuna Settentrionale · 5 Cappelle';
    if (dzOct < -19.5) return 'Tribuna Orientale · Cappelle Radiali';
    return 'Crociera Ottagonale · Sotto la Cupola';
  }

  if (z >= -35.5 && z <= DUOMO_FACADE_Z - 1.0 && Math.abs(x) <= 19.5) {
    if (x < -10.2) return 'Navata Settentrionale · Dante di Michelino';
    if (x > 10.2) return 'Navata Meridionale · Vetrate Gotiche';
    return 'Navata Centrale · Pietra Serena e Ballatoio';
  }

  if (Math.hypot(x - CAMPANILE_CENTER_X, z - CAMPANILE_CENTER_Z) < 20.0) {
    return 'Campanile di Giotto · Piazza del Duomo';
  }

  if (z > DUOMO_FACADE_Z && z < 76.0) {
    return 'Piazza del Duomo · Facciata e Battistero';
  }

  return 'Firenze · Piazza San Giovanni e Duomo';
}

interface FirenzeLightingTarget {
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
  oculusSpotIntensity: number;
  vasariEmissive: number;
  glassEmissive: number;
  oculusEmissive: number;
  lanternEmissive: number;
  lampIntensity: number;
  candleEmissive: number;
  exposure: number;
}

const FIRENZE_LIGHTING_PRESETS: Record<LightingMode, FirenzeLightingTarget> = {
  day: {
    mode: 'day',
    skyHex: 0x8dbce6,
    fogHex: 0xa4c8e8,
    fogDensity: 0.00145,
    sunHex: 0xfff3dc,
    sunIntensity: 2.05,
    sunPos: [92, 138, 108],
    hemiSkyHex: 0xe3f1ff,
    hemiGroundHex: 0x8f7d68,
    hemiIntensity: 0.86,
    fillIntensity: 0.48,
    interiorIntensity: 2.85,
    oculusSpotIntensity: 165,
    vasariEmissive: 0.34,
    glassEmissive: 0.78,
    oculusEmissive: 0.68,
    lanternEmissive: 0.35,
    lampIntensity: 0.0,
    candleEmissive: 1.5,
    exposure: 1.05,
  },
  sunset: {
    mode: 'sunset',
    skyHex: 0xda8455,
    fogHex: 0xd07b50,
    fogDensity: 0.002,
    sunHex: 0xff9b48,
    sunIntensity: 2.15,
    sunPos: [-128, 42, 72],
    hemiSkyHex: 0xffc896,
    hemiGroundHex: 0x5c3e32,
    hemiIntensity: 0.68,
    fillIntensity: 0.34,
    interiorIntensity: 3.15,
    oculusSpotIntensity: 135,
    vasariEmissive: 0.38,
    glassEmissive: 1.05,
    oculusEmissive: 0.9,
    lanternEmissive: 1.65,
    lampIntensity: 1.9,
    candleEmissive: 2.2,
    exposure: 1.03,
  },
  night: {
    mode: 'night',
    skyHex: 0x0b1222,
    fogHex: 0x0c1426,
    fogDensity: 0.0025,
    sunHex: 0x7a98cf,
    sunIntensity: 0.38,
    sunPos: [70, 115, -65],
    hemiSkyHex: 0x2d4375,
    hemiGroundHex: 0x1b1512,
    hemiIntensity: 0.46,
    fillIntensity: 0.2,
    interiorIntensity: 3.85,
    oculusSpotIntensity: 95,
    vasariEmissive: 0.44,
    glassEmissive: 0.42,
    oculusEmissive: 0.36,
    lanternEmissive: 3.2,
    lampIntensity: 4.8,
    candleEmissive: 3.0,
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

export class FirenzeEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;

  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private envTex: THREE.Texture | null = null;
  private mats: FirenzeMaterialLibrary | null = null;
  private duomo: DuomoBuildResult | null = null;
  private piazza: FirenzePiazzaObjects | null = null;

  private hemiLight: THREE.HemisphereLight | null = null;
  private sunLight: THREE.DirectionalLight | null = null;
  private fillLight: THREE.DirectionalLight | null = null;
  private nightSpotLights: THREE.SpotLight[] = [];
  private initialized = false;

  private lightingTarget: FirenzeLightingTarget = FIRENZE_LIGHTING_PRESETS.day;
  private mode: CameraMode = 'explore';

  // Default camera: Piazza del Duomo framing De Fabris Facade & Giotto's Campanile
  private pos = new THREE.Vector3(-4.2, 5.0, 71.2);
  private yaw = -0.15;
  private pitch = 0.14;
  private velForward = 0;
  private velRight = 0;
  private velUp = 0;

  private orbitTarget = new THREE.Vector3(0, 38, -20);
  private orbitRadius = 148;
  private targetOrbitRadius = 148;
  private orbitTheta = 0.64;
  private orbitPhi = 0.96;

  private transitionActive = false;
  private goalPos = new THREE.Vector3();
  private goalYaw = 0;
  private goalPitch = 0;
  private goalOrbitTarget = new THREE.Vector3();
  private goalOrbitRadius = 148;
  private goalOrbitTheta = 0.64;
  private goalOrbitPhi = 0.96;

  // Guided Tour Spline State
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
  private tourStartLookAt = new THREE.Vector3(0, 20, 46);
  private tourEndLookAt = new THREE.Vector3(0, 20, 46);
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
    this.scene.background = new THREE.Color(FIRENZE_LIGHTING_PRESETS.day.skyHex);
    this.scene.fog = new THREE.FogExp2(
      FIRENZE_LIGHTING_PRESETS.day.fogHex,
      FIRENZE_LIGHTING_PRESETS.day.fogDensity
    );

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(56, width / height, 0.3, 720);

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
    this.renderer.toneMappingExposure = FIRENZE_LIGHTING_PRESETS.day.exposure;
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
    this.callbacks.onLoadProgress?.(5, 'Caricamento marmi toscani, cotto e affreschi…');

    const fontReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? Promise.race([
            document.fonts.ready.then(() => undefined),
            new Promise<void>((resolve) => window.setTimeout(resolve, 350)),
          ])
        : Promise.resolve();

    await Promise.all([
      preloadFirenzeTextureAssets((loaded, total) => {
        if (this.isDisposed) return;
        const pct = 5 + Math.round((loaded / Math.max(1, total)) * 68);
        this.callbacks.onLoadProgress?.(pct, 'Caricamento marmi toscani, cotto e affreschi…');
      }),
      fontReady,
    ]);

    if (this.isDisposed) return;

    this.callbacks.onLoadProgress?.(78, 'Costruzione Duomo, Cupola del Brunelleschi e Campanile…');
    await this.yieldToPaint();
    if (this.isDisposed) return;

    const maxAniso = Math.min(this.renderer.capabilities.getMaxAnisotropy(), 16);
    const mats = createFirenzeMaterialLibrary(maxAniso);
    this.mats = mats;

    const duomo = buildDuomoDiFirenze(mats);
    this.duomo = duomo;
    this.scene.add(duomo.group);

    const piazza = buildPiazzaDelDuomo(mats);
    this.piazza = piazza;
    this.scene.add(piazza.group);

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
    sunLight.shadow.camera.near = 15;
    sunLight.shadow.camera.far = 380;
    sunLight.shadow.camera.left = -125;
    sunLight.shadow.camera.right = 125;
    sunLight.shadow.camera.top = 140;
    sunLight.shadow.camera.bottom = -125;
    sunLight.shadow.bias = -0.0007;
    sunLight.shadow.normalBias = 0.04;
    this.sunLight = sunLight;
    this.scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0xb8d2f4, t.fillIntensity);
    fillLight.position.set(-90, 65, 110);
    this.fillLight = fillLight;
    this.scene.add(fillLight);

    // Architectural warm night floodlights illuminating De Fabris Facade, Campanile & Brunelleschi's Cupola
    const spotConfigs: Array<[number, number, number, number, number, number]> = [
      [0, 10, 74, 0, 22, 46],
      [14, 14, 68, 29.5, 48, 39],
      [42, 52, -16, 0, 74, -58.2],
      [-42, 52, -16, 0, 74, -58.2],
    ];
    spotConfigs.forEach(([sx, sy, sz, tx, ty, tz]) => {
      const sp = new THREE.SpotLight(0xffd28e, 0, 175, Math.PI / 3.0, 0.55, 1.0);
      sp.position.set(sx, sy, sz);
      sp.target.position.set(tx, ty, tz);
      this.scene.add(sp);
      this.scene.add(sp.target);
      this.nightSpotLights.push(sp);
    });

    mats.vasariFrescoMat.emissiveIntensity = t.vasariEmissive;
    mats.lanternGlassGlowMat.emissiveIntensity = t.lanternEmissive;
    mats.candleGlowMat.emissiveIntensity = t.candleEmissive;
    duomo.oculusSpotLight.intensity = t.oculusSpotIntensity;

    this.syncCameraImmediate();

    this.callbacks.onLoadProgress?.(94, 'Compilazione shader e illuminazione di Firenze…');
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
    const stop = FIRENZE_TOUR_STOPS[stopIndex];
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
    const stop = FIRENZE_TOUR_STOPS[stopIndex];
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

    const stop = FIRENZE_TOUR_STOPS[this.tourStopIndex];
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
    const targetStop = FIRENZE_TOUR_STOPS[toIndex];
    const pts: THREE.Vector3[] = [];

    if (toIndex === fromIndex + 1) {
      pts.push(this.pos.clone());
      targetStop.approachFromPrev.forEach(([wx, wy, wz]) => {
        pts.push(new THREE.Vector3(wx, wy, wz));
      });
      pts.push(new THREE.Vector3(...targetStop.cameraPos));
    } else if (toIndex === fromIndex - 1) {
      const prevStop = FIRENZE_TOUR_STOPS[fromIndex];
      pts.push(this.pos.clone());
      for (let i = prevStop.approachFromPrev.length - 1; i >= 0; i--) {
        const [wx, wy, wz] = prevStop.approachFromPrev[i];
        pts.push(new THREE.Vector3(wx, wy, wz));
      }
      pts.push(new THREE.Vector3(...targetStop.cameraPos));
    } else if (toIndex === 0 && fromIndex === FIRENZE_TOUR_STOPS.length - 1) {
      pts.push(this.pos.clone());
      pts.push(new THREE.Vector3(24, 34, 72));
      pts.push(new THREE.Vector3(...targetStop.cameraPos));
    } else {
      const fromStop = FIRENZE_TOUR_STOPS[fromIndex];
      if (fromStop && fromStop.phase === 'Esterno' && targetStop.phase === 'Esterno') {
        const midX = (this.pos.x + targetStop.cameraPos[0]) * 0.5;
        const midZ = (this.pos.z + targetStop.cameraPos[2]) * 0.5;
        const safeY = Math.max(this.pos.y, targetStop.cameraPos[1], 48);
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
    this.callbacks.onToast?.('Tour Guidato avviato · Da Piazza del Duomo alla Cupola del Brunelleschi');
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
      ((nextIndex % FIRENZE_TOUR_STOPS.length) + FIRENZE_TOUR_STOPS.length) %
      FIRENZE_TOUR_STOPS.length;
    const prevIndex = this.tourStopIndex;
    const targetStop = FIRENZE_TOUR_STOPS[clamped];

    if (this.mode !== 'explore') {
      this.setCameraMode('explore', true);
    }
    this.cancelTransition();
    this.velForward = 0;
    this.velRight = 0;
    this.velUp = 0;

    this.camera.getWorldDirection(_worldDir);
    this.tourStartLookAt.copy(this.pos).addScaledVector(_worldDir, 24);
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
      this.tourTravelDuration = THREE.MathUtils.clamp(pathLen / 11.5, 2.8, 9.5);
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
      `Tappa ${clamped + 1}/${FIRENZE_TOUR_STOPS.length} · ${targetStop.title}`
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
    this.lightingTarget = FIRENZE_LIGHTING_PRESETS[mode];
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
      this.orbitRadius = THREE.MathUtils.clamp(_offset.length(), 28, 250);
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
        this.callbacks.onToast?.('Modalità Esplorazione: Frecce o WASD per muoverti liberamente');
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

  public applyPreset(presetId: FirenzePresetId) {
    const p = FIRENZE_PRESETS[presetId];
    if (!p) return;
    this.focusCamera(p);
  }

  public teleportFromMinimap(worldX: number, worldZ: number) {
    const clampedX = THREE.MathUtils.clamp(worldX, -40, 42);
    const clampedZ = THREE.MathUtils.clamp(worldZ, -98, 112);

    const insideBapt = Math.hypot(clampedX, clampedZ - BAPTISTERY_CENTER_Z) < 13.5;
    const insideNave = clampedZ >= -35.0 && clampedZ <= DUOMO_FACADE_Z - 1.5 && Math.abs(clampedX) <= 19.2;
    const insideOctagon = Math.hypot(clampedX, clampedZ - DUOMO_OCTAGON_CENTER_Z) <= 21.0;

    const safePos = new THREE.Vector3(
      clampedX,
      insideBapt || insideNave || insideOctagon ? 2.8 : 4.8,
      clampedZ
    );
    resolveFirenzeCollision(safePos);

    let yaw = 0;
    let pitch = 0.14;
    let toastLabel = 'Teletrasporto in Piazza del Duomo';

    if (insideBapt) {
      yaw = Math.atan2(safePos.x, safePos.z - BAPTISTERY_CENTER_Z);
      pitch = 0.35;
      toastLabel = 'Teletrasporto nel Battistero di San Giovanni';
    } else if (insideOctagon) {
      yaw = Math.atan2(safePos.x, safePos.z - (DUOMO_OCTAGON_CENTER_Z - 2));
      pitch = 0.25;
      toastLabel = 'Teletrasporto sotto la Cupola del Brunelleschi';
    } else if (insideNave) {
      yaw = 0;
      pitch = 0.14;
      toastLabel = 'Teletrasporto nella Navata del Duomo';
    } else {
      yaw = Math.atan2(safePos.x, safePos.z - DUOMO_FACADE_Z);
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
        this.targetOrbitRadius + delta * 14.0,
        28,
        250
      );
    } else if (e.shiftKey) {
      this.velUp -= delta * 11.0;
    } else {
      this.velForward -= delta * 16.5;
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
            28,
            250
          );
        } else {
          this.velForward -= diff * 0.55;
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
      !this.duomo ||
      !this.piazza ||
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

    for (let i = 0; i < this.duomo.interiorLights.length; i++) {
      this.duomo.interiorLights[i].intensity = THREE.MathUtils.damp(
        this.duomo.interiorLights[i].intensity,
        t.interiorIntensity,
        3.6,
        dt
      );
    }

    for (let i = 0; i < this.piazza.interiorLights.length; i++) {
      this.piazza.interiorLights[i].intensity = THREE.MathUtils.damp(
        this.piazza.interiorLights[i].intensity,
        t.interiorIntensity,
        3.6,
        dt
      );
    }

    this.duomo.oculusSpotLight.intensity = THREE.MathUtils.damp(
      this.duomo.oculusSpotLight.intensity,
      t.oculusSpotIntensity,
      3.6,
      dt
    );

    for (let i = 0; i < this.piazza.lampLights.length; i++) {
      this.piazza.lampLights[i].intensity = THREE.MathUtils.damp(
        this.piazza.lampLights[i].intensity,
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

    this.mats.vasariFrescoMat.emissiveIntensity = THREE.MathUtils.damp(
      this.mats.vasariFrescoMat.emissiveIntensity,
      t.vasariEmissive,
      3.6,
      dt
    );
    this.mats.lancetGlassMat.emissiveIntensity = THREE.MathUtils.damp(
      this.mats.lancetGlassMat.emissiveIntensity,
      t.glassEmissive,
      3.6,
      dt
    );
    this.mats.drumOculusMat.emissiveIntensity = THREE.MathUtils.damp(
      this.mats.drumOculusMat.emissiveIntensity,
      t.oculusEmissive,
      3.6,
      dt
    );
    this.mats.drumOculusAltMat.emissiveIntensity = THREE.MathUtils.damp(
      this.mats.drumOculusAltMat.emissiveIntensity,
      t.oculusEmissive,
      3.6,
      dt
    );
    this.mats.lanternGlassGlowMat.emissiveIntensity = THREE.MathUtils.damp(
      this.mats.lanternGlassGlowMat.emissiveIntensity,
      t.lanternEmissive,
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

    const stop = FIRENZE_TOUR_STOPS[this.tourStopIndex];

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
          const hoverSway = Math.sin(overtime * 0.45) * 0.3;
          _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
          this.pos.addScaledVector(_right, hoverSway);
        }
        resolveFirenzeCollision(this.pos);
        this.syncYawPitchFromLookAt(this.pos, _curLook);
      } else {
        const sway = Math.sin(this.tourDwellElapsed * 0.42) * 0.45;
        _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
        this.pos.set(...stop.cameraPos).addScaledVector(_right, sway);
        resolveFirenzeCollision(this.pos);
        this.syncYawPitchFromLookAt(this.pos, this.tourEndLookAt);
      }

      this.syncCameraImmediate();
      this.emitTourStatus(false);

      const minTimeReached = this.tourDwellElapsed >= stop.dwellSeconds;
      const overtimeExceeded = this.tourDwellElapsed >= stop.dwellSeconds + 26;
      if (minTimeReached && (!this.tourHoldForSpeech || overtimeExceeded)) {
        const nextIdx = (this.tourStopIndex + 1) % FIRENZE_TOUR_STOPS.length;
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
        const speed = shift ? 26.0 : 13.5;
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

        resolveFirenzeCollision(this.pos);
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
          this.orbitTarget.y = THREE.MathUtils.clamp(this.orbitTarget.y + 18 * dt, 4, 95);
        }
        if (k.KeyQ || k.PageDown) {
          this.orbitTarget.y = THREE.MathUtils.clamp(this.orbitTarget.y - 18 * dt, 4, 95);
        }
        if (Math.abs(this.touchMoveRight) > 0.01) {
          this.orbitTheta += this.touchMoveRight * 1.45 * dt;
        }
        if (Math.abs(this.touchMoveForward) > 0.01) {
          this.targetOrbitRadius = THREE.MathUtils.clamp(
            this.targetOrbitRadius - this.touchMoveForward * 42 * dt,
            28,
            250
          );
        }
        if (Math.abs(this.touchMoveUp) > 0.01) {
          this.orbitTarget.y = THREE.MathUtils.clamp(
            this.orbitTarget.y + this.touchMoveUp * 18 * dt,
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
    if (now - this.lastTelemetryAt < 75) return;
    this.lastTelemetryAt = now;
    this.camera.getWorldDirection(_worldDir);

    const viewedLandmarkId = this.tourActive
      ? FIRENZE_TOUR_STOPS[this.tourStopIndex].id
      : detectFirenzeViewedLandmark(
          this.camera.position.x,
          this.camera.position.y,
          this.camera.position.z,
          _worldDir.x,
          _worldDir.y,
          _worldDir.z
        );

    this.callbacks.onTelemetry({
      zone: detectFirenzeZone(
        this.camera.position.x,
        this.camera.position.y,
        this.camera.position.z
      ),
      altitude: this.camera.position.y,
      x: this.camera.position.x,
      z: this.camera.position.z,
      dirX: _worldDir.x,
      dirY: _worldDir.y,
      dirZ: _worldDir.z,
      viewedLandmarkId,
    });
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.isDisposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (status === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.isDisposed || !this.initialized) return;

    const dt = Math.min(this.clock.getDelta(), 0.08);
    this.updateLighting(dt);
    this.updateCamera(dt);
    this.renderer.render(this.scene, this.camera);
    this.emitTelemetry(performance.now());

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.isDisposed = true;
    this.initialized = false;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    this.unbindEvents();

    this.duomo?.dispose();
    this.piazza?.dispose();
    this.mats?.dispose();
    this.envTex?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
