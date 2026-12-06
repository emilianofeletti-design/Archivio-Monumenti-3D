import React, { useEffect, useRef } from 'react';
import type { TelemetrySnapshot } from '../scene/types';

interface PantheonMinimapProps {
  telemetry: TelemetrySnapshot;
  onTeleport: (worldX: number, worldZ: number) => void;
}

const MAP_W = 176;
const MAP_H = 224;

// Map world coordinates: Rotunda centered at (0, 0), Pronaos at +Z (30..45), Piazza at +Z (45..88)
// Draw North (Piazza) at the bottom so clicking & orientation match entering from Piazza into Rotunda,
// just like Notre-Dame's Parvis at bottom -> Apse at top!
function worldToMap(wx: number, wz: number) {
  return {
    mx: MAP_W / 2 + wx * 1.42,
    my: MAP_H * 0.36 + wz * 1.42,
  };
}

function mapToWorld(mx: number, my: number) {
  return {
    wx: (mx - MAP_W / 2) / 1.42,
    wz: (my - MAP_H * 0.36) / 1.42,
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export const PantheonMinimap: React.FC<PantheonMinimapProps> = ({ telemetry, onTeleport }) => {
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

    // Dark parchment blueprint background
    ctx.fillStyle = '#0c1019';
    ctx.fillRect(0, 0, MAP_W, MAP_H);

    // Subtle Piazza della Rotonda outline
    const pTopLeft = worldToMap(-36, 44);
    const pBotRight = worldToMap(36, 92);
    ctx.fillStyle = 'rgba(218, 192, 138, 0.08)';
    ctx.fillRect(pTopLeft.mx, pTopLeft.my, pBotRight.mx - pTopLeft.mx, pBotRight.my - pTopLeft.my);

    // Outer 55.3m brick drum + Inner 43.3m Rotunda
    const ctr = worldToMap(0, 0);
    ctx.beginPath();
    ctx.arc(ctr.mx, ctr.my, 27.65 * 1.42, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(218, 192, 138, 0.28)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 213, 148, 0.8)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(ctr.mx, ctr.my, 21.65 * 1.42, 0, Math.PI * 2);
    ctx.fillStyle = '#141b28';
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 213, 148, 0.52)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Oculus center ring (8.9 m)
    ctx.beginPath();
    ctx.arc(ctr.mx, ctr.my, 4.45 * 1.42, 0, Math.PI * 2);
    ctx.strokeStyle = '#f2d594';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Avancorpo & Octastyle Pronaos footprint
    const avA = worldToMap(-17.2, 21.5);
    const avB = worldToMap(17.2, 31.0);
    ctx.fillStyle = 'rgba(218, 192, 138, 0.34)';
    ctx.fillRect(avA.mx, avA.my, avB.mx - avA.mx, avB.my - avA.my);
    ctx.strokeStyle = 'rgba(242, 213, 148, 0.78)';
    ctx.strokeRect(avA.mx, avA.my, avB.mx - avA.mx, avB.my - avA.my);

    const prA = worldToMap(-17.0, 31.0);
    const prB = worldToMap(17.0, 45.0);
    ctx.fillStyle = 'rgba(218, 192, 138, 0.22)';
    ctx.fillRect(prA.mx, prA.my, prB.mx - prA.mx, prB.my - prA.my);
    ctx.strokeStyle = 'rgba(242, 213, 148, 0.78)';
    ctx.strokeRect(prA.mx, prA.my, prB.mx - prA.mx, prB.my - prA.my);

    // 16 Granite Pronaos columns dots
    ctx.fillStyle = '#f2d594';
    [-15.4, -11, -6.6, -2.2, 2.2, 6.6, 11, 15.4].forEach((cx) => {
      const cp = worldToMap(cx, 44.2);
      ctx.beginPath();
      ctx.arc(cp.mx, cp.my, 1.5, 0, Math.PI * 2);
      ctx.fill();
    });
    [-15.4, -6.6, 6.6, 15.4].forEach((cx) => {
      [39.2, 34.2].forEach((cz) => {
        const cp = worldToMap(cx, cz);
        ctx.beginPath();
        ctx.arc(cp.mx, cp.my, 1.4, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    // Fontana del Pantheon & Obelisk in Piazza della Rotonda
    const fp = worldToMap(0, 63.5);
    ctx.beginPath();
    ctx.arc(fp.mx, fp.my, 6.2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(92, 178, 212, 0.35)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 213, 148, 0.7)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // High Altar marker (South) & Raphael Tomb marker (East-Northeast)
    const altarPt = worldToMap(0, -21);
    ctx.beginPath();
    ctx.arc(altarPt.mx, altarPt.my, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = '#f2d594';
    ctx.fill();

    // Orientation labels
    ctx.fillStyle = 'rgba(235, 225, 206, 0.74)';
    ctx.font = '500 9.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Altare · Sud', MAP_W / 2, 15);
    ctx.fillText('Piazza · Nord', MAP_W / 2, MAP_H - 8);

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
          Piantina Rotonda
        </span>
        <span className="text-[10px] text-[#b9b09f]">Clicca per spostarti</span>
      </div>
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        style={{ width: MAP_W, height: MAP_H }}
        className="block rounded-lg border border-[#e4c686]/25 cursor-crosshair"
        aria-label="Piantina interattiva del Pantheon di Roma: clicca per teletrasportarti"
      />
    </div>
  );
};
