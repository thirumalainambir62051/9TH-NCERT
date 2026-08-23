import React, { useState } from 'react';
import { 
  User, 
  Hash, 
  BookOpen, 
  ShieldCheck, 
  Sparkles, 
  ArrowRight, 
  Lock, 
  CheckCircle2, 
  Users, 
  Award,
  AlertCircle,
  GraduationCap,
  Calendar
} from 'lucide-react';
import { StudentProfile } from '../lib/storage';

interface StudentLoginProps {
  currentStudent: StudentProfile;
  onLogin: (student: StudentProfile) => void;
  onOpenTeacherDashboard: () => void;
}

const PRESET_STUDENTS = [
  { name: 'Kavitha R.', roll: 'G9-402', section: 'A', badge: 'Class Topper' },
  { name: 'Aarav Sharma', roll: 'G9-101', section: 'A', badge: 'Section A' },
  { name: 'Pooja Sundaram', roll: 'G9-108', section: 'B', badge: 'Section B' },
  { name: 'Manoj Kumar', roll: 'G9-204', section: 'B', badge: 'Section B' },
  { name: 'Deepika S.', roll: 'G9-312', section: 'C', badge: 'Section C' },
  { name: 'Vikramaditya', roll: 'G9-115', section: 'A', badge: 'Section A' },
];

export const StudentLogin: React.FC<StudentLoginProps> = ({
  currentStudent,
  onLogin,
  onOpenTeacherDashboard,
}) => {
  const [name, setName] = useState(currentStudent.name || '');
  const [rollNumber, setRollNumber] = useState(currentStudent.rollNumber || '');
  const [section, setSection] = useState(currentStudent.section || 'A');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Please enter your full name (உங்கள் பெயரை உள்ளிடவும்).');
      return;
    }
    if (!rollNumber.trim()) {
      setErrorMsg('Please enter your Roll Number / Register ID (பதிவு / ரோல் எண்ணை உள்ளிடவும்).');
      return;
    }

    setErrorMsg('');
    const profile: StudentProfile = {
      name: name.trim(),
      rollNumber: rollNumber.trim().toUpperCase(),
      grade: 'Grade 9',
      section: section,
      isLoggedIn: true,
      lastLoginAt: new Date().toISOString(),
    };

    onLogin(profile);
  };

  const handleSelectPreset = (preset: { name: string; roll: string; section: string }) => {
    setName(preset.name);
    setRollNumber(preset.roll);
    setSection(preset.section);
    setErrorMsg('');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-center items-center py-10 px-4 sm:px-6 lg:px-8">
      
      {/* Container Box */}
      <div className="w-full max-w-xl space-y-6">
        
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-mono font-semibold">
            <GraduationCap className="w-4 h-4 text-indigo-400" />
            <span>NCERT Grade 9 Mathematics (Ganita Manjari)</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Student Assessment Gateway
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-mono">
            மாணவர் உள்நுழைவு பக்கம் • Type your Name & Roll Number to start
          </p>
        </div>

        {/* Login Form Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-sm relative overflow-hidden">
          {/* Subtle decorative glow */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

          <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
            
            {errorMsg && (
              <div className="p-3 bg-rose-500/15 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-2 font-mono">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Student Name Input */}
            <div className="space-y-1.5">
              <label 
                htmlFor="student-name-input"
                className="block text-xs font-bold uppercase tracking-wider text-slate-300 font-mono"
              >
                1. Student Full Name (மாணவர் பெயர்) <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="student-name-input"
                  type="text"
                  required
                  placeholder="e.g. Kavitha R. / Aarav Sharma"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  className="w-full pl-10 pr-4 py-3 bg-slate-950/80 border border-slate-700 rounded-2xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all font-sans font-medium"
                />
              </div>
            </div>

            {/* Roll Number Input & Section */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Roll Number */}
              <div className="space-y-1.5">
                <label 
                  htmlFor="student-roll-input"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-300 font-mono"
                >
                  2. Roll No / Reg ID (பதிவு எண்) <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Hash className="w-4 h-4" />
                  </div>
                  <input
                    id="student-roll-input"
                    type="text"
                    required
                    placeholder="e.g. G9-402 or 9041"
                    value={rollNumber}
                    onChange={(e) => {
                      setRollNumber(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    className="w-full pl-10 pr-4 py-3 bg-slate-950/80 border border-slate-700 rounded-2xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all font-mono font-bold uppercase"
                  />
                </div>
              </div>

              {/* Section Dropdown */}
              <div className="space-y-1.5">
                <label 
                  htmlFor="student-section-select"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-300 font-mono"
                >
                  3. Section (பிரிவு)
                </label>
                <select
                  id="student-section-select"
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950/80 border border-slate-700 rounded-2xl text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all font-mono font-bold cursor-pointer"
                >
                  <option value="A">Section A (பிரிவு A)</option>
                  <option value="B">Section B (பிரிவு B)</option>
                  <option value="C">Section C (பிரிவு C)</option>
                  <option value="D">Section D (பிரிவு D)</option>
                </select>
              </div>

            </div>

            {/* Exam Session Notice */}
            <div className="p-3.5 bg-indigo-950/40 border border-indigo-500/30 rounded-2xl flex items-start gap-3 text-xs text-indigo-200/90 font-mono">
              <ShieldCheck className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-white block">Official NCERT Grade 9 Rules Active:</span>
                <span className="text-[11px] text-slate-300">
                  Daily cap: 10 sums per student • Timer & anti-cheating audit active • Score and mistake history are saved to this Roll Number.
                </span>
              </div>
            </div>

            {/* Login / Enter Button */}
            <button
              id="student-login-submit-btn"
              type="submit"
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm tracking-wide uppercase font-mono shadow-xl shadow-indigo-950/60 transition-all flex items-center justify-center gap-2 group cursor-pointer"
            >
              <span>Login & Enter Test Portal (உள்நுழைக)</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

          </form>

          {/* Quick 1-Click Preset Selector for Testers / Classroom */}
          <div className="mt-6 pt-5 border-t border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-indigo-400" />
                <span>Quick Select Sample Candidate (மாதிரி மாணவர்):</span>
              </span>
              <span className="text-[10px] text-slate-500">1-click fill</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {PRESET_STUDENTS.map((preset) => (
                <button
                  key={preset.roll}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
                    rollNumber === preset.roll
                      ? 'bg-indigo-600 text-white border-indigo-400 font-bold shadow-md'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  <span className="font-semibold">{preset.name}</span>
                  <span className="text-[10px] opacity-75 font-mono">({preset.roll})</span>
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Teacher Portal Direct Link */}
        <div className="text-center pt-2">
          <button
            id="student-login-teacher-link"
            onClick={onOpenTeacherDashboard}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono text-slate-400 hover:text-indigo-300 hover:bg-slate-900/60 border border-transparent hover:border-slate-800 transition-all cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-slate-500" />
            <span>Are you a Teacher / Examiner? Open Staff Control Center →</span>
          </button>
        </div>

      </div>

    </div>
  );
};
