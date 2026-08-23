import React, { useState } from 'react';
import {
  Shield,
  Bell,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  BookOpen,
  Settings,
  Users,
  Search,
  Filter,
  Download,
  Calendar,
  Lock,
  Clock,
  Eye,
  Award,
  ChevronRight,
  ArrowLeft,
  BrainCircuit,
  TrendingDown,
  Sparkles
} from 'lucide-react';
import { QuizSession, TeacherNotification, ExamSettings } from '../types';
import { ALL_QUESTIONS, CHAPTERS_METADATA } from '../data/questionsData';
import { VisualDiagram } from './VisualDiagram';
import { MistakesAnalyticsDashboard } from './MistakesAnalyticsDashboard';

interface TeacherDashboardProps {
  sessions?: QuizSession[];
  submissions?: QuizSession[];
  notifications: TeacherNotification[];
  examSettings?: ExamSettings;
  settings?: ExamSettings;
  onUpdateSettings: (newSettings: ExamSettings) => void;
  onMarkNotificationRead?: (id: string) => void;
  onMarkNotificationsRead?: () => void;
  onClearNotifications?: () => void;
  onAdjustScore?: (sessionId: string, newScore: number, remarks: string) => void;
  onUpdateSubmissionReview?: (sessionId: string, newScore: number, remarks: string) => void;
  onResetDailyQuota?: () => void;
  onExit?: () => void;
  onClose?: () => void;
  onLoadSampleSubmissions?: (sampleList: QuizSession[]) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  sessions: propSessions,
  submissions: propSubmissions,
  notifications,
  examSettings: propExamSettings,
  settings: propSettings,
  onUpdateSettings,
  onMarkNotificationRead,
  onMarkNotificationsRead,
  onClearNotifications,
  onAdjustScore,
  onUpdateSubmissionReview,
  onResetDailyQuota,
  onExit,
  onClose,
  onLoadSampleSubmissions,
}) => {
  const sessions = propSubmissions || propSessions || [];
  const currentSettings = propSettings || propExamSettings || {
    dailyQuestionLimit: 10,
    timerMinutes: 15,
    strictAntiCheating: true,
    maxTabSwitches: 3,
    allowReviewAfterSubmit: true,
    showHints: true,
    watermarkEnabled: true,
  };

  const handleExit = onExit || onClose || (() => {});
  const handleScoreAdjustment = onUpdateSubmissionReview || onAdjustScore || (() => {});

  const [activeTab, setActiveTab] = useState<'analytics' | 'submissions' | 'notifications' | 'answers' | 'settings'>('analytics');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSession, setSelectedSession] = useState<QuizSession | null>(null);
  const [selectedChapterForAnswers, setSelectedChapterForAnswers] = useState<number>(1);
  const [editingScoreSessionId, setEditingScoreSessionId] = useState<string | null>(null);
  const [manualScoreInput, setManualScoreInput] = useState<number>(0);
  const [manualRemarksInput, setManualRemarksInput] = useState<string>('');

  const unreadCount = notifications.filter(n => !n.read).length;

  const filteredSessions = sessions.filter(
    s =>
      s.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.studentRoll.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.chapterTitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const startScoreEdit = (s: QuizSession) => {
    setEditingScoreSessionId(s.sessionId);
    setManualScoreInput(s.teacherAdjustedScore !== undefined ? s.teacherAdjustedScore : s.score || 0);
    setManualRemarksInput(s.teacherRemarks || '');
  };

  const saveScoreEdit = (sessionId: string) => {
    onAdjustScore(sessionId, manualScoreInput, manualRemarksInput);
    setEditingScoreSessionId(null);
    if (selectedSession && selectedSession.sessionId === sessionId) {
      setSelectedSession({
        ...selectedSession,
        teacherAdjustedScore: manualScoreInput,
        teacherRemarks: manualRemarksInput,
      });
    }
  };

  const exportCSV = () => {
    const headers = 'Session ID,Student Name,Roll No,Date,Chapter,Score,Adjusted Score,Total,Percentage,Tab Switches,Status,Remarks\n';
    const rows = sessions.map(s => {
      const finalScore = s.teacherAdjustedScore !== undefined ? s.teacherAdjustedScore : s.score || 0;
      const total = s.totalMarks || 10;
      const pct = Math.round((finalScore / total) * 100);
      return `"${s.sessionId}","${s.studentName}","${s.studentRoll}","${s.dateStamp}","${s.chapterTitle}",${s.score || 0},${finalScore},${total},${pct}%,${s.tabSwitchCount},"${s.status}","${s.teacherRemarks || ''}"`;
    }).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Ganita_Manjari_Results_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#05070a] text-slate-200 overflow-hidden font-sans">
      {/* Top Header */}
      <header className="h-16 border-b border-slate-800 bg-[#0a0f18]/90 backdrop-blur-md flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={handleExit}
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors flex items-center gap-1.5 text-xs font-mono cursor-pointer"
            title="Return to Student Portal"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Student Mode</span>
          </button>
          <div className="h-6 w-[1px] bg-slate-800" />
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.4)]">
            <BrainCircuit className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-widest uppercase text-indigo-400">Teacher Control Center</h1>
            <p className="text-[10px] text-slate-500 font-mono">GANITA MANJARI GRADE 9 MATHEMATICS</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 p-1 rounded-xl">
          <button
            onClick={() => { setActiveTab('analytics'); setSelectedSession(null); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BrainCircuit className="w-3.5 h-3.5 text-indigo-300" />
            <span>Mistakes & Analytics</span>
          </button>

          <button
            onClick={() => { setActiveTab('submissions'); setSelectedSession(null); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'submissions'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Submissions ({sessions.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('notifications')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 relative cursor-pointer ${
              activeTab === 'notifications'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Alerts</span>
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.2 bg-rose-500 text-white text-[10px] font-bold rounded-full animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('answers')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'answers'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Answer Key</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Settings</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={exportCSV}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 border border-slate-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-indigo-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-6 bg-gradient-to-br from-[#0a0f18] to-[#05070a]">
        
        {/* ANALYTICS TAB */}
        {activeTab === 'analytics' && (
          <div className="max-w-6xl mx-auto">
            <MistakesAnalyticsDashboard
              submissions={sessions}
              onLoadSampleData={(sampleData) => {
                if (onLoadSampleSubmissions) {
                  onLoadSampleSubmissions(sampleData);
                }
              }}
            />
          </div>
        )}
        {/* SUBMISSIONS TAB */}
        {activeTab === 'submissions' && !selectedSession && (
          <div className="max-w-6xl mx-auto space-y-5">
            {/* Stats bar */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider">Total Tests Completed</span>
                <div className="text-2xl font-bold text-white mt-1">{sessions.length}</div>
                <div className="text-xs text-slate-400 mt-1">Grade 9 Students</div>
              </div>
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider">Average Score</span>
                <div className="text-2xl font-bold text-emerald-400 mt-1">
                  {sessions.length > 0
                    ? Math.round(
                        (sessions.reduce((acc, s) => acc + (s.teacherAdjustedScore ?? s.score ?? 0), 0) /
                          (sessions.length * 10)) *
                          100
                      )
                    : 0}%
                </div>
                <div className="text-xs text-slate-400 mt-1">Across all chapters</div>
              </div>
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider">Security Incidents</span>
                <div className="text-2xl font-bold text-amber-400 mt-1">
                  {sessions.reduce((acc, s) => acc + s.tabSwitchCount, 0)}
                </div>
                <div className="text-xs text-slate-400 mt-1">Tab switches detected</div>
              </div>
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
                <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider">Active Daily Cap</span>
                <div className="text-2xl font-bold text-indigo-400 mt-1">{currentSettings.dailyQuestionLimit} Qs/Day</div>
                <div className="text-xs text-slate-400 mt-1">Per student limit enforced</div>
              </div>
            </div>

            {/* Search and Filters */}
            <div className="flex items-center justify-between gap-4 bg-slate-900/40 p-3 rounded-xl border border-slate-800">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search by student name, roll number, or chapter..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="text-xs text-slate-400 font-mono">
                Showing {filteredSessions.length} record(s)
              </div>
            </div>

            {/* Table */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#080c14] border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                    <tr>
                      <th className="p-3.5">Date & Time</th>
                      <th className="p-3.5">Student</th>
                      <th className="p-3.5">Chapter</th>
                      <th className="p-3.5 text-center">Score</th>
                      <th className="p-3.5 text-center">Security</th>
                      <th className="p-3.5">Teacher Remarks</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredSessions.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-slate-500">
                          No student test sessions recorded yet. Students can take tests from the Student Portal.
                        </td>
                      </tr>
                    ) : (
                      filteredSessions.map(s => {
                        const finalScore = s.teacherAdjustedScore !== undefined ? s.teacherAdjustedScore : s.score || 0;
                        const total = s.totalMarks || 10;
                        const isScoreCustom = s.teacherAdjustedScore !== undefined;

                        return (
                          <tr key={s.sessionId} className="hover:bg-slate-800/30 transition-colors">
                            <td className="p-3.5 font-mono text-slate-400">
                              <div className="flex items-center gap-1.5 text-slate-300">
                                <Calendar className="w-3 h-3 text-blue-400" />
                                <span>{s.dateStamp}</span>
                              </div>
                              <div className="text-[10px] text-slate-500 mt-0.5">{s.startedAt.slice(11, 16)}</div>
                            </td>
                            <td className="p-3.5">
                              <div className="font-bold text-white">{s.studentName}</div>
                              <div className="text-[10px] font-mono text-slate-400">Roll: {s.studentRoll}</div>
                            </td>
                            <td className="p-3.5">
                              <span className="text-slate-300 font-medium line-clamp-1">{s.chapterTitle}</span>
                              <span className="text-[10px] text-slate-500 font-mono">10 Questions</span>
                            </td>
                            <td className="p-3.5 text-center">
                              {editingScoreSessionId === s.sessionId ? (
                                <div className="flex items-center justify-center gap-1">
                                  <input
                                    type="number"
                                    min="0"
                                    max="10"
                                    value={manualScoreInput}
                                    onChange={e => setManualScoreInput(Number(e.target.value))}
                                    className="w-12 px-1 py-0.5 bg-slate-950 border border-blue-500 rounded text-center text-xs text-white"
                                  />
                                  <span className="text-slate-400">/ 10</span>
                                </div>
                              ) : (
                                <div>
                                  <span
                                    className={`inline-block px-2.5 py-0.5 rounded-full font-bold font-mono ${
                                      finalScore >= 7
                                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                        : finalScore >= 4
                                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                        : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                    }`}
                                  >
                                    {finalScore} / {total}
                                  </span>
                                  {isScoreCustom && (
                                    <span className="block text-[9px] text-blue-400 mt-0.5 font-mono">Teacher Adjusted</span>
                                  )}
                                </div>
                              )}
                            </td>
                            <td className="p-3.5 text-center">
                              {s.tabSwitchCount > 0 ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                                  <AlertTriangle className="w-3 h-3" />
                                  {s.tabSwitchCount} switches
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                                  <Shield className="w-3 h-3" />
                                  Clean
                                </span>
                              )}
                            </td>
                            <td className="p-3.5">
                              {editingScoreSessionId === s.sessionId ? (
                                <input
                                  type="text"
                                  placeholder="Add teacher remarks..."
                                  value={manualRemarksInput}
                                  onChange={e => setManualRemarksInput(e.target.value)}
                                  className="w-full px-2 py-1 bg-slate-950 border border-slate-700 rounded text-xs text-slate-200"
                                />
                              ) : (
                                <span className="text-slate-400 italic text-[11px]">
                                  {s.teacherRemarks || '—'}
                                </span>
                              )}
                            </td>
                            <td className="p-3.5 text-right">
                              {editingScoreSessionId === s.sessionId ? (
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => saveScoreEdit(s.sessionId)}
                                    className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded text-[11px] font-bold"
                                  >
                                    Save
                                  </button>
                                  <button
                                    onClick={() => setEditingScoreSessionId(null)}
                                    className="px-2 py-1 bg-slate-800 text-slate-300 rounded text-[11px]"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={() => startScoreEdit(s)}
                                    className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[11px] font-mono"
                                    title="Grade / Edit Score"
                                  >
                                    Grade
                                  </button>
                                  <button
                                    onClick={() => setSelectedSession(s)}
                                    className="px-2.5 py-1 bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 border border-blue-500/30 rounded text-[11px] font-medium flex items-center gap-1"
                                  >
                                    <Eye className="w-3 h-3" />
                                    <span>Review</span>
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* DETAILED SESSION VIEW */}
        {activeTab === 'submissions' && selectedSession && (
          <div className="max-w-4xl mx-auto space-y-6">
            <button
              onClick={() => setSelectedSession(null)}
              className="flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 font-mono uppercase tracking-wider"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to all submissions</span>
            </button>

            {/* Session Header Card */}
            <div className="bg-[#0a0f18] border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="px-2.5 py-0.5 bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded-full text-[10px] font-mono uppercase">
                    Session Audit Review
                  </span>
                  <h2 className="text-2xl font-bold text-white mt-2">{selectedSession.studentName}</h2>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">
                    Roll No: <span className="text-slate-200 font-bold">{selectedSession.studentRoll}</span> | Date: <span className="text-blue-400 font-bold">{selectedSession.dateStamp}</span>
                  </p>
                  <p className="text-xs text-slate-400 font-medium mt-1">
                    {selectedSession.chapterTitle}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl text-center min-w-[90px]">
                    <span className="text-[10px] text-slate-500 font-mono block">Score</span>
                    <span className="text-2xl font-bold text-emerald-400 font-mono">
                      {selectedSession.teacherAdjustedScore ?? selectedSession.score ?? 0} / 10
                    </span>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl text-center min-w-[90px]">
                    <span className="text-[10px] text-slate-500 font-mono block">Tab Switches</span>
                    <span className={`text-2xl font-bold font-mono ${selectedSession.tabSwitchCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {selectedSession.tabSwitchCount}
                    </span>
                  </div>
                </div>
              </div>

              {/* Security Breach Logs */}
              {selectedSession.securityLogs && selectedSession.securityLogs.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-800">
                  <div className="text-xs font-mono uppercase text-red-400 font-bold mb-2 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5" />
                    <span>Security & Anti-Cheating Event Timeline:</span>
                  </div>
                  <div className="space-y-1.5">
                    {selectedSession.securityLogs.map((log, i) => (
                      <div key={i} className="text-[11px] font-mono bg-red-950/30 border border-red-500/20 text-red-300 p-2 rounded flex items-center justify-between">
                        <span>• {log.details}</span>
                        <span className="text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Questions Breakdown */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 font-mono">
                Student Answers & Detailed Solutions (10 Questions)
              </h3>

              {selectedSession.questions.map((q, idx) => {
                const ans = selectedSession.answers[q.id];
                const selectedIdx = ans ? ans.selectedOptionIndex : -1;
                const isCorrect = selectedIdx === q.correctOptionIndex;

                return (
                  <div
                    key={q.id}
                    className={`bg-slate-900/70 border rounded-xl p-5 space-y-4 ${
                      isCorrect ? 'border-emerald-500/40 bg-emerald-950/10' : 'border-red-500/40 bg-red-950/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-slate-800 text-slate-300 font-mono font-bold text-xs flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <span className="text-xs text-slate-400 font-mono uppercase">{q.topic}</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-mono text-xs">
                        {isCorrect ? (
                          <span className="text-emerald-400 flex items-center gap-1 font-bold">
                            <CheckCircle2 className="w-4 h-4" /> Correct (+1)
                          </span>
                        ) : (
                          <span className="text-red-400 flex items-center gap-1 font-bold">
                            <XCircle className="w-4 h-4" /> Incorrect (0)
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-sm text-white font-medium">{q.questionText}</p>

                    {/* Visual Diagram */}
                    <div className="max-w-md mx-auto">
                      <VisualDiagram type={q.visualType} props={q.visualProps} />
                    </div>

                    {/* Options list */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                      {q.options.map((opt, oIdx) => {
                        const isThisSelected = selectedIdx === oIdx;
                        const isThisCorrect = q.correctOptionIndex === oIdx;

                        return (
                          <div
                            key={oIdx}
                            className={`p-3 rounded-lg border flex items-center gap-2.5 ${
                              isThisCorrect
                                ? 'bg-emerald-500/20 border-emerald-500 text-white font-bold'
                                : isThisSelected
                                ? 'bg-red-500/20 border-red-500 text-red-200'
                                : 'bg-slate-950/50 border-slate-800 text-slate-400'
                            }`}
                          >
                            <span className="w-5 h-5 rounded bg-slate-800 flex items-center justify-center font-mono text-[10px]">
                              {String.fromCharCode(65 + oIdx)}
                            </span>
                            <span className="flex-1">{opt}</span>
                            {isThisCorrect && <span className="text-emerald-400 font-bold text-[10px]">CORRECT</span>}
                            {isThisSelected && !isThisCorrect && <span className="text-red-400 font-bold text-[10px]">STUDENT CHOICE</span>}
                          </div>
                        );
                      })}
                    </div>

                    {/* Explanation */}
                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs space-y-1">
                      <div className="text-blue-400 font-bold font-mono text-[11px]">Textbook Solution:</div>
                      <p className="text-slate-300 leading-relaxed">{q.explanation}</p>
                      <div className="text-[10px] text-slate-500 font-mono mt-1">Ref: {q.textbookRef}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* NOTIFICATIONS TAB */}
        {activeTab === 'notifications' && (
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white font-mono uppercase tracking-wider">
                Live Alert Feed & Security Notifications
              </h2>
              {notifications.length > 0 && (
                <button
                  onClick={onClearNotifications}
                  className="text-xs text-slate-400 hover:text-red-400 font-mono underline"
                >
                  Clear all alerts
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-12 text-center text-slate-500">
                <Bell className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                <p>No active security breaches or exam submissions.</p>
              </div>
            ) : (
              notifications.map(n => (
                <div
                  key={n.id}
                  onClick={() => onMarkNotificationRead(n.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                    n.severity === 'danger'
                      ? 'bg-red-950/20 border-red-500/40 text-red-300'
                      : n.severity === 'warning'
                      ? 'bg-amber-950/20 border-amber-500/40 text-amber-300'
                      : 'bg-blue-950/20 border-blue-500/40 text-blue-300'
                  } ${!n.read ? 'ring-1 ring-blue-500/50' : 'opacity-70'}`}
                >
                  <div className="mt-0.5">
                    {n.severity === 'danger' ? (
                      <AlertTriangle className="w-5 h-5 text-red-400" />
                    ) : n.severity === 'warning' ? (
                      <Shield className="w-5 h-5 text-amber-400" />
                    ) : (
                      <Award className="w-5 h-5 text-blue-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-white text-xs font-mono">{n.title}</h4>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(n.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{n.message}</p>
                    <div className="mt-2 text-[10px] text-slate-400 font-mono">
                      Student: {n.studentName} ({n.studentRoll})
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ANSWER KEY TAB */}
        {activeTab === 'answers' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div>
              <h2 className="text-base font-bold text-white font-mono uppercase tracking-wider">
                Master Textbook Answer Key & Solutions
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Full worked solutions and visual figures for all Grade 9 Ganita Manjari questions.
              </p>
            </div>

            {/* Chapter selector tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {CHAPTERS_METADATA.map(ch => (
                <button
                  key={ch.number}
                  onClick={() => setSelectedChapterForAnswers(ch.number)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all border ${
                    selectedChapterForAnswers === ch.number
                      ? 'bg-blue-600 text-white border-blue-500 shadow-md'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Ch {ch.number}: {ch.shortTitle}
                </button>
              ))}
            </div>

            {/* Questions for selected chapter */}
            <div className="space-y-4">
              {ALL_QUESTIONS.filter(q => q.chapterNumber === selectedChapterForAnswers).map((q, idx) => (
                <div key={q.id} className="bg-[#0a0f18] border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded-full text-[10px] font-mono uppercase">
                      Question {idx + 1} • {q.topic}
                    </span>
                    <span className="text-slate-500 text-[10px] font-mono">{q.textbookRef}</span>
                  </div>

                  <h3 className="text-sm font-medium text-white">{q.questionText}</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                    <VisualDiagram type={q.visualType} props={q.visualProps} />

                    <div className="space-y-2">
                      <div className="text-[11px] font-mono text-slate-400 uppercase font-bold">Answer Options:</div>
                      {q.options.map((opt, oIdx) => (
                        <div
                          key={oIdx}
                          className={`p-2 rounded-lg border text-xs flex items-center gap-2 ${
                            oIdx === q.correctOptionIndex
                              ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold'
                              : 'bg-slate-900 border-slate-800 text-slate-400'
                          }`}
                        >
                          <span className="w-5 h-5 rounded bg-slate-800 flex items-center justify-center font-mono text-[10px]">
                            {String.fromCharCode(65 + oIdx)}
                          </span>
                          <span>{opt}</span>
                          {oIdx === q.correctOptionIndex && (
                            <span className="ml-auto text-[9px] bg-emerald-500/30 px-1.5 py-0.5 rounded text-emerald-300 font-mono">
                              CORRECT KEY
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs space-y-1.5">
                    <span className="text-blue-400 font-mono font-bold text-[11px] uppercase">Step-by-step Solution:</span>
                    <p className="text-slate-300 leading-relaxed">{q.explanation}</p>
                    <div className="text-[11px] text-amber-400/90 font-mono pt-1">
                      💡 Hint provided to students: {q.hint}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div>
              <h2 className="text-base font-bold text-white font-mono uppercase tracking-wider">
                Exam Security & Daily Limit Rules
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Configure student constraints and anti-cheating protection parameters.
              </p>
            </div>

            <div className="bg-[#0a0f18] border border-slate-800 rounded-2xl p-6 space-y-5 shadow-lg">
              {/* Daily Question Limit */}
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <div className="font-bold text-white text-xs">Daily Question Limit</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Maximum questions a student can attempt per calendar date (Strict Requirement: 10).
                  </div>
                </div>
                <input
                  type="number"
                  min="5"
                  max="50"
                  value={currentSettings.dailyQuestionLimit}
                  onChange={e =>
                    onUpdateSettings({ ...currentSettings, dailyQuestionLimit: Number(e.target.value) })
                  }
                  className="w-20 px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-center text-xs text-white font-mono font-bold"
                />
              </div>

              {/* Timer Duration */}
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <div className="font-bold text-white text-xs">Timer Duration (Minutes)</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Countdown timer allocated for completing 10 questions.
                  </div>
                </div>
                <input
                  type="number"
                  min="5"
                  max="60"
                  value={currentSettings.timerMinutes}
                  onChange={e =>
                    onUpdateSettings({ ...currentSettings, timerMinutes: Number(e.target.value) })
                  }
                  className="w-20 px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-center text-xs text-white font-mono font-bold"
                />
              </div>

              {/* Max Tab Switches */}
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <div className="font-bold text-white text-xs">Max Tab Switches Allowed</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Number of tab switches before test auto-locks / auto-submits.
                  </div>
                </div>
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={currentSettings.maxTabSwitches}
                  onChange={e =>
                    onUpdateSettings({ ...currentSettings, maxTabSwitches: Number(e.target.value) })
                  }
                  className="w-20 px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-center text-xs text-white font-mono font-bold"
                />
              </div>

              {/* Anti-Copy Protection */}
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <div className="font-bold text-white text-xs">Strict Anti-Copy & Screenshot Shield</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Disables text highlighting, right clicks, print shortcuts, and copy hotkeys.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={currentSettings.strictAntiCheating}
                  onChange={e =>
                    onUpdateSettings({ ...currentSettings, strictAntiCheating: e.target.checked })
                  }
                  className="w-5 h-5 accent-indigo-600 rounded cursor-pointer"
                />
              </div>

              {/* Dynamic Watermark */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="font-bold text-white text-xs">Dynamic Anti-Screenshot Watermark</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Overlays student name and live date stamp across questions to deter screen photos.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={currentSettings.watermarkEnabled}
                  onChange={e =>
                    onUpdateSettings({ ...currentSettings, watermarkEnabled: e.target.checked })
                  }
                  className="w-5 h-5 accent-indigo-600 rounded cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
