import React from 'react';
import { 
  BookOpen, 
  ShieldCheck, 
  Bell, 
  User, 
  Lock, 
  Sparkles,
  Calendar,
  LogOut
} from 'lucide-react';
import { getFormattedDateTimestamp, StudentProfile } from '../lib/storage';

interface NavbarProps {
  currentView: 'student_login' | 'student_home' | 'quiz_active' | 'results' | 'teacher_dashboard';
  student?: StudentProfile;
  unreadNotificationsCount: number;
  onNavigateHome: () => void;
  onOpenTeacherDashboard: () => void;
  onLogoutStudent?: () => void;
  dailyQuestionsAnswered: number;
  maxDailyQuestions: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  student,
  unreadNotificationsCount,
  onNavigateHome,
  onOpenTeacherDashboard,
  onLogoutStudent,
  dailyQuestionsAnswered,
  maxDailyQuestions,
}) => {
  return (
    <nav className="bg-slate-900 border-b border-slate-800 px-4 py-3 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        
        {/* Brand */}
        <button
          id="nav-brand-logo"
          onClick={onNavigateHome}
          className="flex items-center gap-3 text-left group cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-sky-500 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-slate-100 tracking-tight">
                GANITA MANJARI
              </span>
              <span className="text-[10px] px-1.5 py-0.2 bg-indigo-950 text-indigo-300 border border-indigo-500/40 rounded font-mono">
                Class 9
              </span>
            </div>
            <span className="text-[10px] text-slate-400 block font-mono">
              NCERT Mathematics Assessment Portal
            </span>
          </div>
        </button>

        {/* Center / Right controls */}
        <div className="flex items-center gap-2.5">
          
          {/* Active Logged In Student Indicator */}
          {student && student.isLoggedIn && currentView !== 'student_login' && (
            <div className="flex items-center gap-2 bg-slate-950/80 border border-slate-800 rounded-xl px-2.5 py-1">
              <div className="w-6 h-6 rounded-lg bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                <User className="w-3.5 h-3.5" />
              </div>
              <div className="text-left hidden sm:block">
                <div className="text-xs font-bold text-white leading-tight">
                  {student.name}
                </div>
                <div className="text-[10px] text-slate-400 font-mono">
                  {student.rollNumber} • Sec {student.section}
                </div>
              </div>
              {onLogoutStudent && (
                <button
                  id="nav-logout-btn"
                  onClick={onLogoutStudent}
                  title="Switch Student / Logout (மாணவர் மாற்று)"
                  className="p-1.5 text-slate-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Daily Quota Indicator */}
          {student && student.isLoggedIn && currentView !== 'student_login' && (
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs">
              <Calendar className="w-3.5 h-3.5 text-sky-400" />
              <span className="text-slate-400 font-mono text-[11px]">Today:</span>
              <span className={`font-mono font-bold text-xs ${dailyQuestionsAnswered >= maxDailyQuestions ? 'text-amber-400' : 'text-emerald-400'}`}>
                {dailyQuestionsAnswered}/{maxDailyQuestions}
              </span>
            </div>
          )}

          {/* Teacher Mode Switch */}
          <button
            id="nav-teacher-toggle-btn"
            onClick={onOpenTeacherDashboard}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              currentView === 'teacher_dashboard'
                ? 'bg-indigo-600 text-white shadow'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
            }`}
          >
            <Lock className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden md:inline">Teacher Dashboard</span>
            {unreadNotificationsCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] flex items-center justify-center font-mono font-bold">
                {unreadNotificationsCount}
              </span>
            )}
          </button>
        </div>

      </div>
    </nav>
  );
};

