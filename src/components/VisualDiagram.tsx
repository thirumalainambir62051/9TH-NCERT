import React from 'react';

interface VisualDiagramProps {
  type: string;
  props?: Record<string, any>;
  className?: string;
}

export const VisualDiagram: React.FC<VisualDiagramProps> = ({ type, props = {}, className = '' }) => {
  return (
    <div className={`w-full bg-slate-900 border border-slate-700/60 rounded-xl p-3 flex flex-col items-center justify-center relative overflow-hidden shadow-inner ${className}`}>
      <div className="absolute top-2 right-2 text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
        Interactive Figure
      </div>
      
      {renderDiagram(type, props)}
    </div>
  );
};

function renderDiagram(type: string, p: Record<string, any>) {
  switch (type) {
    // CHAPTER 1
    case 'room_floorplan':
      return (
        <svg viewBox="0 0 400 220" className="w-full max-w-[380px] h-auto text-slate-200">
          <defs>
            <pattern id="grid1" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#334155" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect x="20" y="20" width="360" height="180" fill="url(#grid1)" stroke="#475569" strokeWidth="1.5" rx="6" />
          
          {/* Main room boundary */}
          <rect x="60" y="40" width="300" height="140" fill="#1e293b" fillOpacity="0.8" stroke="#38bdf8" strokeWidth="2" />
          
          {/* Left Wall & Origin O(0,0) */}
          <circle cx="60" cy="180" r="4.5" fill="#f43f5e" />
          <text x="45" y="195" fill="#f43f5e" fontSize="11" fontWeight="bold">O (0,0)</text>
          
          {/* Corner A(12,0) */}
          <circle cx="360" cy="180" r="4.5" fill="#f43f5e" />
          <text x="345" y="195" fill="#f43f5e" fontSize="11" fontWeight="bold">A (12,0)</text>
          
          {/* Wardrobe */}
          <rect x="150" y="150" width="80" height="30" fill="#854d0e" fillOpacity="0.4" stroke="#eab308" strokeWidth="1.5" />
          <text x="165" y="170" fill="#fef08a" fontSize="10" fontWeight="600">Wardrobe (4×2)</text>
          
          {/* Door D1 - R1 */}
          <line x1="260" y1="180" x2="347.5" y2="180" stroke="#22c55e" strokeWidth="4" strokeLinecap="round" />
          <circle cx="260" cy="180" r="3.5" fill="#22c55e" />
          <circle cx="347.5" cy="180" r="3.5" fill="#22c55e" />
          <text x="245" y="172" fill="#86efac" fontSize="10">D₁(8, 0)</text>
          <text x="330" y="172" fill="#86efac" fontSize="10">R₁(11.5, 0)</text>
          
          {/* Door Width Dimension Arrow */}
          <line x1="260" y1="198" x2="347.5" y2="198" stroke="#38bdf8" strokeWidth="1.5" markerEnd="url(#arrow)" />
          <text x="280" y="212" fill="#38bdf8" fontSize="10" fontWeight="bold">Door: ? ft</text>

          {/* Bed */}
          <rect x="150" y="55" width="110" height="70" fill="#3b82f6" fillOpacity="0.3" stroke="#60a5fa" strokeWidth="1.5" strokeDasharray="3 3" />
          <text x="188" y="95" fill="#93c5fd" fontSize="11" fontWeight="bold">Bed</text>
        </svg>
      );

    case 'distance_triangle':
      return (
        <svg viewBox="0 0 380 200" className="w-full max-w-[360px] h-auto">
          {/* Coordinate Axes */}
          <line x1="40" y1="170" x2="360" y2="170" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="60" y1="180" x2="60" y2="20" stroke="#94a3b8" strokeWidth="1.5" />
          <text x="350" y="185" fill="#cbd5e1" fontSize="10">x-axis</text>
          <text x="45" y="30" fill="#cbd5e1" fontSize="10">y-axis</text>
          <text x="48" y="182" fill="#94a3b8" fontSize="10">O(0,0)</text>
          
          {/* Grid lines */}
          <line x1="120" y1="30" x2="120" y2="170" stroke="#334155" strokeDasharray="2 2" />
          <line x1="280" y1="30" x2="280" y2="170" stroke="#334155" strokeDasharray="2 2" />
          <line x1="40" y1="50" x2="350" y2="50" stroke="#334155" strokeDasharray="2 2" />
          <line x1="40" y1="140" x2="350" y2="140" stroke="#334155" strokeDasharray="2 2" />

          {/* Triangle AD C */}
          {/* A(3, 4) at (120, 50), D(7, 1) at (280, 140), C(3, 1) at (120, 140) */}
          <polygon points="120,50 280,140 120,140" fill="rgba(56, 189, 248, 0.15)" stroke="#38bdf8" strokeWidth="1.5" />
          <line x1="120" y1="50" x2="280" y2="140" stroke="#f43f5e" strokeWidth="2.5" />
          
          {/* Right Angle at C */}
          <rect x="120" y="125" width="15" height="15" fill="none" stroke="#e2e8f0" strokeWidth="1.2" />
          
          {/* Points */}
          <circle cx="120" cy="50" r="5" fill="#f43f5e" />
          <text x="95" y="42" fill="#fca5a5" fontSize="11" fontWeight="bold">A (3, 4)</text>

          <circle cx="280" cy="140" r="5" fill="#f43f5e" />
          <text x="290" y="145" fill="#fca5a5" fontSize="11" fontWeight="bold">D (7, 1)</text>

          <circle cx="120" cy="140" r="4" fill="#94a3b8" />
          <text x="85" y="152" fill="#cbd5e1" fontSize="10">C(3, 1)</text>

          {/* Side labels */}
          <text x="75" y="100" fill="#38bdf8" fontSize="11" fontWeight="bold">Δy = 3</text>
          <text x="185" y="158" fill="#38bdf8" fontSize="11" fontWeight="bold">Δx = 4</text>
          <text x="210" y="85" fill="#f43f5e" fontSize="12" fontWeight="bold">AD = √(4²+3²) = 5</text>
        </svg>
      );

    case 'reflection_plane':
      return (
        <svg viewBox="0 0 360 180" className="w-full max-w-[340px] h-auto">
          <line x1="20" y1="90" x2="340" y2="90" stroke="#64748b" strokeWidth="1.5" />
          <line x1="180" y1="10" x2="180" y2="170" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 2" />
          
          <text x="185" y="25" fill="#38bdf8" fontSize="10" fontWeight="bold">y-axis (Mirror Line)</text>
          <text x="310" y="82" fill="#64748b" fontSize="10">x-axis</text>
          
          {/* Point A (3, 4) in Q1 */}
          <circle cx="260" cy="40" r="5" fill="#10b981" />
          <text x="268" y="42" fill="#6ee7b7" fontSize="11" fontWeight="bold">A(3, 4) [Q1]</text>
          
          {/* Reflection arrow */}
          <path d="M 255 40 Q 180 20 105 40" fill="none" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="3 3" />
          
          {/* Point A' (-3, 4) in Q2 */}
          <circle cx="100" cy="40" r="5" fill="#f43f5e" />
          <text x="25" y="42" fill="#fca5a5" fontSize="11" fontWeight="bold">A′(−3, 4) [Q2]</text>
          
          <line x1="100" y1="40" x2="260" y2="40" stroke="#475569" strokeWidth="1" strokeDasharray="2 2" />
          <text x="135" y="140" fill="#94a3b8" fontSize="10">Reflection preserves y-coord,</text>
          <text x="145" y="155" fill="#94a3b8" fontSize="10">negates x-coord.</text>
        </svg>
      );

    case 'midpoint_segment':
      return (
        <svg viewBox="0 0 380 160" className="w-full max-w-[360px] h-auto">
          <line x1="40" y1="120" x2="340" y2="40" stroke="#38bdf8" strokeWidth="3" />
          
          <circle cx="40" cy="120" r="5" fill="#f43f5e" />
          <text x="20" y="145" fill="#fca5a5" fontSize="11" fontWeight="bold">B(x, y) = ?</text>
          
          <circle cx="190" cy="80" r="5.5" fill="#eab308" />
          <text x="170" y="65" fill="#fef08a" fontSize="11" fontWeight="bold">M(−7, 1) [Midpoint]</text>
          
          <circle cx="340" cy="40" r="5" fill="#10b981" />
          <text x="315" y="30" fill="#86efac" fontSize="11" fontWeight="bold">A(3, −4)</text>
          
          {/* Tick marks for equal lengths */}
          <line x1="110" y1="95" x2="115" y2="105" stroke="#f8fafc" strokeWidth="2" />
          <line x1="260" y1="55" x2="265" y2="65" stroke="#f8fafc" strokeWidth="2" />
          
          <text x="110" y="145" fill="#cbd5e1" fontSize="10">BM = MA</text>
        </svg>
      );

    case 'collinear_test':
      return (
        <svg viewBox="0 0 360 180" className="w-full max-w-[340px] h-auto">
          <line x1="20" y1="110" x2="340" y2="110" stroke="#64748b" strokeWidth="1" />
          <line x1="150" y1="10" x2="150" y2="170" stroke="#64748b" strokeWidth="1" />
          
          <line x1="60" y1="160" x2="300" y2="30" stroke="#38bdf8" strokeWidth="2.5" />
          
          <circle cx="80" cy="148" r="4.5" fill="#f43f5e" />
          <text x="15" y="160" fill="#fca5a5" fontSize="10" fontWeight="bold">M(−3, −4)</text>
          
          <circle cx="150" cy="110" r="4.5" fill="#eab308" />
          <text x="158" y="125" fill="#fef08a" fontSize="10" fontWeight="bold">A(0, 0)</text>
          
          <circle cx="270" cy="45" r="4.5" fill="#10b981" />
          <text x="278" y="45" fill="#86efac" fontSize="10" fontWeight="bold">G(6, 8)</text>
          
          <text x="190" y="160" fill="#38bdf8" fontSize="10">Slope = 8/6 = 4/3 (Collinear)</text>
        </svg>
      );

    // CHAPTER 2
    case 'polynomial_cards':
      return (
        <div className="flex flex-wrap gap-2 justify-center py-2">
          <div className="bg-indigo-950/80 border border-indigo-500/40 rounded-lg p-2.5 text-center min-w-[70px]">
            <span className="text-xs text-indigo-300 block">Term 1</span>
            <span className="text-lg font-bold text-amber-400">5y³</span>
            <span className="text-[10px] text-slate-400 block">Degree 3</span>
          </div>
          <div className="bg-indigo-950/80 border border-indigo-500/40 rounded-lg p-2.5 text-center min-w-[70px]">
            <span className="text-xs text-indigo-300 block">Term 2</span>
            <span className="text-lg font-bold text-emerald-400">+ y²</span>
            <span className="text-[10px] text-slate-400 block">Degree 2</span>
          </div>
          <div className="bg-indigo-950/80 border border-indigo-500/40 rounded-lg p-2.5 text-center min-w-[70px]">
            <span className="text-xs text-indigo-300 block">Term 3</span>
            <span className="text-lg font-bold text-cyan-400">+ 2y</span>
            <span className="text-[10px] text-slate-400 block">Degree 1</span>
          </div>
          <div className="bg-indigo-950/80 border border-indigo-500/40 rounded-lg p-2.5 text-center min-w-[70px]">
            <span className="text-xs text-indigo-300 block">Constant</span>
            <span className="text-lg font-bold text-rose-400">− 1</span>
            <span className="text-[10px] text-slate-400 block">Degree 0</span>
          </div>
        </div>
      );

    case 'water_tank_decay':
      return (
        <svg viewBox="0 0 340 180" className="w-full max-w-[320px] h-auto">
          {/* Tank outline */}
          <rect x="40" y="30" width="80" height="120" rx="8" fill="#0f172a" stroke="#60a5fa" strokeWidth="2" />
          {/* Water level at start (3m) */}
          <rect x="42" y="40" width="76" height="108" fill="#38bdf8" fillOpacity="0.2" stroke="#38bdf8" strokeDasharray="2 2" />
          {/* Water level at 4 mo (1m) */}
          <rect x="42" y="112" width="76" height="36" rx="4" fill="#0284c7" fillOpacity="0.8" />
          <text x="48" y="135" fill="#ffffff" fontSize="10" fontWeight="bold">h(4) = 1.0 m</text>
          
          {/* Height marker */}
          <line x1="130" y1="40" x2="130" y2="148" stroke="#94a3b8" strokeWidth="1" markerEnd="url(#arrow)" />
          <text x="135" y="45" fill="#94a3b8" fontSize="10">t=0: 3.0 m</text>
          <text x="135" y="115" fill="#38bdf8" fontSize="10" fontWeight="bold">t=4: 1.0 m</text>
          
          {/* Formula */}
          <rect x="180" y="55" width="145" height="65" rx="6" fill="#1e293b" stroke="#334155" />
          <text x="190" y="78" fill="#f8fafc" fontSize="11" fontWeight="bold">h(t) = 3 − 0.5t</text>
          <text x="190" y="98" fill="#94a3b8" fontSize="10">Linear Decay Rate:</text>
          <text x="190" y="110" fill="#f43f5e" fontSize="10" fontWeight="bold">−0.5 m / month</text>
        </svg>
      );

    case 'linear_graph_slope':
    case 'parallel_lines_graph':
      return (
        <svg viewBox="0 0 360 180" className="w-full max-w-[340px] h-auto">
          <line x1="30" y1="150" x2="330" y2="150" stroke="#64748b" strokeWidth="1" />
          <line x1="50" y1="165" x2="50" y2="20" stroke="#64748b" strokeWidth="1" />
          
          {/* Lines */}
          <line x1="50" y1="160" x2="260" y2="40" stroke="#ef4444" strokeWidth="2" />
          <text x="265" y="45" fill="#ef4444" fontSize="10" fontWeight="bold">y = 2x + 5</text>
          
          <line x1="50" y1="140" x2="260" y2="60" stroke="#10b981" strokeWidth="2" />
          <text x="265" y="65" fill="#10b981" fontSize="10" fontWeight="bold">y = 2x + 1</text>
          
          <line x1="50" y1="120" x2="260" y2="80" stroke="#3b82f6" strokeWidth="2" />
          <text x="265" y="85" fill="#3b82f6" fontSize="10" fontWeight="bold">y = 2x − 1</text>
          
          <text x="80" y="35" fill="#f8fafc" fontSize="10" fontWeight="600">Parallel Lines: Slope a = 2</text>
          <text x="80" y="50" fill="#94a3b8" fontSize="9">Equal slopes, shifting y-intercepts</text>
        </svg>
      );

    case 'hexagon_matchsticks':
      return (
        <svg viewBox="0 0 380 140" className="w-full max-w-[360px] h-auto">
          {/* Stage 1: 1 hex = 6 */}
          <polygon points="50,40 70,40 80,60 70,80 50,80 40,60" fill="none" stroke="#f59e0b" strokeWidth="2.5" />
          <text x="45" y="105" fill="#fbbf24" fontSize="10" fontWeight="bold">Stage 1: 6</text>
          
          {/* Stage 2: 2 hex sharing 1 side = 11 */}
          <g transform="translate(90, 0)">
            <polygon points="50,40 70,40 80,60 70,80 50,80 40,60" fill="none" stroke="#f59e0b" strokeWidth="2.5" />
            <polygon points="80,60 100,40 120,40 130,60 120,80 100,80" fill="none" stroke="#10b981" strokeWidth="2.5" />
            <text x="65" y="105" fill="#86efac" fontSize="10" fontWeight="bold">Stage 2: 11</text>
          </g>

          {/* Stage 3: 3 hex = 16 */}
          <g transform="translate(200, 0)">
            <polygon points="40,40 55,40 65,60 55,80 40,80 30,60" fill="none" stroke="#f59e0b" strokeWidth="2" />
            <polygon points="65,60 75,40 90,40 100,60 90,80 75,80" fill="none" stroke="#10b981" strokeWidth="2" />
            <polygon points="100,60 110,40 125,40 135,60 125,80 110,80" fill="none" stroke="#38bdf8" strokeWidth="2" />
            <text x="60" y="105" fill="#38bdf8" fontSize="10" fontWeight="bold">Stage 3: 16</text>
          </g>
          <text x="140" y="128" fill="#f8fafc" fontSize="11" fontWeight="bold">General Rule = 5n + 1</text>
        </svg>
      );

    // CHAPTER 3
    case 'ishango_bone_tallies':
      return (
        <svg viewBox="0 0 360 130" className="w-full max-w-[340px] h-auto">
          {/* Bone illustration */}
          <path d="M 40 55 C 20 40 20 70 40 55 L 320 55 C 340 40 340 70 320 55 Z" fill="#d97706" fillOpacity="0.2" stroke="#d97706" strokeWidth="2" />
          <rect x="50" y="45" width="260" height="20" rx="4" fill="#78350f" fillOpacity="0.3" stroke="#b45309" />
          
          {/* Tally notches grouped as 11, 13, 17, 19 */}
          <text x="65" y="38" fill="#fde68a" fontSize="10" fontWeight="bold">11</text>
          <line x1="68" y1="46" x2="68" y2="62" stroke="#fef08a" strokeWidth="1.5" />
          <line x1="72" y1="46" x2="72" y2="62" stroke="#fef08a" strokeWidth="1.5" />
          <line x1="76" y1="46" x2="76" y2="62" stroke="#fef08a" strokeWidth="1.5" />
          
          <text x="125" y="38" fill="#fde68a" fontSize="10" fontWeight="bold">13</text>
          <line x1="128" y1="46" x2="128" y2="62" stroke="#fef08a" strokeWidth="1.5" />
          <line x1="132" y1="46" x2="132" y2="62" stroke="#fef08a" strokeWidth="1.5" />
          
          <text x="195" y="38" fill="#fde68a" fontSize="10" fontWeight="bold">17</text>
          <line x1="198" y1="46" x2="198" y2="62" stroke="#fef08a" strokeWidth="1.5" />
          
          <text x="265" y="38" fill="#fde68a" fontSize="10" fontWeight="bold">19</text>
          <line x1="268" y1="46" x2="268" y2="62" stroke="#fef08a" strokeWidth="1.5" />
          
          <text x="80" y="100" fill="#fcd34d" fontSize="11" fontWeight="bold">Prime Numbers (20,000 BCE)</text>
          <text x="95" y="115" fill="#94a3b8" fontSize="9">Notches carved into bone</text>
        </svg>
      );

    case 'debt_fortune_model':
      return (
        <svg viewBox="0 0 360 140" className="w-full max-w-[340px] h-auto">
          {/* Number line */}
          <line x1="20" y1="60" x2="340" y2="60" stroke="#94a3b8" strokeWidth="2" markerEnd="url(#arrow)" />
          <line x1="20" y1="60" x2="340" y2="60" stroke="#94a3b8" strokeWidth="2" markerStart="url(#arrow)" />
          
          {/* Center Zero */}
          <circle cx="180" cy="60" r="4" fill="#fbbf24" />
          <text x="175" y="80" fill="#fbbf24" fontSize="11" fontWeight="bold">0 (Śhūnya)</text>
          
          {/* Negative / Debts */}
          <rect x="30" y="20" width="130" height="28" rx="4" fill="#ef4444" fillOpacity="0.2" stroke="#ef4444" />
          <text x="40" y="38" fill="#fca5a5" fontSize="10" fontWeight="bold">← Debts (Ṛiṇa) [ - ]</text>
          
          {/* Positive / Fortunes */}
          <rect x="200" y="20" width="140" height="28" rx="4" fill="#10b981" fillOpacity="0.2" stroke="#10b981" />
          <text x="210" y="38" fill="#86efac" fontSize="10" fontWeight="bold">Fortunes (Dhana) [ + ] →</text>
          
          <text x="60" y="115" fill="#f8fafc" fontSize="11" fontWeight="bold">Brahmagupta (628 CE): (−3) × (−4) = +12</text>
        </svg>
      );

    case 'rational_density_line':
      return (
        <svg viewBox="0 0 360 130" className="w-full max-w-[340px] h-auto">
          <line x1="30" y1="65" x2="330" y2="65" stroke="#94a3b8" strokeWidth="2" />
          
          {/* Points 1 and 2 */}
          <line x1="60" y1="55" x2="60" y2="75" stroke="#ffffff" strokeWidth="2" />
          <text x="56" y="95" fill="#ffffff" fontSize="12" fontWeight="bold">1</text>
          
          <line x1="300" y1="55" x2="300" y2="75" stroke="#ffffff" strokeWidth="2" />
          <text x="296" y="95" fill="#ffffff" fontSize="12" fontWeight="bold">2</text>
          
          {/* Midpoint (3/2) */}
          <circle cx="180" cy="65" r="4.5" fill="#38bdf8" />
          <text x="172" y="50" fill="#38bdf8" fontSize="11" fontWeight="bold">3/2</text>
          
          {/* Sub-midpoint (5/4) */}
          <circle cx="120" cy="65" r="3.5" fill="#f43f5e" />
          <text x="112" y="95" fill="#fca5a5" fontSize="10" fontWeight="bold">5/4</text>
          
          <text x="90" y="120" fill="#cbd5e1" fontSize="10">Average (a+b)/2 is always in between</text>
        </svg>
      );

    case 'cyclic_number_wheel':
      return (
        <svg viewBox="0 0 340 160" className="w-full max-w-[320px] h-auto">
          <circle cx="90" cy="80" r="55" fill="#1e1b4b" stroke="#818cf8" strokeWidth="2" />
          {/* Digits 1,4,2,8,5,7 around circle */}
          <text x="85" y="45" fill="#c7d2fe" fontSize="13" fontWeight="bold">1</text>
          <text x="120" y="60" fill="#c7d2fe" fontSize="13" fontWeight="bold">4</text>
          <text x="125" y="105" fill="#c7d2fe" fontSize="13" fontWeight="bold">2</text>
          <text x="85" y="125" fill="#c7d2fe" fontSize="13" fontWeight="bold">8</text>
          <text x="50" y="105" fill="#c7d2fe" fontSize="13" fontWeight="bold">5</text>
          <text x="55" y="60" fill="#c7d2fe" fontSize="13" fontWeight="bold">7</text>
          
          <text x="75" y="85" fill="#fbbf24" fontSize="10" fontWeight="bold">1/7</text>
          
          {/* Arithmetic block */}
          <rect x="170" y="35" width="150" height="90" rx="6" fill="#1e293b" stroke="#475569" />
          <text x="180" y="60" fill="#94a3b8" fontSize="10">142857 × 1 = 142857</text>
          <text x="180" y="80" fill="#94a3b8" fontSize="10">142857 × 2 = 285714</text>
          <text x="180" y="100" fill="#38bdf8" fontSize="11" fontWeight="bold">142857 × 3 = 428571</text>
        </svg>
      );

    case 'theodorus_spiral':
      return (
        <svg viewBox="0 0 340 180" className="w-full max-w-[320px] h-auto">
          {/* Origin */}
          <circle cx="160" cy="110" r="3" fill="#fbbf24" />
          {/* T1: base 1, height 1 -> hyp √2 */}
          <polygon points="160,110 210,110 210,60" fill="#38bdf8" fillOpacity="0.2" stroke="#38bdf8" strokeWidth="1.5" />
          <text x="195" y="80" fill="#38bdf8" fontSize="9" fontWeight="bold">√2</text>
          
          {/* T2: √2 + 1 -> √3 */}
          <polygon points="160,110 210,60 170,25" fill="#10b981" fillOpacity="0.2" stroke="#10b981" strokeWidth="1.5" />
          <text x="175" y="45" fill="#10b981" fontSize="9" fontWeight="bold">√3</text>
          
          {/* T3: √3 + 1 -> √4 = 2 */}
          <polygon points="160,110 170,25 120,35" fill="#f43f5e" fillOpacity="0.2" stroke="#f43f5e" strokeWidth="1.5" />
          <text x="130" y="55" fill="#f43f5e" fontSize="10" fontWeight="bold">√4 = 2</text>
          
          <text x="80" y="155" fill="#f8fafc" fontSize="11" fontWeight="bold">Square Root Spiral (Spiral of Theodorus)</text>
        </svg>
      );

    // CHAPTER 4
    case 'square_identity_tile':
      return (
        <svg viewBox="0 0 340 180" className="w-full max-w-[320px] h-auto">
          {/* Outer square side (a+b) */}
          <rect x="80" y="20" width="140" height="140" fill="none" stroke="#cbd5e1" strokeWidth="1.5" />
          
          {/* Region a² */}
          <rect x="80" y="20" width="90" height="90" fill="#3b82f6" fillOpacity="0.5" stroke="#60a5fa" strokeWidth="1.5" />
          <text x="115" y="70" fill="#ffffff" fontSize="14" fontWeight="bold">a²</text>
          
          {/* Region ab top right */}
          <rect x="170" y="20" width="50" height="90" fill="#10b981" fillOpacity="0.4" stroke="#34d399" strokeWidth="1.5" />
          <text x="185" y="70" fill="#ffffff" fontSize="12" fontWeight="bold">ab</text>
          
          {/* Region ab bottom left */}
          <rect x="80" y="110" width="90" height="50" fill="#10b981" fillOpacity="0.4" stroke="#34d399" strokeWidth="1.5" />
          <text x="115" y="140" fill="#ffffff" fontSize="12" fontWeight="bold">ab</text>
          
          {/* Region b² bottom right */}
          <rect x="170" y="110" width="50" height="50" fill="#ec4899" fillOpacity="0.5" stroke="#f472b6" strokeWidth="1.5" />
          <text x="188" y="140" fill="#ffffff" fontSize="12" fontWeight="bold">b²</text>
          
          {/* Labels */}
          <text x="120" y="12" fill="#cbd5e1" fontSize="10">a</text>
          <text x="190" y="12" fill="#cbd5e1" fontSize="10">b</text>
          <text x="240" y="90" fill="#38bdf8" fontSize="11" fontWeight="bold">(a + b)² = a² + 2ab + b²</text>
        </svg>
      );

    case 'algebra_tiles_factor':
      return (
        <svg viewBox="0 0 340 180" className="w-full max-w-[320px] h-auto">
          {/* x² block */}
          <rect x="80" y="30" width="80" height="80" fill="#eab308" fillOpacity="0.4" stroke="#eab308" strokeWidth="1.5" />
          <text x="110" y="75" fill="#fef08a" fontSize="14" fontWeight="bold">x²</text>
          
          {/* 3 x-tiles on right */}
          <rect x="160" y="30" width="60" height="80" fill="#3b82f6" fillOpacity="0.3" stroke="#60a5fa" strokeWidth="1.5" />
          <text x="180" y="75" fill="#93c5fd" fontSize="12" fontWeight="bold">3x</text>
          
          {/* 4 x-tiles on bottom */}
          <rect x="80" y="110" width="80" height="45" fill="#3b82f6" fillOpacity="0.3" stroke="#60a5fa" strokeWidth="1.5" />
          <text x="110" y="138" fill="#93c5fd" fontSize="12" fontWeight="bold">4x</text>
          
          {/* 12 unit tiles */}
          <rect x="160" y="110" width="60" height="45" fill="#10b981" fillOpacity="0.4" stroke="#34d399" strokeWidth="1.5" />
          <text x="180" y="138" fill="#86efac" fontSize="12" fontWeight="bold">12</text>
          
          {/* Dimensions */}
          <text x="105" y="20" fill="#cbd5e1" fontSize="10">x</text>
          <text x="185" y="20" fill="#cbd5e1" fontSize="10">+ 3</text>
          <text x="60" y="75" fill="#cbd5e1" fontSize="10">x</text>
          <text x="50" y="138" fill="#cbd5e1" fontSize="10">+ 4</text>
          
          <text x="235" y="90" fill="#f8fafc" fontSize="11" fontWeight="bold">(x + 3)(x + 4)</text>
        </svg>
      );

    case 'shridharacharya_square':
      return (
        <div className="flex flex-col items-center justify-center p-2 text-center">
          <div className="text-amber-400 font-mono text-sm mb-1 font-bold">Śhrīdharāchārya’s Rule (750 CE)</div>
          <div className="bg-slate-800 border border-slate-700 px-4 py-2 rounded-lg font-mono text-xs text-slate-200">
            55² = (55 + 5)(55 − 5) + 5²<br />
            = (60 × 50) + 25 = 3000 + 25 = <span className="text-emerald-400 font-bold text-sm">3025</span>
          </div>
        </div>
      );

    case 'trinomial_cube_view':
    case 'rational_fraction_diagram':
      return (
        <div className="flex flex-col items-center justify-center p-3 text-center">
          <div className="text-cyan-300 font-mono text-sm font-bold mb-2">Algebraic Simplification</div>
          <div className="bg-slate-800/90 border border-slate-700 p-3 rounded-lg font-mono text-xs text-slate-300">
            <span className="text-amber-300">Numerator:</span> x² − 7x + 12 = (x − 3)(x − 4)<br />
            <span className="text-emerald-300">Denominator:</span> 5x² + 5x − 100 = 5(x − 4)(x + 5)<br />
            <div className="mt-2 border-t border-slate-600 pt-1 text-sky-400 font-bold">
              Cancelled common factor: (x − 4)
            </div>
          </div>
        </div>
      );

    // CHAPTER 5
    case 'circle_chord_distance':
      return (
        <svg viewBox="0 0 340 180" className="w-full max-w-[320px] h-auto">
          {/* Circle */}
          <circle cx="140" cy="90" r="70" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
          <circle cx="140" cy="90" r="3.5" fill="#f59e0b" />
          <text x="125" y="85" fill="#fbbf24" fontSize="10" fontWeight="bold">O (Centre)</text>
          
          {/* Vertical chord */}
          <line x1="180" y1="35" x2="180" y2="145" stroke="#f43f5e" strokeWidth="2.5" />
          <text x="185" y="35" fill="#fca5a5" fontSize="10">A</text>
          <text x="185" y="150" fill="#fca5a5" fontSize="10">B</text>
          
          {/* Perpendicular from center to M */}
          <line x1="140" y1="90" x2="180" y2="90" stroke="#10b981" strokeWidth="2" />
          <text x="148" y="105" fill="#6ee7b7" fontSize="10" fontWeight="bold">d = 5</text>
          
          {/* Radius OA */}
          <line x1="140" y1="90" x2="180" y2="35" stroke="#e2e8f0" strokeWidth="1.5" strokeDasharray="3 3" />
          <text x="145" y="55" fill="#cbd5e1" fontSize="10">r = 13</text>
          
          {/* Right angle symbol */}
          <rect x="170" y="80" width="10" height="10" fill="none" stroke="#ffffff" strokeWidth="1" />
          
          <text x="225" y="80" fill="#f8fafc" fontSize="11" fontWeight="bold">AM = √(13²−5²)</text>
          <text x="225" y="98" fill="#f43f5e" fontSize="12" fontWeight="bold">Chord = 24 cm</text>
        </svg>
      );

    case 'arc_subtended_angle':
      return (
        <svg viewBox="0 0 340 180" className="w-full max-w-[320px] h-auto">
          <circle cx="130" cy="90" r="65" fill="#1e293b" stroke="#60a5fa" strokeWidth="2" />
          <circle cx="130" cy="90" r="3.5" fill="#fbbf24" />
          <text x="115" y="95" fill="#fbbf24" fontSize="10">O</text>
          
          {/* Points A and B */}
          <circle cx="175" cy="135" r="4" fill="#38bdf8" />
          <text x="180" y="145" fill="#38bdf8" fontSize="10" fontWeight="bold">B</text>
          <circle cx="175" cy="45" r="4" fill="#38bdf8" />
          <text x="180" y="40" fill="#38bdf8" fontSize="10" fontWeight="bold">A</text>
          
          {/* Point C on opposite circumference */}
          <circle cx="65" cy="90" r="4" fill="#f43f5e" />
          <text x="48" y="95" fill="#fca5a5" fontSize="10" fontWeight="bold">C</text>
          
          {/* Radii OA, OB */}
          <line x1="130" y1="90" x2="175" y2="45" stroke="#fbbf24" strokeWidth="1.5" />
          <line x1="130" y1="90" x2="175" y2="135" stroke="#fbbf24" strokeWidth="1.5" />
          <text x="140" y="93" fill="#fef08a" fontSize="10" fontWeight="bold">70°</text>
          
          {/* Chords CA, CB */}
          <line x1="65" y1="90" x2="175" y2="45" stroke="#f43f5e" strokeWidth="1.5" />
          <line x1="65" y1="90" x2="175" y2="135" stroke="#f43f5e" strokeWidth="1.5" />
          <text x="75" y="93" fill="#fca5a5" fontSize="10" fontWeight="bold">35°</text>
          
          <text x="210" y="80" fill="#f8fafc" fontSize="10" fontWeight="bold">Theorem 9:</text>
          <text x="210" y="95" fill="#93c5fd" fontSize="10">∠ACB = ½ ∠AOB</text>
          <text x="210" y="110" fill="#fca5a5" fontSize="11" fontWeight="bold">= 35°</text>
        </svg>
      );

    case 'semicircle_angle':
      return (
        <svg viewBox="0 0 340 170" className="w-full max-w-[320px] h-auto">
          {/* Semicircle */}
          <path d="M 50 120 A 80 80 0 0 1 210 120 Z" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
          
          {/* Diameter AB */}
          <line x1="50" y1="120" x2="210" y2="120" stroke="#f59e0b" strokeWidth="2.5" />
          <circle cx="130" cy="120" r="3.5" fill="#fbbf24" />
          <text x="35" y="125" fill="#fde68a" fontSize="11" fontWeight="bold">A</text>
          <text x="215" y="125" fill="#fde68a" fontSize="11" fontWeight="bold">B</text>
          <text x="125" y="135" fill="#fbbf24" fontSize="10">O</text>
          
          {/* Point C */}
          <circle cx="110" cy="45" r="4.5" fill="#f43f5e" />
          <text x="105" y="35" fill="#fca5a5" fontSize="11" fontWeight="bold">C</text>
          
          {/* Lines CA, CB */}
          <line x1="50" y1="120" x2="110" y2="45" stroke="#38bdf8" strokeWidth="2" />
          <line x1="210" y1="120" x2="110" y2="45" stroke="#38bdf8" strokeWidth="2" />
          
          <text x="230" y="70" fill="#f8fafc" fontSize="11" fontWeight="bold">Angle in a Semicircle</text>
          <text x="230" y="90" fill="#38bdf8" fontSize="13" fontWeight="bold">∠ACB = 90°</text>
        </svg>
      );

    case 'cyclic_quadrilateral':
      return (
        <svg viewBox="0 0 340 180" className="w-full max-w-[320px] h-auto">
          <circle cx="130" cy="90" r="65" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
          
          {/* Vertices A, B, C, D */}
          <polygon points="90,40 175,55 165,140 80,125" fill="rgba(244, 63, 94, 0.15)" stroke="#f43f5e" strokeWidth="2" />
          
          <text x="75" y="38" fill="#fca5a5" fontSize="10" fontWeight="bold">A (75°)</text>
          <text x="180" y="55" fill="#6ee7b7" fontSize="10" fontWeight="bold">B (110°)</text>
          <text x="170" y="152" fill="#fca5a5" fontSize="10" fontWeight="bold">C (105°)</text>
          <text x="60" y="135" fill="#6ee7b7" fontSize="10" fontWeight="bold">D (70°)</text>
          
          <text x="220" y="70" fill="#f8fafc" fontSize="10" fontWeight="bold">Theorem 11:</text>
          <text x="220" y="90" fill="#fca5a5" fontSize="10">∠A + ∠C = 180°</text>
          <text x="220" y="110" fill="#6ee7b7" fontSize="10">∠B + ∠D = 180°</text>
        </svg>
      );

    case 'parallel_chords_opposite':
      return (
        <svg viewBox="0 0 340 180" className="w-full max-w-[320px] h-auto">
          <circle cx="140" cy="90" r="60" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
          <circle cx="140" cy="90" r="3" fill="#fbbf24" />
          <text x="125" y="94" fill="#fbbf24" fontSize="10">O</text>
          
          {/* Top chord 8 cm at dist 3 */}
          <line x1="90" y1="55" x2="190" y2="55" stroke="#f43f5e" strokeWidth="2" />
          <text x="195" y="58" fill="#fca5a5" fontSize="9">8 cm</text>
          
          {/* Bottom chord 6 cm at dist 4 */}
          <line x1="100" y1="135" x2="180" y2="135" stroke="#10b981" strokeWidth="2" />
          <text x="185" y="138" fill="#86efac" fontSize="9">6 cm</text>
          
          {/* Vertical distance line */}
          <line x1="140" y1="55" x2="140" y2="135" stroke="#e2e8f0" strokeWidth="1.5" strokeDasharray="2 2" />
          <text x="145" y="75" fill="#fca5a5" fontSize="9">d₁ = 3</text>
          <text x="145" y="115" fill="#86efac" fontSize="9">d₂ = 4</text>
          
          <text x="220" y="90" fill="#f8fafc" fontSize="11" fontWeight="bold">Total Dist = 7 cm</text>
        </svg>
      );

    // CHAPTER 6
    case 'pi_history_timeline':
      return (
        <div className="flex flex-col items-center justify-center p-2 text-center w-full">
          <div className="text-xs text-amber-400 font-bold mb-1">Zu Chongzhi’s Close Ratio (480 CE)</div>
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-2.5 font-mono text-xs">
            <span className="text-cyan-400 text-base font-bold">π ≈ 355 / 113</span>
            <div className="text-slate-400 text-[10px] mt-1">= 3.14159292... (World Record for 800+ yrs)</div>
          </div>
        </div>
      );

    case 'running_track_stagger':
      return (
        <svg viewBox="0 0 360 170" className="w-full max-w-[340px] h-auto">
          {/* Outer track */}
          <path d="M 100 30 L 260 30 A 50 50 0 0 1 260 130 L 100 130 A 50 50 0 0 1 100 30 Z" fill="#b91c1c" fillOpacity="0.4" stroke="#ef4444" strokeWidth="2" />
          {/* Inner track */}
          <path d="M 100 50 L 260 50 A 30 30 0 0 1 260 110 L 100 110 A 30 30 0 0 1 100 50 Z" fill="#0f172a" stroke="#ffffff" strokeWidth="1.5" />
          
          {/* Lane stagger markers */}
          <line x1="85" y1="130" x2="85" y2="110" stroke="#fbbf24" strokeWidth="2.5" />
          <text x="45" y="125" fill="#fde68a" fontSize="9" fontWeight="bold">Stagger Start</text>
          
          <text x="145" y="85" fill="#f8fafc" fontSize="12" fontWeight="bold">400 m Track</text>
          <text x="135" y="100" fill="#cbd5e1" fontSize="9">Outer radius is larger</text>
        </svg>
      );

    case 'heron_triangle':
      return (
        <svg viewBox="0 0 340 160" className="w-full max-w-[320px] h-auto">
          <polygon points="60,120 260,120 180,40" fill="rgba(56, 189, 248, 0.15)" stroke="#38bdf8" strokeWidth="2" />
          <text x="150" y="135" fill="#38bdf8" fontSize="11" fontWeight="bold">c = 9 cm</text>
          <text x="100" y="70" fill="#38bdf8" fontSize="11" fontWeight="bold">a = 7 cm</text>
          <text x="225" y="70" fill="#38bdf8" fontSize="11" fontWeight="bold">b = 8 cm</text>
          
          <text x="210" y="45" fill="#fef08a" fontSize="10" fontWeight="bold">s = 24/2 = 12</text>
          <text x="190" y="150" fill="#10b981" fontSize="11" fontWeight="bold">Area = 12√5 cm²</text>
        </svg>
      );

    case 'brahmagupta_quad_area':
    case 'circle_sector_area':
      return (
        <svg viewBox="0 0 340 160" className="w-full max-w-[320px] h-auto">
          <path d="M 120 90 L 200 90 A 80 80 0 0 0 160 20 Z" fill="rgba(244, 63, 94, 0.3)" stroke="#f43f5e" strokeWidth="2" />
          <circle cx="120" cy="90" r="3" fill="#fbbf24" />
          <text x="105" y="95" fill="#fbbf24" fontSize="10">O</text>
          
          <line x1="120" y1="90" x2="200" y2="90" stroke="#cbd5e1" strokeWidth="1.5" />
          <line x1="120" y1="90" x2="160" y2="20" stroke="#cbd5e1" strokeWidth="1.5" />
          
          <text x="150" y="105" fill="#cbd5e1" fontSize="10">r = 7 cm</text>
          <text x="135" y="75" fill="#fca5a5" fontSize="10" fontWeight="bold">60°</text>
          
          <text x="215" y="60" fill="#f8fafc" fontSize="10" fontWeight="bold">Sector Formula:</text>
          <text x="215" y="78" fill="#38bdf8" fontSize="10">(60°/360°) × πr²</text>
          <text x="215" y="98" fill="#4ade80" fontSize="11" fontWeight="bold">= 77/3 cm²</text>
        </svg>
      );

    // CHAPTER 7
    case 'die_probability_comparison':
      return (
        <svg viewBox="0 0 340 150" className="w-full max-w-[320px] h-auto">
          {/* 6-sided die showing 4 */}
          <rect x="50" y="40" width="70" height="70" rx="10" fill="#3b82f6" stroke="#93c5fd" strokeWidth="2" />
          <circle cx="70" cy="60" r="4.5" fill="#ffffff" />
          <circle cx="100" cy="60" r="4.5" fill="#ffffff" />
          <circle cx="70" cy="90" r="4.5" fill="#ffffff" />
          <circle cx="100" cy="90" r="4.5" fill="#ffffff" />
          
          <rect x="150" y="30" width="170" height="90" rx="8" fill="#1e293b" stroke="#334155" />
          <text x="160" y="55" fill="#38bdf8" fontSize="10" fontWeight="bold">Experimental (50 rolls):</text>
          <text x="160" y="70" fill="#ffffff" fontSize="11">8 / 50 = 0.16 (16%)</text>
          
          <text x="160" y="95" fill="#eab308" fontSize="10" fontWeight="bold">Theoretical (fair die):</text>
          <text x="160" y="110" fill="#ffffff" fontSize="11">1 / 6 ≈ 0.167 (16.7%)</text>
        </svg>
      );

    case 'coin_flips_memory':
      return (
        <div className="flex flex-col items-center justify-center p-2 text-center">
          <div className="text-xs text-rose-400 font-bold mb-2">Gambler’s Fallacy: Coin Has No Memory</div>
          <div className="flex gap-1.5 mb-2">
            {['H', 'H', 'H', 'H', 'H', 'H'].map((side, i) => (
              <div key={i} className="w-8 h-8 rounded-full bg-amber-500/30 border border-amber-400 text-amber-300 font-bold flex items-center justify-center text-xs">
                {side}
              </div>
            ))}
            <div className="w-8 h-8 rounded-full bg-cyan-500/30 border border-cyan-400 text-cyan-300 font-bold flex items-center justify-center text-xs animate-pulse">
              ?
            </div>
          </div>
          <div className="text-slate-300 font-mono text-xs">
            Next Flip: P(Tails) is still <span className="text-emerald-400 font-bold">50% (1/2)</span>
          </div>
        </div>
      );

    case 'tree_diagram_two_coins':
      return (
        <svg viewBox="0 0 360 170" className="w-full max-w-[340px] h-auto">
          {/* Root */}
          <circle cx="40" cy="85" r="4" fill="#fbbf24" />
          
          {/* Branch 1 */}
          <line x1="40" y1="85" x2="110" y2="45" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="40" y1="85" x2="110" y2="125" stroke="#94a3b8" strokeWidth="1.5" />
          
          <circle cx="110" cy="45" r="10" fill="#3b82f6" />
          <text x="106" y="49" fill="#ffffff" fontSize="10" fontWeight="bold">H</text>
          
          <circle cx="110" cy="125" r="10" fill="#64748b" />
          <text x="107" y="129" fill="#ffffff" fontSize="10" fontWeight="bold">T</text>
          
          {/* Sub branches */}
          <line x1="120" y1="45" x2="180" y2="25" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="120" y1="45" x2="180" y2="65" stroke="#94a3b8" strokeWidth="1.5" />
          <circle cx="180" cy="25" r="8" fill="#3b82f6" /><text x="177" y="28" fill="#fff" fontSize="8">H</text>
          <circle cx="180" cy="65" r="8" fill="#64748b" /><text x="178" y="68" fill="#fff" fontSize="8">T</text>
          
          <line x1="120" y1="125" x2="180" y2="105" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="120" y1="125" x2="180" y2="145" stroke="#94a3b8" strokeWidth="1.5" />
          <circle cx="180" cy="105" r="8" fill="#3b82f6" /><text x="177" y="108" fill="#fff" fontSize="8">H</text>
          <circle cx="180" cy="145" r="8" fill="#64748b" /><text x="178" y="148" fill="#fff" fontSize="8">T</text>
          
          {/* Outcomes */}
          <text x="210" y="28" fill="#86efac" fontSize="11" fontWeight="bold">HH (✓)</text>
          <text x="210" y="68" fill="#86efac" fontSize="11" fontWeight="bold">HT (✓)</text>
          <text x="210" y="108" fill="#86efac" fontSize="11" fontWeight="bold">TH (✓)</text>
          <text x="210" y="148" fill="#fca5a5" fontSize="11">TT</text>
          
          <text x="270" y="88" fill="#f8fafc" fontSize="11" fontWeight="bold">P(≥1 H) = 3/4</text>
        </svg>
      );

    case 'probability_letters':
    case 'law_of_large_numbers':
      return (
        <div className="flex flex-col items-center justify-center p-2 text-center">
          <div className="text-xs text-sky-400 font-bold mb-2">Word Letter Sample Space</div>
          <div className="flex flex-wrap gap-1 justify-center max-w-[280px]">
            {'PROBABILITY'.split('').map((char, i) => (
              <span
                key={i}
                className={`px-2 py-1 rounded text-xs font-mono font-bold ${
                  char === 'B' ? 'bg-rose-500 text-white shadow-lg' : 'bg-slate-800 text-slate-300 border border-slate-700'
                }`}
              >
                {char}
              </span>
            ))}
          </div>
          <div className="text-[11px] text-slate-400 mt-2 font-mono">
            Total letters: 11 | Favourable &#39;B&#39;s: <span className="text-rose-400 font-bold">2</span> | P(B) = 2/11
          </div>
        </div>
      );

    // CHAPTER 8
    case 'ap_sequence_bars':
      return (
        <svg viewBox="0 0 340 150" className="w-full max-w-[320px] h-auto">
          {/* Bar 1: 3 */}
          <rect x="30" y="110" width="30" height="20" rx="3" fill="#38bdf8" />
          <text x="40" y="105" fill="#38bdf8" fontSize="10">t₁=3</text>
          
          {/* Bar 2: 8 */}
          <rect x="75" y="90" width="30" height="40" rx="3" fill="#38bdf8" />
          <text x="85" y="85" fill="#38bdf8" fontSize="10">t₂=8</text>
          
          {/* Bar 3: 13 */}
          <rect x="120" y="70" width="30" height="60" rx="3" fill="#38bdf8" />
          <text x="125" y="65" fill="#38bdf8" fontSize="10">t₃=13</text>
          
          {/* Bar 4: 18 */}
          <rect x="165" y="50" width="30" height="80" rx="3" fill="#38bdf8" />
          <text x="170" y="45" fill="#38bdf8" fontSize="10">t₄=18</text>
          
          <text x="215" y="80" fill="#f8fafc" fontSize="11" fontWeight="bold">AP: a = 3, d = 5</text>
          <text x="215" y="100" fill="#4ade80" fontSize="12" fontWeight="bold">t₂₆ = 3 + 25(5) = 128</text>
        </svg>
      );

    case 'triangular_dots_sum':
      return (
        <svg viewBox="0 0 340 150" className="w-full max-w-[320px] h-auto">
          {/* Āryabhaṭa sum illustration */}
          <rect x="30" y="25" width="130" height="90" rx="6" fill="#1e293b" stroke="#60a5fa" strokeWidth="1.5" />
          <line x1="30" y1="115" x2="160" y2="25" stroke="#f43f5e" strokeWidth="2" strokeDasharray="3 3" />
          
          <text x="40" y="50" fill="#93c5fd" fontSize="9">Sum = 1+2+...+n</text>
          <text x="40" y="100" fill="#cbd5e1" fontSize="9">Rectangle = n × (n+1)</text>
          
          <text x="180" y="50" fill="#fde68a" fontSize="11" fontWeight="bold">Āryabhaṭīya (499 CE)</text>
          <text x="180" y="75" fill="#38bdf8" fontSize="11" fontWeight="bold">Sₙ = n(n + 1) / 2</text>
          <text x="180" y="98" fill="#4ade80" fontSize="12" fontWeight="bold">S₂₀ = 20×21 / 2 = 210</text>
        </svg>
      );

    case 'gp_growth_curve':
      return (
        <svg viewBox="0 0 340 150" className="w-full max-w-[320px] h-auto">
          <line x1="30" y1="120" x2="310" y2="120" stroke="#64748b" strokeWidth="1" />
          <line x1="40" y1="130" x2="40" y2="20" stroke="#64748b" strokeWidth="1" />
          
          {/* Exponential curve */}
          <path d="M 40 118 Q 150 110 300 25" fill="none" stroke="#ec4899" strokeWidth="2.5" />
          
          <circle cx="50" cy="116" r="3.5" fill="#f472b6" /><text x="55" y="112" fill="#f472b6" fontSize="8">t₁=2</text>
          <circle cx="100" cy="110" r="3.5" fill="#f472b6" /><text x="105" y="106" fill="#f472b6" fontSize="8">t₂=6</text>
          <circle cx="160" cy="95" r="3.5" fill="#f472b6" /><text x="165" y="90" fill="#f472b6" fontSize="8">t₃=18</text>
          <circle cx="230" cy="65" r="3.5" fill="#f472b6" /><text x="235" y="60" fill="#f472b6" fontSize="8">t₄=54</text>
          
          <text x="210" y="138" fill="#f8fafc" fontSize="10" fontWeight="bold">GP: a = 2, r = 3</text>
        </svg>
      );

    case 'sierpinski_fractal_visual':
      return (
        <svg viewBox="0 0 360 140" className="w-full max-w-[340px] h-auto">
          {/* Stage 0 */}
          <polygon points="40,90 20,130 60,130" fill="#0284c7" />
          <text x="25" y="142" fill="#93c5fd" fontSize="9">Stage 0: 1</text>
          
          {/* Stage 1 */}
          <g transform="translate(70, 0)">
            <polygon points="40,90 20,130 60,130" fill="#0284c7" />
            <polygon points="40,130 30,110 50,110" fill="#0f172a" />
            <text x="25" y="142" fill="#93c5fd" fontSize="9">Stage 1: 3</text>
          </g>

          {/* Stage 2 */}
          <g transform="translate(150, 0)">
            <polygon points="40,90 20,130 60,130" fill="#0284c7" />
            <polygon points="40,130 30,110 50,110" fill="#0f172a" />
            <polygon points="30,110 25,120 35,120" fill="#0f172a" />
            <polygon points="50,110 45,120 55,120" fill="#0f172a" />
            <polygon points="40,90 35,100 45,100" fill="#0f172a" />
            <text x="25" y="142" fill="#93c5fd" fontSize="9">Stage 2: 9</text>
          </g>
          
          <text x="250" y="105" fill="#f8fafc" fontSize="11" fontWeight="bold">Sierpiński Fractal</text>
          <text x="250" y="125" fill="#38bdf8" fontSize="12" fontWeight="bold">tₙ = 3ⁿ</text>
        </svg>
      );

    case 'fibonacci_spiral_tiles':
      return (
        <div className="flex flex-col items-center justify-center p-2 text-center">
          <div className="text-xs text-amber-400 font-bold mb-1">Virahānka Recurrence (7th c. CE)</div>
          <div className="bg-slate-800 border border-slate-700 px-3 py-2 rounded-lg font-mono text-xs text-slate-200">
            Vₙ = Vₙ₋₁ + Vₙ₋₂<br />
            1, 2, 3, 5, 8, 13, 21, <span className="text-emerald-400 font-bold">34</span>, <span className="text-emerald-400 font-bold">55</span>...
          </div>
        </div>
      );

    default:
      return (
        <div className="p-4 text-slate-400 text-xs font-mono">
          [Standard Mathematical Figure: {type}]
        </div>
      );
  }
}
