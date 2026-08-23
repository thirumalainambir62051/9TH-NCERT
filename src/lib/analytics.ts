import { QuizSession, Question, ChapterMetadata } from '../types';
import { ALL_QUESTIONS, CHAPTERS_METADATA } from '../data/questionsData';

export interface QuestionMistakeStat {
  questionId: string;
  question: Question;
  chapterNumber: number;
  chapterTitle: string;
  topic: string;
  totalAttempts: number;
  correctCount: number;
  mistakeCount: number;
  accuracyRate: number; // 0 to 100
  mistakeRate: number; // 0 to 100
  distractorCounts: Record<number, number>; // optionIndex -> count
  mostCommonWrongOptionIndex?: number;
  mostCommonWrongOptionText?: string;
  studentsWhoFailed: {
    studentName: string;
    studentRoll: string;
    chosenOptionIndex: number;
    chosenOptionText: string;
    dateStamp: string;
    sessionId: string;
  }[];
}

export interface TopicMasteryStat {
  chapterNumber: number;
  chapterTitle: string;
  shortTitle: string;
  totalQuestionsAttempted: number;
  totalCorrect: number;
  totalMistakes: number;
  accuracyRate: number; // 0 to 100
  status: 'strong' | 'moderate' | 'weak';
  strongestTopic: string;
  weakestTopic: string;
  questions: QuestionMistakeStat[];
}

export interface StudentDiagnosticProfile {
  studentName: string;
  studentRoll: string;
  testsCompleted: number;
  totalQuestions: number;
  totalCorrect: number;
  totalMistakes: number;
  overallAccuracy: number;
  strongChapters: { chapterNumber: number; shortTitle: string; accuracy: number }[];
  weakChapters: { chapterNumber: number; shortTitle: string; accuracy: number }[];
  mistakenQuestionIds: string[];
  tabSwitchesTotal: number;
  lastActiveDate: string;
}

export interface RemediationInsight {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  chapter: string;
  topic: string;
  errorPercentage: number;
  misconceptionDescription: string;
  remedialAction: string;
  suggestedPracticeSumId: string;
}

export interface FullClassAnalytics {
  totalSubmissions: number;
  uniqueStudentsCount: number;
  totalQuestionsAnswered: number;
  classAverageAccuracy: number;
  
  // Sorted from most mistaken to least mistaken
  mostMistakenQuestions: QuestionMistakeStat[];
  
  // Chapter / Topic Mastery
  topicMasteryList: TopicMasteryStat[];
  strongTopics: TopicMasteryStat[];
  moderateTopics: TopicMasteryStat[];
  weakTopics: TopicMasteryStat[];
  
  // Student Diagnostic Profiles
  studentProfiles: StudentDiagnosticProfile[];
  
  // AI Remediation Insights
  remediationInsights: RemediationInsight[];
}

/**
 * Computes deep mistake & mastery analytics over a set of QuizSession submissions.
 */
