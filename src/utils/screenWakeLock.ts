/**
 * Keeps the device screen awake while the page is open and visible,
 * using the native Screen Wake Lock API with a silent video-stream fallback
 * for environments or iframes where Wake Lock is restricted.
 */
class ScreenWakeLockController {
  private sentinel: WakeLockSentinel | null = null;
  private acquiring = false;
  private enabled = false;

  // Fallback video stream when navigator.wakeLock is unavailable or denied
  private fallbackCanvas: HTMLCanvasElement | null = null;
  private fallbackCtx: CanvasRenderingContext2D | null = null;
  private fallbackVideo: HTMLVideoElement | null = null;
  private fallbackStream: MediaStream | null = null;
  private fallbackTimer: number | null = null;
  private fallbackFrameToggle = false;
  private fallbackActive = false;

  public start() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (this.enabled) return;
    this.enabled = true;

    document.addEventListener('visibilitychange', this.handleVisibilityOrFocus);
    window.addEventListener('focus', this.handleVisibilityOrFocus);
    window.addEventListener('pointerdown', this.handleUserGesture, { passive: true });
    window.addEventListener('touchstart', this.handleUserGesture, { passive: true });
    window.addEventListener('keydown', this.handleUserGesture, { passive: true });

    void this.ensureActive();
  }

  public stop() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    this.enabled = false;

    document.removeEventListener('visibilitychange', this.handleVisibilityOrFocus);
    window.removeEventListener('focus', this.handleVisibilityOrFocus);
    window.removeEventListener('pointerdown', this.handleUserGesture);
    window.removeEventListener('touchstart', this.handleUserGesture);
    window.removeEventListener('keydown', this.handleUserGesture);

    this.releaseNativeLock();
    this.stopFallback();
  }

  public async ensureActive() {
    if (!this.enabled || typeof document === 'undefined') return;
    if (document.visibilityState !== 'visible') return;

    const nativeAcquired = await this.acquireNativeLock();
    if (nativeAcquired) {
      this.stopFallback();
      return;
    }

    this.startFallback();
  }

  private handleVisibilityOrFocus = () => {
    if (!this.enabled) return;
    if (document.visibilityState === 'visible') {
      void this.ensureActive();
    }
  };

  private handleUserGesture = () => {
    if (!this.enabled) return;
    if (!this.sentinel && !this.fallbackActive) {
      void this.ensureActive();
    } else if (this.fallbackActive && this.fallbackVideo && this.fallbackVideo.paused) {
      void this.fallbackVideo.play().catch(() => {});
    }
  };

  private async acquireNativeLock(): Promise<boolean> {
    if (this.sentinel) return true;
    if (this.acquiring) return false;

    const nav = navigator as Navigator & {
      wakeLock?: { request(type: 'screen'): Promise<WakeLockSentinel> };
    };
    if (!nav.wakeLock || typeof nav.wakeLock.request !== 'function') {
      return false;
    }

    this.acquiring = true;
    try {
      const lock = await nav.wakeLock.request('screen');
      if (!this.enabled) {
        await lock.release().catch(() => {});
        return false;
      }

      this.sentinel = lock;
      lock.addEventListener(
        'release',
        () => {
          if (this.sentinel === lock) {
            this.sentinel = null;
          }
          if (this.enabled && document.visibilityState === 'visible') {
            void this.ensureActive();
          }
        },
        { once: true }
      );
      return true;
    } catch {
      return false;
    } finally {
      this.acquiring = false;
    }
  }

  private releaseNativeLock() {
    if (!this.sentinel) return;
    const current = this.sentinel;
    this.sentinel = null;
    void current.release().catch(() => {});
  }

  private startFallback() {
    if (this.fallbackActive) {
      if (this.fallbackVideo && this.fallbackVideo.paused) {
        void this.fallbackVideo.play().catch(() => {});
      }
      return;
    }

    try {
      const canvas = document.createElement('canvas');
      canvas.width = 2;
      canvas.height = 2;
      const ctx = canvas.getContext('2d');
      const captureFn = (
        canvas as HTMLCanvasElement & { captureStream?: (fps?: number) => MediaStream }
      ).captureStream;

      if (!ctx || typeof captureFn !== 'function') return;

      ctx.fillStyle = '#0b0f17';
      ctx.fillRect(0, 0, 2, 2);

      const stream = captureFn.call(canvas, 1);
      const video = document.createElement('video');
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.setAttribute('playsinline', '');
      video.setAttribute('muted', '');
      video.setAttribute('aria-hidden', 'true');
      video.tabIndex = -1;
      if ('disablePictureInPicture' in video) {
        video.disablePictureInPicture = true;
      }
      video.style.position = 'fixed';
      video.style.width = '1px';
      video.style.height = '1px';
      video.style.left = '0';
      video.style.bottom = '0';
      video.style.opacity = '0.001';
      video.style.pointerEvents = 'none';
      video.srcObject = stream;

      document.body.appendChild(video);

      this.fallbackCanvas = canvas;
      this.fallbackCtx = ctx;
      this.fallbackVideo = video;
      this.fallbackStream = stream;
      this.fallbackActive = true;

      this.fallbackTimer = window.setInterval(() => {
        if (!this.fallbackCtx) return;
        this.fallbackFrameToggle = !this.fallbackFrameToggle;
        this.fallbackCtx.fillStyle = this.fallbackFrameToggle ? '#0b0f17' : '#0c1018';
        this.fallbackCtx.fillRect(0, 0, 2, 2);
      }, 1000);

      void video.play().catch(() => {
        // Will retry cleanly on the next user gesture
      });
    } catch {
      this.stopFallback();
    }
  }

  private stopFallback() {
    this.fallbackActive = false;
    if (this.fallbackTimer !== null) {
      window.clearInterval(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    if (this.fallbackVideo) {
      this.fallbackVideo.pause();
      this.fallbackVideo.srcObject = null;
      this.fallbackVideo.remove();
      this.fallbackVideo = null;
    }
    if (this.fallbackStream) {
      this.fallbackStream.getTracks().forEach((t) => t.stop());
      this.fallbackStream = null;
    }
    this.fallbackCtx = null;
    this.fallbackCanvas = null;
  }
}

export const screenWakeLock = new ScreenWakeLockController();
