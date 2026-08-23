import React, { useState } from 'react';
import { 
  BookOpen, 
  Sparkles, 
  ChevronRight, 
  RotateCw, 
  Search, 
  Layers, 
  GraduationCap, 
  Check, 
  Copy,
  X,
  Sigma,
  Pi,
  Binary
} from 'lucide-react';

interface FormulaItem {
  id: string;
  name: string;
  formula: string;
  explanation: string;
  example?: string;
  tags: string[];
}

interface ChapterFormulas {
  chapterNumber: number;
  chapterTitle: string;
  formulas: FormulaItem[];
}

const FORMULAS_DATA: ChapterFormulas[] = [
  {
    chapterNumber: 1,
    chapterTitle: 'Real Numbers (மெய் எண்கள்)',
    formulas: [
      {
        id: 'c1-f1',
        name: 'Product of Radicals / Roots',
        formula: '√(a · b) = √a · √b  (for positive reals a, b)',
        explanation: 'The square root of a product is equal to the product of square roots.',
        example: '√(12) = √(4 · 3) = 2√3',
        tags: ['Radicals', 'Surds', 'Irrational']
      },
      {
        id: 'c1-f2',
        name: 'Rationalizing Conjugate Denominators',
        formula: '1 / (a + √b) = (a - √b) / (a² - b)',
        explanation: 'Multiply both numerator and denominator by conjugate (a - √b) using identity (a+b)(a-b) = a² - b².',
        example: '1/(3 + √2) = (3 - √2)/(9 - 2) = (3 - √2)/7',
        tags: ['Rationalization', 'Conjugates']
      },
      {
        id: 'c1-f3',
        name: 'Laws of Exponents for Real Numbers',
        formula: 'a^m · a^n = a^(m+n),  (a^m)^n = a^(mn),  a^m / a^n = a^(m-n),  a^(p/q) = ⁿ√(a^p)',
        explanation: 'Standard exponential laws apply to all rational and real exponents where base a > 0.',
        tags: ['Exponents', 'Powers']
      }
    ]
  },
  {
    chapterNumber: 2,
    chapterTitle: 'Polynomials (பல்லுறுப்புக் கோவைகள்)',
    formulas: [
      {
        id: 'c2-f1',
        name: 'Trinomial Square Identity',
        formula: '(x + y + z)² = x² + y² + z² + 2xy + 2yz + 2zx',
        explanation: 'Expands the square of any algebraic trinomial sum.',
        example: '(2a + 3b + c)² = 4a² + 9b² + c² + 12ab + 6bc + 4ca',
        tags: ['Identities', 'Algebra']
      },
      {
        id: 'c2-f2',
        name: 'Cubes of Binomials',
        formula: '(x + y)³ = x³ + y³ + 3xy(x + y) = x³ + 3x²y + 3xy² + y³\n(x - y)³ = x³ - y³ - 3xy(x - y) = x³ - 3x²y + 3xy² - y³',
        explanation: 'Expands sum and difference cubes.',
        tags: ['Cubes', 'Identities']
      },
      {
        id: 'c2-f3',
        name: 'Sum & Difference of Cubes',
        formula: 'x³ + y³ = (x + y)(x² - xy + y²)\nx³ - y³ = (x - y)(x² + xy + y²)',
        explanation: 'Direct factorization formula for sums and differences of cubes.',
        tags: ['Factorization']
      },
      {
        id: 'c2-f4',
        name: 'Three-Variable Cube Identity',
        formula: 'x³ + y³ + z³ - 3xyz = (x + y + z)(x² + y² + z² - xy - yz - zx)\nIf x + y + z = 0, then x³ + y³ + z³ = 3xyz',
        explanation: 'Crucial Grade 9 conditional identity used in multiple NCERT exam problems.',
        example: '(-12)³ + (7)³ + (5)³ = 3(-12)(7)(5) = -1260 since -12+7+5=0',
        tags: ['Cubes', 'Exam Special']
      }
    ]
  },
  {
    chapterNumber: 3,
    chapterTitle: 'Coordinate Geometry (ஆயத்தொலை வடிவியல்)',
    formulas: [
      {
        id: 'c3-f1',
        name: 'Cartesian Coordinate Format',
        formula: 'Point P = (x, y) = (Abscissa, Ordinate)',
        explanation: 'x-coordinate is perpendicular distance from y-axis (Abscissa); y-coordinate is perpendicular distance from x-axis (Ordinate).',
        tags: ['Abscissa', 'Ordinate', 'Coordinates']
      },
      {
        id: 'c3-f2',
        name: 'Quadrant Signs Matrix',
        formula: 'Q1: (+, +) | Q2: (-, +) | Q3: (-, -) | Q4: (+, -)\nx-axis: (x, 0) | y-axis: (0, y) | Origin: (0, 0)',
        explanation: 'Sign conventions across the 4 quadrants of the 2D Cartesian plane.',
        tags: ['Quadrants', 'Axes']
      }
    ]
  },
  {
    chapterNumber: 4,
    chapterTitle: 'Linear Equations in Two Variables (இரு மாறிகளில் நேரியல் சமன்பாடுகள்)',
    formulas: [
      {
        id: 'c4-f1',
        name: 'Standard Form of Linear Equation',
        formula: 'ax + by + c = 0  (where a, b, c ∈ ℝ and a, b are not both zero)',
        explanation: 'A linear equation in two variables has infinitely many solutions and represents a straight line on the Cartesian plane.',
        tags: ['Standard Form', 'Solutions']
      },
      {
        id: 'c4-f2',
        name: 'Special Line Equations',
        formula: 'x = 0 (Equation of y-axis),  y = 0 (Equation of x-axis)\nx = k (Line parallel to y-axis),  y = k (Line parallel to x-axis)',
        explanation: 'Lines parallel to the coordinate axes and origin-passing lines y = mx.',
        tags: ['Parallel Lines', 'Graphs']
      }
    ]
  },
  {
    chapterNumber: 5,
    chapterTitle: 'Lines, Angles & Triangles (கோடுகள், கோணங்கள் & முக்கோணங்கள்)',
    formulas: [
      {
        id: 'c5-f1',
        name: 'Linear Pair & Angle Sum of Triangle',
        formula: 'Linear Pair: ∠1 + ∠2 = 180°\nTriangle Angle Sum: ∠A + ∠B + ∠C = 180°\nExterior Angle: Ext ∠ = Sum of opposite two interior angles',
        explanation: 'Fundamental angle relationship theorems in planar Euclidean geometry.',
        tags: ['Angles', 'Linear Pair', 'Exterior Angle']
      },
      {
        id: 'c5-f2',
        name: 'Triangle Congruence Criteria',
        formula: 'SAS (Side-Angle-Side), ASA (Angle-Side-Angle), AAS (Angle-Angle-Side), SSS (Side-Side-Side), RHS (Right-Hypotenuse-Side)',
        explanation: 'Criteria ensuring two triangles are congruent (exact match in shape and size).',
        tags: ['Congruence', 'Triangles']
      }
    ]
  },
  {
    chapterNumber: 6,
    chapterTitle: 'Quadrilaterals & Mid-point Theorem (நாற்கரங்கள் & நடுப்புள்ளி தேற்றம்)',
    formulas: [
      {
        id: 'c6-f1',
        name: 'Mid-Point Theorem',
        formula: 'In △ABC, if D and E are mid-points of AB and AC:\nDE ∥ BC  and  DE = 1/2 · BC',
        explanation: 'The line segment joining the mid-points of two sides of a triangle is parallel to the third side and half of it.',
        tags: ['Mid-point Theorem', 'Triangles']
      },
      {
        id: 'c6-f2',
        name: 'Parallelogram Angle & Diagonal Rules',
        formula: 'Opposite angles are equal: ∠A = ∠C, ∠B = ∠D\nAdjacent angles are supplementary: ∠A + ∠B = 180°\nDiagonals bisect each other: OA = OC, OB = OD',
        explanation: 'Key properties characterizing parallelograms, rhombuses, and rectangles.',
        tags: ['Parallelogram', 'Diagonals']
      }
    ]
  },
  {
    chapterNumber: 7,
    chapterTitle: 'Circles & Cyclic Quadrilaterals (வட்டங்கள் & வட்ட நாற்கரங்கள்)',
    formulas: [
      {
        id: 'c7-f1',
        name: 'Angle Subtended at Center Theorem',
        formula: '∠AOB (at center) = 2 · ∠APB (at circumference in remaining part)',
        explanation: 'The angle subtended by an arc at the center is double the angle subtended by it at any point on the remaining part of the circle.',
        tags: ['Circles', 'Central Angle']
      },
      {
        id: 'c7-f2',
        name: 'Cyclic Quadrilateral Theorem',
        formula: '∠A + ∠C = 180°  and  ∠B + ∠D = 180°\nExt. ∠ = Opp. Int. ∠',
        explanation: 'The sum of either pair of opposite angles of a cyclic quadrilateral inscribed in a circle is 180°.',
        tags: ['Cyclic Quadrilateral', 'Inscribed']
      },
      {
        id: 'c7-f3',
        name: 'Angles in Same Segment',
        formula: 'Angles in the same segment of a circle are equal (∠P = ∠Q)\nAngle in a semicircle is a right angle (90°)',
        explanation: 'Inscribed circle geometric theorems for chord segments and diameters.',
        tags: ['Semicircle', 'Segments']
      }
    ]
  },
  {
    chapterNumber: 8,
    chapterTitle: "Heron's & Brahmagupta's Formulas (ஹெரான் & பிரம்மகுப்தா சூத்திரங்கள்)",
    formulas: [
      {
        id: 'c8-f1',
        name: "Heron's Formula for Triangle Area",
        formula: 'Semi-perimeter: s = (a + b + c) / 2\nArea (Δ) = √[ s(s - a)(s - b)(s - c) ]',
        explanation: 'Calculates the exact area of any scalene or general triangle given the lengths of its three sides a, b, c.',
        example: 'Sides 3, 4, 5 -> s = 6 -> Area = √[6(3)(2)(1)] = √36 = 6 sq units',
        tags: ["Heron's", 'Triangle Area']
      },
      {
        id: 'c8-f2',
        name: "Brahmagupta's Formula for Cyclic Quadrilateral Area",
        formula: 'Semi-perimeter: s = (a + b + c + d) / 2\nArea (K) = √[ (s - a)(s - b)(s - c)(s - d) ]',
        explanation: 'Ancient Indian mathematician Brahmagupta’s exact area formula for any cyclic quadrilateral with side lengths a, b, c, d.',
        tags: ['Brahmagupta', 'Cyclic Quadrilateral', 'Ganita Manjari']
      }
    ]
  }
];

