import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  RotateCcw,
  RotateCw,
  Trash2,
  Download,
  Send,
  Grid,
  Eye,
  EyeOff,
  Sparkles,
  Layers,
  HelpCircle,
  Palette
} from 'lucide-react';

const COURTYARD_THEMES = [
  { id: 'terracotta', name: 'Kaavi / Terracotta Clay', bg: '#7f2619', dotColor: 'rgba(255,255,255,0.45)', gridLine: 'rgba(255,255,255,0.1)' },
  { id: 'cowdung', name: 'Aavu Peda / Green Floor', bg: '#2b3f29', dotColor: 'rgba(255,255,255,0.45)', gridLine: 'rgba(255,255,255,0.1)' },
  { id: 'vintage-paper', name: 'Vintage Paper Scrap', bg: '#f4ede0', dotColor: 'rgba(50,40,30,0.5)', gridLine: 'rgba(50,40,30,0.12)' },
  { id: 'slate', name: 'Midnight Courtyard Slate', bg: '#1c1f24', dotColor: 'rgba(255,255,255,0.4)', gridLine: 'rgba(255,255,255,0.1)' }
];

const COLORS = [
  { name: 'Rice Powder White', value: '#ffffff', telugu: 'బియ్యపు పిండి' },
  { name: 'Kaavi / Geru Red', value: '#b91c1c', telugu: 'కావి / ఎరుపు' },
  { name: 'Turmeric / Pasupu Gold', value: '#f59e0b', telugu: 'పసుపు' },
  { name: 'Kumkum Vermilion', value: '#e11d48', telugu: 'కుంకుమ' },
  { name: 'Peacock Blue', value: '#06b6d4', telugu: 'నెమలి నీలం' },
  { name: 'Parrot Green', value: '#22c55e', telugu: 'చిలుక పచ్చ' },
  { name: 'Gulabi Pink', value: '#ec4899', telugu: 'గులాబీ' },
  { name: 'Royal Violet', value: '#8b5cf6', telugu: 'వంగపువ్వు' }
];

