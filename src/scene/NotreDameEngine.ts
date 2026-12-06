import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectViewedLandmark, GUIDED_TOUR_STOPS } from '../data/guidedTour';
import { buildNotreDameCathedral } from './cathedralBuilder';
import { resolveCameraCollision } from './collision';
import { buildParisEnvironment, type EnvironmentObjects } from './environmentBuilder';
import {
  createMaterialLibrary,
  preloadSceneTextureAssets,
  type MaterialLibrary,
} from './textures';
import {
  VIEWPOINT_PRESETS,
  type CameraFocusTarget,
  type CameraMode,
  type LightingMode,
  type PresetId,
  type TelemetrySnapshot,
  type TourStatus,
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

export function detectZone(x: number, y: number, z: number): string {
  if (y > 46) return 'Vista Aerea · Torri e Guglia';
  if (z > 64) return 'Parvis Notre-Dame';
  if (z >= 52 && Math.abs(x) <= 22) return 'Nartece · Sotto il Grand Orgue';
  if (z > 4 && z < 52 && Math.abs(x) <= 22) {
    return Math.abs(x) <= 6.5 ? 'Navata Centrale' : 'Navate Laterali e Cappelle';
  }
  if (z >= -10 && z <= 4 && Math.abs(x) <= 24.5) return 'Transetto e Crociera';
  if (z >= -40 && z < -10 && Math.abs(x) <= 22) {
    return Math.abs(x) <= 6.5 ? 'Coro e Altare Maggiore' : 'Deambulatorio';
  }
  if (z < -40 && Math.hypot(x, z + 40) <= 22.5) return 'Abside · Pietà e Croce Gloriosa';
  if (z < -62) return 'Square Jean-XXIII (Est)';
  return 'Île de la Cité · Lungo Senna';
}

interface LightingTarget {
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
  spotIntensity: number;
  westRoseEmissive: number;
  transeptRoseEmissive: number;
  lancetEmissive: number;
  lampEmissive: number;
  poolOpacity: number;
  exposure: number;
  waterHex: number;
}

const LIGHTING_PRESETS: Record<LightingMode, LightingTarget> = {
  day: {
    skyHex: 0x98c2e8,
    fogHex: 0x98c2e8,
    fogDensity: 0.002,
    sunHex: 0xfff5e4,
    sunIntensity: 1.6,
    sunPos: [85, 130, 95],
    hemiSkyHex: 0xd9ecff,
    hemiGroundHex: 0x807462,
    hemiIntensity: 0.78,
    fillIntensity: 0.44,
    interiorIntensity: 1.4,
    spotIntensity: 0,
    westRoseEmissive: 0.85,
    transeptRoseEmissive: 0.92,
    lancetEmissive: 0.62,
    lampEmissive: 0.2,
    poolOpacity: 0.58,
    exposure: 1.06,
    waterHex: 0x26566e,
  },
  sunset: {
    skyHex: 0xd4845a,
    fogHex: 0xc97b54,
    fogDensity: 0.0026,
    sunHex: 0xff9b4a,
    sunIntensity: 1.85,
    sunPos: [40, 38, 135],
    hemiSkyHex: 0xffc194,
    hemiGroundHex: 0x4c3a3a,
    hemiIntensity: 0.62,
    fillIntensity: 0.3,
    interiorIntensity: 1.75,
    spotIntensity: 0.7,
    westRoseEmissive: 1.15,
    transeptRoseEmissive: 1.22,
    lancetEmissive: 0.85,
    lampEmissive: 1.5,
    poolOpacity: 0.72,
    exposure: 1.02,
    waterHex: 0x3b485c,
  },
  night: {
    skyHex: 0x0b1222,
    fogHex: 0x0b1222,
    fogDensity: 0.003,
    sunHex: 0x6c88c4,
    sunIntensity: 0.28,
    sunPos: [-70, 90, -60],
    hemiSkyHex: 0x283b66,
    hemiGroundHex: 0x161412,
    hemiIntensity: 0.38,
    fillIntensity: 0.16,
    interiorIntensity: 2.45,
    spotIntensity: 3.2,
    westRoseEmissive: 0.48,
    transeptRoseEmissive: 0.50,
    lancetEmissive: 0.42,
    lampEmissive: 2.9,
    poolOpacity: 0.28,
    exposure: 1.14,
    waterHex: 0x112438,
  },
};

export interface EngineCallbacks {
  onTelemetry: (snap: TelemetrySnapshot) => void;
  onTourStatus?: (status: TourStatus) => void;
  onModeChange?: (mode: CameraMode) => void;
  onToast?: (message: string) => void;
  onLoadProgress?: (progress: number, label: string) => void;
  onReady?: () => void;
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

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

export class NotreDameEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;

  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private envTex: THREE.Texture | null = null;
  private mats: MaterialLibrary | null = null;
  private envObjects: EnvironmentObjects | null = null;

  private hemiLight: THREE.HemisphereLight | null = null;
  private sunLight: THREE.DirectionalLight | null = null;
  private fillLight: THREE.DirectionalLight | null = null;
  private interiorLights: THREE.PointLight[] = [];
  private nightSpotLights: THREE.SpotLight[] = [];
  private initialized = false;

  private lightingTarget: LightingTarget = LIGHTING_PRESETS.day;
  private mode: CameraMode = 'explore';

  private pos = new THREE.Vector3(0, 7.5, 114);
  private yaw = 0;
  private pitch = 0.16;
  private velForward = 0;
  private velRight = 0;
  private velUp = 0;

  private orbitTarget = new THREE.Vector3(0, 26, 0);
  private orbitRadius = 138;
  private targetOrbitRadius = 138;
  private orbitTheta = 0.42;
  private orbitPhi = 1.24;

  private transitionActive = false;
  private goalPos = new THREE.Vector3();
  private goalYaw = 0;
  private goalPitch = 0;
  private goalOrbitTarget = new THREE.Vector3();
  private goalOrbitRadius = 138;
  private goalOrbitTheta = 0.42;
  private goalOrbitPhi = 1.24;

  // Guided Virtual Tour Spline State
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
  private tourStartLookAt = new THREE.Vector3(0, 26, 63);
  private tourEndLookAt = new THREE.Vector3(0, 26, 63);
  private lastTourEmitAt = 0;

  private keys: Record<string, boolean> = {};
  private isDragging = false;
  private activeLookPointerId: number | null = null;
  private activeTouchCount = 0;
  private lastX = 0;
  private lastY = 0;
  private lastPinchDist = 0;

  // Continuous mobile virtual joystick & elevation inputs (-1..1)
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
    this.scene.background = new THREE.Color(LIGHTING_PRESETS.day.skyHex);
    this.scene.fog = new THREE.FogExp2(
      LIGHTING_PRESETS.day.fogHex,
      LIGHTING_PRESETS.day.fogDensity
    );

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    // Tighter near/far ratio (0.35..760) maximizes 24-bit depth-buffer precision to eliminate Z-fighting flicker
    this.camera = new THREE.PerspectiveCamera(55, width / height, 0.35, 760);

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
    this.renderer.toneMappingExposure = LIGHTING_PRESETS.day.exposure;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.46;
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
      // Fallback ensures background tabs never stall scene initialization
      window.setTimeout(done, 60);
    });
  }

  private async initializeScene() {
    this.callbacks.onLoadProgress?.(4, 'Caricamento rilievi, statue e vetrate…');

    const fontReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? Promise.race([
            document.fonts.ready.then(() => undefined),
            new Promise<void>((resolve) => window.setTimeout(resolve, 350)),
          ])
        : Promise.resolve();

    await Promise.all([
      preloadSceneTextureAssets((loaded, total) => {
        if (this.isDisposed) return;
        const pct = 4 + Math.round((loaded / Math.max(1, total)) * 70);
        this.callbacks.onLoadProgress?.(pct, 'Caricamento rilievi, statue e vetrate…');
      }),
      fontReady,
    ]);

    if (this.isDisposed) return;

    this.callbacks.onLoadProgress?.(80, 'Costruzione architetture e materiali 3D…');
    await this.yieldToPaint();
    if (this.isDisposed) return;

    const maxAniso = Math.min(this.renderer.capabilities.getMaxAnisotropy(), 16);
    const mats = createMaterialLibrary(maxAniso);
    this.mats = mats;

    const cathedral = buildNotreDameCathedral(mats);
    this.scene.add(cathedral);

    const envObjects = buildParisEnvironment(mats);
    this.envObjects = envObjects;
    this.scene.add(envObjects.group);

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
    sunLight.castShadow = !this.isSoftwareGl;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 360;
    sunLight.shadow.camera.left = -95;
    sunLight.shadow.camera.right = 95;
    sunLight.shadow.camera.top = 110;
    sunLight.shadow.camera.bottom = -95;
    // Calibrated shadow bias & normalBias to eliminate shadow acne shimmer during camera rotation
    sunLight.shadow.bias = -0.0008;
    sunLight.shadow.normalBias = 0.045;
    this.sunLight = sunLight;
    this.scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0xaac7f0, t.fillIntensity);
    fillLight.position.set(-90, 60, -80);
    this.fillLight = fillLight;
    this.scene.add(fillLight);

    // Interior cathedral nave, crossing, high altar & Pietà warm architectural illumination
    [48, 30, 12, -3, -17, -34, -41].forEach((lz, idx) => {
      const y = idx === 6 ? 7.5 : idx === 0 ? 17.5 : 14;
      const pl = new THREE.PointLight(0xffdca0, t.interiorIntensity, 46, 1.4);
      pl.position.set(0, y, lz);
      this.scene.add(pl);
      this.interiorLights.push(pl);
    });

    const spotConfigs: Array<[number, number, number, number, number, number]> = [
      [0, 10, 82, 0, 35, 64],
      [-26, 8, 76, -15, 52, 60],
      [26, 8, 76, 15, 52, 60],
      [36, 10, -55, 0, 28, -40],
    ];
    spotConfigs.forEach(([sx, sy, sz, tx, ty, tz]) => {
      const sp = new THREE.SpotLight(0xffd088, t.spotIntensity, 165, Math.PI / 3.4, 0.55, 1.05);
      sp.position.set(sx, sy, sz);
      sp.target.position.set(tx, ty, tz);
      this.scene.add(sp);
      this.scene.add(sp.target);
      this.nightSpotLights.push(sp);
    });

    // Apply initial lighting emissive targets immediately so the first frame has zero lighting fade-in lag
    mats.westRoseMat.emissiveIntensity = t.westRoseEmissive;
    mats.northRoseMat.emissiveIntensity = t.transeptRoseEmissive;
    mats.southRoseMat.emissiveIntensity = t.transeptRoseEmissive;
    mats.northClaireVoieMat.emissiveIntensity = t.transeptRoseEmissive * 0.94;
    mats.southClaireVoieMat.emissiveIntensity = t.transeptRoseEmissive * 0.94;
    mats.lancetMat.emissiveIntensity = t.lancetEmissive;
    mats.choirLancetMat.emissiveIntensity = t.lancetEmissive * 1.06;
    mats.roseLightPoolNorthMat.opacity = t.poolOpacity * 0.92;
    mats.roseLightPoolSouthMat.opacity = t.poolOpacity;
    envObjects.lampGlowMat.emissiveIntensity = t.lampEmissive;
    envObjects.waterMat.color.setHex(t.waterHex);

    this.syncCameraImmediate();

    this.callbacks.onLoadProgress?.(94, 'Compilazione shader e primo fotogramma…');
    await this.yieldToPaint();
    if (this.isDisposed) return;

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Render the very first complete final-quality frame before revealing the canvas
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
    const stop = GUIDED_TOUR_STOPS[stopIndex];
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
    const stop = GUIDED_TOUR_STOPS[stopIndex];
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

    const stop = GUIDED_TOUR_STOPS[this.tourStopIndex];
    const progress =
      this.tourStage === 'traveling'
        ? THREE.MathUtils.clamp(this.tourTravelElapsed / Math.max(0.1, this.tourTravelDuration), 0, 1)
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

  /**
   * Builds a guaranteed collision-free waypoint path between two tour stops.
   * Sequential steps follow the verified corridor waypoints; arbitrary cross-boundary jumps
   * arrive cleanly at the target viewpoint without slicing through walls.
   */
  private buildSafeTourCurve(fromIndex: number, toIndex: number): THREE.CatmullRomCurve3 | null {
    const targetStop = GUIDED_TOUR_STOPS[toIndex];
    const pts: THREE.Vector3[] = [];

    if (toIndex === fromIndex + 1) {
      // Forward sequential transition: current camera -> target's verified corridor waypoints -> destination
      pts.push(this.pos.clone());
      targetStop.approachFromPrev.forEach(([wx, wy, wz]) => {
        pts.push(new THREE.Vector3(wx, wy, wz));
      });
      pts.push(new THREE.Vector3(...targetStop.cameraPos));
    } else if (toIndex === fromIndex - 1) {
      // Backward sequential transition: reverse the previous stop's verified corridor waypoints
      const prevStop = GUIDED_TOUR_STOPS[fromIndex];
      pts.push(this.pos.clone());
      for (let i = prevStop.approachFromPrev.length - 1; i >= 0; i--) {
        const [wx, wy, wz] = prevStop.approachFromPrev[i];
        pts.push(new THREE.Vector3(wx, wy, wz));
      }
      pts.push(new THREE.Vector3(...targetStop.cameraPos));
    } else if (toIndex === 0 && fromIndex === GUIDED_TOUR_STOPS.length - 1) {
      // Loop smoothly from aerial panorama back to Parvis exterior
      pts.push(this.pos.clone());
      pts.push(new THREE.Vector3(38, 36, 118));
      pts.push(new THREE.Vector3(...targetStop.cameraPos));
    } else {
      // Arbitrary non-adjacent jump: check whether both are Exterior (safe high arc) or jump cleanly
      const fromStop = GUIDED_TOUR_STOPS[fromIndex];
      if (fromStop && fromStop.phase === 'Esterno' && targetStop.phase === 'Esterno') {
        const midX = (this.pos.x + targetStop.cameraPos[0]) * 0.5;
        const midZ = (this.pos.z + targetStop.cameraPos[2]) * 0.5;
        const midDist = Math.hypot(midX, midZ);
        const safeY = Math.max(this.pos.y, targetStop.cameraPos[1], midDist < 55 ? 58 : 26);
        pts.push(this.pos.clone());
        pts.push(new THREE.Vector3(midX, safeY, midZ));
        pts.push(new THREE.Vector3(...targetStop.cameraPos));
      } else {
        // Direct clean repositioning (prevents ever slicing through walls when jumping across interior/exterior)
        return null;
      }
    }

    // Deduplicate near-identical consecutive control points so CatmullRomCurve3 is always well-conditioned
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
    this.callbacks.onToast?.('Tour Guidato avviato · Percorso interni ed esterni');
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
      ((nextIndex % GUIDED_TOUR_STOPS.length) + GUIDED_TOUR_STOPS.length) %
      GUIDED_TOUR_STOPS.length;
    const prevIndex = this.tourStopIndex;
    const targetStop = GUIDED_TOUR_STOPS[clamped];

    if (this.mode !== 'explore') {
      this.setCameraMode('explore', true);
    }
    this.cancelTransition();
    this.velForward = 0;
    this.velRight = 0;
    this.velUp = 0;

    // Capture current gaze point for silky lookAt blending
    this.camera.getWorldDirection(_worldDir);
    this.tourStartLookAt.copy(this.pos).addScaledVector(_worldDir, 28);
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
      this.tourTravelDuration = THREE.MathUtils.clamp(pathLen / 11.5, 3.0, 10.5);
      this.tourStage = 'traveling';
    } else {
      // Direct clean arrival at the target viewpoint
      this.tourCurve = null;
      this.pos.set(...targetStop.cameraPos);
      this.syncYawPitchFromLookAt(this.pos, this.tourEndLookAt);
      this.syncCameraImmediate();
      this.buildDwellCurves(clamped);
      this.tourStage = 'dwelling';
    }

    this.emitTourStatus(true);
    this.callbacks.onToast?.(
      `Tappa ${clamped + 1}/${GUIDED_TOUR_STOPS.length} · ${targetStop.title}`
    );
  }

  public stepTour(delta: number) {
    const nextIdx = this.tourStopIndex + delta;
    this.navigateToTourStop(nextIdx, this.tourPlaying, true);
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
    this.lightingTarget = LIGHTING_PRESETS[mode];
  }

  public setCameraMode(mode: CameraMode, silent = false) {
    this.cancelTransition();
    if (mode === 'orbit') {
      this.pauseTourOnManualControl();
    }
    this.mode = mode;

    if (mode === 'orbit') {
      _offset.copy(this.pos).sub(this.orbitTarget);
      this.orbitRadius = THREE.MathUtils.clamp(_offset.length(), 24, 240);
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

  public applyPreset(presetId: PresetId) {
    const p = VIEWPOINT_PRESETS[presetId];
    if (!p) return;
    this.focusCamera(p);
  }

  public teleportFromMinimap(worldX: number, worldZ: number) {
    const clampedX = THREE.MathUtils.clamp(worldX, -120, 120);
    const clampedZ = THREE.MathUtils.clamp(worldZ, -135, 145);
    const inside = Math.abs(clampedX) < 22 && clampedZ > -62 && clampedZ < 62;

    const safePos = new THREE.Vector3(clampedX, inside ? 2.8 : 9.0, clampedZ);
    resolveCameraCollision(safePos, 0.7);

    const targetX = 0;
    const targetZ = inside ? (safePos.z > -14 ? -16.5 : -40.0) : -3.0;
    this.focusCamera({
      mode: 'explore',
      pos: [safePos.x, safePos.y, safePos.z],
      yaw: Math.atan2(safePos.x - targetX, safePos.z - targetZ),
      pitch: inside ? 0.14 : 0.15,
      toastLabel: inside
        ? 'Teletrasporto interno alla cattedrale'
        : 'Teletrasporto esterno sulla piantina',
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
        20,
        250
      );
    } else if (e.shiftKey) {
      this.velUp -= delta * 10.5;
    } else {
      this.velForward -= delta * 18.0;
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
      this.pitch = THREE.MathUtils.clamp(this.pitch - dy * sensitivity, -1.35, 1.38);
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
            this.targetOrbitRadius + diff * 0.35,
            20,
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
    if (!this.mats || !this.envObjects || !this.sunLight || !this.hemiLight || !this.fillLight) {
      return;
    }
    const t = this.lightingTarget;
    const alpha = 1 - Math.exp(-3.6 * dt);

    // Subtle Seine river water drift
    this.mats.waterNormalTex.offset.y = (this.mats.waterNormalTex.offset.y + dt * 0.045) % 1;
    this.mats.waterNormalTex.offset.x = (this.mats.waterNormalTex.offset.x + dt * 0.012) % 1;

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

    // Lock directional sun position once converged so shadow maps never shimmer on tiny sub-pixel drift
    _targetSunPos.set(...t.sunPos);
    if (this.sunLight.position.distanceToSquared(_targetSunPos) > 0.001) {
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

    for (let i = 0; i < this.interiorLights.length; i++) {
      this.interiorLights[i].intensity = THREE.MathUtils.damp(
        this.interiorLights[i].intensity,
        t.interiorIntensity,
        3.6,
        dt
      );
    }
    for (let i = 0; i < this.nightSpotLights.length; i++) {
      this.nightSpotLights[i].intensity = THREE.MathUtils.damp(
        this.nightSpotLights[i].intensity,
        t.spotIntensity,
        3.6,
        dt
      );
    }

    this.mats.westRoseMat.emissiveIntensity = THREE.MathUtils.damp(
      this.mats.westRoseMat.emissiveIntensity,
      t.westRoseEmissive,
      3.6,
      dt
    );
    this.mats.northRoseMat.emissiveIntensity = THREE.MathUtils.damp(
      this.mats.northRoseMat.emissiveIntensity,
      t.transeptRoseEmissive,
      3.6,
      dt
    );
    this.mats.southRoseMat.emissiveIntensity = THREE.MathUtils.damp(
      this.mats.southRoseMat.emissiveIntensity,
      t.transeptRoseEmissive,
      3.6,
      dt
    );
    this.mats.northClaireVoieMat.emissiveIntensity = THREE.MathUtils.damp(
      this.mats.northClaireVoieMat.emissiveIntensity,
      t.transeptRoseEmissive * 0.94,
      3.6,
      dt
    );
    this.mats.southClaireVoieMat.emissiveIntensity = THREE.MathUtils.damp(
      this.mats.southClaireVoieMat.emissiveIntensity,
      t.transeptRoseEmissive * 0.94,
      3.6,
      dt
    );
    this.mats.lancetMat.emissiveIntensity = THREE.MathUtils.damp(
      this.mats.lancetMat.emissiveIntensity,
      t.lancetEmissive,
      3.6,
      dt
    );
    this.mats.choirLancetMat.emissiveIntensity = THREE.MathUtils.damp(
      this.mats.choirLancetMat.emissiveIntensity,
      t.lancetEmissive * 1.06,
      3.6,
      dt
    );
    this.mats.roseLightPoolNorthMat.opacity = THREE.MathUtils.damp(
      this.mats.roseLightPoolNorthMat.opacity,
      t.poolOpacity * 0.92,
      3.6,
      dt
    );
    this.mats.roseLightPoolSouthMat.opacity = THREE.MathUtils.damp(
      this.mats.roseLightPoolSouthMat.opacity,
      t.poolOpacity,
      3.6,
      dt
    );

    this.envObjects.lampGlowMat.emissiveIntensity = THREE.MathUtils.damp(
      this.envObjects.lampGlowMat.emissiveIntensity,
      t.lampEmissive,
      3.6,
      dt
    );
    _tmpColor.setHex(t.waterHex);
    this.envObjects.waterMat.color.lerp(_tmpColor, alpha);

    this.renderer.toneMappingExposure = THREE.MathUtils.damp(
      this.renderer.toneMappingExposure,
      t.exposure,
      3.6,
      dt
    );
  }

  private updateGuidedTour(dt: number): boolean {
    if (!this.tourActive || this.mode !== 'explore') return false;

    const stop = GUIDED_TOUR_STOPS[this.tourStopIndex];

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

      // Blend smoothly from starting gaze -> slight forward anticipation along corridor -> destination lookAt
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

    // Dwelling at stop while playing: smooth multi-angle inspection sweep & wait for voice narration
    if (this.tourPlaying && this.tourStage === 'dwelling') {
      this.tourDwellElapsed += dt;
      const rawProgress = THREE.MathUtils.clamp(
        this.tourDwellElapsed / Math.max(1, stop.dwellSeconds),
        0,
        1
      );

      if (this.tourDwellPosCurve && this.tourDwellLookCurve) {
        // Settle briefly (~8%) at the opening establishing shot, then glide cleanly across all dwellAngles
        const sweepT = rawProgress < 0.08 ? 0 : easeInOutSine((rawProgress - 0.08) / 0.92);
        this.tourDwellPosCurve.getPoint(sweepT, _splinePoint);
        this.tourDwellLookCurve.getPoint(sweepT, _curLook);

        this.pos.copy(_splinePoint);
        if (this.tourDwellElapsed > stop.dwellSeconds) {
          // Gentle hover while awaiting completion of Italian speech narration
          const overtime = this.tourDwellElapsed - stop.dwellSeconds;
          const hoverSway = Math.sin(overtime * 0.45) * 0.35;
          _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
          this.pos.addScaledVector(_right, hoverSway);
        }
        resolveCameraCollision(this.pos, 0.62);
        this.syncYawPitchFromLookAt(this.pos, _curLook);
      } else {
        const sway = Math.sin(this.tourDwellElapsed * 0.42) * 0.55;
        _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
        this.pos.set(...stop.cameraPos).addScaledVector(_right, sway);
        resolveCameraCollision(this.pos, 0.62);
        this.syncYawPitchFromLookAt(this.pos, this.tourEndLookAt);
      }

      this.syncCameraImmediate();
      this.emitTourStatus(false);

      const minTimeReached = this.tourDwellElapsed >= stop.dwellSeconds;
      const overtimeExceeded = this.tourDwellElapsed >= stop.dwellSeconds + 26;
      if (minTimeReached && (!this.tourHoldForSpeech || overtimeExceeded)) {
        const nextIdx = (this.tourStopIndex + 1) % GUIDED_TOUR_STOPS.length;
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
        const speed = shift ? 30.0 : 16.0;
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
        this.pos.y += (moveU * speed * 0.8 + this.velUp) * dt;

        const damp = Math.exp(-7.5 * dt);
        this.velForward *= damp;
        this.velRight *= damp;
        this.velUp *= damp;

        this.pos.x = THREE.MathUtils.clamp(this.pos.x, -175, 175);
        this.pos.z = THREE.MathUtils.clamp(this.pos.z, -175, 175);
        this.pos.y = THREE.MathUtils.clamp(this.pos.y, 1.7, 130);

        // Enforce smooth wall & obstacle sliding during manual walking
        resolveCameraCollision(this.pos, 0.62);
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
          this.orbitTarget.y = THREE.MathUtils.clamp(this.orbitTarget.y + 18 * dt, 4, 80);
        }
        if (k.KeyQ || k.PageDown) {
          this.orbitTarget.y = THREE.MathUtils.clamp(this.orbitTarget.y - 18 * dt, 4, 80);
        }
        if (Math.abs(this.touchMoveRight) > 0.01) {
          this.orbitTheta += this.touchMoveRight * 1.45 * dt;
        }
        if (Math.abs(this.touchMoveForward) > 0.01) {
          this.targetOrbitRadius = THREE.MathUtils.clamp(
            this.targetOrbitRadius - this.touchMoveForward * 42 * dt,
            20,
            250
          );
        }
        if (Math.abs(this.touchMoveUp) > 0.01) {
          this.orbitTarget.y = THREE.MathUtils.clamp(
            this.orbitTarget.y + this.touchMoveUp * 18 * dt,
            4,
            80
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
      ? GUIDED_TOUR_STOPS[this.tourStopIndex].id
      : detectViewedLandmark(
          this.camera.position.x,
          this.camera.position.y,
          this.camera.position.z,
          _worldDir.x,
          _worldDir.y,
          _worldDir.z
        ).id;

    this.callbacks.onTelemetry({
      zone: detectZone(this.camera.position.x, this.camera.position.y, this.camera.position.z),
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

    this.scene.traverse((obj) => {
      if (obj.userData?.sculptureCache && typeof obj.userData.sculptureCache.dispose === 'function') {
        obj.userData.sculptureCache.dispose();
      }
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
      }
    });

    this.envObjects?.dispose();
    this.mats?.dispose();
    this.envTex?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