interface FormulaRevisionSheetProps {
  onClose?: () => void;
}

export const FormulaRevisionSheet: React.FC<FormulaRevisionSheetProps> = ({ onClose }) => {
  const [selectedChapter, setSelectedChapter] = useState<number | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'sheet' | 'flashcards'>('sheet');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Flashcards state
  const [flashcardIndex, setFlashcardIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);

  // Flattened list of formulas based on filters
  const allFilteredFormulas = FORMULAS_DATA
    .filter((ch) => selectedChapter === 'all' || ch.chapterNumber === selectedChapter)
    .flatMap((ch) =>
      ch.formulas.map((f) => ({ ...f, chapterNum: ch.chapterNumber, chapterName: ch.chapterTitle }))
    )
    .filter((f) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        f.name.toLowerCase().includes(q) ||
        f.formula.toLowerCase().includes(q) ||
        f.explanation.toLowerCase().includes(q) ||
        f.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const currentFlashcard = allFilteredFormulas[flashcardIndex % (allFilteredFormulas.length || 1)];

  return (
    <div className="bg-slate-950 text-slate-100 rounded-3xl border border-slate-800 p-4 sm:p-6 shadow-2xl space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-950/60">
            <Sigma className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <span>Grade 9 Ganita Manjari Formula Bank</span>
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-mono">
                NCERT 8 Chapters
              </span>
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Quick Revision Formulas, Identities & Interactive Flashcards
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Tab Switcher */}
          <div className="flex items-center bg-slate-900 border border-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('sheet')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-mono transition-all cursor-pointer ${
                activeTab === 'sheet'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Formula Cheat Sheet
            </button>
            <button
              onClick={() => {
                setActiveTab('flashcards');
                setIsFlipped(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'flashcards'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Flashcards Mode</span>
            </button>
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Toolbar: Chapter Tabs & Search Box */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          
          {/* Chapter Selector Dropdown / Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            <button
              onClick={() => { setSelectedChapter('all'); setFlashcardIndex(0); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono whitespace-nowrap transition-all cursor-pointer ${
                selectedChapter === 'all'
                  ? 'bg-indigo-600 text-white font-bold shadow'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              All Chapters (8)
            </button>
            {FORMULAS_DATA.map((ch) => (
              <button
                key={ch.chapterNumber}
                onClick={() => { setSelectedChapter(ch.chapterNumber); setFlashcardIndex(0); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono whitespace-nowrap transition-all cursor-pointer ${
                  selectedChapter === ch.chapterNumber
                    ? 'bg-indigo-600 text-white font-bold shadow'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Ch {ch.chapterNumber}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64 shrink-0">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search formula, e.g. Heron, cube, cyclic..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setFlashcardIndex(0); }}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-900/90 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>

        </div>
      </div>

      {/* TAB 1: FORMULA CHEAT SHEET */}
      {activeTab === 'sheet' && (
        <div className="space-y-6">
          {FORMULAS_DATA.filter(
            (ch) => selectedChapter === 'all' || ch.chapterNumber === selectedChapter
          ).map((ch) => {
            const filteredChFormulas = ch.formulas.filter((f) => {
              if (!searchQuery.trim()) return true;
              const q = searchQuery.toLowerCase();
              return (
                f.name.toLowerCase().includes(q) ||
                f.formula.toLowerCase().includes(q) ||
                f.explanation.toLowerCase().includes(q) ||
                f.tags.some((t) => t.toLowerCase().includes(q))
              );
            });

            if (filteredChFormulas.length === 0) return null;

            return (
              <div key={ch.chapterNumber} className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-sky-400 border-b border-slate-800 pb-2">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Chapter {ch.chapterNumber}: {ch.chapterTitle}</span>
                  <span className="text-[10px] text-slate-500 font-normal">({filteredChFormulas.length} formulas)</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredChFormulas.map((item) => (
                    <div
                      key={item.id}
                      className="bg-slate-900/80 border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-4.5 space-y-3 transition-all group relative overflow-hidden"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs font-bold text-white font-sans flex items-center gap-1.5">
                          <span>{item.name}</span>
                        </h4>
                        <button
                          onClick={() => handleCopy(item.id, item.formula)}
                          className="p-1 text-slate-400 hover:text-indigo-300 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                          title="Copy formula"
                        >
                          {copiedId === item.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      {/* Formula Code Box */}
                      <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-xs text-indigo-200 whitespace-pre-line leading-relaxed font-bold">
                        {item.formula}
                      </div>

                      <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
                        {item.explanation}
                      </p>

                      {item.example && (
                        <div className="text-[10px] text-emerald-300 bg-emerald-950/30 border border-emerald-500/20 p-2 rounded-lg font-mono">
                          <span className="font-bold text-emerald-400">Example:</span> {item.example}
                        </div>
                      )}

                      {/* Tags */}
                      <div className="flex flex-wrap gap-1 pt-1">
                        {item.tags.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded-md bg-slate-950 text-slate-400 border border-slate-800 text-[10px] font-mono"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: INTERACTIVE FLASHCARDS MODE */}
      {activeTab === 'flashcards' && (
        <div className="max-w-xl mx-auto py-4 space-y-6">
          {allFilteredFormulas.length === 0 ? (
            <div className="text-center py-12 text-slate-500 font-mono text-xs">
              No formulas matching current filter.
            </div>
          ) : (
            <>
              {/* Flashcard Progress counter */}
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>
                  Flashcard {(flashcardIndex % allFilteredFormulas.length) + 1} of {allFilteredFormulas.length}
                </span>
                <span className="text-indigo-400 font-bold">
                  {currentFlashcard.chapterName}
                </span>
              </div>

              {/* Card container with 3D Flip effect */}
              <div
                onClick={() => setIsFlipped(!isFlipped)}
                className="w-full min-h-[260px] bg-gradient-to-br from-slate-900 to-indigo-950/50 border-2 border-indigo-500/40 hover:border-indigo-400 rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-2xl cursor-pointer transition-all duration-300 group select-none relative"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-300 bg-indigo-500/20 px-2.5 py-1 rounded-full border border-indigo-500/30">
                      {isFlipped ? 'Formula & Worked Identity (Back)' : 'Concept Prompt (Front)'}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1 group-hover:text-indigo-300">
                      <RotateCw className="w-3 h-3" /> Click to Flip
                    </span>
                  </div>

                  {!isFlipped ? (
                    <div className="space-y-3 pt-4 text-center">
                      <span className="text-xs text-slate-400 font-mono">What is the formula / identity for:</span>
                      <h3 className="text-xl sm:text-2xl font-black text-white leading-snug">
                        {currentFlashcard.name}
                      </h3>
                      <p className="text-xs text-slate-400 pt-2 font-mono">
                        Think of the mathematical expression, then tap the card to verify!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4 pt-2 text-center">
                      <h4 className="text-xs font-bold text-slate-400 uppercase font-mono">{currentFlashcard.name}</h4>
                      <div className="p-4 bg-slate-950/90 rounded-2xl border border-indigo-500/50 font-mono text-sm sm:text-base text-indigo-300 font-bold whitespace-pre-line shadow-inner">
                        {currentFlashcard.formula}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed max-w-md mx-auto">
                        {currentFlashcard.explanation}
                      </p>
                      {currentFlashcard.example && (
                        <div className="text-[11px] text-emerald-300 bg-emerald-950/30 border border-emerald-500/20 p-2 rounded-xl font-mono">
                          {currentFlashcard.example}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="text-center pt-4 text-[10px] text-slate-500 font-mono">
                  NCERT Grade 9 Mathematics (Ganita Manjari)
                </div>
              </div>

              {/* Flashcard Navigation Controls */}
              <div className="flex items-center justify-between gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setFlashcardIndex((prev) => (prev > 0 ? prev - 1 : allFilteredFormulas.length - 1));
                    setIsFlipped(false);
                  }}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer"
                >
                  ← Previous Card
                </button>

                <button
                  type="button"
                  onClick={() => setIsFlipped(!isFlipped)}
                  className="px-4 py-2 bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-300 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Flip</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFlashcardIndex((prev) => prev + 1);
                    setIsFlipped(false);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-mono font-bold transition-all cursor-pointer shadow-lg shadow-indigo-950/60"
                >
                  Next Card →
                </button>
              </div>
            </>
          )}
        </div>
      )}

    </div>
  );
};
