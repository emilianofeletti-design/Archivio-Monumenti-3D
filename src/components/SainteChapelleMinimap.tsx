import React, { useEffect, useRef, useState } from 'react';
import { TURRET_CENTER_X, TURRET_CENTER_Z } from '../scene/sainteChapelle/collision';
import type { TelemetrySnapshot } from '../scene/types';

interface SainteChapelleMinimapProps {
  telemetry: TelemetrySnapshot;
  onTeleport: (worldX: number, worldZ: number, floor?: 'lower' | 'upper') => void;
}

const MAP_W = 176;
const MAP_H = 228;

// Map Z = [-22 .. +48] top-to-bottom, X = [-24 .. +24] left-to-right
function worldToMap(wx: number, wz: number) {
  return {
    mx: MAP_W / 2 + wx * 2.95,
    my: 88 + (wz - 4) * 2.55,
  };
}

function mapToWorld(mx: number, my: number) {
  return {
    wx: (mx - MAP_W / 2) / 2.95,
    wz: (my - 88) / 2.55 + 4,
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export const SainteChapelleMinimap: React.FC<SainteChapelleMinimapProps> = ({
  telemetry,
  onTeleport,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [targetFloor, setTargetFloor] = useState<'lower' | 'upper'>('upper');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== MAP_W * dpr || canvas.height !== MAP_H * dpr) {
      canvas.width = MAP_W * dpr;
      canvas.height = MAP_H * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, MAP_W, MAP_H);

    // Dark parchment background
    ctx.fillStyle = '#0c1019';
    ctx.fillRect(0, 0, MAP_W, MAP_H);

    // Palais de la Cité Courtyard footprint
    const cTL = worldToMap(-21, -22);
    const cBR = worldToMap(21, 51);
    ctx.fillStyle = 'rgba(218, 192, 138, 0.08)';
    ctx.fillRect(cTL.mx, cTL.my, cBR.mx - cTL.mx, cBR.my - cTL.my);

    // East 7-sided Apse
    const apseC = worldToMap(0, -9.0);
    ctx.beginPath();
    ctx.arc(apseC.mx, apseC.my, 16, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = 'rgba(130, 174, 255, 0.25)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 213, 148, 0.85)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Main Chapel Nave outline (X = -5.35..+5.35, Z = -9..+18)
    const nTL = worldToMap(-5.35, -9.0);
    const nBR = worldToMap(5.35, 18.0);
    ctx.fillStyle = 'rgba(130, 174, 255, 0.24)';
    ctx.fillRect(nTL.mx, nTL.my, nBR.mx - nTL.mx, nBR.my - nTL.my);
    ctx.strokeStyle = '#f2d594';
    ctx.lineWidth = 1.3;
    ctx.strokeRect(nTL.mx, nTL.my, nBR.mx - nTL.mx, nBR.my - nTL.my);

    // Upper West Loggia balcony outline (X = -5.35..+5.35, Z = 18.0..20.6)
    const logTL = worldToMap(-5.35, 18.0);
    const logBR = worldToMap(5.35, 20.6);
    ctx.fillStyle = 'rgba(242, 213, 148, 0.14)';
    ctx.fillRect(logTL.mx, logTL.my, logBR.mx - logTL.mx, logBR.my - logTL.my);
    ctx.strokeStyle = 'rgba(242, 213, 148, 0.65)';
    ctx.lineWidth = 1;
    ctx.strokeRect(logTL.mx, logTL.my, logBR.mx - logTL.mx, logBR.my - logTL.my);

    // North-West Spiral Staircase Turret flush outside North wall
    const turP = worldToMap(TURRET_CENTER_X, TURRET_CENTER_Z);
    ctx.beginPath();
    ctx.arc(turP.mx, turP.my, 6.0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(242, 213, 148, 0.36)';
    ctx.fill();
    ctx.strokeStyle = '#f2d594';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Tribune des Reliques & Grande Châsse highlight
    const tribP = worldToMap(0, -11.4);
    ctx.beginPath();
    ctx.arc(tribP.mx, tribP.my, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = '#f2d594';
    ctx.fill();

    // Flèche marker at crossing bay (0, -3.5)
    const flecheP = worldToMap(0, -3.5);
    ctx.strokeStyle = 'rgba(242, 213, 148, 0.72)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(flecheP.mx - 4, flecheP.my);
    ctx.lineTo(flecheP.mx + 4, flecheP.my);
    ctx.moveTo(flecheP.mx, flecheP.my - 4);
    ctx.lineTo(flecheP.mx, flecheP.my + 4);
    ctx.stroke();

    // Saint Louis IX Statue marker (9.5, 31.0)
    const louisP = worldToMap(9.5, 31.0);
    ctx.beginPath();
    ctx.arc(louisP.mx, louisP.my, 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(242, 213, 148, 0.85)';
    ctx.fill();

    // Orientation labels
    ctx.fillStyle = 'rgba(235, 225, 206, 0.78)';
    ctx.font = '500 9.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Abside · Reliquie (Est)', MAP_W / 2, 14);
    ctx.fillText('Cour du Mai · Ovest', MAP_W / 2, MAP_H - 7);

    // Live camera marker & view cone
    const p = worldToMap(telemetry.x, telemetry.z);
    const cx = clamp(p.mx, 8, MAP_W - 8);
    const cy = clamp(p.my, 8, MAP_H - 8);
    const ang = Math.atan2(telemetry.dirZ * 2.55, telemetry.dirX * 2.95);

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 16, ang - 0.42, ang + 0.42);
    ctx.closePath();
    ctx.fillStyle = 'rgba(110, 202, 255, 0.34)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#6ecaff';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.restore();
  }, [telemetry]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * MAP_W;
    const my = ((e.clientY - rect.top) / rect.height) * MAP_H;
    const { wx, wz } = mapToWorld(mx, my);
    onTeleport(wx, wz, targetFloor);
  };

  return (
    <div className="bg-[#0d111a]/92 border border-[#e4c686]/30 rounded-xl p-3 shadow-2xl pointer-events-auto">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-semibold text-[#f2d594] tracking-wide">
          Piantina · {telemetry.altitude < 7.4 ? 'Piano Inf.' : 'Piano Sup.'}
        </span>
        <div className="flex items-center gap-1 rounded border border-[#e4c686]/25 bg-[#121826] p-0.5">
          <button
            type="button"
            onClick={() => setTargetFloor('lower')}
            className={`px-1.5 py-0.5 text-[10px] rounded transition-colors ${
              targetFloor === 'lower'
                ? 'bg-[#e4c686]/25 text-[#f2d594] font-semibold'
                : 'text-[#b9b09f] hover:text-[#e4c686]'
            }`}
          >
            Inf.
          </button>
          <button
            type="button"
            onClick={() => setTargetFloor('upper')}
            className={`px-1.5 py-0.5 text-[10px] rounded transition-colors ${
              targetFloor === 'upper'
                ? 'bg-[#e4c686]/25 text-[#f2d594] font-semibold'
                : 'text-[#b9b09f] hover:text-[#e4c686]'
            }`}
          >
            Sup.
          </button>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        style={{ width: MAP_W, height: MAP_H }}
        className="block rounded-lg border border-[#e4c686]/25 cursor-crosshair"
        aria-label="Piantina interattiva della Sainte-Chapelle: clicca per teletrasportarti"
      />
    </div>
  );
};
