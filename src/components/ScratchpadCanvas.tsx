import React, { useRef, useState, useEffect } from 'react';
import { 
  PenTool, 
  Eraser, 
  RotateCcw, 
  Trash2, 
  Minimize2, 
  Maximize2, 
  X, 
  Grid, 
  Palette,
  Move
} from 'lucide-react';

interface ScratchpadCanvasProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  points: Point[];
  color: string;
  size: number;
  isEraser: boolean;
}

const COLORS = [
  { label: 'White', hex: '#ffffff' },
  { label: 'Yellow', hex: '#facc15' },
  { label: 'Sky Blue', hex: '#38bdf8' },
  { label: 'Emerald', hex: '#4ade80' },
  { label: 'Rose', hex: '#fb7185' },
];

export const ScratchpadCanvas: React.FC<ScratchpadCanvasProps> = ({ isOpen, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [selectedColor, setSelectedColor] = useState<string>('#ffffff');
  const [brushSize, setBrushSize] = useState<number>(3);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);

  const strokesRef = useRef<Stroke[]>([]);
  const currentStrokeRef = useRef<Stroke | null>(null);

  // Redraw all strokes onto canvas
  const redraw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background grid if enabled
    if (showGrid) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      const gridSize = 24;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw saved strokes
    strokesRef.current.forEach((stroke) => {
      if (stroke.points.length < 2) return;
      ctx.save();
      ctx.beginPath();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = stroke.size;
      if (stroke.isEraser) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = stroke.color;
      }

      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      ctx.stroke();
      ctx.restore();
    });
  };

  // Resize handler
  useEffect(() => {
    if (!isOpen || isMinimized) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width;
    canvas.height = rect.height - 56; // subtract header height
    redraw();
  }, [isOpen, isMinimized, showGrid]);

  const getCanvasCoords = (e: React.MouseEvent | React.TouchEvent): Point | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      if (e.touches.length === 0) return null;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const handleStartDraw = (e: React.MouseEvent | React.TouchEvent) => {
    const pt = getCanvasCoords(e);
    if (!pt) return;
    setIsDrawing(true);
    const newStroke: Stroke = {
      points: [pt],
      color: selectedColor,
      size: tool === 'eraser' ? brushSize * 5 : brushSize,
      isEraser: tool === 'eraser',
    };
    currentStrokeRef.current = newStroke;
    strokesRef.current.push(newStroke);
  };

  const handleDraw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !currentStrokeRef.current) return;
    const pt = getCanvasCoords(e);
    if (!pt) return;

    currentStrokeRef.current.points.push(pt);
    redraw();
  };

  const handleEndDraw = () => {
    setIsDrawing(false);
    currentStrokeRef.current = null;
  };

  const handleUndo = () => {
    strokesRef.current.pop();
    redraw();
  };

  const handleClear = () => {
    strokesRef.current = [];
    redraw();
  };

  if (!isOpen) return null;

  return (
    <div
      ref={containerRef}
      className={`fixed z-50 transition-all duration-200 ${
        isMinimized
          ? 'bottom-4 right-4 w-72 h-14 bg-slate-900/95 border border-indigo-500/40 rounded-2xl shadow-2xl overflow-hidden'
          : 'bottom-4 right-4 w-[92vw] sm:w-[480px] md:w-[560px] h-[360px] sm:h-[440px] bg-slate-950/95 border border-indigo-500/50 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-md flex flex-col overflow-hidden'
      }`}
    >
      {/* Header & Controls Toolbar */}
      <div className="h-14 bg-slate-900/90 border-b border-slate-800 px-3 sm:px-4 flex items-center justify-between shrink-0 select-none">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <PenTool className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="text-xs font-bold text-white font-mono flex items-center gap-1.5">
              Rough Scratchpad
              <span className="hidden sm:inline text-[10px] text-indigo-300 font-normal">(Graph Canvas)</span>
            </span>
          </div>
        </div>

        {/* Toolbar when expanded */}
        {!isMinimized && (
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Tool Toggles */}
            <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setTool('pen')}
                title="Pen"
                className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  tool === 'pen' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <PenTool className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setTool('eraser')}
                title="Eraser"
                className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  tool === 'eraser' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Eraser className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Colors */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-950 px-2 py-1 rounded-xl border border-slate-800">
              {COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => {
                    setSelectedColor(c.hex);
                    setTool('pen');
                  }}
                  title={c.label}
                  className={`w-4 h-4 rounded-full transition-transform cursor-pointer ${
                    selectedColor === c.hex && tool === 'pen' ? 'scale-125 ring-2 ring-indigo-400' : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>

            {/* Grid Toggle */}
            <button
              type="button"
              onClick={() => setShowGrid(!showGrid)}
              title={showGrid ? 'Hide Graph Grid' : 'Show Graph Grid'}
              className={`p-1.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                showGrid ? 'bg-indigo-950/60 border-indigo-500/40 text-indigo-300' : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
            </button>

            {/* Undo */}
            <button
              type="button"
              onClick={handleUndo}
              title="Undo Stroke"
              className="p-1.5 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            {/* Clear */}
            <button
              type="button"
              onClick={handleClear}
              title="Clear Canvas"
              className="p-1.5 bg-slate-950 hover:bg-rose-950/50 text-slate-400 hover:text-rose-300 border border-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Window controls */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsMinimized(!isMinimized)}
            title={isMinimized ? 'Expand Canvas' : 'Minimize'}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Close Scratchpad"
            className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Canvas Area */}
      {!isMinimized && (
        <div className="relative flex-1 bg-[#090d14] touch-none cursor-crosshair overflow-hidden">
          <canvas
            ref={canvasRef}
            onMouseDown={handleStartDraw}
            onMouseMove={handleDraw}
            onMouseUp={handleEndDraw}
            onMouseLeave={handleEndDraw}
            onTouchStart={handleStartDraw}
            onTouchMove={handleDraw}
            onTouchEnd={handleEndDraw}
            className="w-full h-full block"
          />
          <div className="absolute bottom-2 left-3 pointer-events-none text-[10px] text-slate-600 font-mono">
            Draw calculations, rough sums, coordinate axes, or geometry proofs freely
          </div>
        </div>
      )}
    </div>
  );
};
