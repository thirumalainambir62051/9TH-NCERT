import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  Award,
  TrendingDown,
  TrendingUp,
  CheckCircle2,
  XCircle,
  BookOpen,
  Filter,
  Search,
  Users,
  BrainCircuit,
  ArrowUpDown,
  RefreshCw,
  Sparkles,
  Download,
  ChevronDown,
  ChevronUp,
  BarChart3,
  Lightbulb,
  Shield,
  Layers,
  HelpCircle
} from 'lucide-react';
import { QuizSession } from '../types';
import { CHAPTERS_METADATA } from '../data/questionsData';
import { VisualDiagram } from './VisualDiagram';
import {
  computeClassAnalytics,
  QuestionMistakeStat,
  TopicMasteryStat,
  StudentDiagnosticProfile,
  RemediationInsight,
  generateSampleClassData
} from '../lib/analytics';

interface MistakesAnalyticsDashboardProps {
  submissions: QuizSession[];
  onLoadSampleData: (sampleData: QuizSession[]) => void;
  onLaunchRevisionQuiz?: (questionIds: string[]) => void;
}

export const MistakesAnalyticsDashboard: React.FC<MistakesAnalyticsDashboardProps> = ({
  submissions,
  onLoadSampleData,
  onLaunchRevisionQuiz,
}) => {
  const [selectedChapterFilter, setSelectedChapterFilter] = useState<number | 'all'>('all');
  const [studentSearch, setStudentSearch] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'mistaken_sums' | 'strong_weak_topics' | 'student_diagnostics' | 'remediation_guide'>('mistaken_sums');
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null);
  const [selectedStudentForModal, setSelectedStudentForModal] = useState<StudentDiagnosticProfile | null>(null);

  // Compute analytics
  const analytics = useMemo(() => {
    return computeClassAnalytics(submissions);
  }, [submissions]);

  // Filter mistaken questions
  const filteredMistakenQuestions = useMemo(() => {
    let list = analytics.mostMistakenQuestions;
    if (selectedChapterFilter !== 'all') {
      list = list.filter(q => q.chapterNumber === selectedChapterFilter);
    }
    return list;
  }, [analytics.mostMistakenQuestions, selectedChapterFilter]);

  // Filter student profiles
  const filteredStudents = useMemo(() => {
    if (!studentSearch.trim()) return analytics.studentProfiles;
    const query = studentSearch.toLowerCase();
    return analytics.studentProfiles.filter(
      st => st.studentName.toLowerCase().includes(query) || st.studentRoll.toLowerCase().includes(query)
    );
  }, [analytics.studentProfiles, studentSearch]);

  const handleExportErrorAnalysisCSV = () => {
    const headers = 'Question ID,Chapter,Topic,Textbook Ref,Total Attempts,Mistake Count,Accuracy (%),Mistake Rate (%),Most Common Wrong Option\n';
    const rows = analytics.mostMistakenQuestions.map(q => {
      return `"${q.questionId}","Chapter ${q.chapterNumber}","${q.topic}","${q.question.textbookRef}",${q.totalAttempts},${q.mistakeCount},${q.accuracyRate}%,${q.mistakeRate}%,"${q.mostCommonWrongOptionText || 'N/A'}"`;
    }).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Ganita_Manjari_Mistakes_Analysis_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const criticalMistakeCount = analytics.mostMistakenQuestions.filter(q => q.mistakeRate >= 50).length;
  const topFailedQuestion = analytics.mostMistakenQuestions[0];
  const weakestChapter = analytics.weakTopics[0] || analytics.topicMasteryList.slice().sort((a, b) => a.accuracyRate - b.accuracyRate)[0];
  const strongestChapter = analytics.strongTopics[0] || analytics.topicMasteryList.slice().sort((a, b) => b.accuracyRate - a.accuracyRate)[0];

  return (
    <div className="space-y-6 animate-fade-in text-slate-100">
      
      {/* Top Banner & Quick Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-indigo-950/70 via-slate-900 to-purple-950/60 p-5 rounded-3xl border border-indigo-500/30 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 font-mono text-[10px] uppercase font-bold tracking-wider">
              Diagnostic Error Matrix & Mastery
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              NCERT Ganita Manjari Grade 9
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white mt-1.5 flex items-center gap-2">
            <BrainCircuit className="w-6 h-6 text-indigo-400" />
            <span>Mistakes & Performance Analytics Dashboard</span>
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Pinpoint exactly which sums students fail most frequently, analyze common distractors & misconceptions, and identify strong vs. weak chapters across the class.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {submissions.length < 5 && (
            <button
              onClick={() => onLoadSampleData(generateSampleClassData())}
              className="px-3.5 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-bold font-mono uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-indigo-950/50 transition-all cursor-pointer"
              title="Load 12 realistic student test sessions to view full class analytics"
            >
              <Sparkles className="w-4 h-4" />
              <span>Load Sample Class Data</span>
            </button>
          )}

          <button
            onClick={handleExportErrorAnalysisCSV}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-medium font-mono flex items-center gap-1.5 border border-slate-700 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-indigo-400" />
            <span>Export Error Report</span>
          </button>
        </div>
      </div>

      {/* 4 Core Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Class Average Accuracy */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider font-bold">
              Class Accuracy Rate
            </span>
            <BarChart3 className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="my-2 flex items-baseline gap-2">
            <span className={`text-3xl font-extrabold font-mono ${
              analytics.classAverageAccuracy >= 70 ? 'text-emerald-400' : (analytics.classAverageAccuracy >= 50 ? 'text-amber-400' : 'text-rose-400')
            }`}>
              {analytics.classAverageAccuracy}%
            </span>
            <span className="text-[11px] text-slate-400 font-mono">
              ({analytics.totalQuestionsAnswered} sums evaluated)
            </span>
          </div>
          <div className="text-[11px] text-slate-400 flex items-center gap-1">
            <Users className="w-3 h-3 text-slate-500" />
            <span>{analytics.uniqueStudentsCount} unique student{analytics.uniqueStudentsCount === 1 ? '' : 's'}</span>
          </div>
        </div>

        {/* Most Mistaken Sum Highlight */}
        <div className="bg-slate-900/80 border border-rose-500/30 rounded-2xl p-4 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-rose-400 uppercase font-mono tracking-wider font-bold flex items-center gap-1">
              <TrendingDown className="w-3 h-3 text-rose-400" /> Most Mistaken Sum
            </span>
            <span className="px-1.5 py-0.2 bg-rose-500/20 text-rose-300 rounded text-[9px] font-mono font-bold">
              {topFailedQuestion ? `${topFailedQuestion.mistakeRate}% Error` : 'N/A'}
            </span>
          </div>
          <div className="my-2">
            <div className="text-sm font-bold text-white line-clamp-1">
              {topFailedQuestion ? topFailedQuestion.topic : 'No error recorded'}
            </div>
            <div className="text-[11px] text-slate-400 font-mono mt-0.5 line-clamp-1">
              {topFailedQuestion ? `Ch ${topFailedQuestion.chapterNumber} • ${topFailedQuestion.mistakeCount} wrong out of ${topFailedQuestion.totalAttempts}` : 'Take tests to log mistakes'}
            </div>
          </div>
          <div className="text-[10px] text-rose-300/80 font-mono truncate">
            {topFailedQuestion?.mostCommonWrongOptionText ? `Common slip: "${topFailedQuestion.mostCommonWrongOptionText}"` : 'Awaiting data'}
          </div>
        </div>

        {/* Strongest Chapter (Strength) */}
        <div className="bg-slate-900/80 border border-emerald-500/30 rounded-2xl p-4 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-emerald-400 uppercase font-mono tracking-wider font-bold flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-emerald-400" /> Strongest Area (பலம்)
            </span>
            <Award className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="my-2">
            <div className="text-sm font-bold text-emerald-300 line-clamp-1">
              {strongestChapter ? `Ch ${strongestChapter.chapterNumber}: ${strongestChapter.shortTitle}` : 'N/A'}
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400 mt-0.5">
              {strongestChapter?.accuracyRate ?? 0}% <span className="text-xs font-normal text-slate-400">Mastery</span>
            </div>
          </div>
          <div className="text-[10px] text-emerald-400/90 font-mono">
            {strongestChapter ? `Top subtopic: ${strongestChapter.strongestTopic}` : 'Awaiting data'}
          </div>
        </div>

        {/* Weakest Chapter (Area for improvement) */}
        <div className="bg-slate-900/80 border border-amber-500/30 rounded-2xl p-4 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-amber-400 uppercase font-mono tracking-wider font-bold flex items-center gap-1">
              <AlertTriangle className="w-3 h-3 text-amber-400" /> Attention Needed (பலவீனம்)
            </span>
            <span className="px-1.5 py-0.2 bg-amber-500/20 text-amber-300 rounded text-[9px] font-mono font-bold">
              Revise
            </span>
          </div>
          <div className="my-2">
            <div className="text-sm font-bold text-amber-300 line-clamp-1">
              {weakestChapter ? `Ch ${weakestChapter.chapterNumber}: ${weakestChapter.shortTitle}` : 'N/A'}
            </div>
            <div className="text-2xl font-bold font-mono text-amber-400 mt-0.5">
              {weakestChapter?.accuracyRate ?? 0}% <span className="text-xs font-normal text-slate-400">Mastery</span>
            </div>
          </div>
          <div className="text-[10px] text-amber-300/80 font-mono">
            {weakestChapter ? `Challenging topic: ${weakestChapter.weakestTopic}` : 'Awaiting data'}
          </div>
        </div>

      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 p-1 rounded-2xl">
          <button
            onClick={() => setActiveSubTab('mistaken_sums')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold font-mono uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
              activeSubTab === 'mistaken_sums'
                ? 'bg-gradient-to-r from-rose-600 to-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <TrendingDown className="w-3.5 h-3.5 text-rose-300" />
            <span>Most Mistaken Sums ({analytics.mostMistakenQuestions.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('strong_weak_topics')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold font-mono uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
              activeSubTab === 'strong_weak_topics'
                ? 'bg-gradient-to-r from-indigo-600 to-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-emerald-300" />
            <span>Strong vs. Weak Chapters</span>
          </button>

          <button
            onClick={() => setActiveSubTab('student_diagnostics')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold font-mono uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
              activeSubTab === 'student_diagnostics'
                ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-cyan-300" />
            <span>Student-by-Student Profile ({analytics.studentProfiles.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('remediation_guide')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold font-mono uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
              activeSubTab === 'remediation_guide'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5 text-amber-300" />
            <span>Remediation & Teaching Tips</span>
          </button>
        </div>

        {/* Chapter filter selector */}
        {activeSubTab === 'mistaken_sums' && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Filter Chapter:
            </span>
            <select
              value={selectedChapterFilter}
              onChange={e => setSelectedChapterFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-xl px-3 py-1.5 font-mono focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="all">All 8 Chapters (NCERT)</option>
              {CHAPTERS_METADATA.map(c => (
                <option key={c.number} value={c.number}>
                  Ch {c.number}: {c.shortTitle}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* SUB-TAB 1: MOST MISTAKEN SUMS (அதிகம் தவறான கணக்குகள்) */}
      {activeSubTab === 'mistaken_sums' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                <span>Ranked Sums with Highest Error Frequency</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Questions sorted from highest error rate to lowest. Inspect incorrect option distractor patterns and student misconceptions.
              </p>
            </div>
            <div className="text-xs font-mono text-slate-400">
              Showing {filteredMistakenQuestions.length} problem{filteredMistakenQuestions.length === 1 ? '' : 's'}
            </div>
          </div>

          {filteredMistakenQuestions.length === 0 ? (
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <div className="text-sm font-bold text-white">No mistakes logged yet!</div>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                No recorded student errors found for the selected filter. As students take tests, their question-level mistakes and distractor choices will be analyzed here in real-time.
              </p>
              <button
                onClick={() => onLoadSampleData(generateSampleClassData())}
                className="mt-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-mono font-bold uppercase cursor-pointer"
              >
                Load Sample Class Assessment Data
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredMistakenQuestions.map((stat, rankIdx) => {
                const isExpanded = expandedQuestionId === stat.questionId;
                const isCritical = stat.mistakeRate >= 50;

                return (
                  <div
                    key={stat.questionId}
                    className={`bg-[#0a0f18] border rounded-2xl p-5 space-y-4 transition-all ${
                      isCritical ? 'border-rose-500/40 bg-rose-950/5 shadow-md shadow-rose-950/20' : 'border-slate-800'
                    }`}
                  >
                    {/* Header bar of question card */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-mono font-extrabold text-xs shadow-md ${
                          rankIdx === 0
                            ? 'bg-rose-600 text-white shadow-rose-900/50'
                            : rankIdx < 3
                            ? 'bg-amber-600 text-white shadow-amber-900/50'
                            : 'bg-slate-800 text-slate-300'
                        }`}>
                          #{rankIdx + 1}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-mono uppercase font-bold border border-slate-700">
                              Ch {stat.chapterNumber}: {stat.topic}
                            </span>
                            <span className="text-[10px] font-mono text-slate-500">
                              Ref: {stat.question.textbookRef}
                            </span>
                          </div>
                          <h4 className="text-sm font-medium text-white mt-1 leading-snug">
                            {stat.question.questionText}
                          </h4>
                        </div>
                      </div>

                      {/* Error Badges */}
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <div className="flex items-center gap-1.5 justify-end">
                            <span className={`text-base font-extrabold font-mono ${
                              isCritical ? 'text-rose-400' : 'text-amber-400'
                            }`}>
                              {stat.mistakeRate}% Error Rate
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono block">
                            {stat.mistakeCount} mistakes / {stat.totalAttempts} attempts
                          </span>
                        </div>

                        <button
                          onClick={() => setExpandedQuestionId(isExpanded ? null : stat.questionId)}
                          className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors flex items-center gap-1 text-xs font-mono cursor-pointer"
                          title={isExpanded ? 'Collapse' : 'Expand full analysis & diagram'}
                        >
                          <span>{isExpanded ? 'Hide' : 'Details'}</span>
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    {/* Quick Distractor Visual Bar (Option breakdown) */}
                    <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3 space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase font-bold">
                        <span>Student Selection Breakdown (Distractor Analysis):</span>
                        {stat.mostCommonWrongOptionText && (
                          <span className="text-rose-400 font-bold">
                            ⚠️ Most Common Misconception: Option {String.fromCharCode(65 + (stat.mostCommonWrongOptionIndex ?? 0))} ({stat.distractorCounts[stat.mostCommonWrongOptionIndex ?? 0]} students)
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                        {stat.question.options.map((opt, oIdx) => {
                          const isCorrect = oIdx === stat.question.correctOptionIndex;
                          const count = stat.distractorCounts[oIdx] || 0;
                          const pct = stat.totalAttempts > 0 ? Math.round((count / stat.totalAttempts) * 100) : 0;
                          const isMostCommonWrong = oIdx === stat.mostCommonWrongOptionIndex;

                          return (
                            <div
                              key={oIdx}
                              className={`p-2.5 rounded-xl border flex flex-col justify-between ${
                                isCorrect
                                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                                  : isMostCommonWrong
                                  ? 'bg-rose-500/10 border-rose-500/40 text-rose-300'
                                  : 'bg-slate-900/60 border-slate-800 text-slate-400'
                              }`}
                            >
                              <div className="flex items-center justify-between text-xs font-mono">
                                <span className="font-bold">Option {String.fromCharCode(65 + oIdx)}</span>
                                <span className="font-extrabold">{pct}% ({count})</span>
                              </div>
                              <div className="text-[11px] mt-1 font-sans line-clamp-2">
                                {opt}
                              </div>
                              <div className="mt-2 flex items-center justify-between text-[9px] font-mono pt-1 border-t border-slate-800">
                                {isCorrect ? (
                                  <span className="text-emerald-400 font-bold flex items-center gap-0.5">
                                    <CheckCircle2 className="w-2.5 h-2.5" /> Correct Answer
                                  </span>
                                ) : isMostCommonWrong ? (
                                  <span className="text-rose-400 font-bold flex items-center gap-0.5">
                                    <XCircle className="w-2.5 h-2.5" /> Frequent Slip
                                  </span>
                                ) : (
                                  <span className="text-slate-500">Distractor</span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Detailed Visual Diagram & Solutions (Visible when expanded) */}
                    {isExpanded && (
                      <div className="pt-3 border-t border-slate-800 space-y-4 animate-fade-in">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-center">
                          {/* Mathematical Visual Diagram */}
                          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                            <div className="text-[10px] font-mono uppercase text-slate-500 mb-2">
                              Visual Figure for Problem:
                            </div>
                            <VisualDiagram type={stat.question.visualType} props={stat.question.visualProps} />
                          </div>

                          {/* Step-by-step Solution & Remediation Suggestion */}
                          <div className="space-y-3">
                            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs space-y-1.5">
                              <span className="text-indigo-400 font-mono font-bold text-[11px] uppercase flex items-center gap-1">
                                <BookOpen className="w-3.5 h-3.5" /> Worked Mathematical Solution:
                              </span>
                              <p className="text-slate-300 leading-relaxed text-xs">
                                {stat.question.explanation}
                              </p>
                              <div className="text-amber-400 text-[11px] font-mono pt-1">
                                💡 Question Hint: {stat.question.hint}
                              </div>
                            </div>

                            {/* Students who failed this problem */}
                            {stat.studentsWhoFailed.length > 0 && (
                              <div className="bg-rose-950/20 border border-rose-500/20 rounded-xl p-3">
                                <div className="text-[11px] font-mono text-rose-300 uppercase font-bold mb-1.5">
                                  Students Who Missed This Sum ({stat.studentsWhoFailed.length}):
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {stat.studentsWhoFailed.map((s, idx) => (
                                    <span
                                      key={idx}
                                      className="px-2 py-0.5 bg-slate-900 border border-slate-800 text-slate-300 rounded text-[10px] font-mono"
                                    >
                                      {s.studentName} ({s.studentRoll}): Chose {s.chosenOptionIndex >= 0 ? `Option ${String.fromCharCode(65 + s.chosenOptionIndex)}` : 'Blank'}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: STRONG VS WEAK TOPICS / CHAPTERS (எதுல Strong? எதுல Weak?) */}
      {activeSubTab === 'strong_weak_topics' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Chapter-by-Chapter Mastery: Strengths vs. Weaknesses</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Categorized according to NCERT Grade 9 Mathematics performance thresholds: Strong (≥ 75%), Moderate (50-74%), and Needs Attention (&lt; 50%).
            </p>
          </div>

          {/* 3 Columns / Sections: Strong, Moderate, Weak */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            
            {/* 🟢 STRONG CHAPTERS */}
            <div className="bg-slate-900/70 border border-emerald-500/40 rounded-3xl p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-emerald-500/20">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                  <h4 className="font-bold text-white text-sm">Strong Areas (பலங்கள்)</h4>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold">
                  ≥ 75% Mastery
                </span>
              </div>

              {analytics.strongTopics.length === 0 ? (
                <div className="text-xs text-slate-500 p-4 text-center">
                  No chapters have reached ≥ 75% class mastery yet.
                </div>
              ) : (
                analytics.strongTopics.map(topic => (
                  <div key={topic.chapterNumber} className="bg-[#0a0f18] p-3.5 rounded-2xl border border-emerald-500/20 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-xs">
                        Ch {topic.chapterNumber}: {topic.shortTitle}
                      </span>
                      <span className="font-mono font-bold text-emerald-400 text-sm">
                        {topic.accuracyRate}%
                      </span>
                    </div>
                    {/* Mastery Bar */}
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 transition-all duration-500"
                        style={{ width: `${topic.accuracyRate}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-1">
                      <span>✓ Best: {topic.strongestTopic}</span>
                      <span>{topic.totalCorrect}/{topic.totalQuestionsAttempted} correct</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* 🟡 MODERATE CHAPTERS */}
            <div className="bg-slate-900/70 border border-indigo-500/40 rounded-3xl p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-indigo-500/20">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)]" />
                  <h4 className="font-bold text-white text-sm">Moderate Mastery</h4>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-mono font-bold">
                  50% - 74%
                </span>
              </div>

              {analytics.moderateTopics.length === 0 ? (
                <div className="text-xs text-slate-500 p-4 text-center">
                  No chapters currently in the moderate bracket.
                </div>
              ) : (
                analytics.moderateTopics.map(topic => (
                  <div key={topic.chapterNumber} className="bg-[#0a0f18] p-3.5 rounded-2xl border border-indigo-500/20 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-xs">
                        Ch {topic.chapterNumber}: {topic.shortTitle}
                      </span>
                      <span className="font-mono font-bold text-indigo-400 text-sm">
                        {topic.accuracyRate}%
                      </span>
                    </div>
                    {/* Mastery Bar */}
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 transition-all duration-500"
                        style={{ width: `${topic.accuracyRate}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-1">
                      <span>Refine: {topic.weakestTopic}</span>
                      <span>{topic.totalCorrect}/{topic.totalQuestionsAttempted} correct</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* 🔴 WEAK CHAPTERS (ATTENTION NEEDED) */}
            <div className="bg-slate-900/70 border border-rose-500/40 rounded-3xl p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-rose-500/20">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.8)]" />
                  <h4 className="font-bold text-white text-sm">Weak Areas (பலவீனங்கள்)</h4>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-mono font-bold">
                  &lt; 50% Mastery
                </span>
              </div>

              {analytics.weakTopics.length === 0 ? (
                <div className="text-xs text-slate-500 p-4 text-center">
                  🎉 Fantastic! No chapters have critical error rates below 50%.
                </div>
              ) : (
                analytics.weakTopics.map(topic => (
                  <div key={topic.chapterNumber} className="bg-[#0a0f18] p-3.5 rounded-2xl border border-rose-500/20 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-xs">
                        Ch {topic.chapterNumber}: {topic.shortTitle}
                      </span>
                      <span className="font-mono font-bold text-rose-400 text-sm">
                        {topic.accuracyRate}%
                      </span>
                    </div>
                    {/* Mastery Bar */}
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-rose-500 transition-all duration-500"
                        style={{ width: `${topic.accuracyRate}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-rose-300/80 font-mono pt-1">
                      <span>⚠️ Remedial: {topic.weakestTopic}</span>
                      <span>{topic.totalMistakes} mistakes</span>
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>

          {/* Full 8-Chapter NCERT Progression Table */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
              Complete Grade 9 Curriculum Diagnostic Table (Ganita Manjari)
            </h4>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Chapter</th>
                    <th className="p-3">Total Attempts</th>
                    <th className="p-3">Accuracy</th>
                    <th className="p-3">Mastery Level</th>
                    <th className="p-3">Strongest Sub-concept</th>
                    <th className="p-3">Most Problematic Sub-concept</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {analytics.topicMasteryList.map(topic => (
                    <tr key={topic.chapterNumber} className="hover:bg-slate-800/30 transition-colors">
                      <td className="p-3 font-medium text-white">
                        <div className="font-bold">Ch {topic.chapterNumber}: {topic.shortTitle}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{topic.chapterTitle}</div>
                      </td>
                      <td className="p-3 font-mono text-slate-300">
                        {topic.totalQuestionsAttempted} sums ({topic.totalMistakes} errors)
                      </td>
                      <td className="p-3 font-mono font-bold">
                        <span className={
                          topic.accuracyRate >= 75 ? 'text-emerald-400' : (topic.accuracyRate >= 50 ? 'text-indigo-400' : 'text-rose-400')
                        }>
                          {topic.accuracyRate}%
                        </span>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                          topic.status === 'strong'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : topic.status === 'moderate'
                            ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}>
                          {topic.status === 'strong' ? 'Strong Area' : (topic.status === 'moderate' ? 'Moderate' : 'Needs Practice')}
                        </span>
                      </td>
                      <td className="p-3 text-emerald-400 font-mono text-[11px]">
                        ✓ {topic.strongestTopic}
                      </td>
                      <td className="p-3 text-rose-400 font-mono text-[11px]">
                        • {topic.weakestTopic}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: STUDENT-BY-STUDENT DIAGNOSTICS (மாணவர் தனிப்பட்ட விவரங்கள்) */}
      {activeSubTab === 'student_diagnostics' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
                <Users className="w-4 h-4 text-cyan-400" />
                <span>Individual Student Mastery & Mistake Profiles</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                See individual strengths and weak areas for every candidate in Grade 9.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search candidate by name or roll..."
                value={studentSearch}
                onChange={e => setStudentSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          {filteredStudents.length === 0 ? (
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-500">
              No student profiles found matching your search.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredStudents.map(st => (
                <div
                  key={st.studentRoll}
                  className="bg-[#0a0f18] border border-slate-800 hover:border-indigo-500/50 rounded-2xl p-5 space-y-4 transition-all shadow-lg flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-white text-base">{st.studentName}</h4>
                        <div className="text-xs text-slate-400 font-mono">Roll: {st.studentRoll}</div>
                      </div>
                      <span className={`px-2.5 py-1 rounded-xl text-xs font-mono font-bold ${
                        st.overallAccuracy >= 75
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : st.overallAccuracy >= 50
                          ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      }`}>
                        {st.overallAccuracy}% Overall
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 my-3 text-center bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
                      <div>
                        <span className="text-[9px] text-slate-500 uppercase font-mono block">Tests</span>
                        <span className="text-xs font-bold font-mono text-white">{st.testsCompleted}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 uppercase font-mono block">Correct</span>
                        <span className="text-xs font-bold font-mono text-emerald-400">{st.totalCorrect}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 uppercase font-mono block">Mistakes</span>
                        <span className="text-xs font-bold font-mono text-rose-400">{st.totalMistakes}</span>
                      </div>
                    </div>

                    {/* Strong & Weak Badges */}
                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-[10px] uppercase font-mono text-emerald-400 font-bold block mb-1">
                          🟢 Strong Topics:
                        </span>
                        {st.strongChapters.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {st.strongChapters.map(ch => (
                              <span key={ch.chapterNumber} className="px-2 py-0.5 bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 rounded text-[10px] font-mono">
                                Ch {ch.chapterNumber} ({ch.accuracy}%)
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-500 italic">None logged yet</span>
                        )}
                      </div>

                      <div>
                        <span className="text-[10px] uppercase font-mono text-rose-400 font-bold block mb-1">
                          🔴 Needs Revision:
                        </span>
                        {st.weakChapters.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {st.weakChapters.map(ch => (
                              <span key={ch.chapterNumber} className="px-2 py-0.5 bg-rose-950/40 border border-rose-500/30 text-rose-300 rounded text-[10px] font-mono">
                                Ch {ch.chapterNumber} ({ch.accuracy}%)
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[10px] text-emerald-400 italic">No critical weak areas!</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-500">
                    <span>Active: {st.lastActiveDate.slice(0, 12)}</span>
                    {st.tabSwitchesTotal > 0 ? (
                      <span className="text-amber-400 font-bold">{st.tabSwitchesTotal} tab alerts</span>
                    ) : (
                      <span className="text-emerald-400 font-bold">100% Clean Audit</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 4: REMEDIATION & TEACHING GUIDE (கற்பித்தல் வழிகாட்டல்) */}
      {activeSubTab === 'remediation_guide' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-400" />
              <span>Pedagogical Action Plan & Remediation Guide</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Automated analytical recommendations generated from class test mistake trends.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analytics.remediationInsights.map(insight => (
              <div
                key={insight.id}
                className="bg-[#0a0f18] border border-slate-800 p-5 rounded-2xl space-y-3 shadow-lg"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                      insight.severity === 'critical'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    }`}>
                      {insight.severity === 'critical' ? 'Critical Focus' : 'Revision Focus'}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">{insight.topic}</span>
                  </div>
                  <span className="text-sm font-bold font-mono text-rose-400">
                    {insight.errorPercentage}% Failure
                  </span>
                </div>

                <h4 className="text-sm font-bold text-white">{insight.title}</h4>
                <div className="text-xs text-slate-400 font-mono">{insight.chapter}</div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1.5 text-xs">
                  <div className="text-rose-400 font-bold font-mono text-[11px] flex items-center gap-1">
                    <XCircle className="w-3.5 h-3.5" /> Identified Misconception:
                  </div>
                  <p className="text-slate-300 leading-relaxed">{insight.misconceptionDescription}</p>
                </div>

                <div className="bg-indigo-950/30 p-3 rounded-xl border border-indigo-500/30 space-y-1.5 text-xs">
                  <div className="text-indigo-300 font-bold font-mono text-[11px] flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Recommended Remedial Action:
                  </div>
                  <p className="text-slate-200 leading-relaxed">{insight.remedialAction}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Drill Action */}
          <div className="bg-gradient-to-r from-indigo-900/40 via-purple-900/30 to-slate-900 border border-indigo-500/30 rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4 mt-6">
            <div className="space-y-1">
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" />
                <span>Targeted Class Remediation Drill</span>
              </h4>
              <p className="text-xs text-slate-300 max-w-xl">
                Ready to review these tricky concepts with your students? You can export this diagnostic report or assign a focused review session on the top mistaken sums.
              </p>
            </div>

            <button
              onClick={handleExportErrorAnalysisCSV}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold font-mono uppercase tracking-wider transition-all shadow-lg cursor-pointer"
            >
              Download Full PDF / CSV Audit
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