export function computeClassAnalytics(submissions: QuizSession[]): FullClassAnalytics {
  const validSessions = submissions.filter(s => s.questions && s.questions.length > 0);

  // 1. Initialize question stats map using all available questions
  const questionStatsMap: Record<string, QuestionMistakeStat> = {};
  
  ALL_QUESTIONS.forEach(q => {
    questionStatsMap[q.id] = {
      questionId: q.id,
      question: q,
      chapterNumber: q.chapterNumber,
      chapterTitle: q.chapterTitle,
      topic: q.topic,
      totalAttempts: 0,
      correctCount: 0,
      mistakeCount: 0,
      accuracyRate: 0,
      mistakeRate: 0,
      distractorCounts: { 0: 0, 1: 0, 2: 0, 3: 0 },
      studentsWhoFailed: [],
    };
  });

  // Track per-student aggregates
  const studentMap: Record<string, {
    name: string;
    roll: string;
    tests: number;
    correct: number;
    total: number;
    tabSwitches: number;
    lastActive: string;
    chapterScore: Record<number, { correct: number; total: number; title: string }>;
    mistakenQIds: string[];
  }> = {};

  let grandTotalQuestions = 0;
  let grandTotalCorrect = 0;

  // Process all sessions and recorded answers
  validSessions.forEach(session => {
    const studentKey = (session.studentRoll || session.studentName || 'anonymous').trim();
    if (!studentMap[studentKey]) {
      studentMap[studentKey] = {
        name: session.studentName || 'Student',
        roll: session.studentRoll || 'G9-001',
        tests: 0,
        correct: 0,
        total: 0,
        tabSwitches: 0,
        lastActive: session.dateStamp || 'Recent',
        chapterScore: {},
        mistakenQIds: [],
      };
    }

    studentMap[studentKey].tests += 1;
    studentMap[studentKey].tabSwitches += (session.tabSwitchCount || 0);
    studentMap[studentKey].lastActive = session.dateStamp || studentMap[studentKey].lastActive;

    session.questions.forEach(q => {
      if (!questionStatsMap[q.id]) {
        questionStatsMap[q.id] = {
          questionId: q.id,
          question: q,
          chapterNumber: q.chapterNumber,
          chapterTitle: q.chapterTitle,
          topic: q.topic,
          totalAttempts: 0,
          correctCount: 0,
          mistakeCount: 0,
          accuracyRate: 0,
          mistakeRate: 0,
          distractorCounts: { 0: 0, 1: 0, 2: 0, 3: 0 },
          studentsWhoFailed: [],
        };
      }

      const stat = questionStatsMap[q.id];
      const answer = session.answers?.[q.id];

      // Track chapter score for student
      if (!studentMap[studentKey].chapterScore[q.chapterNumber]) {
        studentMap[studentKey].chapterScore[q.chapterNumber] = {
          correct: 0,
          total: 0,
          title: q.chapterTitle,
        };
      }
      studentMap[studentKey].chapterScore[q.chapterNumber].total += 1;
      studentMap[studentKey].total += 1;
      grandTotalQuestions += 1;

      stat.totalAttempts += 1;

      if (answer && answer.selectedOptionIndex !== undefined && answer.selectedOptionIndex !== null) {
        const chosenIdx = answer.selectedOptionIndex;
        stat.distractorCounts[chosenIdx] = (stat.distractorCounts[chosenIdx] || 0) + 1;

        if (chosenIdx === q.correctOptionIndex) {
          stat.correctCount += 1;
          studentMap[studentKey].correct += 1;
          studentMap[studentKey].chapterScore[q.chapterNumber].correct += 1;
          grandTotalCorrect += 1;
        } else {
          stat.mistakeCount += 1;
          studentMap[studentKey].mistakenQIds.push(q.id);
          stat.studentsWhoFailed.push({
            studentName: session.studentName,
            studentRoll: session.studentRoll,
            chosenOptionIndex: chosenIdx,
            chosenOptionText: q.options[chosenIdx] || 'Option ' + chosenIdx,
            dateStamp: session.dateStamp,
            sessionId: session.sessionId,
          });
        }
      } else {
        // Unanswered treated as mistake
        stat.mistakeCount += 1;
        studentMap[studentKey].mistakenQIds.push(q.id);
        stat.studentsWhoFailed.push({
          studentName: session.studentName,
          studentRoll: session.studentRoll,
          chosenOptionIndex: -1,
          chosenOptionText: 'No Answer Saved',
          dateStamp: session.dateStamp,
          sessionId: session.sessionId,
        });
      }
    });
  });

  // Calculate percentage rates and identify common wrong options for questions
  const attemptedQuestionsList: QuestionMistakeStat[] = [];

  Object.values(questionStatsMap).forEach(stat => {
    if (stat.totalAttempts > 0) {
      stat.accuracyRate = Math.round((stat.correctCount / stat.totalAttempts) * 100);
      stat.mistakeRate = 100 - stat.accuracyRate;

      // Find most common wrong option
      let highestWrongCount = -1;
      let mostCommonWrongIdx: number | undefined = undefined;

      Object.entries(stat.distractorCounts).forEach(([optIdxStr, count]) => {
        const optIdx = Number(optIdxStr);
        if (optIdx !== stat.question.correctOptionIndex && count > highestWrongCount && count > 0) {
          highestWrongCount = count;
          mostCommonWrongIdx = optIdx;
        }
      });

      if (mostCommonWrongIdx !== undefined) {
        stat.mostCommonWrongOptionIndex = mostCommonWrongIdx;
        stat.mostCommonWrongOptionText = stat.question.options[mostCommonWrongIdx];
      }

      attemptedQuestionsList.push(stat);
    }
  });

  // Sort questions by mistake count descending, then by mistakeRate descending
  const sortedMistakenQuestions = [...attemptedQuestionsList].sort((a, b) => {
    if (b.mistakeCount !== a.mistakeCount) {
      return b.mistakeCount - a.mistakeCount;
    }
    return b.mistakeRate - a.mistakeRate;
  });

  // 2. Build Chapter / Topic Mastery Stats
  const topicMasteryList: TopicMasteryStat[] = CHAPTERS_METADATA.map(meta => {
    const chapterQuestions = attemptedQuestionsList.filter(q => q.chapterNumber === meta.number);
    const totalAttempted = chapterQuestions.reduce((acc, q) => acc + q.totalAttempts, 0);
    const totalCorrect = chapterQuestions.reduce((acc, q) => acc + q.correctCount, 0);
    const totalMistakes = chapterQuestions.reduce((acc, q) => acc + q.mistakeCount, 0);
    const accuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

    let status: 'strong' | 'moderate' | 'weak' = 'moderate';
    if (accuracy >= 75) status = 'strong';
    else if (accuracy < 50) status = 'weak';

    // Sort questions within chapter
    const sortedChQuestions = [...chapterQuestions].sort((a, b) => b.mistakeRate - a.mistakeRate);
    const weakest = sortedChQuestions[0]?.topic || meta.shortTitle;
    const strongest = sortedChQuestions[sortedChQuestions.length - 1]?.topic || meta.shortTitle;

    return {
      chapterNumber: meta.number,
      chapterTitle: meta.title,
      shortTitle: meta.shortTitle,
      totalQuestionsAttempted: totalAttempted,
      totalCorrect,
      totalMistakes,
      accuracyRate: accuracy,
      status,
      strongestTopic: strongest,
      weakestTopic: weakest,
      questions: sortedChQuestions,
    };
  });

  const strongTopics = topicMasteryList.filter(t => t.totalQuestionsAttempted > 0 && t.status === 'strong');
  const moderateTopics = topicMasteryList.filter(t => t.totalQuestionsAttempted > 0 && t.status === 'moderate');
  const weakTopics = topicMasteryList.filter(t => t.totalQuestionsAttempted > 0 && t.status === 'weak');

  // 3. Build Student Diagnostic Profiles
  const studentProfiles: StudentDiagnosticProfile[] = Object.values(studentMap).map(st => {
    const overallAcc = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;

    const strongChs: { chapterNumber: number; shortTitle: string; accuracy: number }[] = [];
    const weakChs: { chapterNumber: number; shortTitle: string; accuracy: number }[] = [];

    Object.entries(st.chapterScore).forEach(([chNumStr, score]) => {
      const chNum = Number(chNumStr);
      const acc = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;
      const meta = CHAPTERS_METADATA.find(m => m.number === chNum);
      const shortTitle = meta?.shortTitle || `Chapter ${chNum}`;

      if (acc >= 75) {
        strongChs.push({ chapterNumber: chNum, shortTitle, accuracy: acc });
      } else if (acc < 50) {
        weakChs.push({ chapterNumber: chNum, shortTitle, accuracy: acc });
      }
    });

    return {
      studentName: st.name,
      studentRoll: st.roll,
      testsCompleted: st.tests,
      totalQuestions: st.total,
      totalCorrect: st.correct,
      totalMistakes: st.total - st.correct,
      overallAccuracy: overallAcc,
      strongChapters: strongChs,
      weakChapters: weakChs,
      mistakenQuestionIds: Array.from(new Set(st.mistakenQIds)),
      tabSwitchesTotal: st.tabSwitches,
      lastActiveDate: st.lastActive,
    };
  });

  // 4. Generate AI / Pedagogical Remediation Insights based on top mistake trends
  const remediationInsights: RemediationInsight[] = [];

  sortedMistakenQuestions.slice(0, 5).forEach((stat, idx) => {
    if (stat.mistakeRate > 30) {
      let misconception = `Students often get confused with the algebraic/geometric rules in ${stat.topic}.`;
      let remedy = `Review step-by-step worked derivation on ${stat.question.textbookRef}.`;

      if (stat.chapterNumber === 4) {
        misconception = `Frequent sign error when expanding algebraic polynomial identities or grouping terms with algebra tiles.`;
        remedy = `Conduct a 10-minute visual algebra tile demonstration for (a+b+c)² and cube expansions.`;
      } else if (stat.chapterNumber === 5) {
        misconception = `Students fail to recognize the relationship between angles subtended at the centre vs circumference in a cyclic quadrilateral.`;
        remedy = `Draw circle chord bisectors and verify Theorem 5.2 using interactive compass constructions.`;
      } else if (stat.chapterNumber === 6) {
        misconception = `Confusion applying Brahmagupta's formula for cyclic quadrilaterals versus Heron's triangle formula.`;
        remedy = `Emphasize calculating semi-perimeter s=(a+b+c+d)/2 and comparing √[(s-a)(s-b)(s-c)(s-d)] with Heron's formula.`;
      } else if (stat.chapterNumber === 3) {
        misconception = `Difficulty with rationalising the denominator containing square roots and identifying irrational density.`;
        remedy = `Practice multiplying numerator & denominator by the conjugate surd (√a ∓ √b).`;
      }

      remediationInsights.push({
        id: `remedy_${idx + 1}`,
        severity: stat.mistakeRate >= 60 ? 'critical' : 'warning',
        title: `High Error Rate (${stat.mistakeRate}%) in ${stat.topic}`,
        chapter: `Chapter ${stat.chapterNumber}: ${stat.chapterTitle}`,
        topic: stat.topic,
        errorPercentage: stat.mistakeRate,
        misconceptionDescription: misconception,
        remedialAction: remedy,
        suggestedPracticeSumId: stat.questionId,
      });
    }
  });

  const classAvg = grandTotalQuestions > 0 ? Math.round((grandTotalCorrect / grandTotalQuestions) * 100) : 0;

  return {
    totalSubmissions: validSessions.length,
    uniqueStudentsCount: Object.keys(studentMap).length,
    totalQuestionsAnswered: grandTotalQuestions,
    classAverageAccuracy: classAvg,
    mostMistakenQuestions: sortedMistakenQuestions,
    topicMasteryList,
    strongTopics,
    moderateTopics,
    weakTopics,
    studentProfiles,
    remediationInsights,
  };
}

