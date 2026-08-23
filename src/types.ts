export interface Question {
  id: string;
  chapterNumber: number;
  chapterTitle: string;
  topic: string;
  questionText: string;
  visualType: string;
  visualProps?: Record<string, any>;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  hint: string;
  textbookRef: string;
  difficulty: 'Easy' | 'Medium' | 'Challenging';
}

export interface StudentAnswer {
  questionId: string;
  selectedOptionIndex: number;
  isSaved: boolean;
  savedAt?: string;
  timeSpentSeconds?: number;
}

export interface SecurityEvent {
  timestamp: string;
  type: 'tab_switch' | 'window_blur' | 'copy_attempt' | 'dev_tools_attempt' | 'right_click' | 'print_attempt';
  details: string;
}

export interface QuizSession {
  sessionId: string;
  studentName: string;
  studentRoll: string;
  chapterNumber?: number | 'all';
  chapterTitle: string;
  dateStamp: string; // YYYY-MM-DD
  startedAt: string;
  completedAt?: string;
  timeLimitSeconds?: number;
  timeRemainingSeconds: number;
  questions: Question[];
  currentQuestionIndex?: number;
  answers: Record<string, StudentAnswer>;
  status: 'not_started' | 'in_progress' | 'submitted' | 'completed' | 'disqualified';
  tabSwitchCount: number;
  maxTabSwitchesAllowed?: number;
  securityLogs: SecurityEvent[];
  score?: number;
  totalMarks?: number;
  percentage?: number;
  teacherRemarks?: string;
  teacherAdjustedScore?: number;
}

export interface TeacherNotification {
  id: string;
  type: 'quiz_submitted' | 'security_alert' | 'timer_expired' | 'tab_switch' | 'exam_submitted';
  studentName: string;
  studentRoll: string;
  sessionId: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  severity: 'info' | 'warning' | 'danger';
}

export interface DailyLimitData {
  date: string; // YYYY-MM-DD
  questionsAnsweredCount: number;
  questionsAnsweredToday: number;
  maxDailyQuestions: number;
  history: {
    sessionId: string;
    chapterTitle: string;
    score: number;
    total: number;
    time: string;
  }[];
}

export interface ChapterMetadata {
  number: number;
  title: string;
  shortTitle: string;
  description: string;
}

export interface ExamSettings {
  dailyQuestionLimit: number;
  timerMinutes: number;
  strictAntiCheating: boolean;
  maxTabSwitches: number;
  allowReviewAfterSubmit: boolean;
  showHints: boolean;
  watermarkEnabled: boolean;
}
