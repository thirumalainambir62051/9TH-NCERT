import React, { useState } from 'react';
import { 
  Trophy, 
  Award, 
  Medal, 
  Crown, 
  Flame, 
  ShieldCheck, 
  CheckCircle2, 
  Star, 
  Zap, 
  TrendingUp, 
  Users, 
  Search,
  Sparkles,
  GraduationCap
} from 'lucide-react';
import { QuizSession } from '../types';

interface LeaderboardAndBadgesProps {
  submissions: QuizSession[];
  currentStudentRoll?: string;
  onClose?: () => void;
}

interface StudentRankData {
  roll: string;
  name: string;
  totalScore: number;
  maxPossibleMarks: number;
  accuracy: number;
  testsTaken: number;
  perfectScoresCount: number;
  cleanIntegrityRate: number;
  badges: string[];
}

const BADGE_DEFINITIONS = [
  {
    id: 'badge-perfect-100',
    title: 'Centum Titan',
    description: 'Scored 100% on at least one NCERT chapter assessment',
    icon: Trophy,
    color: 'from-amber-500 to-yellow-400',
    borderColor: 'border-amber-500/40',
    textColor: 'text-amber-300',
    bgColor: 'bg-amber-950/40'
  },
  {
    id: 'badge-geometry-pro',
    title: 'Geometry Maestro',
    description: 'Achieved ≥80% accuracy in Circles, Triangles, or Quadrilaterals',
    icon: Star,
    color: 'from-sky-500 to-blue-500',
    borderColor: 'border-sky-500/40',
    textColor: 'text-sky-300',
    bgColor: 'bg-sky-950/40'
  },
  {
    id: 'badge-algebra-ace',
    title: 'Algebra Virtuoso',
    description: 'Mastered Polynomial identities & linear equation standard forms',
    icon: Zap,
    color: 'from-purple-500 to-indigo-500',
    borderColor: 'border-purple-500/40',
    textColor: 'text-purple-300',
    bgColor: 'bg-purple-950/40'
  },
  {
    id: 'badge-integrity-shield',
    title: 'Integrity Champion',
    description: 'Zero anti-cheating tab switches across all exam submissions',
    icon: ShieldCheck,
    color: 'from-emerald-500 to-teal-500',
    borderColor: 'border-emerald-500/40',
    textColor: 'text-emerald-300',
    bgColor: 'bg-emerald-950/40'
  },
  {
    id: 'badge-consistent-learner',
    title: 'Daily Streak Warrior',
    description: 'Attempted 3 or more assessments consistently',
    icon: Flame,
    color: 'from-orange-500 to-rose-500',
    borderColor: 'border-orange-500/40',
    textColor: 'text-orange-300',
    bgColor: 'bg-orange-950/40'
  }
];