/**
 * Generates a realistic sample batch of 12 student test submissions across all 8 chapters.
 * Useful for instant demonstration of the Mistakes & Strength/Weakness Analytics Dashboard.
 */
export function generateSampleClassData(): QuizSession[] {
  const sampleStudents = [
    { name: 'Kavitha R.', roll: 'G9-402', skill: 0.85 },
    { name: 'Aarav Sharma', roll: 'G9-101', skill: 0.90 },
    { name: 'Pooja Sundaram', roll: 'G9-108', skill: 0.65 },
    { name: 'Manoj Kumar', roll: 'G9-204', skill: 0.45 },
    { name: 'Deepika S.', roll: 'G9-312', skill: 0.70 },
    { name: 'Vikramaditya', roll: 'G9-115', skill: 0.40 },
    { name: 'Ananya Iyer', roll: 'G9-509', skill: 0.88 },
    { name: 'Sanjay Varma', roll: 'G9-221', skill: 0.55 },
  ];

  const sessions: QuizSession[] = [];
  const now = new Date();

  sampleStudents.forEach((student, sIdx) => {
    // Generate 1 or 2 sessions per student
    const sessionCount = sIdx % 2 === 0 ? 2 : 1;

    for (let i = 0; i < sessionCount; i++) {
      const isDailyMaster = i === 1;
      let questions: Question[];
      let chapterNum: number | 'all' = 1;
      let chTitle = 'Orienting Yourself: The Use of Coordinates';

      if (isDailyMaster) {
        chapterNum = 'all';
        chTitle = 'Grade 9 Daily Master Assessment (Ganita Manjari)';
        // 10 questions picked across chapters
        questions = ALL_QUESTIONS.slice(0, 10);
      } else {
        const targetCh = ((sIdx + i) % 8) + 1;
        chapterNum = targetCh;
        const meta = CHAPTERS_METADATA.find(m => m.number === targetCh);
        chTitle = `Chapter ${targetCh}: ${meta?.title || 'NCERT Mathematics'}`;
        questions = ALL_QUESTIONS.filter(q => q.chapterNumber === targetCh).slice(0, 5);
        if (questions.length === 0) {
          questions = ALL_QUESTIONS.slice(0, 5);
        }
      }

      const answers: Record<string, any> = {};
      let score = 0;

      questions.forEach((q, qIdx) => {
        // Determine whether student gets it right based on question difficulty & student skill
        let isCorrect = Math.random() < student.skill;
        if (q.difficulty === 'Challenging') {
          isCorrect = Math.random() < (student.skill * 0.7);
        } else if (q.difficulty === 'Easy') {
          isCorrect = Math.random() < Math.min(0.95, student.skill * 1.2);
        }

        let chosenOptionIndex = q.correctOptionIndex;
        if (!isCorrect) {
          // Choose a wrong option (distractor)
          const wrongOptions = [0, 1, 2, 3].filter(idx => idx !== q.correctOptionIndex);
          chosenOptionIndex = wrongOptions[Math.floor(Math.random() * wrongOptions.length)];
        } else {
          score += 1;
        }

        answers[q.id] = {
          questionId: q.id,
          selectedOptionIndex: chosenOptionIndex,
          isSaved: true,
          savedAt: new Date(now.getTime() - (sIdx * 3600000) - (qIdx * 60000)).toISOString(),
          timeSpentSeconds: Math.floor(Math.random() * 45) + 20,
        };
      });

      const tabSwitches = student.skill < 0.6 ? (Math.random() > 0.6 ? 1 : 0) : 0;
      const totalMarks = questions.length;
      const pct = Math.round((score / totalMarks) * 100);

      const sessDate = new Date(now.getTime() - (sIdx * 1800000) - (i * 7200000));
      const dateStamp = sessDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      sessions.push({
        sessionId: `sample_${sIdx}_${i}_${Date.now()}`,
        studentName: student.name,
        studentRoll: student.roll,
        chapterNumber: chapterNum,
        chapterTitle: chTitle,
        dateStamp,
        startedAt: sessDate.toISOString(),
        completedAt: new Date(sessDate.getTime() + 600000).toISOString(),
        timeLimitSeconds: 900,
        timeRemainingSeconds: Math.floor(Math.random() * 300) + 60,
        questions,
        currentQuestionIndex: 0,
        answers,
        status: 'submitted',
        tabSwitchCount: tabSwitches,
        maxTabSwitchesAllowed: 3,
        securityLogs: tabSwitches > 0 ? [
          {
            timestamp: dateStamp,
            type: 'tab_switch',
            details: 'Browser tab switched away during question attempt.',
          }
        ] : [],
        score,
        totalMarks,
        percentage: pct,
        teacherRemarks: pct >= 80 ? 'Mastered the core concepts well.' : (pct >= 50 ? 'Need more practice on formulas.' : 'Needs remedial review on foundational rules.'),
      });
    }
  });

  return sessions;
}
