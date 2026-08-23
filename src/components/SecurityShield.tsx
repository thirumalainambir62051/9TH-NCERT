import React, { useEffect, useState } from 'react';
import { ShieldAlert, AlertTriangle, Lock, EyeOff, XCircle } from 'lucide-react';
import { SecurityEvent } from '../types';
import { getFormattedDateTimestamp } from '../lib/storage';

interface SecurityShieldProps {
  isActive: boolean;
  studentName: string;
  studentRoll: string;
  sessionId: string;
  tabSwitchCount: number;
  maxTabSwitches: number;
  onTabSwitchViolation: (event: SecurityEvent) => void;
  onDisqualify: () => void;
  watermarkEnabled?: boolean;
}

export const SecurityShield: React.FC<SecurityShieldProps> = ({
  isActive,
  studentName,
  studentRoll,
  sessionId,
  tabSwitchCount,
  maxTabSwitches,
  onTabSwitchViolation,
  onDisqualify,
  watermarkEnabled = true,
}) => {
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [warningMessage, setWarningMessage] = useState('');
  const [screenBlackout, setScreenBlackout] = useState(false);

  useEffect(() => {
    if (!isActive) return;

    // 1. Visibility Change & Blur Detection (Tab Switching / Google Searching)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setScreenBlackout(true);
        const event: SecurityEvent = {
          timestamp: getFormattedDateTimestamp(),
          type: 'tab_switch',
          details: `User switched tab or minimized window (Strike ${tabSwitchCount + 1}/${maxTabSwitches})`,
        };
        onTabSwitchViolation(event);
        setWarningMessage(`Tab switching or window unfocusing detected! Do not leave the exam tab to search answers.`);
        setShowWarningModal(true);

        if (tabSwitchCount + 1 >= maxTabSwitches) {
          onDisqualify();
        }
      } else {
        // Returned to tab
        setTimeout(() => {
          setScreenBlackout(false);
        }, 500);
      }
    };

    const handleWindowBlur = () => {
      // Window lost focus
      if (!document.hidden) {
        setScreenBlackout(true);
        const event: SecurityEvent = {
          timestamp: getFormattedDateTimestamp(),
          type: 'window_blur',
          details: `Window lost focus (Alt-Tab / Split Screen detected)`,
        };
        onTabSwitchViolation(event);
        setWarningMessage(`Focus lost! Please keep this browser window in full active view.`);
        setShowWarningModal(true);

        if (tabSwitchCount + 1 >= maxTabSwitches) {
          onDisqualify();
        }
      }
    };

    const handleWindowFocus = () => {
      setTimeout(() => setScreenBlackout(false), 300);
    };

    // 2. Prevent Copy, Cut, Paste, Selection & DevTools Keys
    const handleKeyDown = (e: KeyboardEvent) => {
      // F12 or Ctrl+Shift+I or Ctrl+Shift+J or Ctrl+U (Inspect / Source)
      if (
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.key === 'J' || e.key === 'j' || e.key === 'C' || e.key === 'c')) ||
        (e.metaKey && e.altKey && (e.key === 'I' || e.key === 'i')) ||
        (e.ctrlKey && (e.key === 'u' || e.key === 'U' || e.key === 's' || e.key === 'S'))
      ) {
        e.preventDefault();
        e.stopPropagation();
        onTabSwitchViolation({
          timestamp: getFormattedDateTimestamp(),
          type: 'dev_tools_attempt',
          details: `Blocked hotkey attempt: ${e.key}`,
        });
        setWarningMessage('Developer tools and inspection shortcuts are strictly disabled during this assessment.');
        setShowWarningModal(true);
        return false;
      }

      // Copy / Paste / Cut attempts
      if ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x', 'a'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        e.stopPropagation();
        onTabSwitchViolation({
          timestamp: getFormattedDateTimestamp(),
          type: 'copy_attempt',
          details: `Blocked copy/paste shortcut: ${e.key}`,
        });
        setWarningMessage('Copying, pasting, and selecting question text are prohibited to prevent external AI lookup.');
        setShowWarningModal(true);
        return false;
      }

      // PrintScreen detection
      if (e.key === 'PrintScreen') {
        setScreenBlackout(true);
        setTimeout(() => setScreenBlackout(false), 1500);
        onTabSwitchViolation({
          timestamp: getFormattedDateTimestamp(),
          type: 'copy_attempt',
          details: 'PrintScreen button pressed',
        });
      }
    };

    // 3. Prevent Context Menu (Right Click)
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      onTabSwitchViolation({
        timestamp: getFormattedDateTimestamp(),
        type: 'right_click',
        details: 'Right click context menu blocked',
      });
      return false;
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);
    window.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('contextmenu', handleContextMenu);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
      window.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [isActive, tabSwitchCount, maxTabSwitches, onTabSwitchViolation, onDisqualify]);

  if (!isActive) return null;

  return (
    <>
      {/* Dynamic Watermark to discourage smartphone screen photos */}
      {watermarkEnabled && (
        <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden select-none opacity-[0.06] flex flex-wrap gap-20 p-8 items-center justify-around">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="transform -rotate-25 text-center font-mono font-bold text-slate-100 text-sm tracking-wider">
              <div>{studentName} • {studentRoll}</div>
              <div>ID: {sessionId.slice(0, 8)}</div>
              <div>{getFormattedDateTimestamp()}</div>
            </div>
          ))}
        </div>
      )}

      {/* Screen Blackout for Blur/PrintScreen/Tab Switch Protection */}
      {screenBlackout && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center text-white select-none">
          <EyeOff className="w-16 h-16 text-rose-500 mb-4 animate-pulse" />
          <h2 className="text-2xl font-bold text-rose-400">Security Blackout Triggered</h2>
          <p className="text-slate-300 mt-2 max-w-md text-sm">
            The exam screen is blurred because the window lost focus. Returning to the exam will be logged and reported to the teacher.
          </p>
        </div>
      )}

      {/* Warning Alert Modal */}
      {showWarningModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-rose-500/80 rounded-2xl max-w-md w-full p-6 shadow-2xl text-slate-100 relative animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-3 text-rose-400 mb-3">
              <div className="p-3 bg-rose-950/60 border border-rose-500/30 rounded-xl">
                <ShieldAlert className="w-7 h-7 text-rose-400" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-rose-300">Security Alert Logged</h3>
                <span className="text-xs text-rose-400/80 font-mono">
                  Violation Strike {tabSwitchCount} of {maxTabSwitches}
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-300 mb-4 bg-slate-800/80 p-3 rounded-lg border border-slate-700 leading-relaxed">
              {warningMessage}
            </p>

            <div className="bg-amber-950/30 border border-amber-500/30 p-3 rounded-xl mb-5 flex items-start gap-2.5 text-xs text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>Notice:</strong> This security violation has been time-stamped and sent to the Teacher’s Live Activity Monitor. If you reach {maxTabSwitches} strikes, your session will be auto-submitted.
              </span>
            </div>

            <button
              id="acknowledge-security-warning-btn"
              onClick={() => setShowWarningModal(false)}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-rose-600 to-red-700 hover:from-rose-500 hover:to-red-600 text-white rounded-xl font-medium text-sm transition-all shadow-lg shadow-rose-900/30 flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              I Understand &amp; Return to Quiz
            </button>
          </div>
        </div>
      )}
    </>
  );
};
