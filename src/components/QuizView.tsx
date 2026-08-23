import React, { useState, useEffect, useRef } from 'react';
import { QuizSession, StudentAnswer, SecurityEvent, ExamSettings } from '../types';
import { VisualDiagram } from './VisualDiagram';
import { SecurityShield } from './SecurityShield';
import { ScratchpadCanvas } from './ScratchpadCanvas';
import { FormulaRevisionSheet } from './FormulaRevisionSheet';
import { getFormattedDateTimestamp } from '../lib/storage';
import { 
  Clock, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  ChevronLeft, 
  ChevronRight, 
  Save, 
  HelpCircle, 
  Send, 
  Calendar,
  User,
  BookOpen,
  PenTool,
  Volume2,
  VolumeX,
  Sigma,
  Sparkles
} from 'lucide-react';

interface QuizViewProps {
  session: QuizSession;
  settings: ExamSettings;
  onUpdateSession: (updatedSession: QuizSession) => void;
  onSubmitQuiz: (completedSession: QuizSession) => void;
  onCancelQuiz: () => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  session,
  settings,
  onUpdateSession,
  onSubmitQuiz,
  onCancelQuiz,
}) => {
  const currentIdx = session.currentQuestionIndex ?? 0;
  const currentQ = session.questions[currentIdx];
  const currentAns: StudentAnswer | undefined = session.answers[currentQ?.id];

  const [selectedOpt, setSelectedOpt] = useState<number | null>(
    currentAns ? currentAns.selectedOptionIndex : null
  );
  const [isSaved, setIsSaved] = useState<boolean>(currentAns?.isSaved || false);
  const [showHint, setShowHint] = useState(false);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [saveSuccessNotice, setSaveSuccessNotice] = useState(false);

  // New Features: Scratchpad, Formulas Modal & Audio Speech
  const [isScratchpadOpen, setIsScratchpadOpen] = useState(false);
  const [isFormulaSheetOpen, setIsFormulaSheetOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Sync state when question changes
  useEffect(() => {
    const ans = session.answers[currentQ?.id];
    setSelectedOpt(ans ? ans.selectedOptionIndex : null);
    setIsSaved(ans?.isSaved || false);
    setShowHint(false);
    setSaveSuccessNotice(false);

    // Stop speaking when question changes
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [currentIdx, currentQ?.id, session.answers]);

  // Clean up speech synthesis on unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleToggleSpeech = () => {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported on this browser.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    if (!currentQ) return;

    window.speechSynthesis.cancel();
    const textToRead = `Question ${currentIdx + 1}: ${currentQ.questionText}. Option A: ${currentQ.options[0]}. Option B: ${currentQ.options[1]}. Option C: ${currentQ.options[2]}. Option D: ${currentQ.options[3]}.`;
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Timer effect
  useEffect(() => {
    if (session.status !== 'in_progress') return;

    const timer = setInterval(() => {
      if (session.timeRemainingSeconds <= 1) {
        clearInterval(timer);
        // Time expired -> auto submit
        const autoSubmitSession: QuizSession = {
          ...session,
          timeRemainingSeconds: 0,
          status: 'submitted',
          completedAt: new Date().toISOString(),
        };
        onSubmitQuiz(autoSubmitSession);
      } else {
        onUpdateSession({
          ...session,
          timeRemainingSeconds: session.timeRemainingSeconds - 1,
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [session, onUpdateSession, onSubmitQuiz]);

  const handleSelectOption = (idx: number) => {
    setSelectedOpt(idx);
    setIsSaved(false); // require user to click Save
  };

  const handleSaveAnswer = () => {
    if (selectedOpt === null || !currentQ) return;

    const updatedAnswers = {
      ...session.answers,
      [currentQ.id]: {
        questionId: currentQ.id,
        selectedOptionIndex: selectedOpt,
        isSaved: true,
        savedAt: getFormattedDateTimestamp(),
        timeSpentSeconds: (session.answers[currentQ.id]?.timeSpentSeconds || 0) + 10,
      },
    };

    setIsSaved(true);
    setSaveSuccessNotice(true);
    setTimeout(() => setSaveSuccessNotice(false), 2000);

    onUpdateSession({
      ...session,
      answers: updatedAnswers,
    });
  };

  const handleNextQuestion = () => {
    if (currentIdx < session.questions.length - 1) {
      onUpdateSession({
        ...session,
        currentQuestionIndex: currentIdx + 1,
      });
    }
  };

  const handlePrevQuestion = () => {
    if (currentIdx > 0) {
      onUpdateSession({
        ...session,
        currentQuestionIndex: currentIdx - 1,
      });
    }
  };

  const handleTabSwitchViolation = (event: SecurityEvent) => {
    const updatedCount = session.tabSwitchCount + 1;
    const updatedLogs = [...session.securityLogs, event];
    onUpdateSession({
      ...session,
      tabSwitchCount: updatedCount,
      securityLogs: updatedLogs,
    });
  };

  const handleDisqualify = () => {
    const disqualifiedSession: QuizSession = {
      ...session,
      status: 'disqualified',
      completedAt: new Date().toISOString(),
    };
    onSubmitQuiz(disqualifiedSession);
  };

  const calculateFinalScoreAndSubmit = () => {
    let score = 0;
    session.questions.forEach((q) => {
      const ans = session.answers[q.id];
      if (ans && ans.isSaved && ans.selectedOptionIndex === q.correctOptionIndex) {
        score += 1;
      }
    });

    const finalSession: QuizSession = {
      ...session,
      score,
      totalMarks: session.questions.length,
      percentage: Math.round((score / session.questions.length) * 100),
      status: 'submitted',
      completedAt: new Date().toISOString(),
    };

    onSubmitQuiz(finalSession);
  };

  // Format time remaining
  const minutes = Math.floor(session.timeRemainingSeconds / 60);
  const seconds = session.timeRemainingSeconds % 60;
  const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const isTimeLow = session.timeRemainingSeconds < 120; // less than 2 min

  const answeredCount = (Object.values(session.answers) as StudentAnswer[]).filter(a => a?.isSaved).length;

  return (
    <div 
      className="min-h-screen bg-slate-950 text-slate-100 flex flex-col select-none relative"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Security Shield and Anti-Cheat Observer */}
      <SecurityShield
        isActive={session.status === 'in_progress'}
        studentName={session.studentName}
        studentRoll={session.studentRoll}
        sessionId={session.sessionId}
        tabSwitchCount={session.tabSwitchCount}
        maxTabSwitches={session.maxTabSwitchesAllowed}
        onTabSwitchViolation={handleTabSwitchViolation}
        onDisqualify={handleDisqualify}
        watermarkEnabled={settings.watermarkEnabled}
      />

      {/* Top Header Bar */}
      <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-3 sticky top-0 z-30 shadow-lg">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Left: Chapter Title & Info */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-950/90 border border-indigo-500/40 flex items-center justify-center text-indigo-400 font-bold shadow-inner">
              {session.chapterNumber === 'all' ? '10' : session.chapterNumber}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-slate-100 line-clamp-1">
                  {session.chapterTitle}
                </h1>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 flex items-center gap-1 font-mono font-medium">
                  <ShieldCheck className="w-3 h-3" /> Anti-Cheat Protected
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                <span className="flex items-center gap-1">
                  <User className="w-3 h-3 text-slate-500" />
                  {session.studentName} ({session.studentRoll})
                </span>
                <span className="hidden sm:flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-slate-500" />
                  {session.dateStamp}
                </span>
              </div>
            </div>
          </div>

            {/* Right: Security info, Timer & Submit */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Rough Scratchpad Toggle Button */}
            <button
              type="button"
              id="toggle-scratchpad-btn"
              onClick={() => setIsScratchpadOpen(!isScratchpadOpen)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                isScratchpadOpen
                  ? 'bg-indigo-600 text-white border-indigo-400 shadow-md shadow-indigo-950/50'
                  : 'bg-slate-800/90 hover:bg-slate-800 text-indigo-300 border-indigo-500/30'
              }`}
              title="Open Digital Rough Calculation Scratchpad"
            >
              <PenTool className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Rough Scratchpad</span>
            </button>

            {/* Formula Bank Button */}
            <button
              type="button"
              id="open-quiz-formulas-btn"
              onClick={() => setIsFormulaSheetOpen(true)}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-800 text-sky-300 border border-sky-500/30 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-all"
              title="View Grade 9 Formula Bank"
            >
              <Sigma className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Formulas</span>
            </button>

            {/* Tab switch strikes */}
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-xs">
              <AlertCircle className={`w-3.5 h-3.5 ${session.tabSwitchCount > 0 ? 'text-amber-400' : 'text-slate-400'}`} />
              <span className="text-slate-400">Tab Strikes:</span>
              <span className={`font-mono font-bold ${session.tabSwitchCount > 0 ? 'text-amber-400' : 'text-slate-200'}`}>
                {session.tabSwitchCount}/{session.maxTabSwitchesAllowed}
              </span>
            </div>

            {/* Countdown Timer */}
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border font-mono font-bold text-sm ${
              isTimeLow 
                ? 'bg-rose-950/60 border-rose-500/80 text-rose-300 animate-pulse'
                : 'bg-indigo-950/50 border-indigo-500/40 text-indigo-300'
            }`}>
              <Clock className="w-4 h-4" />
              <span>{timeFormatted}</span>
            </div>

            <button
              id="finish-quiz-top-btn"
              onClick={() => setShowConfirmSubmit(true)}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Finish Quiz</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="max-w-6xl mx-auto mt-2">
          <div className="flex justify-between items-center text-[11px] text-slate-400 mb-1">
            <span>Question {currentIdx + 1} of {session.questions.length}</span>
            <span>{answeredCount} of {session.questions.length} saved</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${((currentIdx + 1) / session.questions.length) * 100}%` }}
            />
          </div>
        </div>
      </header>

      {/* Main Question & Visual Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Visual Diagram for THIS specific question */}
        <div className="lg:col-span-6 flex flex-col gap-3">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-xl">
            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
              <span className="text-xs font-semibold text-sky-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                Problem Illustration &amp; Mathematical Visual
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
                {currentQ?.difficulty}
              </span>
            </div>

            {currentQ && (
              <VisualDiagram 
                type={currentQ.visualType} 
                props={currentQ.visualProps} 
                className="my-1"
              />
            )}

            <div className="mt-3 text-[11px] text-slate-400 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80 flex items-center justify-between">
              <span>{currentQ?.textbookRef}</span>
              <span className="text-indigo-400 font-mono font-medium">Topic: {currentQ?.topic}</span>
            </div>
          </div>

          {/* Optional Hint Toggle */}
          {settings.showHints && (
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-3">
              <button
                id="toggle-hint-btn"
                onClick={() => setShowHint(!showHint)}
                className="text-xs text-amber-400/90 hover:text-amber-300 flex items-center gap-1.5 font-medium transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {showHint ? 'Hide Guidance Hint' : 'Need a hint for this problem?'}
              </button>
              {showHint && (
                <p className="mt-2 text-xs text-slate-300 bg-amber-950/20 border border-amber-500/20 p-2.5 rounded-lg">
                  💡 {currentQ?.hint}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Question Text, Options & Save Lock */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between min-h-[460px]">
            <div>
              {/* Question Number Badge & Tag */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-indigo-950/80 border border-indigo-500/30 text-indigo-300 font-mono text-xs font-bold">
                    Question #{currentIdx + 1}
                  </span>

                  {/* Audio Question Reader (TTS) */}
                  <button
                    type="button"
                    onClick={handleToggleSpeech}
                    title={isSpeaking ? 'Stop Audio Reader' : 'Listen to Question (Read Aloud)'}
                    className={`px-2.5 py-1 rounded-lg border text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
                      isSpeaking
                        ? 'bg-amber-600 text-white border-amber-400 shadow-md shadow-amber-950/50 animate-pulse'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                    }`}
                  >
                    {isSpeaking ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5" />
                        <span className="text-[11px] font-bold">Stop Audio</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
                        <span className="text-[11px]">Read Aloud</span>
                      </>
                    )}
                  </button>
                </div>

                {isSaved ? (
                  <span className="text-xs text-emerald-400 flex items-center gap-1 font-medium bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/30">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Answer Saved
                  </span>
                ) : (
                  <span className="text-xs text-amber-400/90 flex items-center gap-1 font-medium bg-amber-950/30 px-2 py-0.5 rounded border border-amber-500/20">
                    <AlertCircle className="w-3.5 h-3.5" /> Unsaved Changes
                  </span>
                )}
              </div>

              {/* Question Statement */}
              <h2 className="text-base md:text-lg font-medium text-slate-100 leading-relaxed mb-6">
                {currentQ?.questionText}
              </h2>

              {/* Options List */}
              <div className="space-y-3">
                {currentQ?.options.map((optionText, optIdx) => {
                  const isSelected = selectedOpt === optIdx;
                  return (
                    <button
                      key={optIdx}
                      id={`question-option-${optIdx}`}
                      onClick={() => handleSelectOption(optIdx)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 relative ${
                        isSelected
                          ? 'bg-indigo-950/60 border-indigo-500 text-white shadow-md shadow-indigo-950/50'
                          : 'bg-slate-800/60 border-slate-700/80 text-slate-200 hover:bg-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <div className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold ${
                        isSelected
                          ? 'bg-indigo-600 border-indigo-400 text-white'
                          : 'border-slate-600 text-slate-400 bg-slate-900'
                      }`}>
                        {String.fromCharCode(65 + optIdx)}
                      </div>
                      <span className="text-sm leading-relaxed">{optionText}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Save & Confirm Bar (Anti-AI enforcement) */}
            <div className="mt-6 pt-4 border-t border-slate-800">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  id="save-confirm-answer-btn"
                  onClick={handleSaveAnswer}
                  disabled={selectedOpt === null}
                  className={`w-full sm:w-auto px-5 py-2.5 rounded-xl font-medium text-xs flex items-center justify-center gap-2 transition-all ${
                    selectedOpt === null
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
                      : isSaved
                      ? 'bg-emerald-700 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-950/40'
                      : 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white shadow-lg shadow-amber-950/40 animate-pulse'
                  }`}
                >
                  <Save className="w-4 h-4" />
                  {isSaved ? 'Answer Confirmed (Saved)' : 'Save & Confirm Answer'}
                </button>

                {saveSuccessNotice && (
                  <span className="text-xs text-emerald-400 font-medium animate-fade-in">
                    ✓ Saved successfully!
                  </span>
                )}

                {/* Navigation Next/Prev */}
                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    id="prev-question-btn"
                    onClick={handlePrevQuestion}
                    disabled={currentIdx === 0}
                    className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:cursor-not-allowed border border-slate-700 text-slate-300"
                    title="Previous Question"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {currentIdx < session.questions.length - 1 ? (
                    <button
                      id="next-question-btn"
                      onClick={handleNextQuestion}
                      disabled={!isSaved}
                      className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        !isSaved
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md'
                      }`}
                      title={!isSaved ? 'Please save answer first' : 'Next Question'}
                    >
                      <span>Next Question</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      id="finish-assessment-btn"
                      onClick={() => setShowConfirmSubmit(true)}
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md flex items-center gap-1.5"
                    >
                      <Send className="w-4 h-4" />
                      <span>Submit Quiz</span>
                    </button>
                  )}
                </div>
              </div>

              {!isSaved && selectedOpt !== null && (
                <p className="text-[11px] text-amber-400 mt-2 text-center sm:text-left">
                  ⚠️ Note: You must click <strong>Save &amp; Confirm Answer</strong> before advancing to the next question.
                </p>
              )}
            </div>
          </div>

          {/* Question Grid Quick Jump Bar */}
          <div className="bg-slate-900/60 border border-slate-800 p-3 rounded-xl flex flex-wrap gap-2 items-center justify-between">
            <span className="text-xs text-slate-400">Questions:</span>
            <div className="flex flex-wrap gap-1.5">
              {session.questions.map((q, idx) => {
                const ans = session.answers[q.id];
                const saved = ans?.isSaved;
                const isCurrent = idx === currentIdx;

                return (
                  <button
                    key={q.id}
                    id={`jump-question-btn-${idx}`}
                    onClick={() => onUpdateSession({ ...session, currentQuestionIndex: idx })}
                    className={`w-7 h-7 rounded-lg text-xs font-mono font-semibold transition-all border ${
                      isCurrent
                        ? 'bg-indigo-600 text-white border-indigo-400 ring-2 ring-indigo-500/50'
                        : saved
                        ? 'bg-emerald-950/80 text-emerald-300 border-emerald-600/50'
                        : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* Interactive Rough Calculation Scratchpad */}
      <ScratchpadCanvas
        isOpen={isScratchpadOpen}
        onClose={() => setIsScratchpadOpen(false)}
      />

      {/* Formula Bank Revision Modal */}
      {isFormulaSheetOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-4xl w-full my-6">
            <FormulaRevisionSheet onClose={() => setIsFormulaSheetOpen(false)} />
          </div>
        </div>
      )}

      {/* Confirmation Modal Before Submit */}
      {showConfirmSubmit && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-100 mb-2">
              Ready to Submit Assessment?
            </h3>
            <p className="text-sm text-slate-300 mb-4">
              You have answered and saved <strong>{answeredCount}</strong> out of <strong>{session.questions.length}</strong> questions.
            </p>
            {answeredCount < session.questions.length && (
              <div className="bg-amber-950/40 border border-amber-500/30 p-3 rounded-xl text-xs text-amber-300 mb-4">
                ⚠️ You have {session.questions.length - answeredCount} unanswered questions. Unanswered questions will receive 0 marks.
              </div>
            )}
            <div className="flex gap-3 justify-end">
              <button
                id="cancel-submit-modal-btn"
                onClick={() => setShowConfirmSubmit(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700"
              >
                Back to Quiz
              </button>
              <button
                id="confirm-submit-modal-btn"
                onClick={calculateFinalScoreAndSubmit}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950/50"
              >
                Confirm &amp; Submit Score
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
