import { createSlice } from "@reduxjs/toolkit";
import { normalizeExamId, getExamSubjects } from "../config/examConfig";

const TEST_TYPE_LABELS = new Set(["full mock", "from notes", "mock simulation", "synthetic test"]);

function normalizeResult(r) {
  const examId = normalizeExamId(r.examId || r.exam);
  const rawType = (r.testType || r.source || "practice").toLowerCase();
  const testType = rawType === "mock" ? "mock" : rawType === "notes" ? "notes" : "practice";
  const rawSubj = (r.subject || "").trim();
  const subject = TEST_TYPE_LABELS.has(rawSubj.toLowerCase()) || !rawSubj ? "Mixed" : rawSubj;

  return {
    ...r,
    id: r.id || Date.now().toString(),
    examId,
    exam: examId,
    subject,
    testType,
    source: testType,
    date: r.date || r.created_at || new Date().toISOString(),
    topicBreakdown: Array.isArray(r.topicBreakdown || r.topic_breakdown)
      ? (r.topicBreakdown || r.topic_breakdown)
      : [],
  };
}

const initialState = {
  results: [],
  weakTopics: [],
  subjectStats: {},
};

const testResultsSlice = createSlice({
  name: "testResults",
  initialState,
  reducers: {
    addTestResult: (state, action) => {
      state.results.push(
        normalizeResult({
          ...action.payload,
          id: Date.now().toString(),
          date: new Date().toISOString(),
        })
      );
    },
    computeWeakTopics: (state, action) => {
      const examId = normalizeExamId(action.payload);
      const filtered = examId
        ? state.results.filter((r) => normalizeExamId(r.examId || r.exam) === examId)
        : state.results;

      state.weakTopics = computeWeakTopicsFromResults(filtered);
      state.subjectStats = computeSubjectStatsFromResults(filtered, examId);
    },
    clearResults: (state) => {
      state.results = [];
      state.weakTopics = [];
      state.subjectStats = {};
    },
    setResults: (state, action) => {
      state.results = Array.isArray(action.payload)
        ? action.payload.map(normalizeResult)
        : [];
    },
  },
});

export function selectResultsByExam(state, examId, testTypeFilter = "all") {
  const targetExam = normalizeExamId(examId);
  if (!targetExam) return [];
  return (state.testResults?.results || [])
    .map(normalizeResult)
    .filter((r) => {
      if (r.examId !== targetExam) return false;
      if (testTypeFilter !== "all" && r.testType !== testTypeFilter) return false;
      return true;
    });
}

export function computeWeakTopicsFromResults(results) {
  const topicMap = {};
  results.forEach((result) => {
    (result.topicBreakdown || []).forEach((topic) => {
      const name = topic.name || topic.topic;
      if (!name) return;
      if (!topicMap[name]) {
        topicMap[name] = {
          topic: name,
          subject: topic.subject || result.subject || "General",
          totalAttempts: 0,
          totalCorrect: 0,
          totalWrong: 0,
          totalSkipped: 0,
        };
      }
      topicMap[name].totalAttempts += topic.attempted ?? (topic.correct + topic.wrong + (topic.skipped || 0));
      topicMap[name].totalCorrect += topic.correct || 0;
      topicMap[name].totalWrong += topic.wrong || 0;
      topicMap[name].totalSkipped += topic.skipped || 0;
    });
  });

  return Object.values(topicMap)
    .map((t) => {
      const accuracy = t.totalAttempts > 0 ? Math.round((t.totalCorrect / t.totalAttempts) * 100) : 0;
      return {
        ...t,
        accuracy,
        severity: accuracy < 40 ? "Critical" : accuracy < 65 ? "Moderate" : "Minor",
      };
    })
    .sort((a, b) => a.accuracy - b.accuracy);
}

export function computeSubjectStatsFromResults(results, examId) {
  const allowedSubjects = examId ? new Set(getExamSubjects(examId)) : null;
  const subjectMap = {};

  const ensureSubject = (subj) => {
    if (!subj || TEST_TYPE_LABELS.has(subj.toLowerCase()) || subj === "Mixed") return null;
    if (allowedSubjects && allowedSubjects.size > 0 && !allowedSubjects.has(subj)) return null;
    if (!subjectMap[subj]) {
      subjectMap[subj] = { correct: 0, wrong: 0, skipped: 0, total: 0 };
    }
    return subjectMap[subj];
  };

  results.forEach((result) => {
    if (Array.isArray(result.topicBreakdown) && result.topicBreakdown.length > 0) {
      result.topicBreakdown.forEach((tb) => {
        const bucket = ensureSubject(tb.subject || result.subject);
        if (!bucket) return;
        const c = tb.correct || 0;
        const w = tb.wrong || 0;
        const s = tb.skipped || 0;
        bucket.correct += c;
        bucket.wrong += w;
        bucket.skipped += s;
        bucket.total += c + w + s;
      });
    } else if (Array.isArray(result.questions) && result.questions.length > 0) {
      result.questions.forEach((q) => {
        const bucket = ensureSubject(q.subject || result.subject);
        if (!bucket) return;
        bucket.total++;
        if (q.userAnswer === q.correct) bucket.correct++;
        else if (q.userAnswer === null || q.userAnswer === undefined) bucket.skipped++;
        else bucket.wrong++;
      });
    } else {
      const bucket = ensureSubject(result.subject);
      if (!bucket) return;
      const c = result.correct ?? 0;
      const w = result.wrong ?? 0;
      const s = result.skipped ?? 0;
      bucket.correct += c;
      bucket.wrong += w;
      bucket.skipped += s;
      bucket.total += c + w + s || result.total || 0;
    }
  });

  return subjectMap;
}

export function selectWeakTopicsByExam(state, examId, testTypeFilter = "all") {
  return computeWeakTopicsFromResults(selectResultsByExam(state, examId, testTypeFilter));
}

export function selectSubjectStatsByExam(state, examId, testTypeFilter = "all") {
  return computeSubjectStatsFromResults(selectResultsByExam(state, examId, testTypeFilter), examId);
}

// Weighted accuracy toward recent tests: weight(i) = i + 1 (oldest=1, newest=N)
export function selectReadinessByExam(state, examId) {
  const results = selectResultsByExam(state, examId, "all");
  if (results.length === 0) return 0;
  let weightedSum = 0;
  let totalWeight = 0;
  results.forEach((r, idx) => {
    const w = idx + 1;
    weightedSum += (r.accuracy || 0) * w;
    totalWeight += w;
  });
  return Math.round(weightedSum / totalWeight);
}

export const { addTestResult, computeWeakTopics, clearResults, setResults } = testResultsSlice.actions;
export default testResultsSlice.reducer;
