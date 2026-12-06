import React, { useEffect, useRef } from 'react';
import type { TelemetrySnapshot } from '../scene/types';

interface MinimapProps {
  telemetry: TelemetrySnapshot;
  onTeleport: (worldX: number, worldZ: number) => void;
}

const MAP_W = 176;
const MAP_H = 224;
const MAP_SCALE = 0.94;

function worldToMap(wx: number, wz: number) {
  return {
    mx: MAP_W / 2 + wx * MAP_SCALE,
    my: MAP_H * 0.44 + wz * MAP_SCALE,
  };
}

function mapToWorld(mx: number, my: number) {
  return {
    wx: (mx - MAP_W / 2) / MAP_SCALE,
    wz: (my - MAP_H * 0.44) / MAP_SCALE,
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export const Minimap: React.FC<MinimapProps> = ({ telemetry, onTeleport }) => {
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

    // Background
    ctx.fillStyle = '#0c1019';
    ctx.fillRect(0, 0, MAP_W, MAP_H);

    // Seine River channels
    ctx.fillStyle = 'rgba(42, 96, 126, 0.34)';
    ctx.fillRect(0, 0, 22, MAP_H);
    ctx.fillRect(MAP_W - 22, 0, 22, MAP_H);

    const drawRectWorld = (
      x1: number,
      z1: number,
      x2: number,
      z2: number,
      fill: string,
      stroke?: string
    ) => {
      const a = worldToMap(x1, z1);
      const b = worldToMap(x2, z2);
      ctx.fillStyle = fill;
      ctx.fillRect(a.mx, a.my, b.mx - a.mx, b.my - a.my);
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1;
        ctx.strokeRect(a.mx, a.my, b.mx - a.mx, b.my - a.my);
      }
    };

    // Apse semicircle (exact 1:1 flush match to ±21.75 m cathedral width)
    const apseCtr = worldToMap(0, -40);
    ctx.beginPath();
    ctx.arc(apseCtr.mx, apseCtr.my, 21.75 * MAP_SCALE, Math.PI, 0, false);
    ctx.fillStyle = 'rgba(218, 192, 138, 0.22)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 213, 148, 0.72)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Main body, transept, nave, and twin towers
    drawRectWorld(-21.75, -40, 21.75, 64, 'rgba(218, 192, 138, 0.22)', 'rgba(242, 213, 148, 0.72)');
    drawRectWorld(-24.0, -10, 24.0, 4, 'rgba(218, 192, 138, 0.30)', 'rgba(242, 213, 148, 0.85)');
    drawRectWorld(-6.5, -40, 6.5, 64, 'rgba(242, 213, 148, 0.16)', 'rgba(242, 213, 148, 0.45)');
    drawRectWorld(-21.75, 52, -7.5, 64, 'rgba(242, 213, 148, 0.42)', '#f2d594');
    drawRectWorld(7.5, 52, 21.75, 64, 'rgba(242, 213, 148, 0.42)', '#f2d594');

    // Spire crossing center point
    const spirePos = worldToMap(0, -3);
    ctx.beginPath();
    ctx.arc(spirePos.mx, spirePos.my, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#f2d594';
    ctx.fill();

    // Orientation labels
    ctx.fillStyle = 'rgba(235, 225, 206, 0.72)';
    ctx.font = '500 9.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Abside · Est', MAP_W / 2, 15);
    ctx.fillText('Parvis · Ovest', MAP_W / 2, MAP_H - 8);

    // Camera position & viewing cone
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
          Piantina interattiva
        </span>
        <span className="text-[10px] text-[#b9b09f]">Clicca per spostarti</span>
      </div>
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        style={{ width: MAP_W, height: MAP_H }}
        className="block rounded-lg border border-[#e4c686]/25 cursor-crosshair"
        aria-label="Piantina interattiva di Notre-Dame de Paris: clicca per teletrasportarti"
      />
    </div>
  );
};
