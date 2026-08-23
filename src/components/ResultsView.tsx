import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { QuizSession } from '../types';
import { VisualDiagram } from './VisualDiagram';
import { PrintableCertificate } from './PrintableCertificate';
import { 
  Trophy, 
  CheckCircle2, 
  XCircle, 
  Calendar, 
  Clock, 
  ShieldAlert, 
  ArrowLeft, 
  BookOpen, 
  RotateCcw,
  Sparkles,
  HelpCircle,
  Printer,
  Award
} from 'lucide-react';

interface ResultsViewProps {
  session: QuizSession;
  onRetake: () => void;
  onHome: () => void;
  onTeacherDashboard: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  session,
  onRetake,
  onHome,
  onTeacherDashboard,
}) => {
  const [showCertificate, setShowCertificate] = useState(false);
  const score = session.score ?? 0;
  const total = session.totalMarks ?? session.questions.length;
  const percentage = Math.round((score / (total || 1)) * 100);
  const isPassed = percentage >= 60;

  useEffect(() => {
    if (percentage >= 70) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (e) {
        // ignore
      }
    }
  }, [percentage]);

  const totalTimeSpent = session.timeLimitSeconds - session.timeRemainingSeconds;
  const minsSpent = Math.floor(totalTimeSpent / 60);
  const secsSpent = totalTimeSpent % 60;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Top Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <button
            id="back-to-home-btn"
            onClick={onHome}
            className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>

          <div className="flex items-center gap-2">
            <button
              id="view-certificate-btn"
              onClick={() => setShowCertificate(true)}
              className="flex items-center gap-2 text-xs font-bold text-amber-300 hover:text-amber-200 bg-amber-950/60 border border-amber-500/40 px-3.5 py-2 rounded-xl cursor-pointer transition-all shadow-md shadow-amber-950/30"
            >
              <Award className="w-4 h-4 text-amber-400" />
              <span>Print Scorecard / Certificate</span>
            </button>

            <button
              id="open-teacher-mode-btn"
              onClick={onTeacherDashboard}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 bg-indigo-950/60 border border-indigo-500/40 px-3 py-2 rounded-xl cursor-pointer"
            >
              Teacher Review Mode →
            </button>
          </div>
        </div>

        {/* Scorecard Hero Banner */}
        <div className={`rounded-3xl p-6 md:p-8 border shadow-2xl relative overflow-hidden mb-8 ${
          session.status === 'disqualified'
            ? 'bg-rose-950/40 border-rose-500/50'
            : isPassed
            ? 'bg-gradient-to-br from-indigo-950/80 via-slate-900 to-emerald-950/40 border-emerald-500/40'
            : 'bg-slate-900/90 border-slate-800'
        }`}>
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-5">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border ${
                session.status === 'disqualified'
                  ? 'bg-rose-900/40 border-rose-500 text-rose-400'
                  : isPassed
                  ? 'bg-emerald-950 border-emerald-500/50 text-emerald-400'
                  : 'bg-amber-950 border-amber-500/50 text-amber-400'
              }`}>
                {session.status === 'disqualified' ? (
                  <ShieldAlert className="w-8 h-8" />
                ) : (
                  <Trophy className="w-8 h-8" />
                )}
              </div>
              
              <div>
                <span className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider block">
                  Official Assessment Report
                </span>
                <h1 className="text-xl md:text-2xl font-bold text-white mt-0.5">
                  {session.studentName} ({session.studentRoll})
                </h1>
                <p className="text-xs text-slate-300 mt-1 flex items-center gap-2">
                  <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                  {session.chapterTitle}
                </p>
              </div>
            </div>

            {/* Score pill */}
            <div className="flex flex-col items-center md:items-end">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl md:text-5xl font-black font-mono text-white">
                  {score}
                </span>
                <span className="text-slate-400 font-mono text-lg">/ {total}</span>
              </div>
              <div className={`text-xs font-bold px-3 py-1 rounded-full mt-1 ${
                isPassed ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              }`}>
                {percentage}% Score • {isPassed ? 'Passed' : 'Needs Practice'}
              </div>
            </div>
          </div>

          {/* Metadata Row: Date Stamp & Time Spent */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-6 border-t border-slate-800/80 text-xs text-slate-300">
            <div className="bg-slate-900/70 p-3 rounded-xl border border-slate-800 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-sky-400 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 block font-mono">Date Registered:</span>
                <span className="font-semibold text-slate-200">{session.dateStamp}</span>
              </div>
            </div>

            <div className="bg-slate-900/70 p-3 rounded-xl border border-slate-800 flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-400 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 block font-mono">Duration Taken:</span>
                <span className="font-semibold text-slate-200">{minsSpent}m {secsSpent}s</span>
              </div>
            </div>

            <div className="bg-slate-900/70 p-3 rounded-xl border border-slate-800 flex items-center gap-2">
              <ShieldAlert className={`w-4 h-4 shrink-0 ${session.tabSwitchCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`} />
              <div>
                <span className="text-[10px] text-slate-400 block font-mono">Security Status:</span>
                <span className={`font-semibold ${session.tabSwitchCount > 0 ? 'text-amber-300' : 'text-emerald-300'}`}>
                  {session.tabSwitchCount === 0 ? 'Clean (0 Tab Strikes)' : `${session.tabSwitchCount} Tab Strikes Recorded`}
                </span>
              </div>
            </div>
          </div>

          {/* Teacher remarks if present */}
          {session.teacherRemarks && (
            <div className="mt-4 p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/30 text-xs text-indigo-200">
              <strong>Teacher Remarks:</strong> {session.teacherRemarks}
            </div>
          )}
        </div>

        {/* Detailed Solutions & Visual Answer Review */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              Step-by-Step Question Review &amp; Visual Diagrams
            </h2>
            <span className="text-xs text-slate-400 font-mono">
              NCERT Ganita Manjari Grade 9
            </span>
          </div>

          {session.questions.map((q, idx) => {
            const studentAns = session.answers[q.id];
            const isCorrect = studentAns && studentAns.selectedOptionIndex === q.correctOptionIndex;
            const chosenOptionText = studentAns?.selectedOptionIndex !== undefined 
              ? q.options[studentAns.selectedOptionIndex]
              : 'No Answer Saved';

            return (
              <div 
                key={q.id}
                className={`rounded-2xl p-5 border transition-all ${
                  isCorrect
                    ? 'bg-slate-900/80 border-emerald-500/30'
                    : 'bg-slate-900/80 border-rose-500/30'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      isCorrect ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                    }`}>
                      {idx + 1}
                    </span>
                    <span className="text-xs font-semibold text-slate-300 font-mono">
                      Topic: {q.topic}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    {isCorrect ? (
                      <span className="text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> +1 Mark
                      </span>
                    ) : (
                      <span className="text-rose-400 flex items-center gap-1">
                        <XCircle className="w-4 h-4" /> 0 Marks
                      </span>
                    )}
                  </div>
                </div>

                {/* Question text */}
                <p className="text-sm text-slate-200 font-medium leading-relaxed mb-4">
                  {q.questionText}
                </p>

                {/* Visual Diagram for this question */}
                <div className="mb-4 max-w-md mx-auto">
                  <VisualDiagram type={q.visualType} props={q.visualProps} />
                </div>

                {/* Answer Options comparison */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs mb-4">
                  <div className={`p-2.5 rounded-xl border ${
                    isCorrect 
                      ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                      : 'bg-rose-950/30 border-rose-500/40 text-rose-200'
                  }`}>
                    <span className="text-[10px] text-slate-400 block font-mono">Your Saved Answer:</span>
                    <span className="font-semibold">{chosenOptionText}</span>
                  </div>

                  <div className="p-2.5 rounded-xl border bg-slate-800/80 border-slate-700 text-slate-200">
                    <span className="text-[10px] text-emerald-400 block font-mono">Correct Answer:</span>
                    <span className="font-semibold text-emerald-300">
                      {String.fromCharCode(65 + q.correctOptionIndex)}. {q.options[q.correctOptionIndex]}
                    </span>
                  </div>
                </div>

                {/* Explanation */}
                <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/90 text-xs text-slate-300">
                  <strong className="text-sky-300 block mb-1">Detailed Explanation &amp; Method:</strong>
                  <p className="leading-relaxed">{q.explanation}</p>
                  <span className="text-[10px] text-slate-500 block mt-2 font-mono">
                    Ref: {q.textbookRef}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-8 flex flex-wrap gap-4 justify-center pb-12">
          <button
            id="print-certificate-footer-btn"
            onClick={() => setShowCertificate(true)}
            className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs shadow-md flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print Scorecard &amp; Certificate
          </button>

          <button
            id="retake-assessment-btn"
            onClick={onRetake}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Try Another Chapter / Retake
          </button>
          
          <button
            id="return-home-footer-btn"
            onClick={onHome}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
          >
            Return to Student Home
          </button>
        </div>

        {/* Printable Certificate Modal View */}
        {showCertificate && (
          <PrintableCertificate
            session={session}
            onClose={() => setShowCertificate(false)}
          />
        )}

      </div>
    </div>
  );
};
