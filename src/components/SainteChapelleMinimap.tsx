import React, { useEffect, useRef, useState } from 'react';
import { TURRET_CENTER_X, TURRET_CENTER_Z } from '../scene/sainteChapelle/collision';
import type { TelemetrySnapshot } from '../scene/types';

interface SainteChapelleMinimapProps {
  telemetry: TelemetrySnapshot;
  onTeleport: (worldX: number, worldZ: number, floor?: 'lower' | 'upper') => void;
}

const MAP_W = 192;
const MAP_H = 228;
const MAP_SCALE = 2.15;

// Strictly 1:1 isotropic map covering Z = [-22 .. +57] and X = [-21 .. +21]
function worldToMap(wx: number, wz: number) {
  return {
    mx: MAP_W / 2 + wx * MAP_SCALE,
    my: 114 + (wz - 17.5) * MAP_SCALE,
  };
}

function mapToWorld(mx: number, my: number) {
  return {
    wx: (mx - MAP_W / 2) / MAP_SCALE,
    wz: (my - 114) / MAP_SCALE + 17.5,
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

    // Palais de la Cité Courtyard footprint (up to Z = +55.5)
    const cTL = worldToMap(-21, -22);
    const cBR = worldToMap(21, 55.5);
    ctx.fillStyle = 'rgba(218, 192, 138, 0.08)';
    ctx.fillRect(cTL.mx, cTL.my, cBR.mx - cTL.mx, cBR.my - cTL.my);
    ctx.strokeStyle = 'rgba(242, 213, 148, 0.24)';
    ctx.lineWidth = 1;
    ctx.strokeRect(cTL.mx, cTL.my, cBR.mx - cTL.mx, cBR.my - cTL.my);

    // West Courtyard Entrance Pavilions & Cour du Mai gilded Grille (Z = 54.5)
    const drawPav = (x1: number, z1: number, x2: number, z2: number) => {
      const p1 = worldToMap(x1, z1);
      const p2 = worldToMap(x2, z2);
      ctx.fillStyle = 'rgba(218, 192, 138, 0.22)';
      ctx.fillRect(p1.mx, p1.my, p2.mx - p1.mx, p2.my - p1.my);
      ctx.strokeStyle = 'rgba(242, 213, 148, 0.55)';
      ctx.strokeRect(p1.mx, p1.my, p2.mx - p1.mx, p2.my - p1.my);
    };
    drawPav(-21.0, 52.8, -9.8, 57.5);
    drawPav(9.8, 52.8, 21.0, 57.5);

    ctx.strokeStyle = '#f2d594';
    ctx.lineWidth = 1.4;
    const gL1 = worldToMap(-9.8, 54.5);
    const gL2 = worldToMap(-4.6, 54.5);
    const gR1 = worldToMap(4.6, 54.5);
    const gR2 = worldToMap(9.8, 54.5);
    ctx.beginPath();
    ctx.moveTo(gL1.mx, gL1.my);
    ctx.lineTo(gL2.mx, gL2.my);
    ctx.moveTo(gR1.mx, gR1.my);
    ctx.lineTo(gR2.mx, gR2.my);
    ctx.stroke();

    // East 7-sided Apse (1:1 radius 5.35 m flush with Nave walls)
    const apseC = worldToMap(0, -9.0);
    ctx.beginPath();
    ctx.arc(apseC.mx, apseC.my, 5.35 * MAP_SCALE, Math.PI, Math.PI * 2);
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

    // North-West Spiral Staircase Turret flush outside North wall (radius 2.25 m)
    const turP = worldToMap(TURRET_CENTER_X, TURRET_CENTER_Z);
    ctx.beginPath();
    ctx.arc(turP.mx, turP.my, 2.25 * MAP_SCALE, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(242, 213, 148, 0.36)';
    ctx.fill();
    ctx.strokeStyle = '#f2d594';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Tribune des Reliques & Grande Châsse highlight
    const tribP = worldToMap(0, -11.4);
    ctx.beginPath();
    ctx.arc(tribP.mx, tribP.my, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = '#f2d594';
    ctx.fill();

    // Flèche marker at crossing bay (0, -3.5)
    const flecheP = worldToMap(0, -3.5);
    ctx.strokeStyle = 'rgba(242, 213, 148, 0.72)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(flecheP.mx - 3.5, flecheP.my);
    ctx.lineTo(flecheP.mx + 3.5, flecheP.my);
    ctx.moveTo(flecheP.mx, flecheP.my - 3.5);
    ctx.lineTo(flecheP.mx, flecheP.my + 3.5);
    ctx.stroke();

    // Saint Louis IX Statue marker (9.5, 31.0)
    const louisP = worldToMap(9.5, 31.0);
    ctx.beginPath();
    ctx.arc(louisP.mx, louisP.my, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(242, 213, 148, 0.85)';
    ctx.fill();

    // Orientation labels
    ctx.fillStyle = 'rgba(235, 225, 206, 0.78)';
    ctx.font = '500 9.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Abside · Reliquie (Est)', MAP_W / 2, 14);
    ctx.fillText('Cour du Mai · Griglia (Ovest)', MAP_W / 2, MAP_H - 7);

    // Live camera marker & view cone (strictly isotropic angle)
    const p = worldToMap(telemetry.x, telemetry.z);
    const cx = clamp(p.mx, 8, MAP_W - 8);
    const cy = clamp(p.my, 8, MAP_H - 8);
    const ang = Math.atan2(telemetry.dirZ, telemetry.dirX);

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
      <div className="flex items-center justify-between gap-3 mb-2">
        <span className="text-[11px] font-semibold text-[#f2d594] tracking-wide whitespace-nowrap">
          Piantina · {telemetry.altitude < 7.4 ? 'Inf.' : 'Sup.'}
        </span>
        <div className="flex items-center gap-1 rounded border border-[#e4c686]/25 bg-[#121826] p-0.5 shrink-0">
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
