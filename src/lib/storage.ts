import { DailyLimitData, ExamSettings, QuizSession, TeacherNotification } from '../types';

const STORAGE_KEYS = {
  DAILY_LIMIT: 'gm_daily_limit_v1',
  SUBMISSIONS: 'gm_submissions_v1',
  NOTIFICATIONS: 'gm_notifications_v1',
  SETTINGS: 'gm_exam_settings_v1',
  CURRENT_SESSION: 'gm_current_session_v1',
  STUDENT_PROFILE: 'gm_student_profile_v1',
};

export const DEFAULT_SETTINGS: ExamSettings = {
  dailyQuestionLimit: 10,
  timerMinutes: 15,
  strictAntiCheating: true,
  maxTabSwitches: 3,
  allowReviewAfterSubmit: true,
  showHints: true,
  watermarkEnabled: true,
};

export function getTodayDateString(): string {
  const now = new Date();
  return now.toISOString().split('T')[0];
}

export function getFormattedDateTimestamp(): string {
  const now = new Date();
  return now.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

// ================= DAILY LIMIT =================
export function getDailyLimitData(): DailyLimitData {
  const today = getTodayDateString();
  const raw = localStorage.getItem(STORAGE_KEYS.DAILY_LIMIT);
  if (raw) {
    try {
      const data: DailyLimitData = JSON.parse(raw);
      if (data.date === today) {
        return data;
      }
    } catch (e) {
      console.error(e);
    }
  }
  // New day reset
  const fresh: DailyLimitData = {
    date: today,
    questionsAnsweredCount: 0,
    questionsAnsweredToday: 0,
    maxDailyQuestions: 10,
    history: [],
  };
  saveDailyLimitData(fresh);
  return fresh;
}

export function saveDailyLimitData(data: DailyLimitData): void {
  localStorage.setItem(STORAGE_KEYS.DAILY_LIMIT, JSON.stringify(data));
}

export function recordQuestionsAnswered(count: number, sessionId: string, chapterTitle: string, score: number, total: number): DailyLimitData {
  const data = getDailyLimitData();
  data.questionsAnsweredCount = (data.questionsAnsweredCount || 0) + count;
  data.questionsAnsweredToday = (data.questionsAnsweredToday || 0) + count;
  if (!data.history) data.history = [];
  data.history.push({
    sessionId,
    chapterTitle,
    score,
    total,
    time: getFormattedDateTimestamp(),
  });
  saveDailyLimitData(data);
  return data;
}

export function resetDailyQuota(): void {
  const today = getTodayDateString();
  const fresh: DailyLimitData = {
    date: today,
    questionsAnsweredCount: 0,
    questionsAnsweredToday: 0,
    maxDailyQuestions: 10,
    history: [],
  };
  saveDailyLimitData(fresh);
}

// ================= SUBMISSIONS =================
export function getSubmissions(): QuizSession[] {
  const raw = localStorage.getItem(STORAGE_KEYS.SUBMISSIONS);
  if (!raw) {
    // Seed initial dummy submissions for teacher dashboard demonstration
    const seed = getInitialSeedSubmissions();
    saveSubmissions(seed);
    return seed;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveSubmissions(list: QuizSession[]): void {
  localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(list));
}

export function addSubmission(session: QuizSession): void {
  const list = getSubmissions();
  const existingIdx = list.findIndex(s => s.sessionId === session.sessionId);
  if (existingIdx >= 0) {
    list[existingIdx] = session;
  } else {
    list.unshift(session);
  }
  saveSubmissions(list);

  // Add teacher notification
  addNotification({
    id: 'notif_' + Date.now(),
    type: session.status === 'disqualified' ? 'security_alert' : 'quiz_submitted',
    studentName: session.studentName,
    studentRoll: session.studentRoll,
    sessionId: session.sessionId,
    title: session.status === 'disqualified' 
      ? `🚨 Security Disqualification: ${session.studentName}`
      : `📝 Quiz Submitted: ${session.studentName} (${session.score}/${session.totalMarks})`,
    message: session.status === 'disqualified'
      ? `Student was auto-disqualified after exceeding ${session.maxTabSwitchesAllowed} tab switches during ${session.chapterTitle}.`
      : `Completed ${session.chapterTitle} with ${session.score}/${session.totalMarks} marks on ${session.dateStamp}. Tab switches: ${session.tabSwitchCount}.`,
    timestamp: getFormattedDateTimestamp(),
    read: false,
    severity: session.status === 'disqualified' ? 'danger' : (session.tabSwitchCount > 0 ? 'warning' : 'info'),
  });
}

export function updateTeacherReview(sessionId: string, adjustedScore: number, remarks: string): void {
  const list = getSubmissions();
  const idx = list.findIndex(s => s.sessionId === sessionId);
  if (idx >= 0) {
    list[idx].teacherAdjustedScore = adjustedScore;
    list[idx].teacherRemarks = remarks;
    saveSubmissions(list);
  }
}

// ================= NOTIFICATIONS =================
export function getNotifications(): TeacherNotification[] {
  const raw = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
  if (!raw) {
    return [
      {
        id: 'notif_welcome',
        type: 'quiz_submitted',
        studentName: 'System Bot',
        studentRoll: 'G9-001',
        sessionId: 'demo-init',
        title: '🌟 Portal Online & Security Active',
        message: 'Daily Limit (10 Questions/day), Anti-Copy, Anti-Screenshot, and Tab Switching tracking are live.',
        timestamp: getFormattedDateTimestamp(),
        read: false,
        severity: 'info',
      }
    ];
  }
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveNotifications(list: TeacherNotification[]): void {
  localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(list));
}

export function addNotification(notif: TeacherNotification): void {
  const list = getNotifications();
  list.unshift(notif);
  saveNotifications(list);
}

export function markAllNotificationsRead(): void {
  const list = getNotifications().map(n => ({ ...n, read: true }));
  saveNotifications(list);
}

// ================= SETTINGS =================
export function getExamSettings(): ExamSettings {
  const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  if (!raw) return DEFAULT_SETTINGS;
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveExamSettings(settings: ExamSettings): void {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

// ================= STUDENT PROFILE =================
export interface StudentProfile {
  name: string;
  rollNumber: string;
  grade: string;
  section: string;
  isLoggedIn?: boolean;
  lastLoginAt?: string;
}

export function getStudentProfile(): StudentProfile {
  const raw = localStorage.getItem(STORAGE_KEYS.STUDENT_PROFILE);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      // fallback
    }
  }
  return {
    name: '',
    rollNumber: '',
    grade: 'Grade 9',
    section: 'A',
    isLoggedIn: false,
  };
}

export function saveStudentProfile(prof: StudentProfile): void {
  localStorage.setItem(STORAGE_KEYS.STUDENT_PROFILE, JSON.stringify(prof));
}

export function logoutStudent(): void {
  const current = getStudentProfile();
  saveStudentProfile({
    ...current,
    isLoggedIn: false,
  });
}


// Mock seed submissions for preview demo
function getInitialSeedSubmissions(): QuizSession[] {
  return [
    {
      sessionId: 'sess_101',
      studentName: 'Aarav Sharma',
      studentRoll: 'G9-101',
      chapterNumber: 1,
      chapterTitle: 'Orienting Yourself: The Use of Coordinates',
      dateStamp: 'Aug 23, 2026, 10:15 AM',
      startedAt: '2026-08-23T10:00:00.000Z',
      completedAt: '2026-08-23T10:15:00.000Z',
      timeLimitSeconds: 900,
      timeRemainingSeconds: 240,
      questions: [],
      currentQuestionIndex: 0,
      answers: {},
      status: 'submitted',
      tabSwitchCount: 0,
      maxTabSwitchesAllowed: 3,
      securityLogs: [],
      score: 5,
      totalMarks: 5,
      percentage: 100,
      teacherRemarks: 'Excellent geometric visualization and calculations!',
    },
    {
      sessionId: 'sess_102',
      studentName: 'Pooja Sundaram',
      studentRoll: 'G9-108',
      chapterNumber: 5,
      chapterTitle: "I'm Up and Down, and Round and Round",
      dateStamp: 'Aug 23, 2026, 11:30 AM',
      startedAt: '2026-08-23T11:15:00.000Z',
      completedAt: '2026-08-23T11:30:00.000Z',
      timeLimitSeconds: 900,
      timeRemainingSeconds: 110,
      questions: [],
      currentQuestionIndex: 0,
      answers: {},
      status: 'submitted',
      tabSwitchCount: 1,
      maxTabSwitchesAllowed: 3,
      securityLogs: [
        {
          timestamp: 'Aug 23, 2026, 11:22:10 AM',
          type: 'tab_switch',
          details: 'Browser window lost focus for 4 seconds.',
        }
      ],
      score: 4,
      totalMarks: 5,
      percentage: 80,
      teacherRemarks: 'Good attempt. Check chord midpoint theorem on Q5.',
    }
  ];
}
