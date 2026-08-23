import React, { useState } from 'react';
import { 
  DailyLimitData, 
  ExamSettings,
  QuizSession 
} from '../types';
import { CHAPTERS_METADATA, ALL_QUESTIONS } from '../data/questionsData';
import { StudentProfile } from '../lib/storage';
import { FormulaRevisionSheet } from './FormulaRevisionSheet';
import { LeaderboardAndBadges } from './LeaderboardAndBadges';
import { ScratchpadCanvas } from './ScratchpadCanvas';
import { 
  BookOpen, 
  Compass, 
  TrendingUp, 
  Hash, 
  Grid, 
  CircleDot, 
  SquareDashedBottom, 
  Dice5, 
  Layers, 
  Play, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  Calendar,
  AlertTriangle,
  Lock,
  User,
  Zap,
  Sparkles,
  RotateCcw,
  Trophy,
  Sigma,
  PenTool,
  Target,
  Award
} from 'lucide-react';

interface StudentHomeProps {
  student: StudentProfile;
  onUpdateStudent: (prof: StudentProfile) => void;
  onLogoutStudent?: () => void;
  dailyData: DailyLimitData;
  settings: ExamSettings;
  submissions?: QuizSession[];
  onStartChapterQuiz: (chapterNum: number) => void;
  onStartDailyMasterQuiz: () => void;
  onStartMistakeReTest?: (wrongQuestionIds: string[]) => void;
  onOpenTeacherMode: () => void;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  Compass: <Compass className="w-5 h-5" />,
  TrendingUp: <TrendingUp className="w-5 h-5" />,
  Hash: <Hash className="w-5 h-5" />,
  Grid: <Grid className="w-5 h-5" />,
  CircleDot: <CircleDot className="w-5 h-5" />,
  SquareDashedBottom: <SquareDashedBottom className="w-5 h-5" />,
  Dice5: <Dice5 className="w-5 h-5" />,
  Layers: <Layers className="w-5 h-5" />,
};

