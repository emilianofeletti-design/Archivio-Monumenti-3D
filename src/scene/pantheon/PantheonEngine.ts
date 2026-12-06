import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectPantheonViewedLandmark, PANTHEON_TOUR_STOPS } from '../../data/pantheonTour';
import type { EngineCallbacks } from '../NotreDameEngine';
import type {
  CameraFocusTarget,
  CameraMode,
  LightingMode,
  TelemetrySnapshot,
  TourStatus,
} from '../types';
import { resolvePantheonCollision } from './collision';
import { buildPantheonMonument, type PantheonBuildResult } from './pantheonBuilder';
import { buildPiazzaDellaRotonda, type PiazzaEnvironmentObjects } from './piazzaBuilder';
import {
  createPantheonMaterialLibrary,
  preloadPantheonTextureAssets,
  type PantheonMaterialLibrary,
} from './textures';
import { PANTHEON_PRESETS, type PantheonPresetId } from './types';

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

export function detectPantheonZone(x: number, y: number, z: number): string {
  if (y > 44.5) return 'Vista Aerea · Cupola e Oculo';
  const r = Math.hypot(x, z);
  if (r < 22.0 && z < 21.8) {
    if (z < -14 && Math.abs(x) < 10) return 'Abside · Altare Maggiore';
    if (x > 11.5 && z > 1.5 && z < 14.5) return 'Cappella · Tomba di Raffaello';
    if (x < -14 && Math.abs(z) < 7) return 'Tomba Reale · Umberto I';
    if (x > 14 && Math.abs(z) < 7) return 'Tomba Reale · Vittorio Emanuele II';
    if (y > 16.5) return 'Cupola a 140 Cassettoni e Oculo';
    return 'Rotonda di Adriano · Interno (43,3 m)';
  }
  if (z >= 21.8 && z <= 31.8 && Math.abs(x) <= 18) return 'Fornice e Porte Bronzee';
  if (z > 31.8 && z <= 46.5 && Math.abs(x) <= 20) return 'Pronao Corinzio · 16 Colonne';
  if (z > 46.5) return 'Piazza della Rotonda · Fontana e Obelisco';
  return 'Roma · Campo Marzio e Tamburo';
}

interface PantheonLightingTarget {
  mode: LightingMode;
  skyHex: number;
  fogHex: number;
  fogDensity: number;
  sunHex: number;
  sunIntensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  fillIntensity: number;
  interiorIntensity: number;
  oculusBeamOpacity: number;
  oculusBeamHex: number;
  oculusSpotIntensity: number;
  oculusFloorSpotOpacity: number;
  lampIntensity: number;
  lampEmissive: number;
  candleEmissive: number;
  exposure: number;
}

