import React, { useEffect, useRef } from 'react';
import type { TelemetrySnapshot } from '../scene/types';

interface FirenzeMinimapProps {
  telemetry: TelemetrySnapshot;
  onTeleport: (worldX: number, worldZ: number) => void;
}

const MAP_W = 176;
const MAP_H = 228;
const MAP_SCALE = 0.88;

// World bounds: East Tribune top (-94 m) -> Battistero bottom (+110 m), strictly 1:1 isotropic X/Z
function worldToMap(wx: number, wz: number) {
  return {
    mx: MAP_W / 2 - 3 + wx * MAP_SCALE,
    my: 114 + (wz - 8) * MAP_SCALE,
  };
}

function mapToWorld(mx: number, my: number) {
  return {
    wx: (mx - (MAP_W / 2 - 3)) / MAP_SCALE,
    wz: (my - 114) / MAP_SCALE + 8,
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function drawOctagon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number
) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i + 0.5) * (Math.PI / 4);
    const px = cx + Math.sin(ang) * rx;
    const py = cy + Math.cos(ang) * ry;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export const FirenzeMinimap: React.FC<FirenzeMinimapProps> = ({ telemetry, onTeleport }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

    // Dark parchment architectural blueprint background
    ctx.fillStyle = '#0c1019';
    ctx.fillRect(0, 0, MAP_W, MAP_H);

    // Piazza del Duomo & Piazza San Giovanni outline
    const pTL = worldToMap(-36, -94);
    const pBR = worldToMap(40, 112);
    ctx.fillStyle = 'rgba(218, 192, 138, 0.07)';
    ctx.fillRect(pTL.mx, pTL.my, pBR.mx - pTL.mx, pBR.my - pTL.my);

    // 3 Tribune Apses around Crossing Octagon (North -X, East -Z, South +X)
    const octC = worldToMap(0, -58.2);
    const tribCenters: Array<[number, number]> = [
      [0, -81],
      [-23, -58.2],
      [23, -58.2],
    ];
    tribCenters.forEach(([tx, tz]) => {
      const tp = worldToMap(tx, tz);
      ctx.beginPath();
      ctx.arc(tp.mx, tp.my, 11.2 * MAP_SCALE, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(218, 192, 138, 0.24)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(242, 213, 148, 0.65)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Cathedral 3-Aisle Nave (X = -20.1..+20.1, Z = -34..+46.2)
    const nTL = worldToMap(-20.1, -34);
    const nBR = worldToMap(20.1, 46.2);
    ctx.fillStyle = 'rgba(218, 192, 138, 0.24)';
    ctx.fillRect(nTL.mx, nTL.my, nBR.mx - nTL.mx, nBR.my - nTL.my);
    ctx.strokeStyle = 'rgba(242, 213, 148, 0.8)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(nTL.mx, nTL.my, nBR.mx - nTL.mx, nBR.my - nTL.my);

    // Inner Nave pier colonnade lines
    const cL = worldToMap(-10.2, -34);
    const cR = worldToMap(10.2, 46.2);
    ctx.strokeStyle = 'rgba(242, 213, 148, 0.42)';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(cL.mx, cL.my);
    ctx.lineTo(cL.mx, cR.my);
    ctx.moveTo(cR.mx, cL.my);
    ctx.lineTo(cR.mx, cR.my);
    ctx.stroke();

    // Regular Crossing Octagon + Brunelleschi Cupola & Lantern marker
    const cupolaR = 23.0 * MAP_SCALE;
    drawOctagon(ctx, octC.mx, octC.my, cupolaR, cupolaR);
    ctx.fillStyle = 'rgba(205, 114, 72, 0.28)';
    ctx.fill();
    ctx.strokeStyle = '#f2d594';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Regular Bandinelli Choir ring & Lantern apex
    const choirR = 10.8 * MAP_SCALE;
    drawOctagon(ctx, octC.mx, octC.my, choirR, choirR);
    ctx.strokeStyle = 'rgba(242, 213, 148, 0.78)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(octC.mx, octC.my, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#f2d594';
    ctx.fill();

    // Campanile di Giotto (29.5, 39.0)
    const camTL = worldToMap(22.3, 31.8);
    const camBR = worldToMap(36.7, 46.2);
    ctx.fillStyle = 'rgba(232, 214, 178, 0.36)';
    ctx.fillRect(camTL.mx, camTL.my, camBR.mx - camTL.mx, camBR.my - camTL.my);
    ctx.strokeStyle = '#f2d594';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(camTL.mx, camTL.my, camBR.mx - camTL.mx, camBR.my - camTL.my);

    // Regular Battistero di San Giovanni (0, 92.0) + Golden Porta del Paradiso highlight
    const bapC = worldToMap(0, 92.0);
    const bapR = 16.0 * MAP_SCALE;
    drawOctagon(ctx, bapC.mx, bapC.my, bapR, bapR);
    ctx.fillStyle = 'rgba(218, 192, 138, 0.26)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 213, 148, 0.82)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const paraPt = worldToMap(0, 77.2);
    ctx.fillStyle = '#f2d594';
    ctx.fillRect(paraPt.mx - 3.5, paraPt.my - 1.5, 7, 3);

    // Orientation labels
    ctx.fillStyle = 'rgba(235, 225, 206, 0.78)';
    ctx.font = '500 9.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Cupola · Est', MAP_W / 2 - 3, 14);
    ctx.fillText('Battistero · Ovest', MAP_W / 2 - 3, MAP_H - 7);

    // Live camera cone & marker (isotropic angle)
    const p = worldToMap(telemetry.x, telemetry.z);
    const cx = clamp(p.mx, 8, MAP_W - 8);
    const cy = clamp(p.my, 8, MAP_H - 8);
    const ang = Math.atan2(telemetry.dirZ, telemetry.dirX);

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 17, ang - 0.42, ang + 0.42);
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
    onTeleport(wx, wz);
  };

  return (
    <div className="bg-[#0d111a]/92 border border-[#e4c686]/30 rounded-xl p-3 shadow-2xl pointer-events-auto">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-semibold text-[#f2d594] tracking-wide">
          Piantina Duomo
        </span>
        <span className="text-[10px] text-[#b9b09f]">Clicca per spostarti</span>
      </div>
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        style={{ width: MAP_W, height: MAP_H }}
        className="block rounded-lg border border-[#e4c686]/25 cursor-crosshair"
        aria-label="Piantina interattiva di Santa Maria del Fiore: clicca per teletrasportarti"
      />
    </div>
  );
};