export const StudentHome: React.FC<StudentHomeProps> = ({
  student,
  onUpdateStudent,
  onLogoutStudent,
  dailyData,
  settings,
  submissions = [],
  onStartChapterQuiz,
  onStartDailyMasterQuiz,
  onStartMistakeReTest,
  onOpenTeacherMode,
}) => {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [tempName, setTempName] = useState(student.name);
  const [tempRoll, setTempRoll] = useState(student.rollNumber);
  const [tempSection, setTempSection] = useState(student.section || 'A');

  // Modals
  const [isFormulaOpen, setIsFormulaOpen] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isScratchpadOpen, setIsScratchpadOpen] = useState(false);

  const remainingDaily = Math.max(0, settings.dailyQuestionLimit - dailyData.questionsAnsweredToday);
  const isDailyLimitReached = remainingDaily <= 0;

  // Calculate student's wrong questions across past submissions
  const studentSubmissions = submissions.filter(
    (s) => s.studentRoll.toUpperCase() === student.rollNumber.toUpperCase()
  );

  const wrongQuestionIdsSet = new Set<string>();
  studentSubmissions.forEach((s) => {
    s.questions.forEach((q) => {
      const studentAns = s.answers[q.id];
      if (!studentAns || studentAns.selectedOptionIndex !== q.correctOptionIndex) {
        wrongQuestionIdsSet.add(q.id);
      }
    });
  });

  const wrongQuestionIds = Array.from(wrongQuestionIdsSet);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateStudent({
      ...student,
      name: tempName || 'Student',
      rollNumber: tempRoll || 'G9-001',
      section: tempSection,
      isLoggedIn: true,
    });
    setIsEditingProfile(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Top Student Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-5 md:p-6 rounded-3xl shadow-xl backdrop-blur-md">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-indigo-950/60">
              {student.name ? student.name.charAt(0) : 'S'}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl md:text-2xl font-bold text-white">
                  Welcome, {student.name || 'Candidate'}!
                </h1>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono font-bold">
                  Active Candidate
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-2.5">
                <span className="font-mono bg-slate-800 border border-slate-700 px-2 py-0.5 rounded-lg text-indigo-300 font-bold">
                  Roll: {student.rollNumber || 'G9-000'}
                </span>
                <span className="font-mono bg-slate-800 border border-slate-700 px-2 py-0.5 rounded-lg text-slate-300">
                  Section: {student.section || 'A'}
                </span>
                <span className="text-slate-500">•</span>
                <span>NCERT Ganita Manjari Grade 9</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {onLogoutStudent && (
              <button
                id="switch-student-btn"
                onClick={onLogoutStudent}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 shadow cursor-pointer font-mono"
                title="Log out and type another student name/roll"
              >
                <User className="w-3.5 h-3.5 text-indigo-400" />
                <span>Switch Student (மாணவர் மாற்று)</span>
              </button>
            )}

            <button
              id="teacher-mode-btn"
              onClick={onOpenTeacherMode}
              className="px-4 py-2 bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-500/40 text-indigo-300 text-xs font-semibold rounded-xl transition-all flex items-center gap-2 shadow cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              Teacher Mode
            </button>
          </div>
        </div>

        {/* Feature Hub Toolbar: Formula Sheet, Leaderboard & Scratchpad */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Formula Bank */}
          <button
            onClick={() => setIsFormulaOpen(true)}
            className="bg-slate-900/90 hover:bg-indigo-950/50 border border-slate-800 hover:border-indigo-500/50 rounded-2xl p-4 flex items-center gap-3.5 transition-all group text-left cursor-pointer shadow-lg"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
              <Sigma className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white group-hover:text-indigo-300">Grade 9 Formula Bank</h4>
              <p className="text-[11px] text-slate-400 font-mono">8 Chapters Cheat Sheet &amp; Flashcards</p>
            </div>
          </button>

          {/* Class Leaderboard */}
          <button
            onClick={() => setIsLeaderboardOpen(true)}
            className="bg-slate-900/90 hover:bg-amber-950/50 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-4 flex items-center gap-3.5 transition-all group text-left cursor-pointer shadow-lg"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white group-hover:text-amber-300">Class Leaderboard</h4>
              <p className="text-[11px] text-slate-400 font-mono">Rankings &amp; Mastery Badges</p>
            </div>
          </button>

          {/* Scratchpad */}
          <button
            onClick={() => setIsScratchpadOpen(true)}
            className="bg-slate-900/90 hover:bg-emerald-950/50 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-4 flex items-center gap-3.5 transition-all group text-left cursor-pointer shadow-lg"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <PenTool className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white group-hover:text-emerald-300">Rough Scratchpad</h4>
              <p className="text-[11px] text-slate-400 font-mono">Graph Paper &amp; Freehand Canvas</p>
            </div>
          </button>
        </div>

        {/* Edit Profile Modal */}
        {isEditingProfile && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <form onSubmit={handleSaveProfile} className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
              <h3 className="text-base font-bold text-white">Student Registration</h3>
              
              <div>
                <label className="text-xs text-slate-300 block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 block mb-1">Roll / Student ID</label>
                <input
                  type="text"
                  required
                  value={tempRoll}
                  onChange={(e) => setTempRoll(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-xs text-white outline-none font-mono uppercase"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 block mb-1">Section</label>
                <select
                  value={tempSection}
                  onChange={(e) => setTempSection(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-xs text-white outline-none font-mono"
                >
                  <option value="A">Section A</option>
                  <option value="B">Section B</option>
                  <option value="C">Section C</option>
                  <option value="D">Section D</option>
                </select>
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-400 text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Daily 10-Question Quota Card, Weak Area Re-Test & Security Rules */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Daily Quota Card */}
          <div className="lg:col-span-7 bg-gradient-to-br from-indigo-950/70 via-slate-900 to-slate-900 border border-indigo-500/30 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  Daily Assessment Policy
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  Date: {dailyData.date}
                </span>
              </div>

              <h2 className="text-xl font-bold text-white mb-2">
                Daily Limit: {dailyData.questionsAnsweredToday} / {settings.dailyQuestionLimit} Questions
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                To promote steady daily practice, each student is assigned up to 10 questions per calendar day with automatic date-stamping and anti-cheating monitoring.
              </p>

              {/* Progress bar */}
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden mb-2">
                <div 
                  className={`h-full transition-all duration-500 ${
                    isDailyLimitReached 
                      ? 'bg-amber-500' 
                      : 'bg-gradient-to-r from-indigo-500 to-emerald-400'
                  }`}
                  style={{ width: `${Math.min(100, (dailyData.questionsAnsweredToday / settings.dailyQuestionLimit) * 100)}%` }}
                />
              </div>

              <div className="flex justify-between text-[11px] font-mono text-slate-400">
                <span>{dailyData.questionsAnsweredToday} answered today</span>
                <span>{remainingDaily} questions available</span>
              </div>
            </div>

            {/* Quick Action Button */}
            <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
              <button
                id="start-daily-10q-test-btn"
                onClick={onStartDailyMasterQuiz}
                disabled={isDailyLimitReached}
                className={`px-5 py-2.5 rounded-xl font-semibold text-xs flex items-center gap-2 transition-all cursor-pointer ${
                  isDailyLimitReached
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                    : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-950/50 hover:scale-[1.02]'
                }`}
              >
                <Zap className="w-4 h-4 text-emerald-300" />
                <span>Start Daily 10-Question Comprehensive Test</span>
              </button>

              {isDailyLimitReached && (
                <span className="text-xs text-amber-400 font-medium">
                  ✓ Daily quota completed for today!
                </span>
              )}
            </div>
          </div>

          {/* Weak Area / Mistake Re-Test Card */}
          <div className="lg:col-span-5 bg-gradient-to-br from-rose-950/30 via-slate-900 to-slate-900 border border-rose-500/30 rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Target className="w-4 h-4" />
                  Targeted Remedial Practice
                </span>
                <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-mono font-bold">
                  {wrongQuestionIds.length} Missed Sums
                </span>
              </div>

              <h3 className="font-bold text-sm text-white mb-1">
                Mistake Re-Test Mode
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {wrongQuestionIds.length > 0
                  ? `You have ${wrongQuestionIds.length} questions from past assessments where errors occurred. Retest specifically these problems to achieve 100% mastery!`
                  : `You currently have 0 outstanding errors! You can take chapter tests to discover areas to improve.`}
              </p>
            </div>

            <button
              onClick={() => {
                if (onStartMistakeReTest) {
                  onStartMistakeReTest(wrongQuestionIds);
                }
              }}
              disabled={wrongQuestionIds.length === 0}
              className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold font-mono uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                wrongQuestionIds.length > 0
                  ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-950/50'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Practice Missed Questions ({wrongQuestionIds.length})</span>
            </button>
          </div>
        </div>

        {/* 8 Chapters Interactive Selection Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-400" />
                NCERT Grade 9 Chapter-Wise Modules
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Every quiz includes clear mathematical visual diagrams for all questions.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {CHAPTERS_METADATA.map((chap) => {
              const chapterQuestions = ALL_QUESTIONS.filter(q => q.chapterNumber === chap.number);

              return (
                <div
                  key={chap.number}
                  className="bg-slate-900/90 border border-slate-800 hover:border-indigo-500/50 rounded-2xl p-5 shadow-lg flex flex-col justify-between transition-all hover:shadow-indigo-950/30 group"
                >
                  <div>
                    {/* Chapter badge & icon */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 text-indigo-400 flex items-center justify-center font-bold font-mono text-xs">
                        {chap.number}
                      </span>
                      <div className="text-slate-400 group-hover:text-indigo-400 transition-colors">
                        {ICON_MAP[chap.iconName]}
                      </div>
                    </div>

                    <h3 className="font-bold text-sm text-white group-hover:text-indigo-300 transition-colors mb-1.5">
                      {chap.shortTitle}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                      {chap.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-[11px] font-mono text-slate-500">
                      {chapterQuestions.length} Questions
                    </span>

                    <button
                      id={`start-chapter-${chap.number}-btn`}
                      onClick={() => onStartChapterQuiz(chap.number)}
                      disabled={isDailyLimitReached}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                        isDailyLimitReached
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Take Quiz</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Student Quick Analytics & Teacher Portal Teaser */}
        <div className="bg-gradient-to-r from-purple-950/60 via-slate-900 to-indigo-950/60 border border-purple-500/30 rounded-3xl p-5 md:p-6 shadow-xl flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px] font-mono font-bold uppercase">
                Diagnostic Mastery & Error Analysis
              </span>
            </div>
            <h3 className="text-base font-bold text-white flex items-center gap-2 mt-1">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Track Strong vs. Weak Areas &amp; Most Mistaken Sums</span>
            </h3>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Analyze exactly which NCERT Grade 9 sums are most challenging, inspect common student misconceptions, and explore chapter-by-chapter mastery percentages in the Teacher Control Center.
            </p>
          </div>

          <button
            onClick={onOpenTeacherMode}
            className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-bold font-mono uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-indigo-950/50 transition-all cursor-pointer"
          >
            <span>Open Mistakes &amp; Mastery Dashboard →</span>
          </button>
        </div>

        {/* Student Recent Attempt History */}
        {dailyData.history && dailyData.history.length > 0 && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 shadow-xl">
            <h3 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-sky-400" />
              Today’s Registered Submissions
            </h3>
            
            <div className="divide-y divide-slate-800">
              {dailyData.history.map((hist, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-slate-200">{hist.chapterTitle}</div>
                    <span className="text-[10px] text-slate-400 font-mono">{hist.time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-emerald-400">
                      {hist.score}/{hist.total} Marks
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MODAL 1: FORMULA BANK REVISION */}
        {isFormulaOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="max-w-4xl w-full my-6">
              <FormulaRevisionSheet onClose={() => setIsFormulaOpen(false)} />
            </div>
          </div>
        )}

        {/* MODAL 2: CLASS LEADERBOARD & BADGES */}
        {isLeaderboardOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="max-w-4xl w-full my-6 relative">
              <button
                onClick={() => setIsLeaderboardOpen(false)}
                className="absolute top-6 right-6 p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-slate-400 hover:text-white cursor-pointer z-10"
              >
                ✕
              </button>
              <LeaderboardAndBadges
                submissions={submissions}
                currentStudentRoll={student.rollNumber}
                onClose={() => setIsLeaderboardOpen(false)}
              />
            </div>
          </div>
        )}

        {/* MODAL 3: SCRATCHPAD CANVAS */}
        <ScratchpadCanvas
          isOpen={isScratchpadOpen}
          onClose={() => setIsScratchpadOpen(false)}
        />

      </div>
    </div>
  );
};