const PANTHEON_LIGHTING_PRESETS: Record<LightingMode, PantheonLightingTarget> = {
  day: {
    mode: 'day',
    skyHex: 0x8ebde8,
    fogHex: 0x9ec5e6,
    fogDensity: 0.0017,
    sunHex: 0xfff3dd,
    sunIntensity: 1.95,
    hemiSkyHex: 0xdff0ff,
    hemiGroundHex: 0x8a7964,
    hemiIntensity: 0.84,
    fillIntensity: 0.45,
    interiorIntensity: 2.35,
    oculusBeamOpacity: 0.24,
    oculusBeamHex: 0xfff1c9,
    oculusSpotIntensity: 155,
    oculusFloorSpotOpacity: 0.64,
    lampIntensity: 0.0,
    lampEmissive: 0.2,
    candleEmissive: 1.5,
    exposure: 1.04,
  },
  sunset: {
    mode: 'sunset',
    skyHex: 0xd98657,
    fogHex: 0xcf7c50,
    fogDensity: 0.0023,
    sunHex: 0xff9d4c,
    sunIntensity: 2.1,
    hemiSkyHex: 0xffc699,
    hemiGroundHex: 0x543c34,
    hemiIntensity: 0.64,
    fillIntensity: 0.3,
    interiorIntensity: 2.75,
    oculusBeamOpacity: 0.28,
    oculusBeamHex: 0xffb972,
    oculusSpotIntensity: 165,
    oculusFloorSpotOpacity: 0.72,
    lampIntensity: 1.8,
    lampEmissive: 1.65,
    candleEmissive: 2.2,
    exposure: 1.02,
  },
  night: {
    mode: 'night',
    skyHex: 0x0b1222,
    fogHex: 0x0c1426,
    fogDensity: 0.0028,
    sunHex: 0x7694cc,
    sunIntensity: 0.34,
    hemiSkyHex: 0x2a3f6e,
    hemiGroundHex: 0x1a1512,
    hemiIntensity: 0.42,
    fillIntensity: 0.18,
    interiorIntensity: 3.6,
    oculusBeamOpacity: 0.12,
    oculusBeamHex: 0x9fc2ff,
    oculusSpotIntensity: 48,
    oculusFloorSpotOpacity: 0.28,
    lampIntensity: 4.5,
    lampEmissive: 3.1,
    candleEmissive: 3.0,
    exposure: 1.12,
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
const _downAxis = new THREE.Vector3(0, -1, 0);
const _rayDir = new THREE.Vector3();
const _hitPoint = new THREE.Vector3();
const _hitNormal = new THREE.Vector3();
const _zAxis = new THREE.Vector3(0, 0, 1);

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

export class PantheonEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;

  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private envTex: THREE.Texture | null = null;
  private mats: PantheonMaterialLibrary | null = null;
  private pantheon: PantheonBuildResult | null = null;
  private piazza: PiazzaEnvironmentObjects | null = null;

  private hemiLight: THREE.HemisphereLight | null = null;
  private sunLight: THREE.DirectionalLight | null = null;
  private fillLight: THREE.DirectionalLight | null = null;
  private nightSpotLights: THREE.SpotLight[] = [];
  private initialized = false;

  private lightingTarget: PantheonLightingTarget = PANTHEON_LIGHTING_PRESETS.day;
  private solarHour = 12.0; // Default: 21 Aprile — Natale di Roma (12:00 mezzogiorno solare!)
  private mode: CameraMode = 'explore';

  // Start in Piazza della Rotonda looking straight at the monumental Pronaos & Fontana
  private pos = new THREE.Vector3(0, 4.8, 76);
  private yaw = 0;
  private pitch = 0.14;
  private velForward = 0;
  private velRight = 0;
  private velUp = 0;

  private orbitTarget = new THREE.Vector3(0, 20, 6);
  private orbitRadius = 92;
  private targetOrbitRadius = 92;
  private orbitTheta = 0.62;
  private orbitPhi = 0.98;

  private transitionActive = false;
  private goalPos = new THREE.Vector3();
  private goalYaw = 0;
  private goalPitch = 0;
  private goalOrbitTarget = new THREE.Vector3();
  private goalOrbitRadius = 92;
  private goalOrbitTheta = 0.62;
  private goalOrbitPhi = 0.98;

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
  private tourStartLookAt = new THREE.Vector3(0, 14, 38);
  private tourEndLookAt = new THREE.Vector3(0, 14, 38);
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
  private elapsedTime = 0;
  private frameId = 0;
  private isDisposed = false;
  private lastTelemetryAt = 0;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(PANTHEON_LIGHTING_PRESETS.day.skyHex);
    this.scene.fog = new THREE.FogExp2(
      PANTHEON_LIGHTING_PRESETS.day.fogHex,
      PANTHEON_LIGHTING_PRESETS.day.fogDensity
    );

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(56, width / height, 0.3, 620);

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
    this.renderer.toneMappingExposure = PANTHEON_LIGHTING_PRESETS.day.exposure;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.52;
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
    this.callbacks.onLoadProgress?.(5, 'Caricamento marmi imperiali, bronzi e cassettoni…');

    const fontReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? Promise.race([
            document.fonts.ready.then(() => undefined),
            new Promise<void>((resolve) => window.setTimeout(resolve, 350)),
          ])
        : Promise.resolve();

    await Promise.all([
      preloadPantheonTextureAssets((loaded, total) => {
        if (this.isDisposed) return;
        const pct = 5 + Math.round((loaded / Math.max(1, total)) * 68);
        this.callbacks.onLoadProgress?.(pct, 'Caricamento marmi imperiali, bronzi e cassettoni…');
      }),
      fontReady,
    ]);

    if (this.isDisposed) return;

    this.callbacks.onLoadProgress?.(78, 'Costruzione Rotonda, 140 cassettoni e Piazza…');
    await this.yieldToPaint();
    if (this.isDisposed) return;

    const maxAniso = Math.min(this.renderer.capabilities.getMaxAnisotropy(), 16);
    const mats = createPantheonMaterialLibrary(maxAniso);
    this.mats = mats;

    const pantheon = buildPantheonMonument(mats);
    this.pantheon = pantheon;
    this.scene.add(pantheon.group);

    const piazza = buildPiazzaDellaRotonda(mats);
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
    sunLight.castShadow = !this.isSoftwareGl;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 15;
    sunLight.shadow.camera.far = 290;
    sunLight.shadow.camera.left = -85;
    sunLight.shadow.camera.right = 85;
    sunLight.shadow.camera.top = 95;
    sunLight.shadow.camera.bottom = -85;
    sunLight.shadow.bias = -0.0007;
    sunLight.shadow.normalBias = 0.04;
    this.sunLight = sunLight;
    this.scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0xb2cdf2, t.fillIntensity);
    fillLight.position.set(75, 55, 90);
    this.fillLight = fillLight;
    this.scene.add(fillLight);

    // Architectural warm night floodlights illuminating the Pronaos pediment & columns
    const spotConfigs: Array<[number, number, number, number, number, number]> = [
      [0, 6, 62, 0, 18, 43],
      [-22, 6, 56, -12, 16, 40],
      [22, 6, 56, 12, 16, 40],
    ];
    spotConfigs.forEach(([sx, sy, sz, tx, ty, tz]) => {
      const sp = new THREE.SpotLight(0xffd28e, 0, 125, Math.PI / 3.2, 0.55, 1.05);
      sp.position.set(sx, sy, sz);
      sp.target.position.set(tx, ty, tz);
      this.scene.add(sp);
      this.scene.add(sp.target);
      this.nightSpotLights.push(sp);
    });

    // Apply initial Oculus Solar Rig geometry & lighting immediately for zero pop-in
    this.applySolarBeamGeometry(true);
    mats.lampGlowMat.emissiveIntensity = t.lampEmissive;
    mats.candleGlowMat.emissiveIntensity = t.candleEmissive;
    pantheon.oculusBeamMat.uniforms.uOpacity.value = t.oculusBeamOpacity;
    pantheon.oculusBeamMat.uniforms.uColor.value.setHex(t.oculusBeamHex);
    pantheon.oculusFloorSpotMat.opacity = t.oculusFloorSpotOpacity;
    pantheon.oculusSpotLight.intensity = t.oculusSpotIntensity;

    this.syncCameraImmediate();

    this.callbacks.onLoadProgress?.(94, 'Compilazione shader e luce dell’Oculo…');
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

  /**
   * Computes authentic Roman solar azimuth & elevation for the given solar hour (08:30–17:30)
   * and aligns the volumetric Oculus Sunbeam, SpotLight, and projected luminous disc onto the
   * exact surface intersected inside the Rotunda (Opus Sectile floor or Northern marble wall/portal).
   * At 12:00 (21 Aprile — Natale di Roma), the sun from due South (-Z) sends a column of light
   * directly onto the arched Northern bronze entrance portal!
   */
  private applySolarBeamGeometry(snapSun = false) {
    if (!this.pantheon) return;

    const t = (this.solarHour - 12.0) / 5.5; // -0.636 (08:30) .. 0 (12:00) .. +1.0 (17:30)
    const sunAz = t * 1.18; // East (+X) in morning, South (-Z) at noon, West (-X) in afternoon
    // Authentic Rome spring/21-April solar elevation (~59.5° at solar noon, ~24° morning/evening)
    const sunElev = Math.max(0.36, 1.045 - Math.abs(t) * 0.56);

    // Direction of incoming light ray descending from the Oculus (0, 43.3, 0)
    _rayDir
      .set(
        -Math.sin(sunAz) * Math.cos(sunElev),
        -Math.sin(sunElev),
        Math.cos(sunAz) * Math.cos(sunElev)
      )
      .normalize();

    // Align the volumetric beam shaft (whose local geometry extends along -Y) with _rayDir
    this.pantheon.oculusBeamGroup.quaternion.setFromUnitVectors(_downAxis, _rayDir);

    // Intersect ray P(s) = (0, 43.3, 0) + s * _rayDir with floor (y = 0.06) and inner drum wall (r = 21.25)
    const oculusY = 43.3;
    const floorY = 0.06;
    const wallR = 21.25;

    const sFloor = (floorY - oculusY) / Math.min(-0.05, _rayDir.y);
    const horizSpeed = Math.hypot(_rayDir.x, _rayDir.z);
    const sWall = horizSpeed > 0.001 ? wallR / horizSpeed : Number.POSITIVE_INFINITY;

    const hitFloor = sFloor <= sWall;
    const hitDist = Math.min(sFloor, sWall);
    _hitPoint.set(_rayDir.x * hitDist, oculusY + _rayDir.y * hitDist, _rayDir.z * hitDist);

    // Scale volumetric cylinder length so it terminates right on the illuminated marble surface
    const beamScaleY = THREE.MathUtils.clamp((hitDist + 0.6) / 54.0, 0.35, 1.05);
    this.pantheon.oculusBeamMesh.scale.set(1, beamScaleY, 1);

    // Place and orient projected luminous solar disc cleanly on floor or curved wall
    const spot = this.pantheon.oculusFloorSpot;
    if (hitFloor) {
      spot.position.set(_hitPoint.x, floorY, _hitPoint.z);
      spot.rotation.set(-Math.PI / 2, 0, 0);
      spot.scale.set(1.05, 1.05, 1);
    } else {
      _hitNormal.set(-_hitPoint.x, 0, -_hitPoint.z).normalize();
      spot.position.set(
        _hitPoint.x + _hitNormal.x * 0.14,
        Math.max(1.2, _hitPoint.y),
        _hitPoint.z + _hitNormal.z * 0.14
      );
      spot.quaternion.setFromUnitVectors(_zAxis, _hitNormal);
      spot.scale.set(0.95, 1.15, 1);
    }

    // Point physical Oculus SpotLight from just outside the Oculus down along the exact same ray
    this.pantheon.oculusSpotLight.position.set(
      -_rayDir.x * 7.5,
      oculusY - _rayDir.y * 7.5,
      -_rayDir.z * 7.5
    );
    this.pantheon.oculusSpotTarget.position.copy(_hitPoint);

    // Exterior directional sun target position
    if (this.lightingTarget.mode === 'day') {
      _targetSunPos.set(-_rayDir.x * 145, -_rayDir.y * 145, -_rayDir.z * 145);
    } else if (this.lightingTarget.mode === 'sunset') {
      _targetSunPos.set(-125, 36, 48);
    } else {
      _targetSunPos.set(65, 95, -75);
    }

    if (snapSun && this.sunLight) {
      this.sunLight.position.copy(_targetSunPos);
    }
  }

  public setSolarHour(hour: number) {
    this.solarHour = THREE.MathUtils.clamp(hour, 8.5, 17.5);
    this.applySolarBeamGeometry(false);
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
    const stop = PANTHEON_TOUR_STOPS[stopIndex];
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
    const stop = PANTHEON_TOUR_STOPS[stopIndex];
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

    const stop = PANTHEON_TOUR_STOPS[this.tourStopIndex];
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
    const targetStop = PANTHEON_TOUR_STOPS[toIndex];
    const pts: THREE.Vector3[] = [];

    if (toIndex === fromIndex + 1) {
      pts.push(this.pos.clone());
      targetStop.approachFromPrev.forEach(([wx, wy, wz]) => {
        pts.push(new THREE.Vector3(wx, wy, wz));
      });
      pts.push(new THREE.Vector3(...targetStop.cameraPos));
    } else if (toIndex === fromIndex - 1) {
      const prevStop = PANTHEON_TOUR_STOPS[fromIndex];
      pts.push(this.pos.clone());
      for (let i = prevStop.approachFromPrev.length - 1; i >= 0; i--) {
        const [wx, wy, wz] = prevStop.approachFromPrev[i];
        pts.push(new THREE.Vector3(wx, wy, wz));
      }
      pts.push(new THREE.Vector3(...targetStop.cameraPos));
    } else if (toIndex === 0 && fromIndex === PANTHEON_TOUR_STOPS.length - 1) {
      pts.push(this.pos.clone());
      pts.push(new THREE.Vector3(28, 36, 72));
      pts.push(new THREE.Vector3(...targetStop.cameraPos));
    } else {
      const fromStop = PANTHEON_TOUR_STOPS[fromIndex];
      if (fromStop && fromStop.phase === 'Esterno' && targetStop.phase === 'Esterno') {
        const midX = (this.pos.x + targetStop.cameraPos[0]) * 0.5;
        const midZ = (this.pos.z + targetStop.cameraPos[2]) * 0.5;
        const safeY = Math.max(this.pos.y, targetStop.cameraPos[1], 32);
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
    this.callbacks.onToast?.('Tour Guidato avviato · Dalla Piazza alla Cupola del Pantheon');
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
      ((nextIndex % PANTHEON_TOUR_STOPS.length) + PANTHEON_TOUR_STOPS.length) %
      PANTHEON_TOUR_STOPS.length;
    const prevIndex = this.tourStopIndex;
    const targetStop = PANTHEON_TOUR_STOPS[clamped];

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
      this.tourTravelDuration = THREE.MathUtils.clamp(pathLen / 9.5, 2.8, 9.5);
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
      `Tappa ${clamped + 1}/${PANTHEON_TOUR_STOPS.length} · ${targetStop.title}`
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
    this.lightingTarget = PANTHEON_LIGHTING_PRESETS[mode];
    this.applySolarBeamGeometry(false);
  }

  public setCameraMode(mode: CameraMode, silent = false) {
    this.cancelTransition();
    if (mode === 'orbit') {
      this.pauseTourOnManualControl();
    }
    this.mode = mode;

    if (mode === 'orbit') {
      _offset.copy(this.pos).sub(this.orbitTarget);
      this.orbitRadius = THREE.MathUtils.clamp(_offset.length(), 24, 185);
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

  public applyPreset(presetId: PantheonPresetId) {
    const p = PANTHEON_PRESETS[presetId];
    if (!p) return;
    this.focusCamera(p);
  }

  public teleportFromMinimap(worldX: number, worldZ: number) {
    const clampedX = THREE.MathUtils.clamp(worldX, -78, 78);
    const clampedZ = THREE.MathUtils.clamp(worldZ, -52, 96);
    const insideRotunda = Math.hypot(clampedX, clampedZ) < 21.5;

    const safePos = new THREE.Vector3(clampedX, insideRotunda ? 2.4 : 4.2, clampedZ);
    resolvePantheonCollision(safePos);

    const lookAtZ = insideRotunda ? (safePos.z <= -12 ? 2 : -18) : 22;
    const yaw = Math.atan2(safePos.x, safePos.z - lookAtZ);

    this.focusCamera({
      mode: 'explore',
      pos: [safePos.x, safePos.y, safePos.z],
      yaw,
      pitch: insideRotunda ? 0.16 : 0.12,
      toastLabel: insideRotunda
        ? 'Teletrasporto all’interno della Rotonda'
        : 'Teletrasporto in Piazza della Rotonda',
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
        this.targetOrbitRadius + delta * 11.0,
        22,
        185
      );
    } else if (e.shiftKey) {
      this.velUp -= delta * 9.5;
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
            this.targetOrbitRadius + diff * 0.35,
            22,
            185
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
      !this.pantheon ||
      !this.piazza ||
      !this.sunLight ||
      !this.hemiLight ||
      !this.fillLight
    ) {
      return;
    }

    this.elapsedTime += dt;
    const t = this.lightingTarget;
    const alpha = 1 - Math.exp(-3.6 * dt);

    // Subtle fountain water ripple animation & drifting dust in the Oculus sunbeam
    this.mats.waterNormalTex.offset.y = (this.mats.waterNormalTex.offset.y + dt * 0.08) % 1;
    this.mats.waterNormalTex.offset.x = (this.mats.waterNormalTex.offset.x + dt * 0.03) % 1;
    this.pantheon.oculusBeamMat.uniforms.uTime.value = this.elapsedTime;

    // Gentle pulsation on the fountain water arcs & concentric foam splash rings
    for (let i = 0; i < this.piazza.waterJets.length; i++) {
      const obj = this.piazza.waterJets[i];
      if (obj.geometry instanceof THREE.RingGeometry) {
        const ripple = 0.88 + Math.sin(this.elapsedTime * 6.5 + i * 1.7) * 0.16;
        obj.scale.set(ripple, ripple, 1);
      } else {
        const s = 0.97 + Math.sin(this.elapsedTime * 5.2 + i * 1.4) * 0.035;
        obj.scale.set(1, s, 1);
      }
    }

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

    for (let i = 0; i < this.pantheon.interiorLights.length; i++) {
      this.pantheon.interiorLights[i].intensity = THREE.MathUtils.damp(
        this.pantheon.interiorLights[i].intensity,
        t.interiorIntensity,
        3.6,
        dt
      );
    }

    for (let i = 0; i < this.piazza.lampLights.length; i++) {
      this.piazza.lampLights[i].intensity = THREE.MathUtils.damp(
        this.piazza.lampLights[i].intensity,
        t.lampIntensity,
        3.6,
        dt
      );
    }

    const spotGoal = t.mode === 'night' ? 3.8 : t.mode === 'sunset' ? 1.1 : 0;
    for (let i = 0; i < this.nightSpotLights.length; i++) {
      this.nightSpotLights[i].intensity = THREE.MathUtils.damp(
        this.nightSpotLights[i].intensity,
        spotGoal,
        3.6,
        dt
      );
    }

    // Oculus volumetric beam & spotlight color/intensity transition
    _tmpColor.setHex(t.oculusBeamHex);
    this.pantheon.oculusBeamMat.uniforms.uColor.value.lerp(_tmpColor, alpha);
    this.pantheon.oculusBeamMat.uniforms.uOpacity.value = THREE.MathUtils.damp(
      this.pantheon.oculusBeamMat.uniforms.uOpacity.value,
      t.oculusBeamOpacity,
      3.6,
      dt
    );
    this.pantheon.oculusFloorSpotMat.opacity = THREE.MathUtils.damp(
      this.pantheon.oculusFloorSpotMat.opacity,
      t.oculusFloorSpotOpacity,
      3.6,
      dt
    );
    this.pantheon.oculusSpotLight.intensity = THREE.MathUtils.damp(
      this.pantheon.oculusSpotLight.intensity,
      t.oculusSpotIntensity,
      3.6,
      dt
    );

    this.mats.lampGlowMat.emissiveIntensity = THREE.MathUtils.damp(
      this.mats.lampGlowMat.emissiveIntensity,
      t.lampEmissive,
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

    const stop = PANTHEON_TOUR_STOPS[this.tourStopIndex];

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
        resolvePantheonCollision(this.pos);
        this.syncYawPitchFromLookAt(this.pos, _curLook);
      } else {
        const sway = Math.sin(this.tourDwellElapsed * 0.42) * 0.45;
        _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
        this.pos.set(...stop.cameraPos).addScaledVector(_right, sway);
        resolvePantheonCollision(this.pos);
        this.syncYawPitchFromLookAt(this.pos, this.tourEndLookAt);
      }

      this.syncCameraImmediate();
      this.emitTourStatus(false);

      const minTimeReached = this.tourDwellElapsed >= stop.dwellSeconds;
      const overtimeExceeded = this.tourDwellElapsed >= stop.dwellSeconds + 26;
      if (minTimeReached && (!this.tourHoldForSpeech || overtimeExceeded)) {
        const nextIdx = (this.tourStopIndex + 1) % PANTHEON_TOUR_STOPS.length;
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
        const speed = shift ? 24.0 : 12.5;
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

        resolvePantheonCollision(this.pos);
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
          this.orbitTarget.y = THREE.MathUtils.clamp(this.orbitTarget.y + 15 * dt, 4, 65);
        }
        if (k.KeyQ || k.PageDown) {
          this.orbitTarget.y = THREE.MathUtils.clamp(this.orbitTarget.y - 15 * dt, 4, 65);
        }
        if (Math.abs(this.touchMoveRight) > 0.01) {
          this.orbitTheta += this.touchMoveRight * 1.45 * dt;
        }
        if (Math.abs(this.touchMoveForward) > 0.01) {
          this.targetOrbitRadius = THREE.MathUtils.clamp(
            this.targetOrbitRadius - this.touchMoveForward * 36 * dt,
            22,
            185
          );
        }
        if (Math.abs(this.touchMoveUp) > 0.01) {
          this.orbitTarget.y = THREE.MathUtils.clamp(
            this.orbitTarget.y + this.touchMoveUp * 15 * dt,
            4,
            65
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
      ? PANTHEON_TOUR_STOPS[this.tourStopIndex].id
      : detectPantheonViewedLandmark(
          this.camera.position.x,
          this.camera.position.y,
          this.camera.position.z,
          _worldDir.x,
          _worldDir.y,
          _worldDir.z
        );

    this.callbacks.onTelemetry({
      zone: detectPantheonZone(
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

    this.pantheon?.dispose();
    this.piazza?.dispose();
    this.mats?.dispose();
    this.envTex?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