export const LeaderboardAndBadges: React.FC<LeaderboardAndBadgesProps> = ({
  submissions,
  currentStudentRoll,
  onClose
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'badges'>('leaderboard');

  // Group submissions by student roll
  const studentMap: Record<string, {
    name: string;
    roll: string;
    scores: number[];
    maxMarks: number[];
    tabSwitches: number;
    perfects: number;
    tests: number;
    geometryScores: number[];
    algebraScores: number[];
  }> = {};

  submissions.forEach((s) => {
    const roll = s.studentRoll || 'UNKNOWN';
    if (!studentMap[roll]) {
      studentMap[roll] = {
        name: s.studentName || 'Student',
        roll: roll,
        scores: [],
        maxMarks: [],
        tabSwitches: 0,
        perfects: 0,
        tests: 0,
        geometryScores: [],
        algebraScores: []
      };
    }

    const marks = s.score ?? 0;
    const max = s.totalMarks ?? s.questions.length ?? 5;
    studentMap[roll].scores.push(marks);
    studentMap[roll].maxMarks.push(max);
    studentMap[roll].tabSwitches += s.tabSwitchCount || 0;
    studentMap[roll].tests += 1;

    if (max > 0 && marks === max) {
      studentMap[roll].perfects += 1;
    }

    // Geometry chapters: 5 (Lines/Angles/Triangles), 6 (Quadrilaterals), 7 (Circles)
    if (s.chapterNumber === 5 || s.chapterNumber === 6 || s.chapterNumber === 7) {
      studentMap[roll].geometryScores.push(max > 0 ? (marks / max) * 100 : 0);
    }
    // Algebra chapters: 2 (Polynomials), 4 (Linear Equations)
    if (s.chapterNumber === 2 || s.chapterNumber === 4) {
      studentMap[roll].algebraScores.push(max > 0 ? (marks / max) * 100 : 0);
    }
  });

  // Calculate ranks
  const rankedStudents: StudentRankData[] = Object.values(studentMap).map((st) => {
    const totalScore = st.scores.reduce((a, b) => a + b, 0);
    const maxPossibleMarks = st.maxMarks.reduce((a, b) => a + b, 0);
    const accuracy = maxPossibleMarks > 0 ? Math.round((totalScore / maxPossibleMarks) * 100) : 0;
    const cleanIntegrityRate = st.tabSwitches === 0 ? 100 : Math.max(0, 100 - st.tabSwitches * 25);

    const badges: string[] = [];
    if (st.perfects >= 1) badges.push('badge-perfect-100');
    if (st.geometryScores.length > 0 && st.geometryScores.some(sc => sc >= 80)) badges.push('badge-geometry-pro');
    if (st.algebraScores.length > 0 && st.algebraScores.some(sc => sc >= 80)) badges.push('badge-algebra-ace');
    if (st.tabSwitches === 0 && st.tests >= 1) badges.push('badge-integrity-shield');
    if (st.tests >= 2) badges.push('badge-consistent-learner');

    return {
      roll: st.roll,
      name: st.name,
      totalScore,
      maxPossibleMarks,
      accuracy,
      testsTaken: st.tests,
      perfectScoresCount: st.perfects,
      cleanIntegrityRate,
      badges
    };
  });

  // Sort by Total Score, then Accuracy
  rankedStudents.sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    return b.accuracy - a.accuracy;
  });

  const filteredStudents = rankedStudents.filter(
    (st) =>
      st.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      st.roll.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="bg-slate-950 text-slate-100 rounded-3xl border border-slate-800 p-4 sm:p-6 shadow-2xl space-y-6">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-600 flex items-center justify-center text-white shadow-lg shadow-amber-950/60">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <span>Grade 9 Class Leaderboard & Badges</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-mono">
                NCERT Ganita Manjari
              </span>
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Live Academic Rankings, Cumulative Scores & Mastery Achievements
            </p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center bg-slate-900 border border-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'leaderboard'
                ? 'bg-amber-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>Rankings</span>
          </button>

          <button
            onClick={() => setActiveTab('badges')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'badges'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Mastery Badges</span>
          </button>
        </div>
      </div>

      {/* TAB 1: LEADERBOARD TABLE */}
      {activeTab === 'leaderboard' && (
        <div className="space-y-4">
          
          {/* Top 3 Podium Cards */}
          {rankedStudents.length >= 3 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              {/* Rank 2 */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col items-center text-center relative overflow-hidden order-2 sm:order-1">
                <div className="w-8 h-8 rounded-full bg-slate-700/60 border border-slate-600 flex items-center justify-center text-slate-300 text-xs font-mono font-bold mb-2">
                  #2
                </div>
                <div className="font-bold text-white text-sm">{rankedStudents[1].name}</div>
                <div className="text-[10px] text-slate-400 font-mono">{rankedStudents[1].roll}</div>
                <div className="mt-2 text-base font-black font-mono text-slate-200">
                  {rankedStudents[1].totalScore} <span className="text-xs text-slate-400 font-normal">pts</span>
                </div>
                <div className="text-[10px] text-emerald-400 font-mono font-bold mt-0.5">
                  {rankedStudents[1].accuracy}% Accuracy
                </div>
              </div>

              {/* Rank 1 (Gold Champion) */}
              <div className="bg-gradient-to-b from-amber-950/40 via-slate-900 to-amber-950/20 border-2 border-amber-500/50 rounded-2xl p-4.5 flex flex-col items-center text-center relative overflow-hidden shadow-xl shadow-amber-950/50 order-1 sm:order-2">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center shadow-lg mb-2">
                  <Crown className="w-5 h-5" />
                </div>
                <div className="font-extrabold text-amber-300 text-base">{rankedStudents[0].name}</div>
                <div className="text-[10px] text-amber-200/80 font-mono">{rankedStudents[0].roll}</div>
                <div className="mt-2 text-xl font-black font-mono text-white">
                  {rankedStudents[0].totalScore} <span className="text-xs text-amber-400 font-normal">pts</span>
                </div>
                <div className="text-xs text-amber-300 font-mono font-bold mt-0.5">
                  {rankedStudents[0].accuracy}% Accuracy • {rankedStudents[0].testsTaken} Tests
                </div>
              </div>

              {/* Rank 3 */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col items-center text-center relative overflow-hidden order-3">
                <div className="w-8 h-8 rounded-full bg-amber-900/50 border border-amber-800 flex items-center justify-center text-amber-400 text-xs font-mono font-bold mb-2">
                  #3
                </div>
                <div className="font-bold text-white text-sm">{rankedStudents[2].name}</div>
                <div className="text-[10px] text-slate-400 font-mono">{rankedStudents[2].roll}</div>
                <div className="mt-2 text-base font-black font-mono text-slate-200">
                  {rankedStudents[2].totalScore} <span className="text-xs text-slate-400 font-normal">pts</span>
                </div>
                <div className="text-[10px] text-emerald-400 font-mono font-bold mt-0.5">
                  {rankedStudents[2].accuracy}% Accuracy
                </div>
              </div>
            </div>
          )}

          {/* Search bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search candidate by name or roll number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 font-mono"
            />
          </div>

          {/* Leaderboard Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Rank</th>
                  <th className="py-3 px-4">Candidate</th>
                  <th className="py-3 px-4 text-center">Score</th>
                  <th className="py-3 px-4 text-center">Accuracy</th>
                  <th className="py-3 px-4 text-center">Tests</th>
                  <th className="py-3 px-4 text-center">Perfect Centums</th>
                  <th className="py-3 px-4 text-center">Badges</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-950/40">
                {filteredStudents.map((st, idx) => {
                  const isCurrent = currentStudentRoll && st.roll.toUpperCase() === currentStudentRoll.toUpperCase();

                  return (
                    <tr
                      key={st.roll}
                      className={`hover:bg-slate-900/60 transition-colors ${
                        isCurrent ? 'bg-indigo-950/40 border-l-2 border-l-indigo-400' : ''
                      }`}
                    >
                      <td className="py-3 px-4 font-bold">
                        {idx === 0 ? (
                          <span className="w-6 h-6 rounded-full bg-amber-500 text-slate-950 inline-flex items-center justify-center font-black text-xs">
                            1
                          </span>
                        ) : idx === 1 ? (
                          <span className="w-6 h-6 rounded-full bg-slate-400 text-slate-950 inline-flex items-center justify-center font-bold text-xs">
                            2
                          </span>
                        ) : idx === 2 ? (
                          <span className="w-6 h-6 rounded-full bg-amber-800 text-white inline-flex items-center justify-center font-bold text-xs">
                            3
                          </span>
                        ) : (
                          <span className="text-slate-400 pl-2">#{idx + 1}</span>
                        )}
                      </td>

                      <td className="py-3 px-4 font-sans font-medium text-white">
                        <div className="flex items-center gap-2">
                          <span>{st.name}</span>
                          {isCurrent && (
                            <span className="px-1.5 py-0.2 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[9px] rounded font-mono">
                              YOU
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">{st.roll}</div>
                      </td>

                      <td className="py-3 px-4 text-center font-bold text-white">
                        {st.totalScore} <span className="text-[10px] text-slate-500 font-normal">/ {st.maxPossibleMarks}</span>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          st.accuracy >= 80
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : st.accuracy >= 60
                            ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}>
                          {st.accuracy}%
                        </span>
                      </td>

                      <td className="py-3 px-4 text-center text-slate-300">
                        {st.testsTaken}
                      </td>

                      <td className="py-3 px-4 text-center">
                        {st.perfectScoresCount > 0 ? (
                          <span className="text-amber-400 font-bold flex items-center justify-center gap-1">
                            <Trophy className="w-3 h-3" />
                            <span>{st.perfectScoresCount}</span>
                          </span>
                        ) : (
                          <span className="text-slate-600">-</span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {st.badges.map((bId) => {
                            const badge = BADGE_DEFINITIONS.find((b) => b.id === bId);
                            if (!badge) return null;
                            const Icon = badge.icon;
                            return (
                              <div
                                key={bId}
                                title={`${badge.title}: ${badge.description}`}
                                className={`w-5 h-5 rounded-full ${badge.bgColor} ${badge.borderColor} border flex items-center justify-center ${badge.textColor}`}
                              >
                                <Icon className="w-3 h-3" />
                              </div>
                            );
                          })}
                          {st.badges.length === 0 && <span className="text-slate-600">-</span>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {/* TAB 2: MASTERY BADGES SHOWCASE */}
      {activeTab === 'badges' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {BADGE_DEFINITIONS.map((badge) => {
              const Icon = badge.icon;
              const earnersCount = rankedStudents.filter((st) => st.badges.includes(badge.id)).length;

              return (
                <div
                  key={badge.id}
                  className={`rounded-2xl border ${badge.borderColor} ${badge.bgColor} p-4.5 space-y-3 shadow-lg relative overflow-hidden`}
                >
                  <div className="flex items-start justify-between">
                    <div className={`w-10 h-10 rounded-2xl bg-gradient-to-tr ${badge.color} text-slate-950 flex items-center justify-center shadow-md font-bold`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-slate-950/80 border border-slate-800 text-slate-300 text-[10px] font-mono">
                      {earnersCount} Earned
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-white">{badge.title}</h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {badge.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>Grade 9 Criterion</span>
                    <span className={badge.textColor}>Unlock via Quiz</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};
