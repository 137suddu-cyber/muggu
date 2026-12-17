import React, { useState, useRef, useEffect, useCallback, useMemo, memo } from 'react';
import QRCode from 'qrcode';
import { Undo2, Redo2, RotateCcw, RotateCw, Trash2, Send, Minus, Plus, Eye, EyeOff, Download, Check, Sparkles, Palette, Grid3x3, Save, X, FlipHorizontal2, ZoomIn, ZoomOut, Hand, Share2, Copy, Play, Pause, SkipBack, SkipForward, ChevronDown, Video, ArrowRight, HelpCircle } from 'lucide-react';
import { useLanguage } from '../utils/i18n.jsx';

const PALETTES = [
  { name: 'Gold', color: '#ffd700' },
  { name: 'Red', color: '#dc2626' },
  { name: 'Green', color: '#22c55e' },
  { name: 'Blue', color: '#2563eb' },
  { name: 'White', color: '#ffffff' }
];

const FLOORS = [
  {
    id: 'black',
    name: 'Black Courtyard',
    bg: '#09090b',
    dot: 'rgba(250,204,21,0.55)',
    overlay: {
      axis: 'rgba(250,204,21,0.24)',
      weave: 'rgba(250,204,21,0.22)',
      ring: 'rgba(250,204,21,0.48)',
      pin: 'rgba(255,250,220,0.8)',
      guide: 'rgba(250,204,21,0.78)',
      guideSubtle: 'rgba(250,204,21,0.42)',
      faintGrid: 'rgba(255,255,255,0.13)',
      faintSubGrid: 'rgba(255,255,255,0.055)'
    }
  },
  {
    id: 'terracotta',
    name: 'Terracotta',
    bg: '#7f2619',
    dot: 'rgba(255,255,255,0.45)',
    overlay: {
      axis: 'rgba(255,245,215,0.24)',
      weave: 'rgba(255,245,215,0.22)',
      ring: 'rgba(255,245,215,0.45)',
      pin: 'rgba(255,255,255,0.82)',
      guide: 'rgba(255,248,220,0.82)',
      guideSubtle: 'rgba(255,248,220,0.45)',
      faintGrid: 'rgba(255,245,220,0.15)',
      faintSubGrid: 'rgba(255,245,220,0.065)'
    }
  },
  {
    id: 'vintage',
    name: 'Paper Scrap',
    bg: '#f4ede0',
    dot: 'rgba(50,40,30,0.45)',
    overlay: {
      axis: 'rgba(130,82,24,0.24)',
      weave: 'rgba(130,82,24,0.22)',
      ring: 'rgba(130,82,24,0.48)',
      pin: 'rgba(92,54,14,0.78)',
      guide: 'rgba(146,84,18,0.76)',
      guideSubtle: 'rgba(146,84,18,0.42)',
      faintGrid: 'rgba(72,48,22,0.14)',
      faintSubGrid: 'rgba(72,48,22,0.06)'
    }
  },
  {
    id: 'green',
    name: 'Aavu Peda Green',
    bg: '#2b3f29',
    dot: 'rgba(255,255,255,0.45)',
    overlay: {
      axis: 'rgba(250,238,195,0.24)',
      weave: 'rgba(250,238,195,0.22)',
      ring: 'rgba(250,238,195,0.46)',
      pin: 'rgba(255,255,255,0.82)',
      guide: 'rgba(250,238,180,0.82)',
      guideSubtle: 'rgba(250,238,180,0.45)',
      faintGrid: 'rgba(255,248,220,0.14)',
      faintSubGrid: 'rgba(255,248,220,0.06)'
    }
  }
];

const SYMMETRY_GUIDE_OPTIONS = [
  { id: 'vertical', label: 'Vertical', description: 'Vertical center axis guide' },
  { id: 'horizontal', label: 'Horizontal', description: 'Horizontal center axis guide' },
  { id: 'diagonal', label: 'Diagonal', description: '45° diagonal symmetry guides' },
  { id: 'all', label: 'All', description: 'Vertical, horizontal & diagonal guides' }
];

const MIN_DOTS = 2;
const MAX_DOTS = 19;
const DRAFTS_STORAGE_KEY = 'muggu_saved_drafts_v1';
const SESSION_AUTOSAVE_KEY = 'muggu_canvas_session_v1';
const GUIDES_LEARNED_KEY = 'muggu_guides_learned_v1';
const GUIDES_TOUR_SEEN_KEY = 'muggu_guides_tour_seen_v2';
const MAX_DRAFTS = 8;

const loadGuidesLearned = () => {
  try {
    return localStorage.getItem(GUIDES_LEARNED_KEY) === '1';
  } catch {
    return false;
  }
};

const loadGuideTourSeen = () => {
  try {
    return localStorage.getItem(GUIDES_TOUR_SEEN_KEY) === '1';
  } catch {
    return false;
  }
};