export default function MugguStudio({ onSubmitCanvas }) {
  const canvasRef = useRef(null);
  const [gridType, setGridType] = useState('sandhu-5-1');
  const [selectedTheme, setSelectedTheme] = useState(COURTYARD_THEMES[0]);
  const [activeColor, setActiveColor] = useState('#ffffff');
  const [brushSize, setBrushSize] = useState(4);
  const [symmetry, setSymmetry] = useState('4-way');
  const [showDots, setShowDots] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);

  const [history, setHistory] = useState([]);
  const [historyStep, setHistoryStep] = useState(-1);
  const [isDrawing, setIsDrawing] = useState(false);
  const currentPath = useRef([]);

  const getGridDots = useCallback(() => {
    const dots = [];
    const size = 600;
    const center = size / 2;

    if (gridType === 'ner-5x5') {
      const spacing = 70;
      for (let r = -2; r <= 2; r++) {
        for (let c = -2; c <= 2; c++) {
          dots.push({ x: center + c * spacing, y: center + r * spacing });
        }
      }
    } else if (gridType === 'ner-7x7') {
      const spacing = 55;
      for (let r = -3; r <= 3; r++) {
        for (let c = -3; c <= 3; c++) {
          dots.push({ x: center + c * spacing, y: center + r * spacing });
        }
      }
    } else if (gridType === 'sandhu-5-1') {
      const spacing = 70;
      const rowCounts = [1, 3, 5, 3, 1];
      const startRow = -2;
      rowCounts.forEach((count, i) => {
        const r = startRow + i;
        const offset = ((count - 1) * spacing) / 2;
        for (let j = 0; j < count; j++) {
          dots.push({
            x: center - offset + j * spacing,
            y: center + r * spacing
          });
        }
      });
    } else if (gridType === 'sandhu-7-1') {
      const spacing = 55;
      const rowCounts = [1, 3, 5, 7, 5, 3, 1];
      const startRow = -3;
      rowCounts.forEach((count, i) => {
        const r = startRow + i;
        const offset = ((count - 1) * spacing) / 2;
        for (let j = 0; j < count; j++) {
          dots.push({
            x: center - offset + j * spacing,
            y: center + r * spacing
          });
        }
      });
    }

    return dots;
  }, [gridType]);

  const drawStroke = (ctx, action, width, height) => {
    const { points, color, size, symmetryType } = action;
    if (!points || points.length < 2) return;

    const center = { x: width / 2, y: height / 2 };

    const renderPoints = (pts) => {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        const xc = (pts[i].x + pts[i - 1].x) / 2;
        const yc = (pts[i].y + pts[i - 1].y) / 2;
        ctx.quadraticCurveTo(pts[i - 1].x, pts[i - 1].y, xc, yc);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    };

    renderPoints(points);

    if (symmetryType === '2-way' || symmetryType === '4-way' || symmetryType === '8-way') {
      const mirroredH = points.map(p => ({
        x: 2 * center.x - p.x,
        y: p.y
      }));
      renderPoints(mirroredH);
    }

    if (symmetryType === '4-way' || symmetryType === '8-way') {
      for (const angle of [Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
        const rotated = points.map(p => {
          const dx = p.x - center.x;
          const dy = p.y - center.y;
          return {
            x: center.x + (dx * Math.cos(angle) - dy * Math.sin(angle)),
            y: center.y + (dx * Math.sin(angle) + dy * Math.cos(angle))
          };
        });
        renderPoints(rotated);

        const rotatedMirrored = rotated.map(p => ({
          x: 2 * center.x - p.x,
          y: p.y
        }));
        renderPoints(rotatedMirrored);
      }
    }
  };

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.fillStyle = selectedTheme.bg;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.fillStyle = selectedTheme.id === 'vintage-paper' ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.03)';
    for (let i = 0; i < 400; i++) {
      const rx = (Math.sin(i * 99) * 0.5 + 0.5) * width;
      const ry = (Math.cos(i * 33) * 0.5 + 0.5) * height;
      ctx.fillRect(rx, ry, 2, 2);
    }
    ctx.restore();

    if (showDots) {
      const dots = getGridDots();
      dots.forEach(d => {
        ctx.beginPath();
        ctx.arc(d.x, d.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = selectedTheme.dotColor;
        ctx.fill();
        ctx.strokeStyle = activeColor === '#ffffff' ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    }

    const currentActions = history.slice(0, historyStep + 1);
    currentActions.forEach(action => {
      drawStroke(ctx, action, width, height);
    });
  }, [selectedTheme, showDots, getGridDots, history, historyStep, activeColor]);

  useEffect(() => {
    redraw();
  }, [redraw]);

  const getCanvasCoords = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const clientX = e.clientX || (e.touches && e.touches[0].clientX);
    const clientY = e.clientY || (e.touches && e.touches[0].clientY);

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const startDrawing = (e) => {
    e.preventDefault();
    setConfirmClear(false);
    setIsDrawing(true);
    const coords = getCanvasCoords(e);
    currentPath.current = [coords];
  };

  const draw = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const coords = getCanvasCoords(e);
    currentPath.current.push(coords);

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    drawStroke(ctx, {
      points: currentPath.current,
      color: activeColor,
      size: brushSize,
      symmetryType: symmetry
    }, canvas.width, canvas.height);
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    if (currentPath.current.length > 1) {
      const newAction = {
        points: [...currentPath.current],
        color: activeColor,
        size: brushSize,
        symmetryType: symmetry
      };
      const newHistory = history.slice(0, historyStep + 1);
      newHistory.push(newAction);
      setHistory(newHistory);
      setHistoryStep(newHistory.length - 1);
    }
    currentPath.current = [];
  };

  const handleUndo = () => {
    if (historyStep >= 0) {
      setHistoryStep(prev => prev - 1);
    }
  };

  const handleRedo = () => {
    if (historyStep < history.length - 1) {
      setHistoryStep(prev => prev + 1);
    }
  };

  const handleClear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
      return;
    }
    setHistory([]);
    setHistoryStep(-1);
    setConfirmClear(false);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `Muggu-Vedika-Art-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleSubmitToContest = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    if (onSubmitCanvas) {
      onSubmitCanvas(dataUrl, gridType);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-amber-700 via-orange-700 to-red-800 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-amber-500/20 px-3 py-1 rounded-full text-xs font-semibold text-amber-200 uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Interactive Rangoli Studio • ముగ్గుల స్టూడియో
            </div>
            <h1 className="text-2xl md:text-3xl font-bold font-serif">Muggu Studio & Digital Floor Art</h1>
            <p className="text-amber-100/90 text-sm mt-1 max-w-2xl">
              Design symmetrical <em>Chukkalu</em> (dot grids), continuous <em>Brahma Mudi</em> knots, and festive Rangolis with multi-axis rotational symmetry. Export or enter directly into active contests!
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 bg-stone-900/60 hover:bg-stone-900 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition shadow-sm border border-white/10"
            >
              <Download className="w-4 h-4" /> Download PNG
            </button>
            <button
              onClick={handleSubmitToContest}
              className="flex items-center gap-2 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-stone-950 font-bold px-5 py-2.5 rounded-xl text-sm transition shadow-lg shadow-yellow-500/25"
            >
              <Send className="w-4 h-4" /> Submit to Contest
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-5">
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-stone-200">
            <h3 className="text-sm font-bold text-stone-800 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Grid className="w-4 h-4 text-orange-600" /> Dot Grid (చుక్కల అమరిక)
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {[
                { id: 'sandhu-5-1', label: '5 to 1 Sandhu (Interlaced)', desc: 'Vintage Brahma Mudi style' },
                { id: 'sandhu-7-1', label: '7 to 1 Sandhu (Interlaced)', desc: 'Classic festive diamond' },
                { id: 'ner-5x5', label: '5 x 5 Straight (Ner Chukkalu)', desc: 'Square symmetry base' },
                { id: 'ner-7x7', label: '7 x 7 Straight (Ner Chukkalu)', desc: 'Large temple grid' }
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setGridType(item.id)}
                  className={`text-left p-3 rounded-xl border transition flex flex-col ${
                    gridType === item.id
                      ? 'border-orange-500 bg-orange-50 text-orange-950 font-medium'
                      : 'border-stone-200 hover:border-stone-300 text-stone-700'
                  }`}
                >
                  <span className="text-sm font-semibold">{item.label}</span>
                  <span className="text-xs text-stone-500 mt-0.5">{item.desc}</span>
                </button>
              ))}
            </div>

            <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between">
              <span className="text-xs font-medium text-stone-600">Show Reference Dots</span>
              <button
                onClick={() => setShowDots(!showDots)}
                className={`p-2 rounded-lg transition ${showDots ? 'bg-orange-100 text-orange-700' : 'bg-stone-100 text-stone-400'}`}
                title="Toggle Dots Visibility"
              >
                {showDots ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-stone-200">
            <h3 className="text-sm font-bold text-stone-800 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Palette className="w-4 h-4 text-amber-600" /> Courtyard Floor / నేల రకం
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {COURTYARD_THEMES.map(theme => (
                <button
                  key={theme.id}
                  onClick={() => setSelectedTheme(theme)}
                  className={`p-2.5 rounded-xl border text-xs font-medium text-left flex items-center gap-2 transition ${
                    selectedTheme.id === theme.id
                      ? 'border-orange-600 ring-2 ring-orange-200'
                      : 'border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-stone-400 shrink-0 shadow-inner"
                    style={{ backgroundColor: theme.bg }}
                  />
                  <span className="truncate text-stone-800">{theme.name.split('/')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-stone-200">
            <h3 className="text-sm font-bold text-stone-800 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-rose-600" /> Symmetry / సమరూపత
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'none', label: 'Free (1x)' },
                { id: '2-way', label: 'Bilateral (2x)' },
                { id: '4-way', label: 'Kolam (4-Way)' },
                { id: '8-way', label: 'Mandala (8-Way)' }
              ].map(sym => (
                <button
                  key={sym.id}
                  onClick={() => setSymmetry(sym.id)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold text-center border transition ${
                    symmetry === sym.id
                      ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                      : 'border-stone-200 text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  {sym.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-stone-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-medium text-stone-500 mr-1">Colors:</span>
              {COLORS.map(c => (
                <button
                  key={c.value}
                  onClick={() => setActiveColor(c.value)}
                  className={`w-7 h-7 rounded-full transition-transform border border-stone-300 shadow-sm relative ${
                    activeColor === c.value ? 'scale-125 ring-2 ring-offset-2 ring-orange-500 z-10' : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: c.value }}
                  title={`${c.name} (${c.telugu})`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-stone-500">Thickness:</span>
              <input
                type="range"
                min="2"
                max="14"
                value={brushSize}
                onChange={e => setBrushSize(Number(e.target.value))}
                className="w-20 accent-orange-600"
              />
              <span className="text-xs font-bold text-stone-700 w-4">{brushSize}</span>
            </div>

            <div className="flex items-center gap-1 border-l pl-3 border-stone-200">
              <button
                onClick={handleUndo}
                disabled={historyStep < 0}
                className="p-2 text-stone-600 hover:text-stone-900 disabled:opacity-30 rounded-lg hover:bg-stone-100 transition"
                title="Undo"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={handleRedo}
                disabled={historyStep >= history.length - 1}
                className="p-2 text-stone-600 hover:text-stone-900 disabled:opacity-30 rounded-lg hover:bg-stone-100 transition"
                title="Redo"
              >
                <RotateCw className="w-4 h-4" />
              </button>
              <button
                onClick={handleClear}
                className={`rounded-lg transition ml-1 ${
                  confirmClear
                    ? 'px-2.5 py-1.5 text-xs font-bold bg-red-600 text-white'
                    : 'p-2 text-red-600 hover:text-red-800 hover:bg-red-50'
                }`}
                title="Clear Canvas"
              >
                {confirmClear ? 'Confirm?' : <Trash2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="bg-stone-100 p-2 md:p-6 rounded-3xl border border-stone-300 flex items-center justify-center shadow-inner overflow-hidden">
            <div className="relative shadow-2xl rounded-2xl overflow-hidden border-4 border-amber-900/40">
              <canvas
                ref={canvasRef}
                width={600}
                height={600}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
                className="cursor-crosshair block touch-none max-w-full h-auto"
                style={{ width: '100%', maxWidth: '580px', aspectRatio: '1/1' }}
              />

              <div className="absolute bottom-3 right-3 pointer-events-none text-[10px] tracking-wider uppercase text-white/50 bg-black/30 backdrop-blur-xs px-2.5 py-1 rounded-full">
                Muggu Vedika • {gridType.replace('-', ' ').toUpperCase()}
              </div>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-3 text-xs text-amber-900">
            <HelpCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Traditional Sikku Tip:</span> For authentic <em>Brahma Mudi</em> knot art, weave continuous loops around the dots without touching them, then cross through the diagonal centers to form unbroken loops. With <strong>4-Way Symmetry</strong> enabled, every stroke you draw is automatically harmonized across all 4 quadrants!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
