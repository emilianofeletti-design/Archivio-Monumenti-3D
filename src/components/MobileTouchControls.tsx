import React, { useCallback, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Move } from 'lucide-react';

interface MobileTouchControlsProps {
  onMoveChange: (forward: number, right: number) => void;
  onElevationChange: (up: number) => void;
}

const JOYSTICK_RADIUS = 38;

export const MobileTouchControls: React.FC<MobileTouchControlsProps> = ({
  onMoveChange,
  onElevationChange,
}) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const activePointerRef = useRef<number | null>(null);
  const [knobPos, setKnobPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [activeElev, setActiveElev] = useState<number>(0);

  const updateStickFromPoint = useCallback(
    (clientX: number, clientY: number) => {
      const el = baseRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      const clampedDist = Math.min(dist, JOYSTICK_RADIUS);
      const angle = Math.atan2(dy, dx);
      const kx = Math.cos(angle) * clampedDist;
      const ky = Math.sin(angle) * clampedDist;

      setKnobPos({ x: kx, y: ky });
      const normRight = kx / JOYSTICK_RADIUS;
      const normForward = -ky / JOYSTICK_RADIUS;
      onMoveChange(normForward, normRight);
    },
    [onMoveChange]
  );

  const handleStickPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (activePointerRef.current !== null) return;
    activePointerRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateStickFromPoint(e.clientX, e.clientY);
  };

  const handleStickPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (activePointerRef.current !== e.pointerId) return;
    updateStickFromPoint(e.clientX, e.clientY);
  };

  const handleStickPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (activePointerRef.current !== e.pointerId) return;
    activePointerRef.current = null;
    setKnobPos({ x: 0, y: 0 });
    onMoveChange(0, 0);
  };

  const startElevation = (dir: number) => (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setActiveElev(dir);
    onElevationChange(dir);
  };

  const stopElevation = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setActiveElev(0);
    onElevationChange(0);
  };

  return (
    <div className="pointer-events-none flex items-end justify-between w-full px-1 pb-2 select-none">
      {/* Left Thumb: 360° Analog Virtual Joystick for Walking & Strafing */}
      <div className="flex flex-col items-center gap-1">
        <div
          ref={baseRef}
          onPointerDown={handleStickPointerDown}
          onPointerMove={handleStickPointerMove}
          onPointerUp={handleStickPointerUp}
          onPointerCancel={handleStickPointerUp}
          style={{ touchAction: 'none' }}
          role="slider"
          aria-label="Joystick virtuale per camminare nella scena 3D"
          aria-valuetext="Trascina per muoverti avanti, indietro o lateralmente"
          className="pointer-events-auto relative w-24 h-24 rounded-full bg-[#0d111a]/75 backdrop-blur-md border border-[#e4c686]/40 shadow-xl flex items-center justify-center"
        >
          {/* Subtle Cardinal Direction Ticks */}
          <span className="absolute top-1.5 text-[9px] text-[#e4c686]/65 font-mono">▲</span>
          <span className="absolute bottom-1.5 text-[9px] text-[#e4c686]/65 font-mono">▼</span>
          <span className="absolute left-2 text-[9px] text-[#e4c686]/65 font-mono">◀</span>
          <span className="absolute right-2 text-[9px] text-[#e4c686]/65 font-mono">▶</span>

          {/* Movable Golden Thumb Knob */}
          <div
            style={{
              transform: `translate3d(${knobPos.x}px, ${knobPos.y}px, 0)`,
            }}
            className="w-10 h-10 rounded-full bg-[#c99e48]/45 border border-[#f2d594] shadow-lg flex items-center justify-center text-[#fff6df] transition-transform duration-75"
          >
            <Move className="w-4 h-4" />
          </div>
        </div>
        <span className="text-[10px] font-medium text-[#e8cf97]/90 bg-[#0d111a]/75 px-2 py-0.5 rounded">
          Cammina
        </span>
      </div>

      {/* Right Thumb: Vertical Altitude Controls (Sali / Scendi Quota) */}
      <div className="flex flex-col items-center gap-1.5">
        <div
          style={{ touchAction: 'none' }}
          className="pointer-events-auto flex flex-col gap-1.5 bg-[#0d111a]/78 backdrop-blur-md border border-[#e4c686]/35 rounded-2xl p-1.5 shadow-xl"
        >
          <button
            type="button"
            onPointerDown={startElevation(1)}
            onPointerUp={stopElevation}
            onPointerCancel={stopElevation}
            aria-label="Sali di quota"
            className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-colors ${
              activeElev === 1
                ? 'bg-[#c99e48]/45 border-[#f2d594] text-white'
                : 'bg-[#161c2a]/90 border-[#e4c686]/30 text-[#f2d594]'
            }`}
          >
            <ArrowUp className="w-5 h-5" />
          </button>
          <button
            type="button"
            onPointerDown={startElevation(-1)}
            onPointerUp={stopElevation}
            onPointerCancel={stopElevation}
            aria-label="Scendi di quota"
            className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-colors ${
              activeElev === -1
                ? 'bg-[#c99e48]/45 border-[#f2d594] text-white'
                : 'bg-[#161c2a]/90 border-[#e4c686]/30 text-[#f2d594]'
            }`}
          >
            <ArrowDown className="w-5 h-5" />
          </button>
        </div>
        <span className="text-[10px] font-medium text-[#e8cf97]/90 bg-[#0d111a]/75 px-2 py-0.5 rounded">
          Quota ±
        </span>
      </div>
    </div>
  );
};