const loadStoredDrafts = () => {
  try {
    const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const loadCanvasSession = () => {
  try {
    const raw = localStorage.getItem(SESSION_AUTOSAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
};

const createDraftThumbnail = (sourceCanvas) => {
  if (!sourceCanvas) return '';
  try {
    const thumb = document.createElement('canvas');
    thumb.width = 140;
    thumb.height = 140;
    const tCtx = thumb.getContext('2d');
    if (!tCtx) return '';
    tCtx.drawImage(sourceCanvas, 0, 0, 140, 140);
    return thumb.toDataURL('image/jpeg', 0.72);
  } catch {
    return '';
  }
};

const formatDraftTime = (isoString) => {
  try {
    return new Date(isoString).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  } catch {
    return 'Saved draft';
  }
};

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.5;
const ROTATION_STEP = 15;
const MUGGU_LOGO_SRC = '/assets/aistudio/muggu-logo.png';

const normalizeAngleDeg = (deg) => {
  let a = (((deg + 180) % 360) + 360) % 360 - 180;
  if (a === -180) a = 180;
  return a;
};

const snapCardinalAngle = (deg, threshold = 3.5) => {
  const norm = normalizeAngleDeg(deg);
  for (const target of [0, 90, -90, 180]) {
    if (Math.abs(normalizeAngleDeg(norm - target)) <= threshold) {
      return target;
    }
  }
  return Math.round(norm * 10) / 10;
};

const loadImageAsset = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

const drawRoundedRectPath = (ctx, x, y, width, height, radius) => {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
};

const getShareQrUrl = () => {
  if (typeof window === 'undefined') return 'https://muggu.app';
  try {
    const { origin, pathname } = window.location;
    const cleanPath = pathname && pathname !== '/' ? pathname.replace(/\/+$/, '') : '';
    return `${origin}${cleanPath}`;
  } catch {
    return window.location.href || 'https://muggu.app';
  }
};

const createQrMatrix = (text) => {
  try {
    const qr = QRCode.create(text || 'https://muggu.app', { errorCorrectionLevel: 'M' });
    return qr?.modules || null;
  } catch {
    return null;
  }
};

// Render unified Muggu logo + wordmark + scannable QR watermark badge on any square export canvas (normalized to 1000x1000)
const drawMugguQrWatermark = (ctx, canvasSize, logoImg, qrModules) => {
  const s = canvasSize / 1000;
  ctx.save();
  ctx.scale(s, s);

  const hasQr = Boolean(qrModules && qrModules.size > 0);
  const badgeW = hasQr ? 216 : 116;
  const badgeH = hasQr ? 114 : 128;
  const margin = 24;
  const bx = 1000 - margin - badgeW;
  const by = 1000 - margin - badgeH;
  const brandCx = hasQr ? bx + 53 : bx + badgeW / 2;
  const logoRadius = hasQr ? 25 : 27;
  const logoCy = hasQr ? by + 39 : by + 43;

  // Translucent dark obsidian card with warm gold border
  drawRoundedRectPath(ctx, bx, by, badgeW, badgeH, 20);
  ctx.fillStyle = 'rgba(5, 5, 7, 0.80)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 197, 24, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Circular Muggu Logo Emblem
  ctx.save();
  ctx.beginPath();
  ctx.arc(brandCx, logoCy, logoRadius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = '#0c0c0e';
  ctx.fill();
  ctx.clip();

  if (logoImg) {
    const drawSize = logoRadius * 2;
    const nw = logoImg.naturalWidth || logoImg.width || 1;
    const nh = logoImg.naturalHeight || logoImg.height || 1;
    const srcSize = Math.min(nw, nh);
    const sx = (nw - srcSize) / 2;
    const sy = (nh - srcSize) / 2;
    ctx.drawImage(
      logoImg,
      sx,
      sy,
      srcSize,
      srcSize,
      brandCx - drawSize / 2,
      logoCy - drawSize / 2,
      drawSize,
      drawSize
    );
  } else {
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.ellipse(brandCx, logoCy, 15, 5.5, angle, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Golden ring around logo
  ctx.beginPath();
  ctx.arc(brandCx, logoCy, logoRadius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(245, 197, 24, 0.78)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 'muggu' wordmark below logo
  ctx.save();
  ctx.font = hasQr
    ? '700 21px "Playfair Display", Georgia, serif'
    : '700 23px "Playfair Display", Georgia, serif';
  ctx.fillStyle = '#facc15';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 4;
  ctx.fillText('muggu', brandCx, hasQr ? by + 87 : by + 98);
  ctx.restore();

  // Subtle divider + scannable QR card with crisp quiet zone
  if (hasQr) {
    ctx.beginPath();
    ctx.moveTo(bx + 105, by + 16);
    ctx.lineTo(bx + 105, by + badgeH - 16);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const qrOuter = 86;
    const qrBoxX = bx + 116;
    const qrBoxY = by + 14;
    drawRoundedRectPath(ctx, qrBoxX, qrBoxY, qrOuter, qrOuter, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    const quiet = 6;
    const qrInner = qrOuter - quiet * 2;
    const count = qrModules.size;
    const cell = qrInner / count;
    ctx.fillStyle = '#09090b';
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qrModules.get(r, c)) {
          ctx.fillRect(
            qrBoxX + quiet + c * cell,
            qrBoxY + quiet + r * cell,
            cell + 0.12,
            cell + 0.12
          );
        }
      }
    }
  }

  ctx.restore();
};

const buildQrSvgPath = (qrModules, originX, originY, innerSize) => {
  if (!qrModules || !qrModules.size) return '';
  const count = qrModules.size;
  const cell = innerSize / count;
  const fmt = (n) => Number(n.toFixed(2));
  const cStr = fmt(cell);
  const segs = [];
  for (let r = 0; r < count; r++) {
    const y = fmt(originY + r * cell);
    for (let c = 0; c < count; c++) {
      if (qrModules.get(r, c)) {
        const x = fmt(originX + c * cell);
        segs.push(`M${x} ${y}h${cStr}v${cStr}h-${cStr}z`);
      }
    }
  }
  return segs.join('');
};

const pickSupportedVideoMime = () => {
  if (typeof window === 'undefined' || typeof window.MediaRecorder === 'undefined') {
    return null;
  }
  const candidates = [
    { mimeType: 'video/mp4;codecs=avc1.42E01E', ext: 'mp4' },
    { mimeType: 'video/mp4', ext: 'mp4' },
    { mimeType: 'video/webm;codecs=vp9', ext: 'webm' },
    { mimeType: 'video/webm;codecs=vp8', ext: 'webm' },
    { mimeType: 'video/webm', ext: 'webm' }
  ];
  for (const item of candidates) {
    try {
      if (typeof window.MediaRecorder.isTypeSupported === 'function' && window.MediaRecorder.isTypeSupported(item.mimeType)) {
        return item;
      }
    } catch {
      // try next mime candidate
    }
  }
  return { mimeType: '', ext: 'webm' };
};

const BRUSH_PRESETS = [
  { id: 'muggu', label: 'Muggu Powder', name: 'Muggu', subtitle: 'Powder', description: 'Fine hand-pinched rice flour muggu powder' },
  { id: 'chalk', label: 'Dry Chalk', name: 'Chalk', subtitle: 'Dry', description: 'Matte dry courtyard chalk texture' },
  { id: 'paint', label: 'Smooth Paint', name: 'Paint', subtitle: 'Smooth', description: 'Smooth solid liquid rangoli paint' },
  { id: 'sand', label: 'Coarse Sand', name: 'Sand', subtitle: 'Coarse', description: 'Coarse sparkling colored rangoli sand' }
];

const hashFloat = (seed, a, b) => {
  let h = (seed ^ Math.imul(a, 374761393) ^ Math.imul(b, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967296;
};

// Memoized SVG guide layer: prevents hundreds of grid/knot/symmetry SVG nodes from reconciling on color, brush, or stroke updates
const CanvasGuideOverlay = memo(function CanvasGuideOverlay({
  showFaintGrid,
  showGridOverlay,
  mirrorMode,
  kaleidoscopeMode,
  showSymmetryGuide,
  showVerticalGuide,
  showHorizontalGuide,
  showDiagonalGuide,
  activePlaybackTip,
  gridGeometry,
  activeFloor,
  dotCount
}) {
  if (!showFaintGrid && !showGridOverlay && !mirrorMode && !showSymmetryGuide && !activePlaybackTip) {
    return null;
  }

  return (
    <svg
      viewBox="0 0 500 500"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Optional Faint Chukkalu Alignment Grid Overlay */}
      {showFaintGrid && (
        <g>
          {gridGeometry.faintGrid.subXs.map((x, idx) => (
            <line
              key={`fg-sx-${idx}`}
              x1={x}
              y1={0}
              x2={x}
              y2={500}
              stroke={activeFloor.overlay.faintSubGrid}
              strokeWidth="0.55"
              strokeDasharray="2 4"
            />
          ))}
          {gridGeometry.faintGrid.subYs.map((y, idx) => (
            <line
              key={`fg-sy-${idx}`}
              x1={0}
              y1={y}
              x2={500}
              y2={y}
              stroke={activeFloor.overlay.faintSubGrid}
              strokeWidth="0.55"
              strokeDasharray="2 4"
            />
          ))}
          {gridGeometry.faintGrid.primaryXs.map((x, idx) => (
            <line
              key={`fg-px-${idx}`}
              x1={x}
              y1={0}
              x2={x}
              y2={500}
              stroke={activeFloor.overlay.faintGrid}
              strokeWidth="0.75"
            />
          ))}
          {gridGeometry.faintGrid.primaryYs.map((y, idx) => (
            <line
              key={`fg-py-${idx}`}
              x1={0}
              y1={y}
              x2={500}
              y2={y}
              stroke={activeFloor.overlay.faintGrid}
              strokeWidth="0.75"
            />
          ))}
        </g>
      )}

      {showGridOverlay && (
        <>
          {/* Primary Center Symmetry Axes */}
          <line
            x1={gridGeometry.bounds.minX}
            y1={250}
            x2={gridGeometry.bounds.maxX}
            y2={250}
            stroke={activeFloor.overlay.axis}
            strokeWidth="1"
            strokeDasharray="5 5"
          />
          {!mirrorMode && (
            <line
              x1={250}
              y1={gridGeometry.bounds.minY}
              x2={250}
              y2={gridGeometry.bounds.maxY}
              stroke={activeFloor.overlay.axis}
              strokeWidth="1"
              strokeDasharray="5 5"
            />
          )}

          {/* Diagonal Kaleidoscope Symmetry Axes when Kaleidoscope Mode is enabled */}
          {kaleidoscopeMode && (
            <>
              <line
                x1={gridGeometry.bounds.minX}
                y1={gridGeometry.bounds.minY}
                x2={gridGeometry.bounds.maxX}
                y2={gridGeometry.bounds.maxY}
                stroke={activeFloor.overlay.axis}
                strokeWidth="0.85"
                strokeDasharray="3 6"
              />
              <line
                x1={gridGeometry.bounds.maxX}
                y1={gridGeometry.bounds.minY}
                x2={gridGeometry.bounds.minX}
                y2={gridGeometry.bounds.maxY}
                stroke={activeFloor.overlay.axis}
                strokeWidth="0.85"
                strokeDasharray="3 6"
              />
            </>
          )}

          {/* Brahma Mudi 45° Knot-Weave Diamonds & Chukkalu Dot Target Rings */}
          {gridGeometry.dots.map((d, idx) => {
            const h = gridGeometry.halfSpacing;
            const diamondPoints = `${d.x},${d.y - h} ${d.x + h},${d.y} ${d.x},${d.y + h} ${d.x - h},${d.y}`;
            return (
              <g key={idx}>
                <polygon
                  points={diamondPoints}
                  fill="none"
                  stroke={activeFloor.overlay.weave}
                  strokeWidth={dotCount >= 13 ? 0.75 : 1}
                  strokeDasharray={dotCount >= 13 ? '2 3' : '3 3'}
                />
                <circle
                  cx={d.x}
                  cy={d.y}
                  r={gridGeometry.haloRadius}
                  fill="none"
                  stroke={activeFloor.overlay.ring}
                  strokeWidth={dotCount >= 13 ? 0.75 : 1}
                />
                <circle
                  cx={d.x}
                  cy={d.y}
                  r={dotCount >= 13 ? 1.2 : 1.6}
                  fill={activeFloor.overlay.pin}
                />
              </g>
            );
          })}

          {/* Center Origin Reticle */}
          <circle
            cx={250}
            cy={250}
            r={5.5}
            fill="none"
            stroke={activeFloor.overlay.ring}
            strokeWidth="1"
          />
        </>
      )}

      {/* Highlighted Vertical Mirror Axis when Mirror Mode is active */}
      {mirrorMode && !showVerticalGuide && (
        <g>
          <line
            x1={250}
            y1={12}
            x2={250}
            y2={488}
            stroke={activeFloor.overlay.ring}
            strokeWidth="1.6"
            strokeDasharray="6 4"
          />
          <polygon points="250,12 245,20 255,20" fill={activeFloor.overlay.pin} />
          <polygon points="250,488 245,480 255,480" fill={activeFloor.overlay.pin} />
        </g>
      )}

      {/* Dedicated Symmetry Guide Overlay (Thin Vertical / Horizontal / Diagonal) */}
      {showSymmetryGuide && (() => {
        const tickOffsets = [];
        const step = Math.max(18, gridGeometry.spacing);
        for (let d = step; d <= 216; d += step) {
          tickOffsets.push(d);
        }
        const guideColor = activeFloor.overlay.guide || activeFloor.overlay.ring;
        const guideSubtle = activeFloor.overlay.guideSubtle || activeFloor.overlay.axis;
        const pinColor = activeFloor.overlay.pin;

        return (
          <g>
            {showVerticalGuide && (
              <g>
                <line
                  x1={250}
                  y1={14}
                  x2={250}
                  y2={486}
                  stroke={guideColor}
                  strokeWidth="0.9"
                  strokeDasharray="6 5"
                />
                <polygon points="250,10 246.5,16 253.5,16" fill={pinColor} />
                <polygon points="250,490 246.5,484 253.5,484" fill={pinColor} />
                {tickOffsets.map(offset => (
                  <g key={`vt-${offset}`} stroke={guideSubtle} strokeWidth="0.8">
                    <line x1={246.5} y1={250 - offset} x2={253.5} y2={250 - offset} />
                    <line x1={246.5} y1={250 + offset} x2={253.5} y2={250 + offset} />
                  </g>
                ))}
              </g>
            )}

            {showHorizontalGuide && (
              <g>
                <line
                  x1={14}
                  y1={250}
                  x2={486}
                  y2={250}
                  stroke={guideColor}
                  strokeWidth="0.9"
                  strokeDasharray="6 5"
                />
                <polygon points="10,250 16,246.5 16,253.5" fill={pinColor} />
                <polygon points="490,250 484,246.5 484,253.5" fill={pinColor} />
                {tickOffsets.map(offset => (
                  <g key={`ht-${offset}`} stroke={guideSubtle} strokeWidth="0.8">
                    <line x1={250 - offset} y1={246.5} x2={250 - offset} y2={253.5} />
                    <line x1={250 + offset} y1={246.5} x2={250 + offset} y2={253.5} />
                  </g>
                ))}
              </g>
            )}

            {showDiagonalGuide && (
              <g>
                <line
                  x1={26}
                  y1={26}
                  x2={474}
                  y2={474}
                  stroke={guideColor}
                  strokeWidth="0.8"
                  strokeDasharray="5 5"
                />
                <line
                  x1={474}
                  y1={26}
                  x2={26}
                  y2={474}
                  stroke={guideColor}
                  strokeWidth="0.8"
                  strokeDasharray="5 5"
                />
                <polygon points="22,22 27,22 22,27" fill={pinColor} />
                <polygon points="478,22 473,22 478,27" fill={pinColor} />
                <polygon points="478,478 473,478 478,473" fill={pinColor} />
                <polygon points="22,478 27,478 22,473" fill={pinColor} />
              </g>
            )}

            {/* Center Origin Symmetry Reticle */}
            <circle cx={250} cy={250} r={6} fill="none" stroke={guideColor} strokeWidth="0.9" />
            <circle cx={250} cy={250} r={1.6} fill={pinColor} />
          </g>
        );
      })()}

      {/* Active Step Playback Marker (Dot placement halo or Stylus tip) */}
      {activePlaybackTip && (
        <g>
          {activePlaybackTip.kind === 'dot' ? (
            <>
              <circle
                cx={activePlaybackTip.x}
                cy={activePlaybackTip.y}
                r={gridGeometry.dotRadius + 6}
                fill="rgba(250,204,21,0.18)"
                stroke="#facc15"
                strokeWidth="1.5"
              />
              <circle
                cx={activePlaybackTip.x}
                cy={activePlaybackTip.y}
                r={gridGeometry.dotRadius + 0.8}
                fill="#facc15"
              />
            </>
          ) : (
            <>
              <circle
                cx={activePlaybackTip.x}
                cy={activePlaybackTip.y}
                r={7.5}
                fill="rgba(250,204,21,0.15)"
                stroke="#facc15"
                strokeWidth="1.4"
              />
              <circle
                cx={activePlaybackTip.x}
                cy={activePlaybackTip.y}
                r={2.5}
                fill={activePlaybackTip.color}
                stroke="#000000"
                strokeWidth="0.7"
              />
            </>
          )}
        </g>
      )}
    </svg>
  );
});

export default function MobileDraw({
  drawingHistory,
  setDrawingHistory,
  onSubmitDrawing
}) {
  const { t } = useLanguage();
  const strokes = drawingHistory || [];
  const canvasRef = useRef(null);
  const viewportRef = useRef(null);
  const initialSession = useMemo(() => loadCanvasSession(), []);
  const [gridPattern, setGridPattern] = useState(() =>
    initialSession?.gridPattern === 'ner' ? 'ner' : 'sandhu'
  ); // 'sandhu' | 'ner'
  const [dotCount, setDotCount] = useState(() =>
    typeof initialSession?.dotCount === 'number'
      ? Math.max(MIN_DOTS, Math.min(MAX_DOTS, Math.round(initialSession.dotCount)))
      : 5
  );
  const [showDots, setShowDots] = useState(() =>
    typeof initialSession?.showDots === 'boolean' ? initialSession.showDots : true
  );
  const [showFaintGrid, setShowFaintGrid] = useState(() =>
    typeof initialSession?.showFaintGrid === 'boolean' ? initialSession.showFaintGrid : false
  );
  const [showGridOverlay, setShowGridOverlay] = useState(() =>
    typeof initialSession?.showGridOverlay === 'boolean' ? initialSession.showGridOverlay : true
  );
  const [showSymmetryGuide, setShowSymmetryGuide] = useState(() =>
    typeof initialSession?.showSymmetryGuide === 'boolean' ? initialSession.showSymmetryGuide : false
  );
  const [symmetryGuideAxis, setSymmetryGuideAxis] = useState(() =>
    SYMMETRY_GUIDE_OPTIONS.some(opt => opt.id === initialSession?.symmetryGuideAxis)
      ? initialSession.symmetryGuideAxis
      : 'all'
  ); // 'vertical' | 'horizontal' | 'diagonal' | 'all'
  const [activeFloor, setActiveFloor] = useState(() => {
    const matched = FLOORS.find(f => f.id === initialSession?.floorId);
    return matched || FLOORS[0];
  });
  const [activeColor, setActiveColor] = useState(() =>
    typeof initialSession?.activeColor === 'string' && initialSession.activeColor
      ? initialSession.activeColor
      : '#ffd700'
  );
  const [brushWidth, setBrushWidth] = useState(() =>
    typeof initialSession?.brushWidth === 'number'
      ? Math.max(0.5, Math.min(16, initialSession.brushWidth))
      : 4
  );
  const [activeBrush, setActiveBrush] = useState(() =>
    BRUSH_PRESETS.some(b => b.id === initialSession?.activeBrush)
      ? initialSession.activeBrush
      : 'muggu'
  ); // 'muggu' | 'chalk' | 'paint' | 'sand'
  const [symmetryMode, setSymmetryMode] = useState(() =>
    strokes.length > 0 &&
    (initialSession?.symmetryMode === 'kaleidoscope' ||
      initialSession?.symmetryMode === 'mirror-v' ||
      initialSession?.symmetryMode === 'none')
      ? initialSession.symmetryMode
      : 'kaleidoscope'
  ); // 'kaleidoscope' | 'mirror-v' | 'none'
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  const [isPanMode, setIsPanMode] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [isGesturing, setIsGesturing] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [svgDownloaded, setSvgDownloaded] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const [resumedDraftId, setResumedDraftId] = useState(null);
  const [savedDrafts, setSavedDrafts] = useState(() => loadStoredDrafts());
  const [redoStack, setRedoStack] = useState(() =>
    Array.isArray(initialSession?.redoStack) ? initialSession.redoStack : []
  );
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [sharePreviewUrl, setSharePreviewUrl] = useState('');
  const [shareExportData, setShareExportData] = useState(null);
  const [shareStatus, setShareStatus] = useState('');
  const [shareCopied, setShareCopied] = useState(false);
  const [isGeneratingShare, setIsGeneratingShare] = useState(false);
  const [saveMenuOpen, setSaveMenuOpen] = useState(false);
  const [colorTrayOpen, setColorTrayOpen] = useState(false);
  const [materialMenuOpen, setMaterialMenuOpen] = useState(false);
  const [assistMenuOpen, setAssistMenuOpen] = useState(false);
  const [actionsMenuOpen, setActionsMenuOpen] = useState(false);
  const [guidesLearned, setGuidesLearned] = useState(() => loadGuidesLearned());
  const [guideTourStep, setGuideTourStep] = useState(null); // null | 1 (Kaleidoscope) | 2 (Symmetry Guide)
  const [isGuidesSlidingUp, setIsGuidesSlidingUp] = useState(false);
  const [guidesJustTucked, setGuidesJustTucked] = useState(false);
  const guidesOpenCountRef = useRef(0);
  const tourAutoPlayRef = useRef(false);
  const tourTimersRef = useRef([]);
  const guidesSlideTimerRef = useRef(null);
  const guidesTuckTimerRef = useRef(null);
  const [isReplaying, setIsReplaying] = useState(false);
  const [isExportingVideo, setIsExportingVideo] = useState(false);
  const [videoExportProgress, setVideoExportProgress] = useState(0);
  const [videoExported, setVideoExported] = useState(false);

  const clearTourTimers = useCallback(() => {
    tourTimersRef.current.forEach(id => clearTimeout(id));
    tourTimersRef.current = [];
  }, []);

  const markGuidesLearned = useCallback(() => {
    setGuidesLearned(prev => {
      if (prev) return prev;
      try {
        localStorage.setItem(GUIDES_LEARNED_KEY, '1');
      } catch {
        // ignore storage errors
      }
      return true;
    });
  }, []);

  const openGuidesMenu = useCallback((tourStep = null) => {
    if (guidesSlideTimerRef.current) {
      clearTimeout(guidesSlideTimerRef.current);
      guidesSlideTimerRef.current = null;
    }
    setIsGuidesSlidingUp(false);
    setAssistMenuOpen(true);
    if (tourStep !== null) {
      setGuideTourStep(tourStep);
    }
  }, []);

  const slideUpGuidesMenu = useCallback(
    (markTourDone = false) => {
      clearTourTimers();
      tourAutoPlayRef.current = false;
      if (markTourDone) {
        try {
          localStorage.setItem(GUIDES_TOUR_SEEN_KEY, '1');
        } catch {
          // ignore storage errors
        }
        markGuidesLearned();
      }
      setAssistMenuOpen(isOpen => {
        if (!isOpen) {
          setGuideTourStep(null);
          return false;
        }
        setIsGuidesSlidingUp(true);
        if (guidesSlideTimerRef.current) clearTimeout(guidesSlideTimerRef.current);
        guidesSlideTimerRef.current = setTimeout(() => {
          setAssistMenuOpen(false);
          setIsGuidesSlidingUp(false);
          setGuideTourStep(null);
          setGuidesJustTucked(true);
          if (guidesTuckTimerRef.current) clearTimeout(guidesTuckTimerRef.current);
          guidesTuckTimerRef.current = setTimeout(() => {
            setGuidesJustTucked(false);
          }, 580);
        }, 270);
        return true;
      });
    },
    [clearTourTimers, markGuidesLearned]
  );

  const dismissGuideTour = useCallback(
    (closeMenu = true) => {
      clearTourTimers();
      tourAutoPlayRef.current = false;
      try {
        localStorage.setItem(GUIDES_TOUR_SEEN_KEY, '1');
      } catch {
        // ignore storage errors
      }
      markGuidesLearned();
      if (closeMenu) {
        slideUpGuidesMenu(true);
      } else {
        setGuideTourStep(null);
      }
    },
    [clearTourTimers, markGuidesLearned, slideUpGuidesMenu]
  );

  const pauseAutoTour = useCallback(() => {
    if (!tourAutoPlayRef.current) return;
    tourAutoPlayRef.current = false;
    clearTourTimers();
  }, [clearTourTimers]);

  const advanceGuideTour = useCallback(() => {
    pauseAutoTour();
    setGuideTourStep(prev => {
      if (prev === 1) {
        setAssistMenuOpen(true);
        return 2;
      }
      return prev;
    });
  }, [pauseAutoTour]);

  // First drawing session behavior training: Guides menu smoothly drops down from the icon,
  // highlights Kaleidoscope (default ON) & Symmetry Guide, then slides back up into the icon
  useEffect(() => {
    if (loadGuideTourSeen()) return;
    tourAutoPlayRef.current = true;
    const tOpen = setTimeout(() => {
      if (!tourAutoPlayRef.current) return;
      openGuidesMenu(1);
    }, 320);
    const tSymmetry = setTimeout(() => {
      if (!tourAutoPlayRef.current) return;
      setGuideTourStep(2);
    }, 2600);
    const tSlideUp = setTimeout(() => {
      if (!tourAutoPlayRef.current) return;
      slideUpGuidesMenu(true);
    }, 5100);
    tourTimersRef.current = [tOpen, tSymmetry, tSlideUp];
    return () => {
      clearTourTimers();
      if (guidesSlideTimerRef.current) clearTimeout(guidesSlideTimerRef.current);
      if (guidesTuckTimerRef.current) clearTimeout(guidesTuckTimerRef.current);
    };
  }, [openGuidesMenu, slideUpGuidesMenu, clearTourTimers]);
  const [playbackPos, setPlaybackPos] = useState(null); // null = live full canvas; 0..totalSteps = scrubbed/playing
  const [replayProgress, setReplayProgress] = useState(0);
  const [replaySpeed, setReplaySpeed] = useState(1); // 0.5 | 1 | 2 | 4
  const currentPath = useRef([]);
  const currentSeed = useRef(1337);
  const logoImageRef = useRef(null);
  const videoExportControlRef = useRef(null);
  const colorTrayRef = useRef(null);
  const materialMenuRef = useRef(null);
  const assistMenuRef = useRef(null);
  const actionsMenuRef = useRef(null);
  const ctxRef = useRef(null);
  const viewportRectRef = useRef(null);
  const transformContainerRef = useRef(null);
  const gestureHudRef = useRef(null);
  const replayProgressBarRef = useRef(null);
  const replayRafRef = useRef(null);
  const replaySpeedRef = useRef(1);
  const viewRef = useRef({ zoom: 1, pan: { x: 0, y: 0 }, rotation: 0 });
  const isDrawingRef = useRef(false);
  const isReplayingRef = useRef(false);
  const redrawRef = useRef(null);
  const skipNextRedrawRef = useRef(false);
  const sessionSnapshotRef = useRef(null);
  const pinchCooldownRef = useRef(false);
  const panDragRef = useRef({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });
  const pinchRef = useRef({
    active: false,
    initialDist: 1,
    initialAngle: 0,
    initialZoom: 1,
    initialRotation: 0,
    rotationEngaged: false,
    rotationOffset: 0,
    canvasFocalX: 0,
    canvasFocalY: 0
  });

  const getCanvasCtx = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    if (!ctxRef.current || ctxRef.current.canvas !== canvas) {
      ctxRef.current = canvas.getContext('2d');
    }
    return ctxRef.current;
  }, []);

  const applyDirectTransform = useCallback((z, p, rot) => {
    const el = transformContainerRef.current;
    if (el) {
      el.style.transform = `translate(${p.x}px, ${p.y}px) scale(${z}) rotate(${rot}deg)`;
    }
    if (gestureHudRef.current) {
      gestureHudRef.current.textContent = `${Math.round(z * 100)}% · ${Math.round(rot)}°`;
    }
  }, []);

  useEffect(() => {
    const invalidateRect = () => {
      viewportRectRef.current = null;
    };
    window.addEventListener('resize', invalidateRect, { passive: true });
    window.addEventListener('scroll', invalidateRect, { passive: true });
    return () => {
      window.removeEventListener('resize', invalidateRect);
      window.removeEventListener('scroll', invalidateRect);
    };
  }, []);

  viewRef.current = { zoom, pan, rotation };
  isReplayingRef.current = isReplaying;

  // Keep latest session state snapshot for debounced & lifecycle auto-save (zero work during rapid clicks)
  sessionSnapshotRef.current = {
    gridPattern,
    dotCount,
    showDots,
    showFaintGrid,
    showGridOverlay,
    showSymmetryGuide,
    symmetryGuideAxis,
    floorId: activeFloor.id,
    activeColor,
    brushWidth,
    activeBrush,
    symmetryMode,
    redoStack
  };

  const flushCanvasSession = useCallback(() => {
    const snapshot = sessionSnapshotRef.current;
    if (!snapshot) return;
    const payload = { ...snapshot, savedAt: new Date().toISOString() };
    try {
      localStorage.setItem(SESSION_AUTOSAVE_KEY, JSON.stringify(payload));
    } catch {
      try {
        localStorage.setItem(
          SESSION_AUTOSAVE_KEY,
          JSON.stringify({ ...payload, redoStack: [] })
        );
      } catch (e) {
        console.error('Auto-save failed:', e);
      }
    }
  }, []);

  // Debounced auto-save without synchronous cleanup writes on rapid color/tool switches
  useEffect(() => {
    const timer = setTimeout(flushCanvasSession, 600);
    return () => clearTimeout(timer);
  }, [
    gridPattern,
    dotCount,
    showDots,
    showFaintGrid,
    showGridOverlay,
    showSymmetryGuide,
    symmetryGuideAxis,
    activeFloor.id,
    activeColor,
    brushWidth,
    activeBrush,
    symmetryMode,
    redoStack,
    flushCanvasSession
  ]);

  // Flush session immediately on unmount (tab switch), backgrounding, or page refresh
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushCanvasSession();
      }
    };
    window.addEventListener('pagehide', flushCanvasSession);
    window.addEventListener('beforeunload', flushCanvasSession);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      flushCanvasSession();
      window.removeEventListener('pagehide', flushCanvasSession);
      window.removeEventListener('beforeunload', flushCanvasSession);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [flushCanvasSession]);

  useEffect(() => {
    if (!colorTrayOpen && !materialMenuOpen && !assistMenuOpen && !actionsMenuOpen && guideTourStep === null) return;

    const handlePointerDown = (e) => {
      if (colorTrayOpen && colorTrayRef.current && !colorTrayRef.current.contains(e.target)) {
        setColorTrayOpen(false);
      }
      if (materialMenuOpen && materialMenuRef.current && !materialMenuRef.current.contains(e.target)) {
        setMaterialMenuOpen(false);
      }
      if (guideTourStep !== null && assistMenuRef.current && !assistMenuRef.current.contains(e.target)) {
        dismissGuideTour(true);
        return;
      }
      if (assistMenuOpen && assistMenuRef.current && !assistMenuRef.current.contains(e.target)) {
        slideUpGuidesMenu(false);
      }
      if (actionsMenuOpen && actionsMenuRef.current && !actionsMenuRef.current.contains(e.target)) {
        setActionsMenuOpen(false);
      }
    };

    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setColorTrayOpen(false);
        setMaterialMenuOpen(false);
        setActionsMenuOpen(false);
        if (guideTourStep !== null) {
          dismissGuideTour(true);
        } else if (assistMenuOpen) {
          slideUpGuidesMenu(false);
        }
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [colorTrayOpen, materialMenuOpen, assistMenuOpen, actionsMenuOpen, guideTourStep, dismissGuideTour, slideUpGuidesMenu]);

  const kaleidoscopeMode = symmetryMode === 'kaleidoscope';
  const mirrorMode = symmetryMode === 'mirror-v';
  const showVerticalGuide = showSymmetryGuide && (symmetryGuideAxis === 'vertical' || symmetryGuideAxis === 'all');
  const showHorizontalGuide = showSymmetryGuide && (symmetryGuideAxis === 'horizontal' || symmetryGuideAxis === 'all');
  const showDiagonalGuide = showSymmetryGuide && (symmetryGuideAxis === 'diagonal' || symmetryGuideAxis === 'all');

  const clampDots = (val) => Math.max(MIN_DOTS, Math.min(MAX_DOTS, val));

  const getGridSpecLabel = useCallback(() => {
    if (gridPattern === 'sandhu') {
      const endDot = dotCount % 2 === 1 ? 1 : 2;
      return `${dotCount}–${endDot} ${t('diamond')}`;
    }
    return `${dotCount}×${dotCount} ${t('square')}`;
  }, [gridPattern, dotCount, t]);

  // Calculate dots and Brahma Mudi weave geometry dynamically for any custom count (2 to 19)
  const gridGeometry = useMemo(() => {
    const dots = [];
    const size = 500;
    const center = size / 2;
    const usableSpan = 370;
    let spacing = 72;

    if (gridPattern === 'sandhu') {
      const endDot = dotCount % 2 === 1 ? 1 : 2;
      const topHalf = [];
      for (let c = endDot; c < dotCount; c += 2) {
        topHalf.push(c);
      }
      const rowCounts = [...topHalf, dotCount, ...[...topHalf].reverse()];
      const maxDim = Math.max(dotCount - 1, rowCounts.length - 1, 1);
      spacing = Math.min(72, usableSpan / maxDim);
      const midRowIdx = (rowCounts.length - 1) / 2;

      rowCounts.forEach((count, rowIdx) => {
        const y = center + (rowIdx - midRowIdx) * spacing;
        const rowOffset = ((count - 1) * spacing) / 2;
        for (let j = 0; j < count; j++) {
          dots.push({ x: center - rowOffset + j * spacing, y });
        }
      });
    } else {
      spacing = Math.min(72, usableSpan / Math.max(dotCount - 1, 1));
      const offset = ((dotCount - 1) * spacing) / 2;
      for (let r = 0; r < dotCount; r++) {
        for (let c = 0; c < dotCount; c++) {
          dots.push({
            x: center - offset + c * spacing,
            y: center - offset + r * spacing
          });
        }
      }
    }

    const halfSpacing = spacing / 2;
    const dotRadius = dotCount >= 13 ? 2.6 : dotCount >= 9 ? 3.2 : 4;
    const haloRadius = Math.min(halfSpacing * 0.62, dotRadius + 4.5);

    const xs = dots.map(d => d.x);
    const ys = dots.map(d => d.y);
    const pad = halfSpacing + 14;
    const bounds = {
      minX: Math.max(14, Math.min(...xs) - pad),
      maxX: Math.min(size - 14, Math.max(...xs) + pad),
      minY: Math.max(14, Math.min(...ys) - pad),
      maxY: Math.min(size - 14, Math.max(...ys) + pad)
    };

    // Faint alignment grid lines anchored directly to Chukkalu dot rows & columns
    const anchorX = dots.length > 0 ? dots[0].x : center;
    const anchorY = dots.length > 0 ? dots[0].y : center;
    const buildGridCoords = (anchor, step, phaseOffset = 0) => {
      if (step <= 0) return [];
      const coords = [];
      const startK = Math.ceil((2 - (anchor + phaseOffset)) / step);
      const endK = Math.floor((size - 2 - (anchor + phaseOffset)) / step);
      for (let k = startK; k <= endK; k++) {
        coords.push(anchor + phaseOffset + k * step);
      }
      return coords;
    };

    const faintGrid = {
      primaryXs: buildGridCoords(anchorX, spacing, 0),
      primaryYs: buildGridCoords(anchorY, spacing, 0),
      subXs: buildGridCoords(anchorX, spacing, halfSpacing),
      subYs: buildGridCoords(anchorY, spacing, halfSpacing)
    };

    return { dots, spacing, halfSpacing, dotRadius, haloRadius, bounds, faintGrid };
  }, [gridPattern, dotCount]);

  const getDots = useCallback(() => gridGeometry.dots, [gridGeometry]);

  const totalDotCount = gridGeometry.dots.length;

  // Fast deterministic textured dab for Muggu Powder, Chalk, or Sand brushes (optimized for 60fps mobile drawing)
  const stampTexturedDab = useCallback((ctx, x, y, color, strokeWidth, brushType, seed, salt) => {
    const w = Math.max(0.6, strokeWidth);

    if (brushType === 'muggu') {
      ctx.fillStyle = color;
      // Soft powdery rice-flour core
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.arc(x, y, w * 0.45, 0, Math.PI * 2);
      ctx.fill();

      // Inner powder granules (fast micro-rects for crisp organic grain)
      const innerCount = Math.min(4, Math.max(2, Math.round(w * 0.45)));
      ctx.globalAlpha = 0.78;
      for (let k = 0; k < innerCount; k++) {
        const angle = hashFloat(seed, salt, k * 3) * 6.283185;
        const dist = hashFloat(seed, salt, k * 3 + 1) * w * 0.42;
        const sz = 1.1 + hashFloat(seed, salt, k * 3 + 2) * 1.2;
        ctx.fillRect(x + Math.cos(angle) * dist - sz * 0.5, y + Math.sin(angle) * dist - sz * 0.5, sz, sz);
      }

      // Fine radiating rice-flour halo dust flecks
      const dustCount = Math.min(4, Math.max(2, Math.round(w * 0.52)));
      ctx.globalAlpha = 0.42;
      for (let k = 0; k < dustCount; k++) {
        const idx = innerCount + k;
        const angle = hashFloat(seed, salt + 19, idx * 3) * 6.283185;
        const u = hashFloat(seed, salt + 19, idx * 3 + 1);
        const dist = u * u * (w * 1.1 + 1.4);
        const sz = 0.9 + hashFloat(seed, salt + 19, idx * 3 + 2) * 0.95;
        ctx.fillRect(x + Math.cos(angle) * dist - sz * 0.5, y + Math.sin(angle) * dist - sz * 0.5, sz, sz);
      }
      return;
    }

    if (brushType === 'chalk') {
      const grainCount = Math.min(8, Math.max(4, Math.round(w * 1.1)));
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.48;
      for (let k = 0; k < grainCount; k++) {
        const rx = (hashFloat(seed, salt, k * 4) - 0.5) * 2;
        const ry = (hashFloat(seed, salt, k * 4 + 1) - 0.5) * 2;
        if (rx * rx + ry * ry > 1) continue;
        const px = x + rx * w * 0.6;
        const py = y + ry * w * 0.6;
        const size = 1 + hashFloat(seed, salt, k * 4 + 2) * 1.3;
        ctx.fillRect(px - size * 0.5, py - size * 0.5, size, size);
      }
      return;
    }

    if (brushType === 'sand') {
      const particleCount = Math.min(7, Math.max(3, Math.round(w * 0.95)));
      const spread = w * 0.88 + 1.4;
      for (let k = 0; k < particleCount; k++) {
        const angle = hashFloat(seed, salt, k * 5) * 6.283185;
        const dist = Math.sqrt(hashFloat(seed, salt, k * 5 + 1)) * spread;
        const px = x + Math.cos(angle) * dist;
        const py = y + Math.sin(angle) * dist;
        const sz = 1.3 + hashFloat(seed, salt, k * 5 + 2) * Math.min(2.2, 0.9 + w * 0.12);
        const sparkle = hashFloat(seed, salt, k * 5 + 3) > 0.86;
        ctx.fillStyle = sparkle ? '#ffffff' : color;
        ctx.globalAlpha = sparkle ? 0.62 : 0.85;
        ctx.fillRect(px - sz * 0.5, py - sz * 0.5, sz, sz);
      }
    }
  }, []);

  // Draw a full stroke or incremental segment with optional Kaleidoscope / Mirror symmetry & brush textures
  const drawStroke = useCallback((ctx, action, width, height, incrementalSegIdx = null) => {
    const {
      points,
      color,
      strokeWidth = 4,
      symmetryType,
      brushType = 'paint',
      seed = 1337
    } = action;
    if (!points || points.length === 0) return;
    const center = { x: width / 2, y: height / 2 };

    const renderTexturedSegment = (p1, p2, segIdx) => {
      if (!p1 || !p2 || !Number.isFinite(p1.x) || !Number.isFinite(p2.x)) return;
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const stepSpacing =
        brushType === 'sand'
          ? Math.max(2.8, strokeWidth * 0.65)
          : brushType === 'chalk'
          ? Math.max(2.1, strokeWidth * 0.48)
          : Math.max(2.1, strokeWidth * 0.44);
      const steps = Math.min(48, Math.max(1, Math.ceil(dist / stepSpacing)));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const x = p1.x + (p2.x - p1.x) * t;
        const y = p1.y + (p2.y - p1.y) * t;
        stampTexturedDab(ctx, x, y, color, strokeWidth, brushType, seed, segIdx * 1024 + s);
      }
    };

    const render = (pts) => {
      ctx.save();
      if (brushType === 'paint') {
        ctx.globalAlpha = 1;
        if (pts.length === 1) {
          ctx.beginPath();
          ctx.arc(pts[0].x, pts[0].y, strokeWidth / 2, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
          ctx.restore();
          return;
        }

        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          const p1 = pts[i - 1];
          const p2 = pts[i];
          if (!p1 || !p2 || !Number.isFinite(p1.x) || !Number.isFinite(p2.x)) continue;
          const xc = (p1.x + p2.x) / 2;
          const yc = (p1.y + p2.y) / 2;
          ctx.quadraticCurveTo(p1.x, p1.y, xc, yc);
        }
        const last = pts[pts.length - 1];
        if (last && Number.isFinite(last.x)) {
          ctx.lineTo(last.x, last.y);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = strokeWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.restore();
        return;
      }

      // Textured brush rendering (Muggu Powder, Chalk, Sand)
      if (incrementalSegIdx !== null) {
        if (incrementalSegIdx === 0 && pts[0]) {
          stampTexturedDab(ctx, pts[0].x, pts[0].y, color, strokeWidth, brushType, seed, 0);
        } else if (pts.length >= 2) {
          renderTexturedSegment(pts[0], pts[1], incrementalSegIdx);
        }
        ctx.restore();
        return;
      }

      if (pts[0] && Number.isFinite(pts[0].x)) {
        stampTexturedDab(ctx, pts[0].x, pts[0].y, color, strokeWidth, brushType, seed, 0);
      }
      for (let i = 1; i < pts.length; i++) {
        renderTexturedSegment(pts[i - 1], pts[i], i);
      }
      ctx.restore();
    };

    render(points);

    const isKaleidoscope = symmetryType === 'kaleidoscope' || symmetryType === '4-way';
    const isMirrorVertical = symmetryType === 'mirror-v';

    if (isMirrorVertical) {
      const cx2 = 2 * center.x;
      render(points.map(p => ({ x: cx2 - p.x, y: p.y })));
    } else if (isKaleidoscope) {
      const cx = center.x;
      const cy = center.y;
      const cx2 = 2 * cx;
      render(points.map(p => ({ x: cx2 - p.x, y: p.y })));

      // Exact algebraic quarter-turns (90°, 180°, 270°) + horizontal mirrors — zero Math.sin/Math.cos calls
      const r90 = new Array(points.length);
      const r90m = new Array(points.length);
      const r180 = new Array(points.length);
      const r180m = new Array(points.length);
      const r270 = new Array(points.length);
      const r270m = new Array(points.length);

      for (let i = 0; i < points.length; i++) {
        const dx = points[i].x - cx;
        const dy = points[i].y - cy;
        const x90 = cx - dy;
        const y90 = cy + dx;
        r90[i] = { x: x90, y: y90 };
        r90m[i] = { x: cx2 - x90, y: y90 };

        const x180 = cx - dx;
        const y180 = cy - dy;
        r180[i] = { x: x180, y: y180 };
        r180m[i] = { x: cx2 - x180, y: y180 };

        const x270 = cx + dy;
        const y270 = cy - dx;
        r270[i] = { x: x270, y: y270 };
        r270m[i] = { x: cx2 - x270, y: y270 };
      }

      render(r90);
      render(r90m);
      render(r180);
      render(r180m);
      render(r270);
      render(r270m);
    }
  }, [stampTexturedDab]);

  const drawCanvasBase = useCallback((ctx, width, height) => {
    ctx.fillStyle = activeFloor.bg;
    ctx.fillRect(0, 0, width, height);

    if (showDots) {
      const dots = getDots();
      const dotRadius = dotCount >= 13 ? 2.6 : dotCount >= 9 ? 3.2 : 4;
      dots.forEach(d => {
        ctx.beginPath();
        ctx.arc(d.x, d.y, dotRadius, 0, Math.PI * 2);
        ctx.fillStyle = activeFloor.dot;
        ctx.fill();
      });
    }
  }, [activeFloor, showDots, getDots, dotCount]);

  // Redraw canvas from history
  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = getCanvasCtx();
    if (!canvas || !ctx) return;
    const width = canvas.width;
    const height = canvas.height;

    drawCanvasBase(ctx, width, height);

    strokes.forEach(action => {
      drawStroke(ctx, action, width, height);
    });
  }, [getCanvasCtx, drawCanvasBase, strokes, drawStroke]);

  // Unified construction timeline: Phase 1 = Dots (1..dotSteps), Phase 2 = Knots/Strokes (dotSteps+1..totalSteps)
  const constructionTimeline = useMemo(() => {
    const dotList = showDots ? gridGeometry.dots : [];
    const dotSteps = dotList.length;
    const strokeEntries = [];
    const strokeFlat = [];
    let cursor = dotSteps;

    strokes.forEach((stroke) => {
      if (!stroke?.points || stroke.points.length === 0) return;
      const startStep = cursor + 1;
      for (let i = 0; i < stroke.points.length; i++) {
        strokeFlat.push({ stroke, pointIndex: i });
      }
      cursor += stroke.points.length;
      strokeEntries.push({
        stroke,
        ordinal: strokeEntries.length + 1,
        startStep,
        endStep: cursor,
        pointCount: stroke.points.length
      });
    });

    const totalSteps = cursor;
    const strokePointCount = strokeFlat.length;

    let milestones = [0];
    if (strokeEntries.length === 0 && dotSteps > 0) {
      // Before any knots are drawn, step through dots one by one
      milestones = Array.from({ length: dotSteps + 1 }, (_, i) => i);
    } else {
      if (dotSteps > 0) {
        milestones.push(1, dotSteps);
      }
      strokeEntries.forEach(entry => {
        milestones.push(entry.endStep);
      });
      milestones = Array.from(new Set(milestones)).sort((a, b) => a - b);
    }

    const dotPhasePercent =
      totalSteps > 0 && dotSteps > 0 && strokePointCount > 0
        ? (dotSteps / totalSteps) * 100
        : 0;

    return {
      dotList,
      dotSteps,
      strokeEntries,
      strokeFlat,
      strokePointCount,
      totalSteps,
      milestones,
      dotPhasePercent
    };
  }, [showDots, gridGeometry.dots, strokes]);

  // Deterministically render any frame on the construction timeline (0 = empty floor .. totalSteps = final knot)
  const renderTimelineFrame = useCallback((stepPos) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { dotList, dotSteps, strokeEntries, totalSteps } = constructionTimeline;
    const pos = Math.max(0, Math.min(totalSteps, Math.round(stepPos)));

    if (pos >= totalSteps) {
      redraw();
      return;
    }

    const width = canvas.width;
    const height = canvas.height;
    ctx.fillStyle = activeFloor.bg;
    ctx.fillRect(0, 0, width, height);

    const visibleDots = Math.min(pos, dotSteps);
    if (visibleDots > 0) {
      const dotRadius = dotCount >= 13 ? 2.6 : dotCount >= 9 ? 3.2 : 4;
      ctx.fillStyle = activeFloor.dot;
      for (let i = 0; i < visibleDots; i++) {
        const d = dotList[i];
        ctx.beginPath();
        ctx.arc(d.x, d.y, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (pos > dotSteps) {
      for (let i = 0; i < strokeEntries.length; i++) {
        const entry = strokeEntries[i];
        if (entry.endStep <= pos) {
          drawStroke(ctx, entry.stroke, width, height);
        } else if (entry.startStep <= pos) {
          const count = pos - entry.startStep + 1;
          const partialPoints = entry.stroke.points.slice(0, count);
          drawStroke(ctx, { ...entry.stroke, points: partialPoints }, width, height);
          break;
        } else {
          break;
        }
      }
    }
  }, [constructionTimeline, redraw, activeFloor, dotCount, drawStroke]);

  // Exit playback/scrub mode and synchronously restore full live canvas
  const exitPlaybackToLive = useCallback(() => {
    if (replayRafRef.current) {
      cancelAnimationFrame(replayRafRef.current);
      replayRafRef.current = null;
    }
    setIsReplaying(false);
    setPlaybackPos(null);
    setReplayProgress(0);
    redraw();
  }, [redraw]);

  const stopReplay = exitPlaybackToLive;

  const pauseReplay = useCallback(() => {
    if (replayRafRef.current) {
      cancelAnimationFrame(replayRafRef.current);
      replayRafRef.current = null;
    }
    setIsReplaying(false);
  }, []);

  useEffect(() => {
    replaySpeedRef.current = replaySpeed;
  }, [replaySpeed]);

  useEffect(() => {
    return () => {
      if (replayRafRef.current) {
        cancelAnimationFrame(replayRafRef.current);
      }
    };
  }, []);

  // Reset any active playback/scrub state if canvas history, grid, or floor changes, then redraw live
  useEffect(() => {
    if (replayRafRef.current) {
      cancelAnimationFrame(replayRafRef.current);
      replayRafRef.current = null;
    }
    setIsReplaying(prev => (prev ? false : prev));
    setPlaybackPos(prev => (prev !== null ? null : prev));
    setReplayProgress(prev => (prev !== 0 ? 0 : prev));
    if (skipNextRedrawRef.current) {
      skipNextRedrawRef.current = false;
      return;
    }
    redraw();
  }, [redraw]);

  // Smooth step playback from any starting step (default 0 = first dot to final knot)
  const startReplay = useCallback((startFromPos = 0) => {
    const { dotList, dotSteps, strokeFlat, strokePointCount, totalSteps } = constructionTimeline;
    if (totalSteps === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (replayRafRef.current) {
      cancelAnimationFrame(replayRafRef.current);
      replayRafRef.current = null;
    }

    const startPos =
      typeof startFromPos === 'number' && startFromPos >= 0 && startFromPos < totalSteps
        ? Math.round(startFromPos)
        : 0;

    const width = canvas.width;
    const height = canvas.height;
    const dotRadius = dotCount >= 13 ? 2.6 : dotCount >= 9 ? 3.2 : 4;

    // Render exact initial frame cleanly
    renderTimelineFrame(startPos);

    setConfirmClear(false);
    setIsReplaying(true);
    setPlaybackPos(startPos);
    setReplayProgress(Math.round((startPos / totalSteps) * 100));

    // Weighted phase durations: default 1x reduced by 1/10th more from 0.25x -> 0.15x of original time-lapse speed
    const BASE_PLAYBACK_SCALE = 1 / 0.15;
    const dotPhaseMs =
      dotSteps > 0 ? Math.min(1800, Math.max(650, dotSteps * 48)) * BASE_PLAYBACK_SCALE : 0;
    const knotPhaseMs =
      strokePointCount > 0
        ? Math.min(5000, Math.max(1800, strokePointCount * 14)) * BASE_PLAYBACK_SCALE
        : 0;
    const totalDurationMs = Math.max(400, dotPhaseMs + knotPhaseMs);

    let elapsedMs = 0;
    if (startPos <= dotSteps) {
      elapsedMs = dotSteps > 0 ? (startPos / dotSteps) * dotPhaseMs : 0;
    } else {
      elapsedMs =
        dotPhaseMs +
        (strokePointCount > 0 ? ((startPos - dotSteps) / strokePointCount) * knotPhaseMs : 0);
    }

    let lastTimestamp = null;
    let lastUiSyncTs = 0;
    let renderedSteps = startPos;

    const stepFrame = (timestamp) => {
      if (lastTimestamp === null) {
        lastTimestamp = timestamp;
      }
      const dt = Math.min(64, Math.max(0, timestamp - lastTimestamp));
      lastTimestamp = timestamp;
      elapsedMs += dt * replaySpeedRef.current;

      let targetSteps = totalSteps;
      if (elapsedMs < totalDurationMs) {
        if (dotSteps > 0 && elapsedMs <= dotPhaseMs) {
          targetSteps = Math.max(1, Math.min(dotSteps, Math.ceil((elapsedMs / Math.max(1, dotPhaseMs)) * dotSteps)));
        } else if (strokePointCount > 0) {
          const knotFrac = Math.min(1, (elapsedMs - dotPhaseMs) / Math.max(1, knotPhaseMs));
          targetSteps = Math.min(totalSteps, dotSteps + Math.max(1, Math.ceil(knotFrac * strokePointCount)));
        } else {
          targetSteps = totalSteps;
        }
      }

      if (targetSteps > renderedSteps) {
        while (renderedSteps < targetSteps) {
          const nextStep = renderedSteps + 1;
          if (nextStep <= dotSteps) {
            const d = dotList[nextStep - 1];
            ctx.beginPath();
            ctx.arc(d.x, d.y, dotRadius, 0, Math.PI * 2);
            ctx.fillStyle = activeFloor.dot;
            ctx.fill();
          } else {
            const flatEntry = strokeFlat[nextStep - dotSteps - 1];
            if (flatEntry) {
              const { stroke, pointIndex } = flatEntry;
              const brushType = stroke.brushType || 'paint';
              const segPoints =
                pointIndex === 0
                  ? [stroke.points[0]]
                  : [stroke.points[pointIndex - 1], stroke.points[pointIndex]];
              if (brushType === 'paint') {
                drawStroke(ctx, { ...stroke, points: segPoints }, width, height);
              } else {
                drawStroke(ctx, { ...stroke, points: segPoints }, width, height, pointIndex);
              }
            }
          }
          renderedSteps = nextStep;
        }

        const pct = Math.round((renderedSteps / totalSteps) * 100);
        if (replayProgressBarRef.current) {
          replayProgressBarRef.current.style.width = `${pct}%`;
        }
        // Throttle React slider/label sync (~16fps) while canvas & progress bar animate at full 60fps
        if (timestamp - lastUiSyncTs >= 60 || renderedSteps >= totalSteps) {
          lastUiSyncTs = timestamp;
          setPlaybackPos(renderedSteps);
          setReplayProgress(pct);
        }
      }

      if (renderedSteps < totalSteps) {
        replayRafRef.current = requestAnimationFrame(stepFrame);
      } else {
        replayRafRef.current = null;
        setIsReplaying(false);
        setPlaybackPos(null);
        setReplayProgress(0);
        redraw();
      }
    };

    replayRafRef.current = requestAnimationFrame(stepFrame);
  }, [constructionTimeline, dotCount, activeFloor.dot, renderTimelineFrame, drawStroke, redraw]);

  const effectivePlaybackPos =
    playbackPos === null
      ? constructionTimeline.totalSteps
      : Math.max(0, Math.min(constructionTimeline.totalSteps, playbackPos));

  const isTimelineScrubbed =
    playbackPos !== null && playbackPos < constructionTimeline.totalSteps;

  const timelinePercent =
    constructionTimeline.totalSteps > 0
      ? Math.round((effectivePlaybackPos / constructionTimeline.totalSteps) * 100)
      : 0;

  const timelineInspect = useMemo(() => {
    const { dotList, dotSteps, strokeEntries, totalSteps } = constructionTimeline;
    if (totalSteps === 0) {
      return { label: 'Enable dots or draw', tip: null };
    }

    const pos = effectivePlaybackPos;
    if (pos <= 0) {
      return { label: 'Empty floor', tip: null };
    }

    if (pos < totalSteps) {
      if (pos <= dotSteps) {
        const d = dotList[pos - 1];
        return {
          label: `Dot ${pos}/${dotSteps}`,
          tip: d ? { x: d.x, y: d.y, kind: 'dot', color: '#facc15' } : null
        };
      }
      for (let i = 0; i < strokeEntries.length; i++) {
        const entry = strokeEntries[i];
        if (pos >= entry.startStep && pos <= entry.endStep) {
          const pt = entry.stroke.points[pos - entry.startStep];
          return {
            label: `Knot ${entry.ordinal}/${strokeEntries.length}`,
            tip: pt
              ? { x: pt.x, y: pt.y, kind: 'knot', color: entry.stroke.color || '#facc15' }
              : null
          };
        }
      }
    }

    if (strokeEntries.length > 0) {
      const knotWord = strokeEntries.length === 1 ? 'knot' : 'knots';
      return {
        label: dotSteps > 0 ? `${dotSteps} dots · ${strokeEntries.length} ${knotWord}` : `${strokeEntries.length} ${knotWord}`,
        tip: null
      };
    }

    return { label: `${dotSteps} dots ready`, tip: null };
  }, [constructionTimeline, effectivePlaybackPos]);

  const activePlaybackTip = isTimelineScrubbed || isReplaying ? timelineInspect.tip : null;

  const handleTogglePlayPause = useCallback(() => {
    if (constructionTimeline.totalSteps === 0) return;
    if (isReplaying) {
      pauseReplay();
    } else if (isTimelineScrubbed) {
      startReplay(effectivePlaybackPos);
    } else {
      startReplay(0);
    }
  }, [constructionTimeline.totalSteps, isReplaying, pauseReplay, isTimelineScrubbed, startReplay, effectivePlaybackPos]);

  const handleScrubChange = useCallback((e) => {
    const nextPos = parseInt(e.target.value, 10);
    if (Number.isNaN(nextPos)) return;
    if (replayRafRef.current) {
      cancelAnimationFrame(replayRafRef.current);
      replayRafRef.current = null;
    }
    setIsReplaying(false);
    setConfirmClear(false);

    const clamped = Math.max(0, Math.min(constructionTimeline.totalSteps, nextPos));
    if (clamped >= constructionTimeline.totalSteps) {
      setPlaybackPos(null);
      setReplayProgress(0);
      redraw();
    } else {
      setPlaybackPos(clamped);
      setReplayProgress(
        constructionTimeline.totalSteps > 0
          ? Math.round((clamped / constructionTimeline.totalSteps) * 100)
          : 0
      );
      renderTimelineFrame(clamped);
    }
  }, [constructionTimeline.totalSteps, redraw, renderTimelineFrame]);

  const handleStepBack = useCallback(() => {
    const { milestones, totalSteps } = constructionTimeline;
    if (totalSteps === 0) return;
    if (replayRafRef.current) {
      cancelAnimationFrame(replayRafRef.current);
      replayRafRef.current = null;
    }
    setIsReplaying(false);

    let target = 0;
    for (let i = milestones.length - 1; i >= 0; i--) {
      if (milestones[i] < effectivePlaybackPos) {
        target = milestones[i];
        break;
      }
    }
    setPlaybackPos(target);
    setReplayProgress(Math.round((target / totalSteps) * 100));
    renderTimelineFrame(target);
  }, [constructionTimeline, effectivePlaybackPos, renderTimelineFrame]);

  const handleStepForward = useCallback(() => {
    const { milestones, totalSteps } = constructionTimeline;
    if (totalSteps === 0) return;
    if (replayRafRef.current) {
      cancelAnimationFrame(replayRafRef.current);
      replayRafRef.current = null;
    }
    setIsReplaying(false);

    let target = totalSteps;
    for (let i = 0; i < milestones.length; i++) {
      if (milestones[i] > effectivePlaybackPos) {
        target = milestones[i];
        break;
      }
    }
    if (target >= totalSteps) {
      setPlaybackPos(null);
      setReplayProgress(0);
      redraw();
    } else {
      setPlaybackPos(target);
      setReplayProgress(Math.round((target / totalSteps) * 100));
      renderTimelineFrame(target);
    }
  }, [constructionTimeline, effectivePlaybackPos, redraw, renderTimelineFrame]);

  const cycleReplaySpeed = () => {
    setReplaySpeed(prev => (prev === 1 ? 2 : prev === 2 ? 4 : prev === 4 ? 0.5 : 1));
  };

  redrawRef.current = redraw;

  const getCanvasCoords = (e, useCachedRect = false) => {
    const canvas = canvasRef.current;
    const viewport = viewportRef.current;
    if (!canvas || !viewport) return null;
    const vpRect =
      useCachedRect && viewportRectRef.current
        ? viewportRectRef.current
        : (viewportRectRef.current = viewport.getBoundingClientRect());
    if (!vpRect.width || !vpRect.height) return null;

    let clientX, clientY;
    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if (e.changedTouches && e.changedTouches.length > 0) {
      clientX = e.changedTouches[0].clientX;
      clientY = e.changedTouches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    if (clientX === undefined || clientY === undefined) return null;

    // Exact inverse of CSS transform: translate(pan.x, pan.y) scale(zoom) rotate(rotation deg)
    const { zoom: z, pan: p, rotation: rot } = viewRef.current;
    const vx = clientX - (vpRect.left + vpRect.width / 2);
    const vy = clientY - (vpRect.top + vpRect.height / 2);
    const dx = (vx - p.x) / z;
    const dy = (vy - p.y) / z;
    const rad = (-rot * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const rx = dx * cos - dy * sin;
    const ry = dx * sin + dy * cos;

    const x = (rx / vpRect.width + 0.5) * canvas.width;
    const y = (ry / vpRect.height + 0.5) * canvas.height;

    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;

    return { x, y };
  };

  const activeSymmetryType = symmetryMode;

  const clampPan = useCallback((nextPan, targetZoom, targetRotation = viewRef.current.rotation) => {
    const isRotated = Math.abs(targetRotation % 90) > 0.5;
    if (targetZoom <= 1 && !isRotated) return { x: 0, y: 0 };
    const rect = viewportRef.current?.getBoundingClientRect();
    const baseW = rect?.width || 360;
    const baseH = rect?.height || 360;
    const rotExtraW = isRotated ? baseW * 0.22 * targetZoom : 0;
    const rotExtraH = isRotated ? baseH * 0.22 * targetZoom : 0;
    const maxX = Math.max(0, ((targetZoom - 1) * baseW) / 2 + rotExtraW);
    const maxY = Math.max(0, ((targetZoom - 1) * baseH) / 2 + rotExtraH);
    return {
      x: Math.max(-maxX, Math.min(maxX, nextPan.x)),
      y: Math.max(-maxY, Math.min(maxY, nextPan.y))
    };
  }, []);

  const applyZoom = useCallback((nextZoom) => {
    const clamped = Math.round(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextZoom)) * 100) / 100;
    const nextPan = clampPan(viewRef.current.pan, clamped, viewRef.current.rotation);
    viewRef.current = { ...viewRef.current, zoom: clamped, pan: nextPan };
    setZoom(clamped);
    setPan(nextPan);
    if (clamped <= 1 && viewRef.current.rotation === 0) {
      setIsPanMode(false);
    }
  }, [clampPan]);

  const applyRotation = useCallback((nextRotation) => {
    const normalized = normalizeAngleDeg(Math.round(nextRotation));
    const nextPan = clampPan(viewRef.current.pan, viewRef.current.zoom, normalized);
    viewRef.current = { ...viewRef.current, rotation: normalized, pan: nextPan };
    setRotation(normalized);
    setPan(nextPan);
  }, [clampPan]);

  const handleZoomIn = () => applyZoom(zoom + ZOOM_STEP);
  const handleZoomOut = () => applyZoom(zoom - ZOOM_STEP);
  const handleRotateCCW = () => applyRotation(rotation - ROTATION_STEP);
  const handleRotateCW = () => applyRotation(rotation + ROTATION_STEP);
  const handleResetRotation = () => applyRotation(0);
  const handleResetZoom = () => {
    viewRef.current = { zoom: 1, pan: { x: 0, y: 0 }, rotation: 0 };
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setRotation(0);
    setIsPanMode(false);
  };

  // Native non-passive touch & wheel listeners for smooth 2-finger pinch-to-zoom, twist-to-rotate & trackpad zoom
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const onViewportTouchStart = (e) => {
      if (isReplayingRef.current) return;
      if (e.touches.length === 2) {
        if (e.cancelable) e.preventDefault();
        if (isDrawingRef.current) {
          isDrawingRef.current = false;
          currentPath.current = [];
          redrawRef.current?.();
        }
        if (panDragRef.current.active) {
          panDragRef.current.active = false;
          setIsPanning(false);
        }

        const vpRect = viewport.getBoundingClientRect();
        viewportRectRef.current = vpRect;
        const [t1, t2] = [e.touches[0], e.touches[1]];
        const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY) || 1;
        const angle = Math.atan2(t2.clientY - t1.clientY, t2.clientX - t1.clientX) * (180 / Math.PI);
        const midX = (t1.clientX + t2.clientX) / 2 - (vpRect.left + vpRect.width / 2);
        const midY = (t1.clientY + t2.clientY) / 2 - (vpRect.top + vpRect.height / 2);

        const { zoom: curZ, pan: curP, rotation: curRot } = viewRef.current;
        const dx = (midX - curP.x) / curZ;
        const dy = (midY - curP.y) / curZ;
        const invRad = (-curRot * Math.PI) / 180;
        const canvasFocalX = dx * Math.cos(invRad) - dy * Math.sin(invRad);
        const canvasFocalY = dx * Math.sin(invRad) + dy * Math.cos(invRad);

        pinchRef.current = {
          active: true,
          initialDist: dist,
          initialAngle: angle,
          initialZoom: curZ,
          initialRotation: curRot,
          rotationEngaged: false,
          rotationOffset: 0,
          canvasFocalX,
          canvasFocalY
        };
        setIsGesturing(true);
      }
    };

    const onViewportTouchMove = (e) => {
      if (pinchRef.current.active && e.touches.length === 2) {
        if (e.cancelable) e.preventDefault();
        const vpRect = viewportRectRef.current || viewport.getBoundingClientRect();
        const [t1, t2] = [e.touches[0], e.touches[1]];
        const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY) || 1;
        const angle = Math.atan2(t2.clientY - t1.clientY, t2.clientX - t1.clientX) * (180 / Math.PI);
        const midX = (t1.clientX + t2.clientX) / 2 - (vpRect.left + vpRect.width / 2);
        const midY = (t1.clientY + t2.clientY) / 2 - (vpRect.top + vpRect.height / 2);

        const rawZoom = pinchRef.current.initialZoom * (dist / pinchRef.current.initialDist);
        const nextZoom = Math.round(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, rawZoom)) * 100) / 100;

        // Smooth twist-to-rotate with subtle deadzone to avoid wobble during pure pinch-zoom
        const rawAngleDelta = normalizeAngleDeg(angle - pinchRef.current.initialAngle);
        let nextRotation = pinchRef.current.initialRotation;
        if (!pinchRef.current.rotationEngaged && Math.abs(rawAngleDelta) >= 6) {
          pinchRef.current.rotationEngaged = true;
          pinchRef.current.rotationOffset = rawAngleDelta;
        }
        if (pinchRef.current.rotationEngaged) {
          const effectiveDelta = normalizeAngleDeg(rawAngleDelta - pinchRef.current.rotationOffset);
          nextRotation = snapCardinalAngle(pinchRef.current.initialRotation + effectiveDelta, 3.5);
        }

        // Keep the exact canvas knot under the fingers' midpoint anchored while zooming, rotating & panning
        const rad = (nextRotation * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        const { canvasFocalX: cx, canvasFocalY: cy } = pinchRef.current;
        const rotatedX = cx * cos - cy * sin;
        const rotatedY = cx * sin + cy * cos;
        const rawPan = {
          x: midX - nextZoom * rotatedX,
          y: midY - nextZoom * rotatedY
        };
        const nextPan = clampPan(rawPan, nextZoom, nextRotation);

        // Mutate DOM transform directly at 60–120fps (0 React re-renders during pinch/twist)
        viewRef.current = { zoom: nextZoom, pan: nextPan, rotation: nextRotation };
        applyDirectTransform(nextZoom, nextPan, nextRotation);
        return;
      }

      if ((isDrawingRef.current || panDragRef.current.active) && e.cancelable) {
        e.preventDefault();
      }
    };

    const onViewportTouchEnd = (e) => {
      if (pinchRef.current.active && e.touches.length < 2) {
        pinchRef.current.active = false;
        viewportRectRef.current = null;
        const { zoom: finalZ, pan: finalP, rotation: finalRot } = viewRef.current;
        setZoom(finalZ);
        setRotation(finalRot);
        setPan(finalP);
        if (finalZ <= 1 && finalRot === 0) setIsPanMode(false);
        setIsGesturing(false);
        if (e.touches.length > 0) {
          pinchCooldownRef.current = true;
        }
      }
      if (e.touches.length === 0) {
        pinchCooldownRef.current = false;
      }
    };

    const onViewportWheel = (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const vpRect = viewport.getBoundingClientRect();
        const cursorX = e.clientX - (vpRect.left + vpRect.width / 2);
        const cursorY = e.clientY - (vpRect.top + vpRect.height / 2);
        const { zoom: curZ, pan: curP, rotation: curRot } = viewRef.current;
        const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
        const nextZoom = Math.round(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, curZ * factor)) * 100) / 100;
        const scaleRatio = nextZoom / curZ;
        const rawPan = {
          x: cursorX - (cursorX - curP.x) * scaleRatio,
          y: cursorY - (cursorY - curP.y) * scaleRatio
        };
        const nextPan = clampPan(rawPan, nextZoom, curRot);
        viewRef.current = { ...viewRef.current, zoom: nextZoom, pan: nextPan };
        setZoom(nextZoom);
        setPan(nextPan);
        if (nextZoom <= 1 && curRot === 0) setIsPanMode(false);
      } else if (e.shiftKey) {
        e.preventDefault();
        const deltaDeg = e.deltaY > 0 ? 5 : -5;
        const nextRot = snapCardinalAngle(viewRef.current.rotation + deltaDeg, 2.5);
        const nextPan = clampPan(viewRef.current.pan, viewRef.current.zoom, nextRot);
        viewRef.current = { ...viewRef.current, rotation: nextRot, pan: nextPan };
        setRotation(nextRot);
        setPan(nextPan);
      }
    };

    viewport.addEventListener('touchstart', onViewportTouchStart, { passive: false });
    viewport.addEventListener('touchmove', onViewportTouchMove, { passive: false });
    viewport.addEventListener('touchend', onViewportTouchEnd, { passive: true });
    viewport.addEventListener('touchcancel', onViewportTouchEnd, { passive: true });
    viewport.addEventListener('wheel', onViewportWheel, { passive: false });

    return () => {
      viewport.removeEventListener('touchstart', onViewportTouchStart);
      viewport.removeEventListener('touchmove', onViewportTouchMove);
      viewport.removeEventListener('touchend', onViewportTouchEnd);
      viewport.removeEventListener('touchcancel', onViewportTouchEnd);
      viewport.removeEventListener('wheel', onViewportWheel);
    };
  }, [clampPan, applyDirectTransform]);

  const getPointerClientPos = (e) => {
    if (e.touches && e.touches.length > 0) {
      return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
    if (e.changedTouches && e.changedTouches.length > 0) {
      return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
    }
    return { x: e.clientX, y: e.clientY };
  };

  const startDraw = (e) => {
    if (isReplaying) return;
    if (isTimelineScrubbed) {
      exitPlaybackToLive();
      return;
    }
    if (pinchRef.current.active || pinchCooldownRef.current || (e.touches && e.touches.length >= 2)) {
      return;
    }

    // Pan mode when zoomed in or rotated
    if (isPanMode && (zoom > 1 || rotation !== 0)) {
      const pos = getPointerClientPos(e);
      panDragRef.current = {
        active: true,
        startX: pos.x,
        startY: pos.y,
        originX: viewRef.current.pan.x,
        originY: viewRef.current.pan.y
      };
      setIsPanning(true);
      return;
    }

    // Cache viewport bounding box once per stroke to avoid layout reflows during high-frequency onMove
    viewportRectRef.current = viewportRef.current?.getBoundingClientRect() || null;
    const coords = getCanvasCoords(e, true);
    if (!coords) return;
    const rounded = {
      x: Math.round(coords.x * 10) / 10,
      y: Math.round(coords.y * 10) / 10
    };
    setConfirmClear(prev => (prev ? false : prev));
    isDrawingRef.current = true;
    currentPath.current = [rounded];
    currentSeed.current = Math.floor(Math.random() * 2147483647) || 1337;

    const canvas = canvasRef.current;
    const ctx = getCanvasCtx();
    if (canvas && ctx) {
      drawStroke(
        ctx,
        {
          points: [rounded],
          color: activeColor,
          strokeWidth: brushWidth,
          symmetryType: activeSymmetryType,
          brushType: activeBrush,
          seed: currentSeed.current
        },
        canvas.width,
        canvas.height,
        activeBrush === 'paint' ? null : 0
      );
    }
  };

  const onMove = (e) => {
    if (pinchRef.current.active || pinchCooldownRef.current || (e.touches && e.touches.length >= 2)) {
      return;
    }

    if (panDragRef.current.active) {
      const pos = getPointerClientPos(e);
      const dx = pos.x - panDragRef.current.startX;
      const dy = pos.y - panDragRef.current.startY;
      const nextPan = clampPan(
        { x: panDragRef.current.originX + dx, y: panDragRef.current.originY + dy },
        viewRef.current.zoom,
        viewRef.current.rotation
      );
      viewRef.current = { ...viewRef.current, pan: nextPan };
      applyDirectTransform(viewRef.current.zoom, nextPan, viewRef.current.rotation);
      return;
    }

    if (!isDrawingRef.current) return;
    const coords = getCanvasCoords(e, true);
    if (!coords) return;

    const prevPoint = currentPath.current[currentPath.current.length - 1];
    // Thin out micro-jitter points (< 2.2px) to keep strokes fast, smooth, and compact
    if (prevPoint && Math.hypot(coords.x - prevPoint.x, coords.y - prevPoint.y) < 2.2) {
      return;
    }

    const rounded = {
      x: Math.round(coords.x * 10) / 10,
      y: Math.round(coords.y * 10) / 10
    };
    currentPath.current.push(rounded);
    const len = currentPath.current.length;
    const segIdx = len - 1;

    const canvas = canvasRef.current;
    const ctx = getCanvasCtx();
    if (canvas && ctx && prevPoint) {
      if (activeBrush === 'paint') {
        // O(1) incremental smooth segment rendering (never re-strokes entire path)
        const segPoints =
          len >= 3
            ? [
                {
                  x: (currentPath.current[len - 3].x + prevPoint.x) / 2,
                  y: (currentPath.current[len - 3].y + prevPoint.y) / 2
                },
                prevPoint,
                {
                  x: (prevPoint.x + rounded.x) / 2,
                  y: (prevPoint.y + rounded.y) / 2
                }
              ]
            : [prevPoint, { x: (prevPoint.x + rounded.x) / 2, y: (prevPoint.y + rounded.y) / 2 }];
        drawStroke(
          ctx,
          {
            points: segPoints,
            color: activeColor,
            strokeWidth: brushWidth,
            symmetryType: activeSymmetryType,
            brushType: 'paint',
            seed: currentSeed.current
          },
          canvas.width,
          canvas.height
        );
      } else {
        drawStroke(
          ctx,
          {
            points: [prevPoint, rounded],
            color: activeColor,
            strokeWidth: brushWidth,
            symmetryType: activeSymmetryType,
            brushType: activeBrush,
            seed: currentSeed.current
          },
          canvas.width,
          canvas.height,
          segIdx
        );
      }
    }
  };

  const stopDraw = () => {
    if (pinchRef.current.active) {
      return;
    }

    if (panDragRef.current.active) {
      panDragRef.current.active = false;
      setPan(viewRef.current.pan);
      setIsPanning(false);
      return;
    }

    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    viewportRectRef.current = null;

    if (currentPath.current && currentPath.current.length > 0) {
      // Complete final half-segment cap for incremental paint strokes
      if (activeBrush === 'paint' && currentPath.current.length >= 2) {
        const canvas = canvasRef.current;
        const ctx = getCanvasCtx();
        if (canvas && ctx) {
          const len = currentPath.current.length;
          const pPrev = currentPath.current[len - 2];
          const pLast = currentPath.current[len - 1];
          drawStroke(
            ctx,
            {
              points: [{ x: (pPrev.x + pLast.x) / 2, y: (pPrev.y + pLast.y) / 2 }, pLast],
              color: activeColor,
              strokeWidth: brushWidth,
              symmetryType: activeSymmetryType,
              brushType: 'paint',
              seed: currentSeed.current
            },
            canvas.width,
            canvas.height
          );
        }
      }

      const newAction = {
        points: [...currentPath.current],
        color: activeColor,
        strokeWidth: brushWidth,
        symmetryType: activeSymmetryType,
        brushType: activeBrush,
        seed: currentSeed.current
      };
      // Stroke is already rendered on canvas — skip expensive full-history redraw!
      skipNextRedrawRef.current = true;
      setDrawingHistory(prev => [...prev, newAction]);
      setRedoStack(prev => (prev.length === 0 ? prev : []));
    }
    currentPath.current = [];
  };

  const handleUndo = useCallback(() => {
    if (strokes.length === 0) return;
    setConfirmClear(false);
    const lastStroke = strokes[strokes.length - 1];
    setDrawingHistory(prev => (prev.length > 0 ? prev.slice(0, prev.length - 1) : []));
    setRedoStack(prev => [...prev, lastStroke]);
  }, [strokes, setDrawingHistory]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    setConfirmClear(false);
    const restoredStroke = redoStack[redoStack.length - 1];
    setRedoStack(prev => (prev.length > 0 ? prev.slice(0, prev.length - 1) : []));
    setDrawingHistory(prev => [...prev, restoredStroke]);
  }, [redoStack, setDrawingHistory]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (!(e.metaKey || e.ctrlKey)) return;

      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if ((key === 'z' && e.shiftKey) || key === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  const handleClear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
      return;
    }
    setDrawingHistory([]);
    setRedoStack([]);
    setConfirmClear(false);
  };

  const handleDownload = () => {
    if (isReplaying || playbackPos !== null) exitPlaybackToLive();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const slug = getGridSpecLabel().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const filename = `muggu-${slug}-${Date.now()}.png`;

    const triggerDownload = (href, revokeAfter) => {
      const link = document.createElement('a');
      link.download = filename;
      link.href = href;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      if (revokeAfter) {
        setTimeout(() => URL.revokeObjectURL(href), 1500);
      }
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2000);
    };

    if (canvas.toBlob) {
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          triggerDownload(url, true);
        } else {
          triggerDownload(canvas.toDataURL('image/png'), false);
        }
      }, 'image/png');
    } else {
      triggerDownload(canvas.toDataURL('image/png'), false);
    }
  };

  // Render a high-res 1000x1000 PNG with the circular Muggu logo, 'muggu' wordmark & scannable QR code
  const buildWatermarkedExport = useCallback(async () => {
    const sourceCanvas = canvasRef.current;
    if (!sourceCanvas) return null;

    if (!logoImageRef.current) {
      logoImageRef.current = await loadImageAsset(MUGGU_LOGO_SRC);
    }
    const logoImg = logoImageRef.current;
    const qrModules = createQrMatrix(getShareQrUrl());

    const exportSize = 1000;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = exportSize;
    outCanvas.height = exportSize;
    const ctx = outCanvas.getContext('2d');
    if (!ctx) return null;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(sourceCanvas, 0, 0, exportSize, exportSize);

    drawMugguQrWatermark(ctx, exportSize, logoImg, qrModules);

    const slug = getGridSpecLabel().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const baseFilename = `muggu-${slug}-${Date.now()}`;
    const filename = `${baseFilename}.png`;
    const dataUrl = outCanvas.toDataURL('image/png');

    const blob = await new Promise((resolve) => {
      if (outCanvas.toBlob) {
        outCanvas.toBlob((b) => resolve(b), 'image/png');
      } else {
        resolve(null);
      }
    });

    const webpBlob = await new Promise((resolve) => {
      if (outCanvas.toBlob) {
        outCanvas.toBlob((b) => resolve(b), 'image/webp', 0.92);
      } else {
        resolve(null);
      }
    });
    const webpDataUrl = webpBlob ? null : outCanvas.toDataURL('image/webp', 0.92);

    // Inline data URL of the Muggu logo for standalone watermarked SVG export
    let logoDataUrl = '';
    if (logoImg) {
      try {
        const logoCanvas = document.createElement('canvas');
        logoCanvas.width = 160;
        logoCanvas.height = 160;
        const lCtx = logoCanvas.getContext('2d');
        if (lCtx) {
          const nw = logoImg.naturalWidth || logoImg.width || 1;
          const nh = logoImg.naturalHeight || logoImg.height || 1;
          const srcSize = Math.min(nw, nh);
          const sx = (nw - srcSize) / 2;
          const sy = (nh - srcSize) / 2;
          lCtx.drawImage(logoImg, sx, sy, srcSize, srcSize, 0, 0, 160, 160);
          logoDataUrl = logoCanvas.toDataURL('image/png');
        }
      } catch {
        logoDataUrl = '';
      }
    }

    return { dataUrl, blob, webpBlob, webpDataUrl, filename, baseFilename, logoDataUrl };
  }, [getGridSpecLabel]);

  // Build crisp, print-ready pure vector SVG preserving drawn curves, symmetry transforms & optional QR watermark
  const buildVectorSvg = useCallback(({ includeWatermark = false, logoDataUrl = '' } = {}) => {
    const scale = 2; // 500x500 -> 1000x1000
    const parts = [];
    const fmt = (n) => Number(n.toFixed(2));
    const qrModules = includeWatermark ? createQrMatrix(getShareQrUrl()) : null;
    const hasQr = Boolean(qrModules && qrModules.size > 0);
    const wmBadgeW = hasQr ? 216 : 116;
    const wmBadgeH = hasQr ? 114 : 128;
    const wmBx = 1000 - 24 - wmBadgeW;
    const wmBy = 1000 - 24 - wmBadgeH;
    const wmBrandCx = hasQr ? wmBx + 53 : wmBx + wmBadgeW / 2;
    const wmLogoR = hasQr ? 25 : 27;
    const wmLogoCy = hasQr ? wmBy + 39 : wmBy + 43;

    parts.push(`<?xml version="1.0" encoding="UTF-8"?>`);
    parts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">`);
    if (includeWatermark) {
      parts.push(`<defs><clipPath id="muggu-wm-clip"><circle cx="${wmBrandCx}" cy="${wmLogoCy}" r="${wmLogoR}" /></clipPath></defs>`);
    }
    parts.push(`<rect width="1000" height="1000" fill="${activeFloor.bg}" />`);

    if (showDots) {
      const dots = getDots();
      const dotRadius = (dotCount >= 13 ? 2.6 : dotCount >= 9 ? 3.2 : 4) * scale;
      parts.push(`<g id="chukkalu-dots" fill="${activeFloor.dot}">`);
      dots.forEach(d => {
        parts.push(`<circle cx="${fmt(d.x * scale)}" cy="${fmt(d.y * scale)}" r="${fmt(dotRadius)}" />`);
      });
      parts.push(`</g>`);
    }

    const buildPathD = (pts) => {
      if (!pts || pts.length < 2) return '';
      let d = `M ${fmt(pts[0].x * scale)} ${fmt(pts[0].y * scale)}`;
      for (let i = 1; i < pts.length; i++) {
        const p1 = pts[i - 1];
        const p2 = pts[i];
        if (!p1 || !p2 || !Number.isFinite(p1.x) || !Number.isFinite(p2.x)) continue;
        const xc = ((p1.x + p2.x) / 2) * scale;
        const yc = ((p1.y + p2.y) / 2) * scale;
        d += ` Q ${fmt(p1.x * scale)} ${fmt(p1.y * scale)} ${fmt(xc)} ${fmt(yc)}`;
      }
      const last = pts[pts.length - 1];
      if (last && Number.isFinite(last.x)) {
        d += ` L ${fmt(last.x * scale)} ${fmt(last.y * scale)}`;
      }
      return d;
    };

    const symmetryTransformsFor = (symmetryType) => {
      if (symmetryType === 'mirror-v') {
        return ['', 'translate(1000 0) scale(-1 1)'];
      }
      if (symmetryType === 'kaleidoscope' || symmetryType === '4-way') {
        return [
          '',
          'translate(1000 0) scale(-1 1)',
          'rotate(90 500 500)',
          'translate(1000 0) scale(-1 1) rotate(90 500 500)',
          'rotate(180 500 500)',
          'translate(1000 0) scale(-1 1) rotate(180 500 500)',
          'rotate(270 500 500)',
          'translate(1000 0) scale(-1 1) rotate(270 500 500)'
        ];
      }
      return [''];
    };

    parts.push(`<g id="muggu-strokes">`);
    strokes.forEach((action) => {
      if (!action?.points || action.points.length === 0) return;
      const { points, color, strokeWidth = 4, symmetryType, brushType = 'muggu' } = action;
      const transforms = symmetryTransformsFor(symmetryType);
      const opacityAttr = brushType === 'chalk' ? ' stroke-opacity="0.88"' : '';

      if (points.length === 1) {
        const p = points[0];
        if (!Number.isFinite(p.x)) return;
        const cx = fmt(p.x * scale);
        const cy = fmt(p.y * scale);
        const r = fmt((Math.max(0.6, strokeWidth) / 2) * scale);
        parts.push(`<g fill="${color}">`);
        transforms.forEach(tf => {
          const tfAttr = tf ? ` transform="${tf}"` : '';
          parts.push(`<circle cx="${cx}" cy="${cy}" r="${r}"${tfAttr} />`);
        });
        parts.push(`</g>`);
        return;
      }

      const d = buildPathD(points);
      if (!d) return;
      const sw = fmt(Math.max(0.6, strokeWidth) * scale);
      parts.push(`<g fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${opacityAttr}>`);
      transforms.forEach(tf => {
        const tfAttr = tf ? ` transform="${tf}"` : '';
        parts.push(`<path d="${d}"${tfAttr} />`);
      });
      parts.push(`</g>`);
    });
    parts.push(`</g>`);

    if (includeWatermark) {
      const logoDrawSize = wmLogoR * 2;
      parts.push(`<g id="muggu-watermark">`);
      parts.push(`<rect x="${wmBx}" y="${wmBy}" width="${wmBadgeW}" height="${wmBadgeH}" rx="20" fill="rgba(5,5,7,0.80)" stroke="rgba(245,197,24,0.45)" stroke-width="1.8" />`);
      parts.push(`<circle cx="${wmBrandCx}" cy="${wmLogoCy}" r="${wmLogoR}" fill="#0c0c0e" />`);
      if (logoDataUrl) {
        parts.push(`<image href="${logoDataUrl}" x="${fmt(wmBrandCx - logoDrawSize / 2)}" y="${fmt(wmLogoCy - logoDrawSize / 2)}" width="${fmt(logoDrawSize)}" height="${fmt(logoDrawSize)}" clip-path="url(#muggu-wm-clip)" preserveAspectRatio="xMidYMid slice" />`);
      } else {
        parts.push(`<g stroke="#facc15" stroke-width="2.4" fill="none"><ellipse cx="${wmBrandCx}" cy="${wmLogoCy}" rx="15" ry="5.5" /><ellipse cx="${wmBrandCx}" cy="${wmLogoCy}" rx="15" ry="5.5" transform="rotate(45 ${wmBrandCx} ${wmLogoCy})" /><ellipse cx="${wmBrandCx}" cy="${wmLogoCy}" rx="15" ry="5.5" transform="rotate(90 ${wmBrandCx} ${wmLogoCy})" /><ellipse cx="${wmBrandCx}" cy="${wmLogoCy}" rx="15" ry="5.5" transform="rotate(135 ${wmBrandCx} ${wmLogoCy})" /></g>`);
      }
      parts.push(`<circle cx="${wmBrandCx}" cy="${wmLogoCy}" r="${wmLogoR}" fill="none" stroke="rgba(245,197,24,0.78)" stroke-width="2" />`);
      parts.push(`<text x="${wmBrandCx}" y="${hasQr ? wmBy + 87 : wmBy + 98}" text-anchor="middle" dominant-baseline="middle" fill="#facc15" font-family="'Playfair Display', Georgia, serif" font-weight="700" font-size="${hasQr ? 21 : 23}">muggu</text>`);
      if (hasQr) {
        const qrBoxX = wmBx + 116;
        const qrBoxY = wmBy + 14;
        const qrPath = buildQrSvgPath(qrModules, qrBoxX + 6, qrBoxY + 6, 74);
        parts.push(`<line x1="${wmBx + 105}" y1="${wmBy + 16}" x2="${wmBx + 105}" y2="${wmBy + wmBadgeH - 16}" stroke="rgba(255,255,255,0.14)" stroke-width="1.2" />`);
        parts.push(`<rect x="${qrBoxX}" y="${qrBoxY}" width="86" height="86" rx="10" fill="#ffffff" />`);
        if (qrPath) {
          parts.push(`<path d="${qrPath}" fill="#09090b" />`);
        }
      }
      parts.push(`</g>`);
    }

    parts.push(`</svg>`);
    return parts.join('');
  }, [activeFloor, showDots, getDots, dotCount, strokes]);

  const triggerFileDownload = useCallback((filename, blob, fallbackDataUrl = '') => {
    const link = document.createElement('a');
    link.download = filename;
    if (blob) {
      const url = URL.createObjectURL(blob);
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } else if (fallbackDataUrl) {
      link.href = fallbackDataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }, []);

  const cancelPlaybackVideoExport = useCallback(() => {
    const ctrl = videoExportControlRef.current;
    if (!ctrl) return;
    ctrl.cancelled = true;
    if (ctrl.rafId) {
      cancelAnimationFrame(ctrl.rafId);
      ctrl.rafId = null;
    }
    try {
      if (ctrl.recorder && ctrl.recorder.state !== 'inactive') {
        ctrl.recorder.stop();
      }
    } catch {
      // ignore stop errors
    }
    try {
      ctrl.stream?.getTracks().forEach(t => t.stop());
    } catch {
      // ignore track cleanup errors
    }
    videoExportControlRef.current = null;
    setIsExportingVideo(false);
    setVideoExportProgress(0);
  }, []);

  useEffect(() => {
    return () => {
      cancelPlaybackVideoExport();
    };
  }, [cancelPlaybackVideoExport]);

  // Record and download HD step-by-step construction playback video with Muggu logo & scannable QR watermark
  const handleDownloadPlaybackVideo = useCallback(async () => {
    if (isExportingVideo) {
      cancelPlaybackVideoExport();
      return;
    }

    const { dotList, dotSteps, strokeFlat, strokePointCount, totalSteps } = constructionTimeline;
    if (totalSteps === 0) return;

    const mimeChoice = pickSupportedVideoMime();
    const probeCanvas = document.createElement('canvas');
    if (!mimeChoice || typeof probeCanvas.captureStream !== 'function') {
      setShareStatus('Video recording is not supported in this browser — use Share → PNG or SVG.');
      return;
    }

    setIsExportingVideo(true);
    setVideoExportProgress(1);
    setVideoExported(false);
    setShareStatus('Recording watermarked playback with QR...');

    if (!logoImageRef.current) {
      logoImageRef.current = await loadImageAsset(MUGGU_LOGO_SRC);
    }
    const logoImg = logoImageRef.current;
    const qrModules = createQrMatrix(getShareQrUrl());

    const VIDEO_SIZE = 720;
    const SCALE = VIDEO_SIZE / 500;

    // Offscreen incremental art buffer (scaled cleanly from 500x500 design space)
    const artCanvas = document.createElement('canvas');
    artCanvas.width = VIDEO_SIZE;
    artCanvas.height = VIDEO_SIZE;
    const artCtx = artCanvas.getContext('2d');

    // Offscreen composite output frame buffer (art + glowing tip + progress hairline + Muggu/QR watermark)
    const frameCanvas = document.createElement('canvas');
    frameCanvas.width = VIDEO_SIZE;
    frameCanvas.height = VIDEO_SIZE;
    const frameCtx = frameCanvas.getContext('2d');

    // Pre-render Muggu + QR watermark badge ONCE for zero-overhead per-frame compositing
    const watermarkCanvas = document.createElement('canvas');
    watermarkCanvas.width = VIDEO_SIZE;
    watermarkCanvas.height = VIDEO_SIZE;
    const wmCtx = watermarkCanvas.getContext('2d');

    if (!artCtx || !frameCtx || !wmCtx) {
      setIsExportingVideo(false);
      setVideoExportProgress(0);
      return;
    }

    drawMugguQrWatermark(wmCtx, VIDEO_SIZE, logoImg, qrModules);

    // Paint initial clean floor background
    artCtx.fillStyle = activeFloor.bg;
    artCtx.fillRect(0, 0, VIDEO_SIZE, VIDEO_SIZE);

    const stream = frameCanvas.captureStream(30);
    const chunks = [];
    let recorder;
    try {
      const options = mimeChoice.mimeType
        ? { mimeType: mimeChoice.mimeType, videoBitsPerSecond: 4_500_000 }
        : { videoBitsPerSecond: 4_500_000 };
      recorder = new window.MediaRecorder(stream, options);
    } catch {
      try {
        recorder = new window.MediaRecorder(stream);
      } catch {
        stream.getTracks().forEach(t => t.stop());
        setIsExportingVideo(false);
        setVideoExportProgress(0);
        setShareStatus('Could not start video recorder on this device.');
        return;
      }
    }

    const ctrl = { cancelled: false, rafId: null, recorder, stream };
    videoExportControlRef.current = ctrl;

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        chunks.push(ev.data);
      }
    };

    const slug = getGridSpecLabel().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const filename = `muggu-playback-${slug}-${Date.now()}.${mimeChoice.ext}`;

    recorder.onstop = () => {
      try {
        stream.getTracks().forEach(t => t.stop());
      } catch {
        // ignore
      }
      if (videoExportControlRef.current === ctrl) {
        videoExportControlRef.current = null;
      }
      setIsExportingVideo(false);

      if (ctrl.cancelled || chunks.length === 0) {
        setVideoExportProgress(0);
        return;
      }

      const finalType = recorder.mimeType || mimeChoice.mimeType || 'video/webm';
      const blob = new Blob(chunks, { type: finalType });
      triggerFileDownload(filename, blob);
      setVideoExportProgress(100);
      setVideoExported(true);
      setShareStatus(`Watermarked playback video (${mimeChoice.ext.toUpperCase()} + QR) downloaded!`);
      setTimeout(() => {
        setVideoExported(false);
        setVideoExportProgress(0);
      }, 2400);
    };

    // Calibrated shareable pacing (respects chosen replaySpeed, clamped to crisp 3s–20s range)
    const speedFactor = Math.max(0.5, Math.min(4, replaySpeedRef.current || 1));
    const introMs = 300;
    const rawDotMs = dotSteps > 0 ? Math.min(2600, Math.max(850, dotSteps * 72)) : 0;
    const rawKnotMs = strokePointCount > 0 ? Math.min(9200, Math.max(2400, strokePointCount * 22)) : 0;
    const drawBudgetScale = Math.max(0.45, Math.min(2.2, 1 / speedFactor));
    const dotPhaseMs = rawDotMs * drawBudgetScale;
    const knotPhaseMs = rawKnotMs * drawBudgetScale;
    const drawTotalMs = Math.max(1200, dotPhaseMs + knotPhaseMs);
    const holdMs = 1600;
    const totalMs = introMs + drawTotalMs + holdMs;
    const dotRadius = dotCount >= 13 ? 2.6 : dotCount >= 9 ? 3.2 : 4;

    let renderedSteps = 0;
    let startTs = null;
    let lastProgressUiTs = 0;
    let activeTip = null;

    const composeFrame = (progressFrac, showTip) => {
      frameCtx.drawImage(artCanvas, 0, 0);

      // Subtle glowing active tip while drawing dots/knots
      if (showTip && activeTip) {
        const tx = activeTip.x * SCALE;
        const ty = activeTip.y * SCALE;
        frameCtx.save();
        frameCtx.beginPath();
        frameCtx.arc(tx, ty, (activeTip.kind === 'dot' ? dotRadius + 6 : 7.5) * SCALE, 0, Math.PI * 2);
        frameCtx.fillStyle = 'rgba(250, 204, 21, 0.18)';
        frameCtx.fill();
        frameCtx.strokeStyle = '#facc15';
        frameCtx.lineWidth = 1.6 * SCALE;
        frameCtx.stroke();

        frameCtx.beginPath();
        frameCtx.arc(tx, ty, (activeTip.kind === 'dot' ? dotRadius + 0.8 : 2.6) * SCALE, 0, Math.PI * 2);
        frameCtx.fillStyle = activeTip.color || '#facc15';
        frameCtx.fill();
        frameCtx.restore();
      }

      // Slim golden playback progress hairline along bottom edge
      frameCtx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      frameCtx.fillRect(0, VIDEO_SIZE - 4, VIDEO_SIZE, 4);
      frameCtx.fillStyle = '#f5c518';
      frameCtx.fillRect(0, VIDEO_SIZE - 4, Math.round(VIDEO_SIZE * Math.min(1, progressFrac)), 4);

      // Pre-rendered Muggu logo + scannable QR watermark badge
      frameCtx.drawImage(watermarkCanvas, 0, 0);
    };

    // Paint frame 0 before starting recorder
    composeFrame(0, false);
    recorder.start(250);

    const tick = (now) => {
      if (ctrl.cancelled) return;
      if (startTs === null) startTs = now;
      const elapsed = now - startTs;

      const drawElapsed = Math.max(0, elapsed - introMs);
      let targetSteps = 0;
      if (drawElapsed >= drawTotalMs) {
        targetSteps = totalSteps;
      } else if (drawElapsed > 0) {
        if (dotSteps > 0 && drawElapsed <= dotPhaseMs) {
          targetSteps = Math.max(1, Math.min(dotSteps, Math.ceil((drawElapsed / Math.max(1, dotPhaseMs)) * dotSteps)));
        } else if (strokePointCount > 0) {
          const frac = Math.min(1, (drawElapsed - dotPhaseMs) / Math.max(1, knotPhaseMs));
          targetSteps = Math.min(totalSteps, dotSteps + Math.max(1, Math.ceil(frac * strokePointCount)));
        } else {
          targetSteps = totalSteps;
        }
      }

      if (targetSteps > renderedSteps) {
        artCtx.save();
        artCtx.scale(SCALE, SCALE);
        while (renderedSteps < targetSteps) {
          const nextStep = renderedSteps + 1;
          if (nextStep <= dotSteps) {
            const d = dotList[nextStep - 1];
            artCtx.beginPath();
            artCtx.arc(d.x, d.y, dotRadius, 0, Math.PI * 2);
            artCtx.fillStyle = activeFloor.dot;
            artCtx.fill();
            activeTip = { x: d.x, y: d.y, kind: 'dot', color: '#facc15' };
          } else {
            const flatEntry = strokeFlat[nextStep - dotSteps - 1];
            if (flatEntry) {
              const { stroke, pointIndex } = flatEntry;
              const brushType = stroke.brushType || 'paint';
              const segPoints =
                pointIndex === 0
                  ? [stroke.points[0]]
                  : [stroke.points[pointIndex - 1], stroke.points[pointIndex]];
              if (brushType === 'paint') {
                drawStroke(artCtx, { ...stroke, points: segPoints }, 500, 500);
              } else {
                drawStroke(artCtx, { ...stroke, points: segPoints }, 500, 500, pointIndex);
              }
              const tipPt = stroke.points[pointIndex];
              if (tipPt) {
                activeTip = { x: tipPt.x, y: tipPt.y, kind: 'knot', color: stroke.color || '#facc15' };
              }
            }
          }
          renderedSteps = nextStep;
        }
        artCtx.restore();
      }

      const isHolding = drawElapsed >= drawTotalMs;
      const drawProgress = Math.min(1, drawElapsed / Math.max(1, drawTotalMs));
      composeFrame(drawProgress, !isHolding && renderedSteps > 0);

      if (now - lastProgressUiTs >= 90 || elapsed >= totalMs) {
        lastProgressUiTs = now;
        setVideoExportProgress(Math.min(99, Math.max(1, Math.round((elapsed / totalMs) * 100))));
      }

      if (elapsed < totalMs) {
        ctrl.rafId = requestAnimationFrame(tick);
      } else {
        ctrl.rafId = null;
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
      }
    };

    ctrl.rafId = requestAnimationFrame(tick);
  }, [
    isExportingVideo,
    cancelPlaybackVideoExport,
    constructionTimeline,
    getGridSpecLabel,
    activeFloor.bg,
    activeFloor.dot,
    dotCount,
    drawStroke,
    triggerFileDownload
  ]);

  const handleDownloadSvg = useCallback(() => {
    if (strokes.length === 0) return;
    if (isReplaying || playbackPos !== null) exitPlaybackToLive();
    const slug = getGridSpecLabel().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const svgString = buildVectorSvg({ includeWatermark: false });
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    triggerFileDownload(`muggu-${slug}-${Date.now()}.svg`, svgBlob);
    setSvgDownloaded(true);
    setTimeout(() => setSvgDownloaded(false), 2000);
  }, [strokes.length, isReplaying, playbackPos, exitPlaybackToLive, getGridSpecLabel, buildVectorSvg, triggerFileDownload]);

  const triggerWatermarkedDownload = useCallback((exportObj, format = 'png') => {
    if (!exportObj) return;
    if (format === 'webp') {
      const webpName = `${exportObj.baseFilename}.webp`;
      triggerFileDownload(webpName, exportObj.webpBlob, exportObj.webpDataUrl || exportObj.dataUrl);
      return;
    }
    if (format === 'svg') {
      const svgString = buildVectorSvg({ includeWatermark: true, logoDataUrl: exportObj.logoDataUrl });
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      triggerFileDownload(`${exportObj.baseFilename}.svg`, svgBlob);
      return;
    }
    triggerFileDownload(exportObj.filename, exportObj.blob, exportObj.dataUrl);
  }, [buildVectorSvg, triggerFileDownload]);

  const handleOpenShare = async () => {
    if (strokes.length === 0 || isGeneratingShare) return;
    if (isReplaying || playbackPos !== null) exitPlaybackToLive();
    setIsGeneratingShare(true);
    setShareStatus('');
    setShareCopied(false);
    setSaveMenuOpen(false);
    try {
      const result = await buildWatermarkedExport();
      if (result) {
        setShareExportData(result);
        setSharePreviewUrl(result.dataUrl);
        setShareModalOpen(true);
      }
    } finally {
      setIsGeneratingShare(false);
    }
  };

  const handleSaveFormat = (format) => {
    if (!shareExportData) return;
    triggerWatermarkedDownload(shareExportData, format);
    setSaveMenuOpen(false);
    setShareStatus(`Watermarked ${format.toUpperCase()} (+ QR) downloaded!`);
  };

  const handleCopyShareImage = async () => {
    if (!shareExportData?.blob) return;
    setSaveMenuOpen(false);
    try {
      if (navigator.clipboard && typeof window.ClipboardItem !== 'undefined') {
        await navigator.clipboard.write([
          new window.ClipboardItem({ 'image/png': shareExportData.blob })
        ]);
        setShareCopied(true);
        setShareStatus('Watermarked PNG copied to clipboard!');
        setTimeout(() => setShareCopied(false), 2000);
        return;
      }
    } catch {
      // Fallback to download
    }
    triggerWatermarkedDownload(shareExportData, 'png');
    setShareStatus('Clipboard unavailable — watermarked PNG downloaded instead.');
  };

  const handleSocialPreparePng = (platformName) => {
    if (shareExportData) {
      triggerWatermarkedDownload(shareExportData);
      setShareStatus(`Watermarked PNG saved — attach it in ${platformName}!`);
    }
  };

  const shareCaption = `Check out my ${getGridSpecLabel()} Muggu floor art created on muggu!`;
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${shareCaption} ${shareUrl}`)}`;
  const xShareHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareCaption)}&url=${encodeURIComponent(shareUrl)}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareCaption)}`;

  const persistDrafts = useCallback((nextDrafts) => {
    setSavedDrafts(nextDrafts);
    try {
      localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(nextDrafts));
    } catch {
      // Fallback if localStorage quota is tight: strip thumbnails and retry
      try {
        const compact = nextDrafts.map(d => ({ ...d, preview: '' }));
        localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(compact));
      } catch (e) {
        console.error('Failed to persist drafts to localStorage:', e);
      }
    }
  }, []);

  const handleSaveDraft = () => {
    if (strokes.length === 0) return;
    if (isReplaying || playbackPos !== null) exitPlaybackToLive();
    const newDraft = {
      id: `draft_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      savedAt: new Date().toISOString(),
      gridSpecLabel: getGridSpecLabel(),
      strokes: strokes.map(s => ({
        ...s,
        points: Array.isArray(s.points) ? s.points.map(p => ({ x: p.x, y: p.y })) : []
      })),
      gridPattern,
      dotCount,
      showDots,
      showFaintGrid,
      showGridOverlay,
      showSymmetryGuide,
      symmetryGuideAxis,
      floorId: activeFloor.id,
      activeColor,
      brushWidth,
      activeBrush,
      symmetryMode,
      kaleidoscopeMode,
      preview: createDraftThumbnail(canvasRef.current)
    };

    const nextDrafts = [newDraft, ...savedDrafts].slice(0, MAX_DRAFTS);
    persistDrafts(nextDrafts);
    setDraftSaved(true);
    setTimeout(() => setDraftSaved(false), 2000);
  };

  const handleResumeDraft = (draft) => {
    if (!draft || !Array.isArray(draft.strokes)) return;
    setConfirmClear(false);
    setDrawingHistory(draft.strokes);
    setRedoStack([]);
    if (draft.gridPattern === 'sandhu' || draft.gridPattern === 'ner') {
      setGridPattern(draft.gridPattern);
    }
    if (typeof draft.dotCount === 'number') {
      setDotCount(clampDots(draft.dotCount));
    }
    if (typeof draft.showDots === 'boolean') {
      setShowDots(draft.showDots);
    }
    if (typeof draft.showFaintGrid === 'boolean') {
      setShowFaintGrid(draft.showFaintGrid);
    }
    if (typeof draft.showGridOverlay === 'boolean') {
      setShowGridOverlay(draft.showGridOverlay);
    }
    if (typeof draft.showSymmetryGuide === 'boolean') {
      setShowSymmetryGuide(draft.showSymmetryGuide);
    }
    if (SYMMETRY_GUIDE_OPTIONS.some(opt => opt.id === draft.symmetryGuideAxis)) {
      setSymmetryGuideAxis(draft.symmetryGuideAxis);
    }
    if (draft.floorId) {
      const matchedFloor = FLOORS.find(f => f.id === draft.floorId);
      if (matchedFloor) setActiveFloor(matchedFloor);
    }
    if (typeof draft.activeColor === 'string') {
      setActiveColor(draft.activeColor);
    }
    if (typeof draft.brushWidth === 'number') {
      setBrushWidth(Math.max(0.5, Math.min(16, draft.brushWidth)));
    }
    if (BRUSH_PRESETS.some(b => b.id === draft.activeBrush)) {
      setActiveBrush(draft.activeBrush);
    }
    if (draft.symmetryMode === 'kaleidoscope' || draft.symmetryMode === 'mirror-v' || draft.symmetryMode === 'none') {
      setSymmetryMode(draft.symmetryMode);
    } else if (typeof draft.kaleidoscopeMode === 'boolean') {
      setSymmetryMode(draft.kaleidoscopeMode ? 'kaleidoscope' : 'none');
    }

    setResumedDraftId(draft.id);
    setTimeout(() => setResumedDraftId(null), 1800);
  };

  const handleDeleteDraft = (draftId) => {
    const nextDrafts = savedDrafts.filter(d => d.id !== draftId);
    persistDrafts(nextDrafts);
  };

  const handleSubmit = () => {
    if (isReplaying || playbackPos !== null) exitPlaybackToLive();
    const canvas = canvasRef.current;
    if (!canvas) return;
    onSubmitDrawing(canvas.toDataURL('image/png'), getGridSpecLabel());
  };

  const handleDotInputChange = (e) => {
    const parsed = parseInt(e.target.value, 10);
    if (!Number.isNaN(parsed)) {
      setDotCount(clampDots(parsed));
    }
  };

  const isLightFloor = activeFloor.id === 'vintage';
  const cornerGlassBase = isLightFloor
    ? 'bg-black/28 hover:bg-black/42 backdrop-blur-md'
    : 'bg-black/18 hover:bg-black/34 backdrop-blur-md';

  const getBrushLabel = (id) => {
    if (id === 'muggu') return t('brushMuggu');
    if (id === 'chalk') return t('brushChalk');
    if (id === 'paint') return t('brushPaint');
    return t('brushSand');
  };

  const getBrushSub = (id) => {
    if (id === 'muggu') return t('brushMugguSub');
    if (id === 'chalk') return t('brushChalkSub');
    if (id === 'paint') return t('brushPaintSub');
    return t('brushSandSub');
  };

  const getFloorName = (id) => {
    if (id === 'black') return t('floorBlack');
    if (id === 'terracotta') return t('floorTerracotta');
    if (id === 'vintage') return t('floorVintage');
    return t('floorGreen');
  };

  return (
    <div className="h-full min-h-0 flex flex-col justify-between gap-1.5">
      {/* Transparent Top Toolbar: Color Picker, Stroke Slider, Material Dropdown & Undo/Redo/Clear */}
      <div className="bg-transparent px-0.5 shrink-0">
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            {/* Selected Color Button + Translucent Slide-Out Palette & Custom Picker */}
            <div ref={colorTrayRef} className="relative flex items-center shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMaterialMenuOpen(false);
                  setAssistMenuOpen(false);
                  setActionsMenuOpen(false);
                  setColorTrayOpen(prev => !prev);
                }}
                aria-expanded={colorTrayOpen}
                aria-haspopup="true"
                aria-label="Toggle color palette"
                title="Choose drawing color"
                className={`w-[26px] h-[26px] rounded-full border-2 transition-transform active:scale-95 shrink-0 ${
                  colorTrayOpen
                    ? 'border-[#facc15] ring-2 ring-[#f5c518]/40 ring-offset-2 ring-offset-transparent scale-105'
                    : 'border-white/30 hover:border-[#facc15] ring-1 ring-[#f5c518]/25'
                }`}
                style={{ backgroundColor: activeColor }}
              />

              {/* Slide-Out Color Tray (frosted translucent glass) */}
              <div
                aria-hidden={!colorTrayOpen}
                className={`absolute left-full top-1/2 -translate-y-1/2 ml-1.5 z-30 overflow-hidden rounded-full border bg-black/45 backdrop-blur-xl shadow-lg shadow-black/40 transition-all duration-300 ease-out origin-left ${
                  colorTrayOpen
                    ? 'max-w-[235px] opacity-100 translate-x-0 border-white/20 pointer-events-auto'
                    : 'max-w-0 opacity-0 -translate-x-2 border-transparent pointer-events-none'
                }`}
              >
                <div className="flex items-center gap-1.5 px-2 py-1.5 w-max">
                  {PALETTES.map(p => {
                    const isSelected = activeColor.toLowerCase() === p.color.toLowerCase();
                    return (
                      <button
                        key={p.color}
                        type="button"
                        tabIndex={colorTrayOpen ? 0 : -1}
                        onClick={() => {
                          setActiveColor(p.color);
                          setColorTrayOpen(false);
                        }}
                        className={`w-6 h-6 rounded-full border border-white/25 transition-transform shrink-0 ${
                          isSelected
                            ? 'scale-110 ring-2 ring-[#f5c518] ring-offset-1 ring-offset-black/40'
                            : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: p.color }}
                        title={p.name}
                        aria-label={`Select ${p.name} color`}
                      />
                    );
                  })}

                  {/* Custom Color Picker */}
                  <label
                    className={`relative w-6 h-6 rounded-full border border-white/30 flex items-center justify-center cursor-pointer transition-transform overflow-hidden shrink-0 ${
                      !PALETTES.some(p => p.color.toLowerCase() === activeColor.toLowerCase())
                        ? 'scale-110 ring-2 ring-[#f5c518] ring-offset-1 ring-offset-black/40'
                        : 'bg-white/[0.08] hover:border-[#f5c518]/60'
                    }`}
                    style={
                      !PALETTES.some(p => p.color.toLowerCase() === activeColor.toLowerCase())
                        ? { backgroundColor: activeColor }
                        : undefined
                    }
                    title="Choose custom color"
                  >
                    <Palette
                      className={`w-3.5 h-3.5 pointer-events-none ${
                        !PALETTES.some(p => p.color.toLowerCase() === activeColor.toLowerCase())
                          ? 'text-black/75 drop-shadow-[0_0_2px_rgba(255,255,255,0.85)]'
                          : 'text-[#facc15]'
                      }`}
                    />
                    <input
                      type="color"
                      tabIndex={colorTrayOpen ? 0 : -1}
                      value={activeColor}
                      onChange={e => setActiveColor(e.target.value)}
                      className="sr-only"
                      aria-label="Choose custom drawing color"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Translucent Brush Stroke Thickness Slider */}
            <div
              className="flex items-center gap-1 bg-white/[0.04] backdrop-blur-md border border-white/[0.09] rounded-lg px-1.5 h-7 shrink-0"
              title={`${brushWidth}px`}
            >
              <div className="w-3.5 h-3.5 flex items-center justify-center shrink-0" aria-hidden="true">
                <span
                  className="rounded-full block transition-all"
                  style={{
                    width: `${Math.max(2, Math.min(12, brushWidth * 0.72 + 1.5))}px`,
                    height: `${Math.max(2, Math.min(12, brushWidth * 0.72 + 1.5))}px`,
                    backgroundColor: activeColor,
                    opacity: activeBrush === 'chalk' ? 0.72 : 1,
                    boxShadow:
                      activeBrush === 'muggu'
                        ? `0 0 4px ${activeColor}`
                        : activeBrush === 'sand'
                        ? `0 0 0 1px rgba(255,255,255,0.35)`
                        : 'none'
                  }}
                />
              </div>
              <input
                id="muggu-stroke-width"
                type="range"
                min={0.5}
                max={16}
                step={0.5}
                value={brushWidth}
                onChange={e => setBrushWidth(Number(e.target.value))}
                className="w-12 sm:w-14 h-1 bg-white/15 rounded-lg appearance-none cursor-pointer accent-[#f5c518]"
                aria-label="Brush stroke thickness"
              />
              <span className="text-[10px] font-bold text-[#facc15]/85 tabular-nums min-w-[20px] text-right shrink-0">
                {brushWidth}
              </span>
            </div>

            {/* Translucent Materials Dropdown (Muggu Powder default) */}
            <div ref={materialMenuRef} className="relative min-w-0 flex-1">
              {(() => {
                const currentMaterial = BRUSH_PRESETS.find(b => b.id === activeBrush) || BRUSH_PRESETS[0];
                return (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setColorTrayOpen(false);
                        setAssistMenuOpen(false);
                        setActionsMenuOpen(false);
                        setMaterialMenuOpen(prev => !prev);
                      }}
                      aria-expanded={materialMenuOpen}
                      aria-haspopup="listbox"
                      aria-label="Select drawing material"
                      title={currentMaterial.description}
                      className={`w-full flex items-center justify-between gap-1 px-2 h-7 rounded-lg border backdrop-blur-md text-[11px] font-semibold transition min-w-0 ${
                        materialMenuOpen
                          ? 'bg-[#f5c518]/15 border-[#f5c518]/45 text-[#facc15]'
                          : 'bg-white/[0.04] border-white/[0.09] text-zinc-200/90 hover:bg-white/[0.08] hover:border-white/20'
                      }`}
                    >
                      <span className="truncate">{getBrushLabel(currentMaterial.id)}</span>
                      <ChevronDown
                        className={`w-3 h-3 shrink-0 text-zinc-400 transition-transform duration-200 ${
                          materialMenuOpen ? 'rotate-180 text-[#facc15]' : ''
                        }`}
                      />
                    </button>

                    {materialMenuOpen && (
                      <div
                        role="listbox"
                        aria-label="Drawing materials"
                        className="absolute left-0 top-full mt-1.5 z-30 w-48 bg-black/55 backdrop-blur-xl border border-white/15 rounded-xl p-1 shadow-xl shadow-black/50 space-y-0.5"
                      >
                        {BRUSH_PRESETS.map(preset => {
                          const isSelected = activeBrush === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => {
                                setActiveBrush(preset.id);
                                setMaterialMenuOpen(false);
                              }}
                              className={`w-full text-left px-2.5 py-2 rounded-lg transition flex items-center justify-between gap-2 ${
                                isSelected
                                  ? 'bg-[#f5c518]/18 text-[#facc15]'
                                  : 'text-zinc-200 hover:bg-white/[0.08]'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-bold leading-tight truncate">{getBrushLabel(preset.id)}</div>
                                <div className={`text-[10px] leading-tight truncate ${isSelected ? 'text-[#facc15]/75' : 'text-zinc-400'}`}>
                                  {getBrushSub(preset.id)}
                                </div>
                              </div>
                              {isSelected && <Check className="w-3.5 h-3.5 text-[#facc15] shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={handleUndo}
              disabled={strokes.length === 0}
              className="p-1.5 rounded-lg bg-transparent text-zinc-300/85 disabled:opacity-25 hover:bg-white/[0.08] hover:text-zinc-100 transition"
              title="Undo (Ctrl+Z)"
              aria-label="Undo last stroke"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              className="p-1.5 rounded-lg bg-transparent text-zinc-300/85 disabled:opacity-25 hover:bg-white/[0.08] hover:text-zinc-100 transition"
              title="Redo (Ctrl+Shift+Z)"
              aria-label="Redo undone stroke"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={strokes.length === 0}
              className={`rounded-lg disabled:opacity-25 transition ${
                confirmClear
                  ? 'px-2 py-1 text-[10.5px] font-bold bg-red-500/25 border border-red-400/50 text-red-200 backdrop-blur-md whitespace-nowrap'
                  : 'p-1.5 bg-transparent text-zinc-400/85 hover:text-red-400 hover:bg-red-500/10'
              }`}
              title={confirmClear ? t('clearConfirm') : 'Clear'}
              aria-label="Clear canvas"
            >
              {confirmClear ? t('clearConfirm') : <Trash2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* CENTER-STAGED CANVAS — Auto-fits remaining viewport height so Enter Contest never scrolls below fold */}
      <div
        className="flex-1 min-h-0 w-full flex items-center justify-center"
        style={{ containerType: 'size' }}
      >
        <div
          className="relative"
          style={{ width: 'min(100cqw, 100cqh)', height: 'min(100cqw, 100cqh)' }}
        >
          {/* Clipped Square Canvas Viewport */}
          <div
            ref={viewportRef}
            className="relative w-full h-full rounded-2xl overflow-hidden bg-black border border-[#f5c518]/30 shadow-[0_14px_40px_rgba(0,0,0,0.8)] touch-none"
          >
            <div
              ref={transformContainerRef}
              className="relative w-full h-full origin-center will-change-transform"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom}) rotate(${rotation}deg)`,
                transition: isPanning || isGesturing ? 'none' : 'transform 120ms ease-out'
              }}
            >
              <canvas
                ref={canvasRef}
                width={500}
                height={500}
                onMouseDown={startDraw}
                onMouseMove={onMove}
                onMouseUp={stopDraw}
                onMouseLeave={stopDraw}
                onTouchStart={startDraw}
                onTouchMove={onMove}
                onTouchEnd={stopDraw}
                onTouchCancel={stopDraw}
                className={`w-full h-full block touch-none select-none ${
                  isPanMode && (zoom > 1 || rotation !== 0)
                    ? isPanning
                      ? 'cursor-grabbing'
                      : 'cursor-grab'
                    : 'cursor-crosshair'
                }`}
              />

              <CanvasGuideOverlay
                showFaintGrid={showFaintGrid}
                showGridOverlay={showGridOverlay}
                mirrorMode={mirrorMode}
                kaleidoscopeMode={kaleidoscopeMode}
                showSymmetryGuide={showSymmetryGuide}
                showVerticalGuide={showVerticalGuide}
                showHorizontalGuide={showHorizontalGuide}
                showDiagonalGuide={showDiagonalGuide}
                activePlaybackTip={activePlaybackTip}
                gridGeometry={gridGeometry}
                activeFloor={activeFloor}
                dotCount={dotCount}
              />
            </div>

            {isPanMode && (zoom > 1 || rotation !== 0) && !isReplaying && !isTimelineScrubbed && !assistMenuOpen && guideTourStep === null && (
              <div className="absolute top-12 left-2.5 pointer-events-none px-2.5 py-1 rounded-full bg-black/30 border border-white/15 text-[10px] font-semibold text-[#facc15] backdrop-blur-md whitespace-nowrap">
                {t('panHint')}
              </div>
            )}

            {/* Translucent Live Pinch-Zoom & Rotation Gesture HUD */}
            {isGesturing && !isReplaying && (
              <div
                ref={gestureHudRef}
                className="absolute bottom-2.5 left-2.5 z-10 pointer-events-none px-2.5 py-1 rounded-full bg-black/35 border border-white/15 text-[10.5px] font-bold text-[#facc15] tabular-nums backdrop-blur-md"
              >
                {Math.round(zoom * 100)}% · {Math.round(rotation)}°
              </div>
            )}

            {/* Step Playback Progress Hairline along bottom edge of canvas */}
            {(isReplaying || isTimelineScrubbed) && (
              <div className="absolute bottom-0 inset-x-0 h-1 bg-black/30 pointer-events-none z-10">
                <div
                  ref={replayProgressBarRef}
                  className="h-full bg-[#f5c518]/90 transition-[width] duration-75"
                  style={{ width: `${isReplaying ? replayProgress : timelinePercent}%` }}
                />
              </div>
            )}
          </div>

          {/* Translucent Symmetry & Guides Icon Button (Top-Left of Canvas) */}
          <div
            ref={assistMenuRef}
            onMouseDown={e => e.stopPropagation()}
            onTouchStart={e => e.stopPropagation()}
            className={`absolute top-2.5 left-2.5 ${guideTourStep !== null ? 'z-30' : 'z-20'}`}
          >
            {(() => {
              const activeCount =
                (kaleidoscopeMode || mirrorMode ? 1 : 0) +
                (showFaintGrid ? 1 : 0) +
                (showGridOverlay ? 1 : 0) +
                (showSymmetryGuide ? 1 : 0);
              const shouldHintFlash = !guidesLearned && !assistMenuOpen && guideTourStep === null && !guidesJustTucked;
              const tourGlassBg = activeFloor.id === 'vintage' ? 'bg-black/68' : 'bg-black/48';
              return (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setColorTrayOpen(false);
                      setMaterialMenuOpen(false);
                      setActionsMenuOpen(false);
                      if (guideTourStep !== null) {
                        dismissGuideTour(true);
                        return;
                      }
                      if (assistMenuOpen && !isGuidesSlidingUp) {
                        slideUpGuidesMenu(false);
                      } else {
                        openGuidesMenu(null);
                        if (!guidesLearned) {
                          guidesOpenCountRef.current += 1;
                          if (guidesOpenCountRef.current >= 2) {
                            markGuidesLearned();
                          }
                        }
                      }
                    }}
                    aria-expanded={assistMenuOpen && !isGuidesSlidingUp}
                    aria-haspopup="true"
                    aria-label="Symmetry and guide controls"
                    title={`${t('kaleido')}, ${t('mirror')}, ${t('grid')}, ${t('knots')}`}
                    className={`w-8 h-8 rounded-full flex items-center justify-center border transition active:scale-95 ${cornerGlassBase} ${
                      guidesJustTucked
                        ? 'border-[#facc15] text-[#facc15] guides-tuck-pulse'
                        : shouldHintFlash
                        ? 'guides-subtle-flash'
                        : assistMenuOpen || activeCount > 0
                        ? 'border-[#f5c518]/40 text-[#facc15]/90'
                        : 'border-white/20 text-white/80'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]" />
                  </button>

                  {assistMenuOpen && (
                    <div
                      className={`absolute left-0 top-full mt-1.5 z-30 w-56 flex flex-col gap-2 ${
                        isGuidesSlidingUp ? 'guides-slide-up' : 'guides-drop-down'
                      }`}
                    >
                      <div
                        role="dialog"
                        aria-label={t('symmetryGuide')}
                        className="w-full bg-black/55 backdrop-blur-xl border border-white/15 rounded-2xl p-2 shadow-xl shadow-black/45 space-y-2"
                      >
                        {/* Kaleidoscope & Mirror */}
                        <div className="grid grid-cols-2 gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              pauseAutoTour();
                              markGuidesLearned();
                              setSymmetryMode(prev => (prev === 'kaleidoscope' ? 'none' : 'kaleidoscope'));
                            }}
                            aria-pressed={kaleidoscopeMode}
                            className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border text-[10.5px] font-bold transition active:scale-[0.97] ${
                              guideTourStep === 1
                                ? 'relative z-10 bg-[#f5c518]/24 border-[#facc15] text-[#facc15] tour-spotlight-ring'
                                : kaleidoscopeMode
                                ? 'bg-[#f5c518]/18 border-[#f5c518]/45 text-[#facc15]'
                                : 'bg-white/[0.06] border-white/10 text-zinc-200 hover:bg-white/[0.12]'
                            } ${guideTourStep === 2 ? 'opacity-45' : ''}`}
                          >
                            <Sparkles className={`w-3 h-3 shrink-0 ${kaleidoscopeMode || guideTourStep === 1 ? 'text-[#facc15]' : 'text-zinc-400'}`} />
                            <span className="truncate">{t('kaleido')}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              pauseAutoTour();
                              markGuidesLearned();
                              setSymmetryMode(prev => (prev === 'mirror-v' ? 'none' : 'mirror-v'));
                            }}
                            aria-pressed={mirrorMode}
                            className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border text-[10.5px] font-bold transition active:scale-[0.97] ${
                              mirrorMode
                                ? 'bg-[#f5c518]/18 border-[#f5c518]/45 text-[#facc15]'
                                : 'bg-white/[0.06] border-white/10 text-zinc-200 hover:bg-white/[0.12]'
                            } ${guideTourStep === 1 || guideTourStep === 2 ? 'opacity-45' : ''}`}
                          >
                            <FlipHorizontal2 className={`w-3 h-3 shrink-0 ${mirrorMode ? 'text-[#facc15]' : 'text-zinc-400'}`} />
                            <span className="truncate">{t('mirror')}</span>
                          </button>
                        </div>

                        {/* Faint Grid & Knots Overlays */}
                        <div className={`grid grid-cols-2 gap-1 transition-opacity ${guideTourStep === 1 || guideTourStep === 2 ? 'opacity-45' : ''}`}>
                          <button
                            type="button"
                            onClick={() => {
                              pauseAutoTour();
                              markGuidesLearned();
                              setShowFaintGrid(prev => !prev);
                            }}
                            aria-pressed={showFaintGrid}
                            className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border text-[10.5px] font-bold transition active:scale-[0.97] ${
                              showFaintGrid
                                ? 'bg-[#f5c518]/18 border-[#f5c518]/45 text-[#facc15]'
                                : 'bg-white/[0.06] border-white/10 text-zinc-200 hover:bg-white/[0.12]'
                            }`}
                          >
                            <Grid3x3 className={`w-3 h-3 shrink-0 ${showFaintGrid ? 'text-[#facc15]' : 'text-zinc-400'}`} />
                            <span className="truncate">{t('grid')}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              pauseAutoTour();
                              markGuidesLearned();
                              setShowGridOverlay(prev => !prev);
                            }}
                            aria-pressed={showGridOverlay}
                            className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border text-[10.5px] font-bold transition active:scale-[0.97] ${
                              showGridOverlay
                                ? 'bg-[#f5c518]/18 border-[#f5c518]/45 text-[#facc15]'
                                : 'bg-white/[0.06] border-white/10 text-zinc-200 hover:bg-white/[0.12]'
                            }`}
                          >
                            <svg
                              viewBox="0 0 14 14"
                              className={`w-3 h-3 shrink-0 ${showGridOverlay ? 'text-[#facc15]' : 'text-zinc-400'}`}
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.4"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <polygon points="7,1.5 12.5,7 7,12.5 1.5,7" />
                              <circle cx="7" cy="7" r="1.4" fill="currentColor" stroke="none" />
                            </svg>
                            <span className="truncate">{t('knots')}</span>
                          </button>
                        </div>

                        {/* Symmetry Guide Axis Selector */}
                        <div
                          className={`pt-1.5 border-t border-white/10 space-y-1 transition-all ${
                            guideTourStep === 2
                              ? 'relative z-10 rounded-xl bg-[#f5c518]/12 border border-[#facc15]/60 p-1.5 -mx-0.5 tour-spotlight-ring'
                              : guideTourStep === 1
                              ? 'opacity-45'
                              : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 px-0.5">
                            <span
                              className={`text-[10px] font-semibold ${
                                guideTourStep === 2 ? 'text-[#facc15]' : 'text-zinc-300/80'
                              }`}
                            >
                              {t('symmetryGuide')}
                            </span>
                            {guideTourStep === null && (
                              <button
                                type="button"
                                onClick={() => {
                                  pauseAutoTour();
                                  setGuideTourStep(1);
                                }}
                                title={t('tourReplayLabel')}
                                aria-label={t('tourReplayLabel')}
                                className="p-0.5 rounded text-zinc-400 hover:text-[#facc15] transition"
                              >
                                <HelpCircle className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                          <div className="grid grid-cols-5 gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                pauseAutoTour();
                                markGuidesLearned();
                                setShowSymmetryGuide(false);
                              }}
                              aria-pressed={!showSymmetryGuide}
                              className={`py-1 rounded-md border text-[9.5px] font-bold transition truncate px-0.5 ${
                                !showSymmetryGuide
                                  ? 'bg-[#f5c518]/18 border-[#f5c518]/45 text-[#facc15]'
                                  : 'bg-white/[0.06] border-white/10 text-zinc-300 hover:bg-white/[0.12]'
                              }`}
                            >
                              {t('off')}
                            </button>
                            {SYMMETRY_GUIDE_OPTIONS.map(opt => {
                              const isSelected = showSymmetryGuide && symmetryGuideAxis === opt.id;
                              const shortLabel =
                                opt.id === 'vertical'
                                  ? t('vert')
                                  : opt.id === 'horizontal'
                                  ? t('horiz')
                                  : opt.id === 'diagonal'
                                  ? t('diag')
                                  : t('all');
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => {
                                    pauseAutoTour();
                                    markGuidesLearned();
                                    setSymmetryGuideAxis(opt.id);
                                    setShowSymmetryGuide(true);
                                  }}
                                  aria-pressed={isSelected}
                                  title={opt.description}
                                  className={`py-1 rounded-md border text-[9.5px] font-bold transition truncate px-0.5 ${
                                    isSelected
                                      ? 'bg-[#f5c518]/18 border-[#f5c518]/45 text-[#facc15]'
                                      : 'bg-white/[0.06] border-white/10 text-zinc-300 hover:bg-white/[0.12]'
                                  }`}
                                >
                                  {shortLabel}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Transparent Non-Blocking Interactive Tooltip directly below dropped-down Guides menu */}
                      {(guideTourStep === 1 || guideTourStep === 2) && !isGuidesSlidingUp && (
                        <div
                          key={guideTourStep}
                          role="dialog"
                          aria-live="polite"
                          aria-label={guideTourStep === 1 ? t('tourStep1Title') : t('tourStep2Title')}
                          className={`relative w-full ${tourGlassBg} backdrop-blur-xl border border-[#f5c518]/40 rounded-2xl p-2.5 shadow-xl shadow-black/45 tour-tooltip-enter`}
                        >
                          {/* Translucent upward pointer caret aimed at Kaleidoscope (left) or Symmetry Guide (center) */}
                          <div
                            aria-hidden="true"
                            className={`absolute -top-[5px] w-2.5 h-2.5 rotate-45 ${tourGlassBg} border-l border-t border-[#f5c518]/40 transition-all duration-200 ${
                              guideTourStep === 1 ? 'left-[48px]' : 'left-1/2 -translate-x-1/2'
                            }`}
                          />

                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="text-[10px] font-semibold text-[#facc15]/90 tabular-nums">
                              {guideTourStep === 1 ? '1 / 2' : '2 / 2'}
                            </span>
                            <button
                              type="button"
                              onClick={() => dismissGuideTour(true)}
                              aria-label={t('tourSkip')}
                              className="p-0.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-white/10 transition"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="text-[11.5px] font-bold text-zinc-50 leading-snug">
                            {guideTourStep === 1 ? t('tourStep1Title') : t('tourStep2Title')}
                          </div>
                          <p className="text-[10.5px] text-zinc-200/90 leading-relaxed mt-0.5">
                            {guideTourStep === 1 ? t('tourStep1Body') : t('tourStep2Body')}
                          </p>

                          <div className="flex items-center justify-between gap-2 mt-2 pt-1.5 border-t border-white/10">
                            {guideTourStep === 1 ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => dismissGuideTour(true)}
                                  className="text-[10.5px] font-medium text-zinc-300/80 hover:text-zinc-100 transition px-1 py-0.5 whitespace-nowrap"
                                >
                                  {t('tourSkip')}
                                </button>
                                <button
                                  type="button"
                                  onClick={advanceGuideTour}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f5c518]/22 hover:bg-[#f5c518]/32 border border-[#f5c518]/50 text-[#facc15] text-[10.5px] font-bold transition active:scale-[0.97] whitespace-nowrap"
                                >
                                  <span>{t('tourNext')}</span>
                                  <ArrowRight className="w-3 h-3 shrink-0" />
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    pauseAutoTour();
                                    setGuideTourStep(1);
                                  }}
                                  className="text-[10.5px] font-medium text-zinc-300/80 hover:text-zinc-100 transition px-1 py-0.5 whitespace-nowrap"
                                >
                                  {t('tourBack')}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => dismissGuideTour(true)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f5c518]/24 hover:bg-[#f5c518]/34 border border-[#f5c518]/55 text-[#facc15] text-[10.5px] font-bold transition active:scale-[0.97] whitespace-nowrap"
                                >
                                  <Check className="w-3 h-3 shrink-0" />
                                  <span>{t('tourDone')}</span>
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              );
            })()}
          </div>

          {/* Translucent Share, Export & Drafts Icon Button (Top-Right of Canvas) */}
          <div
            ref={actionsMenuRef}
            onMouseDown={e => e.stopPropagation()}
            onTouchStart={e => e.stopPropagation()}
            className="absolute top-2.5 right-2.5 z-20"
          >
            <button
              type="button"
              onClick={() => {
                setColorTrayOpen(false);
                setMaterialMenuOpen(false);
                setAssistMenuOpen(false);
                if (guideTourStep !== null) {
                  dismissGuideTour(false);
                }
                setActionsMenuOpen(prev => !prev);
              }}
              aria-expanded={actionsMenuOpen}
              aria-haspopup="true"
              aria-label={t('shareWatermark')}
              title={t('shareWatermark')}
              className={`w-8 h-8 rounded-full flex items-center justify-center border transition active:scale-95 ${cornerGlassBase} ${
                actionsMenuOpen || strokes.length > 0
                  ? 'border-[#f5c518]/40 text-[#facc15]/90'
                  : 'border-white/20 text-white/80'
              }`}
            >
              <Share2 className="w-4 h-4 shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]" />
            </button>

            {actionsMenuOpen && (
              <div
                role="dialog"
                aria-label={t('shareWatermark')}
                className="absolute right-0 top-full mt-1.5 z-30 w-60 bg-black/55 backdrop-blur-xl border border-white/15 rounded-2xl p-2 shadow-xl shadow-black/45 space-y-2"
              >
                {/* Share Card + Watermarked Playback Video + Clean Print Exports */}
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActionsMenuOpen(false);
                      handleOpenShare();
                    }}
                    disabled={strokes.length === 0 || isGeneratingShare}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-[#f5c518]/30 text-[#facc15] text-[10.5px] font-bold disabled:opacity-35 transition"
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <Share2 className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{isGeneratingShare ? t('preparing') : t('shareWatermark')}</span>
                    </span>
                    <span className="text-[9px] text-zinc-300/75 font-semibold shrink-0">QR</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadPlaybackVideo}
                    disabled={constructionTimeline.totalSteps === 0}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-[10.5px] font-bold disabled:opacity-35 transition ${
                      isExportingVideo
                        ? 'bg-[#f5c518]/18 border-[#f5c518]/45 text-[#facc15]'
                        : videoExported
                        ? 'bg-emerald-500/18 border-emerald-400/40 text-emerald-300'
                        : 'bg-white/[0.06] hover:bg-white/[0.12] border-white/10 text-zinc-100'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      {videoExported ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <Video className="w-3.5 h-3.5 text-[#facc15] shrink-0" />
                      )}
                      <span className="truncate">
                        {isExportingVideo
                          ? `${t('recording')} ${videoExportProgress}%`
                          : videoExported
                          ? t('playbackSaved')
                          : t('playbackVideo')}
                      </span>
                    </span>
                    <span className="text-[9px] text-zinc-300/75 font-semibold tabular-nums shrink-0">
                      {isExportingVideo ? t('cancel') : 'QR'}
                    </span>
                  </button>

                  <div className="grid grid-cols-2 gap-1">
                    <button
                      type="button"
                      onClick={handleDownloadSvg}
                      disabled={strokes.length === 0}
                      className={`px-2 py-1.5 rounded-lg border text-[10.5px] font-bold transition flex items-center justify-center gap-1 disabled:opacity-35 ${
                        svgDownloaded
                          ? 'bg-emerald-500/18 border-emerald-400/40 text-emerald-300'
                          : 'bg-white/[0.06] hover:bg-white/[0.12] border-white/10 text-zinc-100'
                      }`}
                    >
                      {svgDownloaded ? (
                        <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                      ) : (
                        <Download className="w-3 h-3 text-[#facc15] shrink-0" />
                      )}
                      <span className="truncate">{svgDownloaded ? t('saved') : t('printSvg')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownload}
                      disabled={strokes.length === 0}
                      className={`px-2 py-1.5 rounded-lg border text-[10.5px] font-bold transition flex items-center justify-center gap-1 disabled:opacity-35 ${
                        downloaded
                          ? 'bg-emerald-500/18 border-emerald-400/40 text-emerald-300'
                          : 'bg-white/[0.06] hover:bg-white/[0.12] border-white/10 text-zinc-100'
                      }`}
                    >
                      {downloaded ? (
                        <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                      ) : (
                        <Download className="w-3 h-3 text-zinc-300 shrink-0" />
                      )}
                      <span className="truncate">{downloaded ? t('saved') : 'PNG'}</span>
                    </button>
                  </div>
                </div>

                {/* Save Draft + Consolidated Saved Drafts List */}
                <div className="pt-1.5 border-t border-white/10 space-y-1.5">
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    disabled={strokes.length === 0}
                    className={`w-full px-2.5 py-1.5 rounded-lg border text-[10.5px] font-bold transition flex items-center justify-between gap-1.5 disabled:opacity-35 ${
                      draftSaved
                        ? 'bg-emerald-500/18 border-emerald-400/40 text-emerald-300'
                        : 'bg-white/[0.06] hover:bg-white/[0.12] border-white/10 text-zinc-100'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      {draftSaved ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <Save className="w-3.5 h-3.5 text-[#facc15] shrink-0" />
                      )}
                      <span className="truncate">{draftSaved ? t('draftSaved') : t('saveDraft')}</span>
                    </span>
                    <span className="text-[9.5px] text-zinc-300/75 font-semibold tabular-nums shrink-0">
                      {savedDrafts.length}/{MAX_DRAFTS}
                    </span>
                  </button>

                  {savedDrafts.length > 0 && (
                    <div className="max-h-36 overflow-y-auto space-y-1 pr-0.5">
                      {savedDrafts.map(draft => {
                        const isJustResumed = resumedDraftId === draft.id;
                        return (
                          <div
                            key={draft.id}
                            className="flex items-center gap-1.5 p-1 rounded-lg bg-white/[0.05] border border-white/10"
                          >
                            <div className="w-7 h-7 rounded-md overflow-hidden bg-black/40 border border-white/10 shrink-0 flex items-center justify-center">
                              {draft.preview ? (
                                <img
                                  src={draft.preview}
                                  alt={draft.gridSpecLabel || 'Muggu draft'}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Grid3x3 className="w-3 h-3 text-zinc-500" />
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="text-[10px] font-bold text-zinc-100 truncate">
                                {draft.gridSpecLabel || 'Muggu Draft'}
                              </div>
                              <div className="text-[8.5px] text-zinc-300/75 truncate tabular-nums">
                                {draft.strokes?.length || 0}s · {formatDraftTime(draft.savedAt)}
                              </div>
                            </div>

                            <div className="flex items-center gap-0.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  handleResumeDraft(draft);
                                  setActionsMenuOpen(false);
                                }}
                                className={`px-1.5 py-1 rounded-md text-[9.5px] font-bold transition whitespace-nowrap ${
                                  isJustResumed
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                                    : 'bg-[#f5c518]/15 hover:bg-[#f5c518]/25 text-[#facc15] border border-[#f5c518]/35'
                                }`}
                              >
                                {isJustResumed ? t('loaded') : t('load')}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteDraft(draft.id)}
                                className="p-1 rounded-md text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition"
                                title="Delete draft"
                                aria-label="Delete saved draft"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compact Transparent Bottom Stack (Always in Viewport — Zero Scroll Required for Enter Contest) */}
      <div className="shrink-0 space-y-1.5 px-0.5">
        {/* Canvas Footer: Grid Spec, Rotation & Zoom */}
        <div className="flex items-center justify-between gap-1.5">
          <div className="text-[10.5px] font-medium text-zinc-300/75 tabular-nums truncate min-w-0">
            {getGridSpecLabel()} · {totalDotCount} {t('dots')}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {(zoom > 1 || rotation !== 0) && (
              <button
                type="button"
                onClick={() => setIsPanMode(prev => !prev)}
                aria-pressed={isPanMode}
                className={`p-1 rounded-lg border backdrop-blur-md transition ${
                  isPanMode
                    ? 'bg-[#f5c518]/20 border-[#f5c518]/50 text-[#facc15]'
                    : 'bg-white/[0.04] border-white/[0.09] text-zinc-300/85 hover:bg-white/[0.09]'
                }`}
                title={isPanMode ? 'Switch back to drawing' : 'Pan zoomed canvas'}
                aria-label={isPanMode ? 'Switch back to drawing' : 'Pan zoomed canvas'}
              >
                <Hand className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Rotation Controls */}
            <div className="flex items-center bg-white/[0.04] backdrop-blur-md border border-white/[0.09] rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={handleRotateCCW}
                className="p-1 text-zinc-300/85 hover:bg-white/[0.09] transition"
                title="-15°"
                aria-label="Rotate canvas counter-clockwise"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={handleResetRotation}
                disabled={rotation === 0}
                className="px-1.5 py-0.5 text-[10px] font-bold text-[#facc15]/85 tabular-nums hover:bg-white/[0.09] disabled:opacity-65 transition min-w-[28px] text-center"
                title="0°"
                aria-label="Reset canvas rotation to 0 degrees"
              >
                {Math.round(rotation)}°
              </button>
              <button
                type="button"
                onClick={handleRotateCW}
                className="p-1 text-zinc-300/85 hover:bg-white/[0.09] transition"
                title="+15°"
                aria-label="Rotate canvas clockwise"
              >
                <RotateCw className="w-3 h-3" />
              </button>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center bg-white/[0.04] backdrop-blur-md border border-white/[0.09] rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoom <= MIN_ZOOM}
                className="p-1 text-zinc-300/85 hover:bg-white/[0.09] disabled:opacity-25 transition"
                aria-label="Zoom out canvas"
              >
                <ZoomOut className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={handleResetZoom}
                disabled={zoom === 1 && pan.x === 0 && pan.y === 0 && rotation === 0}
                className="px-1.5 py-0.5 text-[10px] font-bold text-[#facc15]/85 tabular-nums hover:bg-white/[0.09] disabled:opacity-70 transition min-w-[34px] text-center"
                aria-label="Reset canvas zoom and rotation"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoom >= MAX_ZOOM}
                className="p-1 text-zinc-300/85 hover:bg-white/[0.09] disabled:opacity-25 transition"
                aria-label="Zoom in canvas"
              >
                <ZoomIn className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Translucent Unified Replay & Scrubbable Timeline */}
        <div className="flex items-center gap-1 pt-1 border-t border-white/[0.07]">
          <button
            type="button"
            onClick={handleTogglePlayPause}
            disabled={constructionTimeline.totalSteps === 0}
            className={`p-1.5 rounded-lg border backdrop-blur-md transition active:scale-95 disabled:opacity-25 shrink-0 ${
              isReplaying
                ? 'bg-[#f5c518]/22 border-[#f5c518]/50 text-[#facc15]'
                : 'bg-white/[0.04] border-white/[0.09] text-[#facc15]/85 hover:bg-white/[0.09] hover:border-[#f5c518]/35'
            }`}
            aria-label={isReplaying ? 'Pause replay' : 'Play replay'}
          >
            {isReplaying ? (
              <Pause className="w-3 h-3 fill-current" />
            ) : (
              <Play className="w-3 h-3 fill-current" />
            )}
          </button>

          <button
            type="button"
            onClick={handleStepBack}
            disabled={constructionTimeline.totalSteps === 0 || effectivePlaybackPos <= 0}
            className="p-1.5 rounded-lg bg-white/[0.04] backdrop-blur-md border border-white/[0.09] text-zinc-300/85 hover:bg-white/[0.09] disabled:opacity-25 transition active:scale-95 shrink-0"
            aria-label="Previous construction step"
          >
            <SkipBack className="w-3 h-3" />
          </button>

          <div className="relative flex-1 flex items-center h-5 min-w-0">
            <div className="absolute inset-x-0 h-1 rounded-full bg-white/10 overflow-hidden pointer-events-none">
              {constructionTimeline.dotPhasePercent > 0 && (
                <div
                  className="absolute inset-y-0 left-0 bg-white/12"
                  style={{ width: `${constructionTimeline.dotPhasePercent}%` }}
                />
              )}
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#f5c518]/65 to-[#facc15]/90"
                style={{ width: `${timelinePercent}%` }}
              />
            </div>

            {constructionTimeline.dotPhasePercent > 0 && constructionTimeline.dotPhasePercent < 100 && (
              <div
                className="absolute top-1/2 -translate-y-1/2 w-[2px] h-2.5 rounded-full bg-white/50 pointer-events-none z-[1]"
                style={{ left: `${constructionTimeline.dotPhasePercent}%` }}
              />
            )}

            <input
              type="range"
              min={0}
              max={Math.max(1, constructionTimeline.totalSteps)}
              step={1}
              value={constructionTimeline.totalSteps === 0 ? 0 : effectivePlaybackPos}
              disabled={constructionTimeline.totalSteps === 0}
              onChange={handleScrubChange}
              aria-label="Scrub Muggu construction timeline"
              className="relative z-[2] w-full h-5 appearance-none bg-transparent cursor-pointer accent-[#f5c518] disabled:opacity-25 [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#facc15] [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-black/70 [&::-webkit-slider-thumb]:-mt-1 [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-[#facc15] [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-black/70"
            />
          </div>

          <button
            type="button"
            onClick={handleStepForward}
            disabled={
              constructionTimeline.totalSteps === 0 ||
              effectivePlaybackPos >= constructionTimeline.totalSteps
            }
            className="p-1.5 rounded-lg bg-white/[0.04] backdrop-blur-md border border-white/[0.09] text-zinc-300/85 hover:bg-white/[0.09] disabled:opacity-25 transition active:scale-95 shrink-0"
            aria-label="Next construction step"
          >
            <SkipForward className="w-3 h-3" />
          </button>

          {(isReplaying || isTimelineScrubbed) && (
            <button
              type="button"
              onClick={exitPlaybackToLive}
              className="px-1.5 py-1 rounded-lg bg-[#f5c518]/14 border border-[#f5c518]/35 text-[#facc15] text-[9.5px] font-bold hover:bg-[#f5c518]/22 backdrop-blur-md transition active:scale-95 shrink-0 tabular-nums"
              aria-label="Exit replay and return to live canvas"
            >
              {timelineInspect.label}
            </button>
          )}

          <button
            type="button"
            onClick={cycleReplaySpeed}
            disabled={constructionTimeline.totalSteps === 0}
            className="px-1.5 py-1 rounded-lg bg-white/[0.04] backdrop-blur-md border border-white/[0.09] hover:bg-white/[0.09] text-[#facc15]/85 text-[10px] font-bold tabular-nums disabled:opacity-25 transition shrink-0"
            aria-label={`Replay speed ${replaySpeed}x`}
          >
            {replaySpeed}x
          </button>

          <button
            type="button"
            onClick={handleDownloadPlaybackVideo}
            disabled={constructionTimeline.totalSteps === 0}
            className={`flex items-center justify-center gap-1 rounded-lg border backdrop-blur-md transition active:scale-95 disabled:opacity-25 shrink-0 ${
              isExportingVideo
                ? 'px-1.5 py-1 bg-[#f5c518]/22 border-[#f5c518]/50 text-[#facc15] text-[9.5px] font-extrabold tabular-nums'
                : videoExported
                ? 'p-1.5 bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                : 'p-1.5 bg-white/[0.04] border-white/[0.09] hover:bg-white/[0.09] hover:border-[#f5c518]/35 text-[#facc15]/85'
            }`}
            title={t('downloadPlaybackQr')}
            aria-label={t('downloadPlaybackQr')}
          >
            {isExportingVideo ? (
              <span>{videoExportProgress}%</span>
            ) : videoExported ? (
              <Check className="w-3 h-3" />
            ) : (
              <Video className="w-3 h-3" />
            )}
          </button>
        </div>

        {/* Transparent Diamond/Square Grid & Floor Swatches Row */}
        <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-white/[0.07]">
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="flex items-center bg-white/[0.04] backdrop-blur-md p-0.5 rounded-lg border border-white/[0.09] shrink-0">
              <button
                type="button"
                onClick={() => setGridPattern('sandhu')}
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold transition whitespace-nowrap ${
                  gridPattern === 'sandhu'
                    ? 'bg-[#f5c518]/20 text-[#facc15] border border-[#f5c518]/35 font-bold'
                    : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
                }`}
              >
                {t('diamond')}
              </button>
              <button
                type="button"
                onClick={() => setGridPattern('ner')}
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold transition whitespace-nowrap ${
                  gridPattern === 'ner'
                    ? 'bg-[#f5c518]/20 text-[#facc15] border border-[#f5c518]/35 font-bold'
                    : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
                }`}
              >
                {t('square')}
              </button>
            </div>

            <div className="flex items-center bg-white/[0.04] backdrop-blur-md border border-white/[0.09] rounded-lg overflow-hidden shrink-0">
              <button
                type="button"
                onClick={() => setDotCount(prev => clampDots(prev - 1))}
                disabled={dotCount <= MIN_DOTS}
                className="p-1 text-zinc-300/85 hover:bg-white/[0.09] disabled:opacity-25 transition"
                aria-label="Decrease dots"
              >
                <Minus className="w-3 h-3" />
              </button>
              <input
                type="number"
                min={MIN_DOTS}
                max={MAX_DOTS}
                value={dotCount}
                onChange={handleDotInputChange}
                className="w-6 text-center text-[11px] font-bold text-[#facc15]/85 bg-transparent outline-none tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                aria-label="Custom dot count"
              />
              <button
                type="button"
                onClick={() => setDotCount(prev => clampDots(prev + 1))}
                disabled={dotCount >= MAX_DOTS}
                className="p-1 text-zinc-300/85 hover:bg-white/[0.09] disabled:opacity-25 transition"
                aria-label="Increase dots"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowDots(prev => !prev)}
              className={`p-1 rounded-lg border backdrop-blur-md transition shrink-0 ${
                showDots
                  ? 'bg-[#f5c518]/14 border-[#f5c518]/35 text-[#facc15]/90'
                  : 'bg-white/[0.04] border-white/[0.09] text-zinc-500 hover:text-zinc-300'
              }`}
              aria-label={showDots ? 'Hide dots' : 'Show dots'}
            >
              {showDots ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* 4 Background Color Swatches */}
          <div className="flex items-center gap-1.5 shrink-0" role="radiogroup" aria-label="Floor background color">
            {FLOORS.map(f => {
              const isSelected = activeFloor.id === f.id;
              const floorLabel = getFloorName(f.id);
              return (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setActiveFloor(f)}
                  title={floorLabel}
                  aria-label={floorLabel}
                  className={`w-5 h-5 rounded-full border transition-transform ${
                    isSelected
                      ? 'border-[#facc15] ring-2 ring-[#f5c518]/40 scale-110'
                      : 'border-white/25 opacity-80 hover:opacity-100 hover:scale-105'
                  }`}
                  style={{ backgroundColor: f.bg }}
                />
              );
            })}
          </div>
        </div>

        {/* Translucent Enter Contest CTA directly underneath — always visible with zero scrolling */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={strokes.length === 0}
          className="w-full bg-[#f5c518]/12 hover:bg-[#f5c518]/22 disabled:opacity-25 backdrop-blur-md border border-[#f5c518]/35 text-[#facc15] text-xs font-bold px-3 py-1.5 rounded-xl transition flex items-center justify-center gap-1.5 active:scale-[0.98] whitespace-nowrap"
        >
          <Send className="w-3.5 h-3.5 shrink-0" />
          <span>{t('enterContest')}</span>
        </button>
      </div>

      {/* Translucent Frosted Glass Share Watermarked PNG & Social Media Modal */}
      {shareModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center p-3"
          onClick={() => setShareModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={t('shareModalTitle')}
        >
          <div
            className="w-full max-w-sm bg-black/55 backdrop-blur-2xl border border-white/15 rounded-3xl p-4 space-y-3.5 shadow-2xl shadow-black/60 max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-zinc-50">{t('shareModalTitle')}</h3>
                <p className="text-[11px] text-zinc-300/75">
                  {t('shareModalSub')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSaveMenuOpen(false);
                  setShareModalOpen(false);
                }}
                className="p-1.5 rounded-xl text-zinc-300/80 hover:text-zinc-100 hover:bg-white/10 transition"
                aria-label="Close share dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Watermarked Artwork Preview */}
            {sharePreviewUrl && (
              <div className="rounded-2xl overflow-hidden border border-[#f5c518]/25 bg-black/50 aspect-square w-full max-w-[260px] mx-auto shadow-lg shadow-black/60">
                <img
                  src={sharePreviewUrl}
                  alt="Watermarked Muggu artwork preview"
                  className="w-full h-full object-contain block"
                />
              </div>
            )}

            {/* Export Utilities: Save As (PNG / WEBP / SVG Dropdown) & Copy Image */}
            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setSaveMenuOpen(prev => !prev)}
                  aria-expanded={saveMenuOpen}
                  aria-haspopup="menu"
                  className="w-full bg-[#f5c518]/18 hover:bg-[#f5c518]/28 border border-[#f5c518]/45 text-[#facc15] text-xs font-bold py-2.5 px-3 rounded-xl transition flex items-center justify-center gap-1.5 active:scale-[0.98]"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t('savePng')}</span>
                  <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform ${saveMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {saveMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Select export format"
                    className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-black/65 backdrop-blur-xl border border-white/15 rounded-xl p-1 shadow-xl shadow-black/50 space-y-0.5"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleSaveFormat('png')}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-white/10 transition flex items-center justify-between gap-2"
                    >
                      <span className="text-xs font-bold text-[#facc15]">PNG</span>
                      <span className="text-[10px] text-zinc-400">{t('lossless')}</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleSaveFormat('webp')}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-white/10 transition flex items-center justify-between gap-2"
                    >
                      <span className="text-xs font-bold text-zinc-100">WEBP</span>
                      <span className="text-[10px] text-zinc-400">{t('compact')}</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleSaveFormat('svg')}
                      className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-white/10 transition flex items-center justify-between gap-2"
                    >
                      <span className="text-xs font-bold text-zinc-100">SVG</span>
                      <span className="text-[10px] text-zinc-400">{t('vector')}</span>
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleCopyShareImage}
                className="w-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-zinc-100 text-xs font-bold py-2.5 px-3 rounded-xl transition flex items-center justify-center gap-1.5 active:scale-95"
              >
                {shareCopied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#facc15] shrink-0" />
                )}
                <span className="truncate">{shareCopied ? t('copied') : t('copyImage')}</span>
              </button>
            </div>

            {/* Download Watermarked Step Playback Video with Scannable QR */}
            <button
              type="button"
              onClick={handleDownloadPlaybackVideo}
              disabled={constructionTimeline.totalSteps === 0}
              className={`w-full relative overflow-hidden border text-xs font-bold py-2.5 px-3 rounded-xl transition flex items-center justify-center gap-1.5 disabled:opacity-35 active:scale-[0.98] ${
                isExportingVideo
                  ? 'bg-[#f5c518]/18 border-[#f5c518]/50 text-[#facc15]'
                  : videoExported
                  ? 'bg-emerald-500/18 border-emerald-400/40 text-emerald-300'
                  : 'bg-white/[0.06] hover:bg-white/[0.12] border-[#f5c518]/30 text-[#facc15]'
              }`}
            >
              {isExportingVideo && (
                <span
                  className="absolute inset-y-0 left-0 bg-[#f5c518]/20 transition-[width] duration-150 pointer-events-none"
                  style={{ width: `${videoExportProgress}%` }}
                />
              )}
              <span className="relative flex items-center gap-1.5">
                {videoExported ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <Video className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>
                  {isExportingVideo
                    ? `${t('recording')} (${videoExportProgress}%) · ${t('tapToCancel')}`
                    : videoExported
                    ? t('playbackDownloaded')
                    : t('downloadPlaybackQr')}
                </span>
              </span>
            </button>

            {/* Social Media Share Targets */}
            <div className="pt-2.5 border-t border-white/10 space-y-2">
              <div className="text-[11px] font-semibold text-zinc-300/75">
                {t('shareOnSocial')}
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleSocialPreparePng('WhatsApp')}
                  className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl bg-white/[0.05] hover:bg-emerald-500/15 border border-white/10 hover:border-emerald-400/40 text-zinc-200 transition active:scale-95"
                >
                  <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 text-[11px] font-extrabold flex items-center justify-center">
                    WA
                  </span>
                  <span className="text-[10px] font-semibold">WhatsApp</span>
                </a>

                <a
                  href={xShareHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleSocialPreparePng('X')}
                  className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 hover:border-white/30 text-zinc-200 transition active:scale-95"
                >
                  <span className="w-6 h-6 rounded-full bg-white/10 text-white text-[11px] font-extrabold flex items-center justify-center">
                    𝕏
                  </span>
                  <span className="text-[10px] font-semibold">X</span>
                </a>

                <a
                  href={facebookHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleSocialPreparePng('Facebook')}
                  className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl bg-white/[0.05] hover:bg-blue-500/15 border border-white/10 hover:border-blue-400/40 text-zinc-200 transition active:scale-95"
                >
                  <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 text-[11px] font-extrabold flex items-center justify-center">
                    f
                  </span>
                  <span className="text-[10px] font-semibold">Facebook</span>
                </a>

                <button
                  type="button"
                  onClick={() => handleSocialPreparePng('Instagram')}
                  className="flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl bg-white/[0.05] hover:bg-pink-500/15 border border-white/10 hover:border-pink-400/40 text-zinc-200 transition active:scale-95"
                >
                  <span className="w-6 h-6 rounded-full bg-pink-500/20 text-pink-400 text-[11px] font-extrabold flex items-center justify-center">
                    IG
                  </span>
                  <span className="text-[10px] font-semibold">Instagram</span>
                </button>
              </div>
            </div>

            {shareStatus && (
              <div className="text-[11px] font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 rounded-xl px-3 py-2 text-center">
                {shareStatus}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
