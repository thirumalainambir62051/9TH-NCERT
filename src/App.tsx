/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  QuizSession, 
  TeacherNotification, 
  ExamSettings, 
  DailyLimitData 
} from './types';
import { ALL_QUESTIONS, CHAPTERS_METADATA } from './data/questionsData';
import { 
  getDailyLimitData, 
  getExamSettings, 
  getNotifications, 
  getStudentProfile, 
  getSubmissions, 
  saveSubmissions,
  saveExamSettings, 
  saveStudentProfile, 
  addSubmission, 
  recordQuestionsAnswered, 
  resetDailyQuota, 
  markAllNotificationsRead, 
  updateTeacherReview, 
  getFormattedDateTimestamp, 
  StudentProfile,
  logoutStudent 
} from './lib/storage';
import { Navbar } from './components/Navbar';
import { StudentLogin } from './components/StudentLogin';
import { StudentHome } from './components/StudentHome';
import { QuizView } from './components/QuizView';
import { ResultsView } from './components/ResultsView';
import { TeacherDashboard } from './components/TeacherDashboard';

export default function App() {
  const initialStudent = getStudentProfile();
  const [student, setStudent] = useState<StudentProfile>(initialStudent);
  const [currentView, setCurrentView] = useState<'student_login' | 'student_home' | 'quiz_active' | 'results' | 'teacher_dashboard'>(
    initialStudent.isLoggedIn && initialStudent.name.trim() && initialStudent.rollNumber.trim()
      ? 'student_home'
      : 'student_login'
  );
  const [dailyData, setDailyData] = useState<DailyLimitData>(getDailyLimitData());
  const [settings, setSettings] = useState<ExamSettings>(getExamSettings());
  const [submissions, setSubmissions] = useState<QuizSession[]>(getSubmissions());
  const [notifications, setNotifications] = useState<TeacherNotification[]>(getNotifications());
  const [activeSession, setActiveSession] = useState<QuizSession | null>(null);

  // Sync state on load
  useEffect(() => {
    setDailyData(getDailyLimitData());
    setSubmissions(getSubmissions());
    setNotifications(getNotifications());
  }, []);

  const handleLogin = (prof: StudentProfile) => {
    const updated = { ...prof, isLoggedIn: true };
    setStudent(updated);
    saveStudentProfile(updated);
    setCurrentView('student_home');
  };

  const handleLogout = () => {
    logoutStudent();
    setStudent({
      ...student,
      isLoggedIn: false,
    });
    setCurrentView('student_login');
  };

  const handleUpdateStudent = (newProf: StudentProfile) => {
    setStudent(newProf);
    saveStudentProfile(newProf);
  };

  const handleUpdateSettings = (newSettings: ExamSettings) => {
    setSettings(newSettings);
    saveExamSettings(newSettings);
  };

  const handleResetDailyQuota = () => {
    resetDailyQuota();
    setDailyData(getDailyLimitData());
  };

  const handleMarkNotificationsRead = () => {
    markAllNotificationsRead();
    setNotifications(getNotifications());
  };

  const handleUpdateSubmissionReview = (sessionId: string, score: number, remarks: string) => {
    updateTeacherReview(sessionId, score, remarks);
    setSubmissions(getSubmissions());
    if (activeSession && activeSession.sessionId === sessionId) {
      setActiveSession({
        ...activeSession,
        teacherAdjustedScore: score,
        teacherRemarks: remarks,
      });
    }
  };

  const handleLoadSampleSubmissions = (sampleList: QuizSession[]) => {
    saveSubmissions(sampleList);
    setSubmissions(sampleList);
  };

  // Start single chapter quiz (up to 5 questions from chapter within daily quota)
  const handleStartChapterQuiz = (chapterNum: number) => {
    const chapterMeta = CHAPTERS_METADATA.find(c => c.number === chapterNum);
    const chapterQuestions = ALL_QUESTIONS.filter(q => q.chapterNumber === chapterNum);
    
    // Check remaining daily limit
    const remaining = Math.max(0, settings.dailyQuestionLimit - dailyData.questionsAnsweredToday);
    const count = Math.min(remaining, chapterQuestions.length);

    if (count <= 0) {
      alert("You have reached your daily quota of 10 questions for today! Check back tomorrow or ask your teacher.");
      return;
    }

    const questionsToTake = chapterQuestions.slice(0, count);

    const newSession: QuizSession = {
      sessionId: 'sess_' + Date.now(),
      studentName: student.name,
      studentRoll: student.rollNumber,
      chapterNumber: chapterNum,
      chapterTitle: `Chapter ${chapterNum}: ${chapterMeta?.title || 'Mathematics'}`,
      dateStamp: getFormattedDateTimestamp(),
      startedAt: new Date().toISOString(),
      timeLimitSeconds: settings.timerMinutes * 60,
      timeRemainingSeconds: settings.timerMinutes * 60,
      questions: questionsToTake,
      currentQuestionIndex: 0,
      answers: {},
      status: 'in_progress',
      tabSwitchCount: 0,
      maxTabSwitchesAllowed: settings.maxTabSwitches,
      securityLogs: [],
    };

    setActiveSession(newSession);
    setCurrentView('quiz_active');
  };

  // Start comprehensive Daily 10-Question Master Test (10 questions across all chapters)
  const handleStartDailyMasterQuiz = () => {
    const remaining = Math.max(0, settings.dailyQuestionLimit - dailyData.questionsAnsweredToday);
    if (remaining <= 0) {
      alert("You have already completed your 10 questions daily limit for today!");
      return;
    }

    // Pick 10 questions spanning the chapters
    const shuffled = [...ALL_QUESTIONS].sort(() => 0.5 - Math.random());
    const selected10 = shuffled.slice(0, Math.min(10, remaining));

    const newSession: QuizSession = {
      sessionId: 'daily_sess_' + Date.now(),
      studentName: student.name,
      studentRoll: student.rollNumber,
      chapterNumber: 'all',
      chapterTitle: 'Grade 9 Daily Master Assessment (Ganita Manjari)',
      dateStamp: getFormattedDateTimestamp(),
      startedAt: new Date().toISOString(),
      timeLimitSeconds: settings.timerMinutes * 60,
      timeRemainingSeconds: settings.timerMinutes * 60,
      questions: selected10,
      currentQuestionIndex: 0,
      answers: {},
      status: 'in_progress',
      tabSwitchCount: 0,
      maxTabSwitchesAllowed: settings.maxTabSwitches,
      securityLogs: [],
    };

    setActiveSession(newSession);
    setCurrentView('quiz_active');
  };

  // Start targeted Mistake Re-Test Mode for previously missed questions
  const handleStartMistakeReTest = (wrongQuestionIds: string[]) => {
    // Find matching questions from ALL_QUESTIONS
    let targetQuestions = ALL_QUESTIONS.filter(q => wrongQuestionIds.includes(q.id));
    if (targetQuestions.length === 0) {
      // If no recorded errors yet, pick 5 challenging questions
      targetQuestions = ALL_QUESTIONS.slice(0, 5);
    }

    const newSession: QuizSession = {
      sessionId: 'retest_sess_' + Date.now(),
      studentName: student.name,
      studentRoll: student.rollNumber,
      chapterNumber: 'all',
      chapterTitle: 'Weak Area Remedial Practice (Mistake Mastery)',
      dateStamp: getFormattedDateTimestamp(),
      startedAt: new Date().toISOString(),
      timeLimitSeconds: Math.max(10, Math.min(30, targetQuestions.length * 3)) * 60,
      timeRemainingSeconds: Math.max(10, Math.min(30, targetQuestions.length * 3)) * 60,
      questions: targetQuestions,
      currentQuestionIndex: 0,
      answers: {},
      status: 'in_progress',
      tabSwitchCount: 0,
      maxTabSwitchesAllowed: settings.maxTabSwitches,
      securityLogs: [],
    };

    setActiveSession(newSession);
    setCurrentView('quiz_active');
  };

  const handleUpdateSession = (updatedSession: QuizSession) => {
    setActiveSession(updatedSession);
  };

  const handleSubmitQuiz = (completedSession: QuizSession) => {
    setActiveSession(completedSession);
    addSubmission(completedSession);
    
    // Record into daily quota
    const updatedDaily = recordQuestionsAnswered(
      completedSession.questions.length,
      completedSession.sessionId,
      completedSession.chapterTitle,
      completedSession.score || 0,
      completedSession.totalMarks || completedSession.questions.length
    );
    setDailyData(updatedDaily);
    setSubmissions(getSubmissions());
    setNotifications(getNotifications());
    setCurrentView('results');
  };

  const unreadNotifCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased">
      {/* Top Navigation */}
      <Navbar
        currentView={currentView}
        student={student}
        unreadNotificationsCount={unreadNotifCount}
        onNavigateHome={() => {
          if (student.isLoggedIn && student.name.trim() && student.rollNumber.trim()) {
            setCurrentView('student_home');
          } else {
            setCurrentView('student_login');
          }
        }}
        onOpenTeacherDashboard={() => setCurrentView('teacher_dashboard')}
        onLogoutStudent={handleLogout}
        dailyQuestionsAnswered={dailyData.questionsAnsweredToday}
        maxDailyQuestions={settings.dailyQuestionLimit}
      />

      {/* Main View Switch */}
      {currentView === 'student_login' && (
        <StudentLogin
          currentStudent={student}
          onLogin={handleLogin}
          onOpenTeacherDashboard={() => setCurrentView('teacher_dashboard')}
        />
      )}

      {currentView === 'student_home' && (
        <StudentHome
          student={student}
          onUpdateStudent={handleUpdateStudent}
          onLogoutStudent={handleLogout}
          dailyData={dailyData}
          settings={settings}
          submissions={submissions}
          onStartChapterQuiz={handleStartChapterQuiz}
          onStartDailyMasterQuiz={handleStartDailyMasterQuiz}
          onStartMistakeReTest={handleStartMistakeReTest}
          onOpenTeacherMode={() => setCurrentView('teacher_dashboard')}
        />
      )}

      {currentView === 'quiz_active' && activeSession && (
        <QuizView
          session={activeSession}
          settings={settings}
          onUpdateSession={handleUpdateSession}
          onSubmitQuiz={handleSubmitQuiz}
          onCancelQuiz={() => setCurrentView(student.isLoggedIn ? 'student_home' : 'student_login')}
        />
      )}

      {currentView === 'results' && activeSession && (
        <ResultsView
          session={activeSession}
          onRetake={() => setCurrentView(student.isLoggedIn ? 'student_home' : 'student_login')}
          onHome={() => setCurrentView(student.isLoggedIn ? 'student_home' : 'student_login')}
          onTeacherDashboard={() => setCurrentView('teacher_dashboard')}
        />
      )}

      {currentView === 'teacher_dashboard' && (
        <TeacherDashboard
          submissions={submissions}
          notifications={notifications}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onUpdateSubmissionReview={handleUpdateSubmissionReview}
          onMarkNotificationsRead={handleMarkNotificationsRead}
          onResetDailyQuota={handleResetDailyQuota}
          onLoadSampleSubmissions={handleLoadSampleSubmissions}
          onClose={() => setCurrentView(student.isLoggedIn ? 'student_home' : 'student_login')}
        />
      )}
    </div>
  );
}
