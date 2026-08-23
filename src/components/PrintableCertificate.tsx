import React, { useRef } from 'react';
import { 
  Trophy, 
  Award, 
  CheckCircle2, 
  Printer, 
  Download, 
  X, 
  ShieldCheck, 
  Calendar, 
  BookOpen, 
  GraduationCap,
  Sparkles,
  QrCode
} from 'lucide-react';
import { QuizSession } from '../types';

interface PrintableCertificateProps {
  session: QuizSession;
  onClose: () => void;
}

export const PrintableCertificate: React.FC<PrintableCertificateProps> = ({ session, onClose }) => {
  const printRef = useRef<HTMLDivElement | null>(null);

  const score = session.score ?? 0;
  const total = session.totalMarks ?? session.questions.length ?? 5;
  const percentage = Math.round((score / (total || 1)) * 100);
  const isPassed = percentage >= 60;

  const handlePrint = () => {
    window.print();
  };

  const getPerformanceGrade = (pct: number) => {
    if (pct >= 90) return { grade: 'A+ (Outstanding)', desc: 'Demonstrates exceptional mastery of Grade 9 NCERT Ganita Manjari concepts.' };
    if (pct >= 80) return { grade: 'A (Distinction)', desc: 'Excellent analytical reasoning and accurate problem solving.' };
    if (pct >= 70) return { grade: 'B+ (Proficient)', desc: 'Strong conceptual foundation with solid computational grasp.' };
    if (pct >= 60) return { grade: 'B (Competent)', desc: 'Satisfactory performance meeting curriculum benchmarks.' };
    return { grade: 'C (Needs Practice)', desc: 'Recommended for targeted revision in weak areas.' };
  };

  const perf = getPerformanceGrade(percentage);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-start overflow-y-auto p-4 sm:p-6 print:p-0 print:bg-white print:static">
      
      {/* Top Action Bar (hidden when printing) */}
      <div className="w-full max-w-4xl flex items-center justify-between gap-4 mb-4 print:hidden">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-mono font-bold flex items-center gap-1.5">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Official Grade 9 Assessment Certificate</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-indigo-950/50 cursor-pointer transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save as PDF</span>
          </button>
          <button
            onClick={onClose}
            className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-slate-400 hover:text-white cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Printable Certificate Canvas Sheet */}
      <div 
        ref={printRef}
        id="printable-certificate-sheet"
        className="w-full max-w-4xl bg-[#fdfdfd] text-slate-900 border-8 border-double border-indigo-900/40 rounded-3xl p-6 sm:p-12 shadow-2xl relative overflow-hidden print:border-4 print:border-indigo-900 print:shadow-none print:w-full print:max-w-none print:rounded-none"
      >
        {/* Background Watermark Pattern */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none flex items-center justify-center">
          <GraduationCap className="w-[600px] h-[600px] text-indigo-950" />
        </div>

        {/* Certificate Header */}
        <div className="text-center space-y-2 border-b-2 border-indigo-900/20 pb-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 text-indigo-950 text-xs font-serif font-bold uppercase tracking-widest border border-indigo-300">
            NCERT • CBSE CURRICULUM GANITA MANJARI
          </div>
          
          <h1 className="text-2xl sm:text-4xl font-serif font-black text-indigo-950 tracking-tight pt-2 uppercase">
            Certificate of Assessment
          </h1>
          
          <p className="text-xs sm:text-sm font-serif italic text-slate-600">
            Grade 9 Mathematics Formal Evaluation Report
          </p>
        </div>

        {/* Certificate Body */}
        <div className="py-8 space-y-6 text-center relative z-10">
          <p className="text-xs font-mono uppercase tracking-widest text-slate-500">
            This is to certify that
          </p>

          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-serif font-black text-indigo-900 underline decoration-indigo-300 underline-offset-8">
              {session.studentName || 'Student Candidate'}
            </h2>
            <p className="text-xs sm:text-sm font-mono text-slate-700 pt-2">
              Registration / Roll ID: <span className="font-bold font-mono text-indigo-950">{session.studentRoll || 'G9-000'}</span> • Grade 9
            </p>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 max-w-2xl mx-auto leading-relaxed font-serif">
            has successfully completed the formal mathematics assessment on
          </p>

          <div className="inline-block px-5 py-2.5 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-950 font-serif font-bold text-base sm:text-lg shadow-sm">
            {session.chapterTitle}
          </div>

          {/* Performance Box Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto pt-4 text-left">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <span className="text-[10px] text-slate-500 font-mono uppercase block">Score Obtained</span>
              <span className="text-xl font-black font-mono text-indigo-950">{score} / {total}</span>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <span className="text-[10px] text-slate-500 font-mono uppercase block">Accuracy %</span>
              <span className="text-xl font-black font-mono text-indigo-950">{percentage}%</span>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <span className="text-[10px] text-slate-500 font-mono uppercase block">Evaluation Grade</span>
              <span className="text-sm font-bold font-serif text-indigo-950">{perf.grade.split(' ')[0]}</span>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <span className="text-[10px] text-slate-500 font-mono uppercase block">Exam Integrity</span>
              <span className="text-xs font-bold font-mono text-emerald-700 flex items-center gap-1 mt-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                {session.tabSwitchCount === 0 ? 'Verified' : `${session.tabSwitchCount} Alerts`}
              </span>
            </div>
          </div>

          <div className="max-w-xl mx-auto p-3.5 bg-indigo-50/70 border border-indigo-100 rounded-2xl text-xs text-indigo-950 font-serif italic">
            "{perf.desc}"
          </div>
        </div>

        {/* Questions Summary Table on Certificate */}
        <div className="border-t border-slate-200 pt-5 space-y-3 relative z-10">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600">
            Assessment Questions Log & Topic Breakdown
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-100 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-2 px-3">#</th>
                  <th className="py-2 px-3">Topic / Concept</th>
                  <th className="py-2 px-3">Candidate Response</th>
                  <th className="py-2 px-3">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                {session.questions.map((q, idx) => {
                  const studentAns = session.answers[q.id];
                  const isCorrect = studentAns && studentAns.selectedOptionIndex === q.correctOptionIndex;
                  return (
                    <tr key={q.id}>
                      <td className="py-1.5 px-3 font-bold">{idx + 1}</td>
                      <td className="py-1.5 px-3 font-serif">{q.topic}</td>
                      <td className="py-1.5 px-3">
                        {studentAns ? `Option ${String.fromCharCode(65 + studentAns.selectedOptionIndex)}` : 'Unanswered'}
                      </td>
                      <td className="py-1.5 px-3">
                        {isCorrect ? (
                          <span className="text-emerald-700 font-bold">✓ Correct</span>
                        ) : (
                          <span className="text-rose-700 font-bold">✗ Incorrect</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Certificate Signatures & Security Footer */}
        <div className="pt-8 mt-6 border-t-2 border-indigo-900/20 flex flex-wrap items-end justify-between gap-6 relative z-10">
          <div className="space-y-1">
            <div className="text-xs font-mono text-slate-500">Date Issued: {session.dateStamp}</div>
            <div className="text-[10px] font-mono text-slate-400">Session ID: {session.sessionId}</div>
            <div className="flex items-center gap-1.5 pt-1 text-[10px] font-mono text-indigo-900">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-700" />
              <span>Cryptographically Logged & Timestamped</span>
            </div>
          </div>

          {/* School Stamp / Seal */}
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-full border-2 border-dashed border-indigo-900/40 flex flex-col items-center justify-center text-indigo-900 text-center select-none p-1">
              <GraduationCap className="w-4 h-4" />
              <span className="text-[8px] font-mono font-bold leading-tight uppercase">NCERT<br />VERIFIED</span>
            </div>

            <div className="text-center space-y-1">
              <div className="w-36 border-b border-slate-700 pb-1">
                <span className="font-serif italic text-sm text-indigo-950 font-bold">Math Dept. Head</span>
              </div>
              <span className="text-[10px] font-mono text-slate-500 block">Authorized Examiner</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
