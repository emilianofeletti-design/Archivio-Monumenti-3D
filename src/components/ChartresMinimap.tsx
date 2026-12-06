import React from 'react';
import { CHARTRES_TOUR_STOPS } from '../data/chartresTour';
import type { TelemetrySnapshot } from '../scene/types';

interface ChartresMinimapProps {
  telemetry: TelemetrySnapshot;
  onTeleport: (worldX: number, worldZ: number) => void;
}

const SVG_W = 164;
const SVG_H = 196;
const MAP_SCALE = 0.72;

// Strictly 1:1 isotropic worldToMap scaling on both X and Z
function worldToMap(wx: number, wz: number) {
  return {
    mx: SVG_W / 2 + wx * MAP_SCALE,
    my: 92 + (wz - 18) * MAP_SCALE,
  };
}

function mapToWorld(mx: number, my: number) {
  return {
    wx: (mx - SVG_W / 2) / MAP_SCALE,
    wz: (my - 92) / MAP_SCALE + 18,
  };
}

export const ChartresMinimap: React.FC<ChartresMinimapProps> = ({
  telemetry,
  onTeleport,
}) => {
  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * SVG_W;
    const clickY = ((e.clientY - rect.top) / rect.height) * SVG_H;
    const { wx, wz } = mapToWorld(clickX, clickY);
    onTeleport(wx, wz);
  };

  const camPt = worldToMap(telemetry.x, telemetry.z);
  const camX = Math.max(8, Math.min(SVG_W - 8, camPt.mx));
  const camY = Math.max(8, Math.min(SVG_H - 8, camPt.my));

  const yaw = Math.atan2(-telemetry.dirX, -telemetry.dirZ);
  const fovLen = 20;
  const halfAngle = 0.45;
  const dirX = -Math.sin(yaw);
  const dirY = -Math.cos(yaw);

  const leftX = camX + (dirX * Math.cos(halfAngle) - dirY * Math.sin(halfAngle)) * fovLen;
  const leftY = camY + (dirX * Math.sin(halfAngle) + dirY * Math.cos(halfAngle)) * fovLen;
  const rightX = camX + (dirX * Math.cos(-halfAngle) - dirY * Math.sin(-halfAngle)) * fovLen;
  const rightY = camY + (dirX * Math.sin(-halfAngle) + dirY * Math.cos(-halfAngle)) * fovLen;

  const activeStop = CHARTRES_TOUR_STOPS.find((s) => s.id === telemetry.viewedLandmarkId);
  const stopPt = activeStop ? worldToMap(activeStop.cameraPos[0], activeStop.cameraPos[2]) : null;

  const naveTL = worldToMap(-16.2, 10.0);
  const naveBR = worldToMap(16.2, 65.0);

  const transeptTL = worldToMap(-37.5, -8.0);
  const transeptBR = worldToMap(37.5, 10.0);

  const choirLeft = worldToMap(-22.2, -8.0).mx;
  const choirRight = worldToMap(22.2, -8.0).mx;
  const chevetY = worldToMap(0, -42.0).my;
  const chevetR = 22.2 * MAP_SCALE;

  const clotureLeft = worldToMap(-8.4, -10.5).mx;
  const clotureRight = worldToMap(8.4, -10.5).mx;
  const clotureTop = worldToMap(0, -10.5).my;
  const clotureR = 8.4 * MAP_SCALE;

  const labPt = worldToMap(0, 33.0);
  const labR = 6.425 * MAP_SCALE;

  const northTower = worldToMap(-14.0, 59.8);
  const southTower = worldToMap(14.0, 59.8);
  const frameTL = worldToMap(-53, -68);

  return (
    <div className="pointer-events-auto w-44 rounded-lg border border-[#d6b36a]/25 bg-[#0b0d12]/88 p-2.5 shadow-2xl backdrop-blur-md select-none">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[10px] font-semibold tracking-[0.14em] text-[#e5c478] uppercase">
          Piantina · Scala 1:1
        </span>
        <span className="text-[9px] text-[#a9a292]">Labirinto & Coro</span>
      </div>

      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        onClick={handleSvgClick}
        className="h-44 w-full cursor-crosshair rounded border border-white/10 bg-[#080a0e]"
      >
        <title>Clicca sulla piantina per teletrasportarti in quel punto di Chartres</title>

        {/* Cloître Notre-Dame & Parvis frame */}
        <rect
          x={frameTL.mx}
          y={frameTL.my}
          width={106 * MAP_SCALE}
          height={182 * MAP_SCALE}
          fill="rgba(214, 179, 106, 0.03)"
          stroke="rgba(214, 179, 106, 0.16)"
          strokeWidth="0.8"
          strokeDasharray="2 2"
        />

        <text
          x={SVG_W / 2}
          y="11"
          textAnchor="middle"
          fill="#8c8577"
          fontSize="6.5"
          letterSpacing="0.06em"
        >
          Chevet · Clôture du Chœur (Est)
        </text>

        {/* Semicircular Eastern Chevet + Straight Choir */}
        <path
          d={`M ${choirLeft} ${transeptTL.my} L ${choirLeft} ${chevetY} A ${chevetR} ${chevetR} 0 0 1 ${choirRight} ${chevetY} L ${choirRight} ${transeptTL.my} Z`}
          fill="rgba(214, 179, 106, 0.13)"
          stroke="#d6b36a"
          strokeWidth="1.2"
        />

        {/* North & South Transept Arms + 3-Bay Porches */}
        <rect
          x={transeptTL.mx}
          y={transeptTL.my}
          width={transeptBR.mx - transeptTL.mx}
          height={transeptBR.my - transeptTL.my}
          fill="rgba(214, 179, 106, 0.13)"
          stroke="#d6b36a"
          strokeWidth="1.2"
        />

        {/* Main 7-Bay Nave */}
        <rect
          x={naveTL.mx}
          y={naveTL.my}
          width={naveBR.mx - naveTL.mx}
          height={naveBR.my - naveTL.my}
          fill="rgba(214, 179, 106, 0.13)"
          stroke="#d6b36a"
          strokeWidth="1.2"
        />

        {/* Sculpted Clôture du Chœur (Inner Sanctuary outline) */}
        <path
          d={`M ${clotureLeft} ${clotureTop} L ${clotureLeft} ${chevetY} A ${clotureR} ${clotureR} 0 0 1 ${clotureRight} ${chevetY} L ${clotureRight} ${clotureTop}`}
          fill="none"
          stroke="rgba(235, 204, 132, 0.65)"
          strokeWidth="1"
          strokeDasharray="2 1"
        />

        {/* High Altar & Bridan's Assomption marker */}
        <circle
          cx={SVG_W / 2}
          cy={worldToMap(0, -35.0).my}
          r="2.4"
          fill="#f2cc78"
        />

        {/* Notre-Dame de la Belle Verrière marker (South Choir Ambulatory) */}
        <circle
          cx={worldToMap(21.6, -16.5).mx}
          cy={worldToMap(21.6, -16.5).my}
          r="2.2"
          fill="#629eff"
        />

        {/* Walkable 1:1 Circular Pavement Labyrinth (Ø 12.85 m at Z = +33.0) */}
        <circle
          cx={labPt.mx}
          cy={labPt.my}
          r={labR}
          fill="rgba(229, 196, 120, 0.16)"
          stroke="#e5c478"
          strokeWidth="1.1"
        />
        <circle
          cx={labPt.mx}
          cy={labPt.my}
          r={labR * 0.45}
          fill="none"
          stroke="rgba(229, 196, 120, 0.65)"
          strokeWidth="0.7"
        />

        {/* Asymmetrical West Towers: Clocher Neuf (North) & Clocher Vieux (South) */}
        <rect
          x={northTower.mx - 3.5}
          y={northTower.my - 3.5}
          width="7"
          height="7"
          fill="rgba(229, 196, 120, 0.32)"
          stroke="#e5c478"
          strokeWidth="1"
        />
        <rect
          x={southTower.mx - 3.5}
          y={southTower.my - 3.5}
          width="7"
          height="7"
          fill="rgba(229, 196, 120, 0.32)"
          stroke="#e5c478"
          strokeWidth="1"
        />

        {/* Active Tour Stop Marker */}
        {stopPt !== null && (
          <circle
            cx={stopPt.mx}
            cy={stopPt.my}
            r="3.2"
            fill="none"
            stroke="#f5d488"
            strokeWidth="1.2"
            strokeDasharray="1.5 1.5"
          />
        )}

        {/* Camera View Cone */}
        <polygon
          points={`${camX},${camY} ${leftX},${leftY} ${rightX},${rightY}`}
          fill="rgba(96, 175, 255, 0.26)"
          stroke="rgba(125, 195, 255, 0.65)"
          strokeWidth="0.8"
        />

        {/* Camera Position Dot */}
        <circle
          cx={camX}
          cy={camY}
          r="3.2"
          fill="#68b5ff"
          stroke="#ffffff"
          strokeWidth="1.1"
        />

        <text
          x={SVG_W / 2}
          y={SVG_H - 5}
          textAnchor="middle"
          fill="#8c8577"
          fontSize="6.5"
          letterSpacing="0.05em"
        >
          Parvis · Portale Reale (Ovest)
        </text>
      </svg>
    </div>
  );
};
