import { useState, useMemo } from 'react';
import { CheckCircle2, XCircle, ChevronLeft, ChevronRight, RotateCcw, FileText, HelpCircle, Lightbulb } from 'lucide-react';

export function normalizeQuiz(rawQuiz) {
  if (!rawQuiz) return [];

  let list = rawQuiz;
  if (typeof list === 'string') {
    const trimmed = list.trim();
    if (!trimmed) return [];
    try {
      list = JSON.parse(trimmed);
    } catch {
      return [];
    }
  }

  if (!Array.isArray(list)) return [];

  return list
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const question = String(item.question ?? item.q ?? item.prompt ?? '').trim();
      if (!question) return null;

      let options = [];
      if (Array.isArray(item.options)) {
        options = item.options.map((o) => String(o ?? '').trim()).filter(Boolean);
      } else if (item.options && typeof item.options === 'object') {
        options = Object.values(item.options).map((o) => String(o ?? '').trim()).filter(Boolean);
      }
      if (options.length < 2) return null;

      const rawCorrect = item.correctIndex ?? item.correct ?? item.answer ?? item.correctAnswer;
      let correctIndex = 0;

      if (typeof rawCorrect === 'number' && Number.isFinite(rawCorrect)) {
        if (rawCorrect >= 0 && rawCorrect < options.length) {
          correctIndex = rawCorrect;
        } else if (rawCorrect >= 1 && rawCorrect <= options.length) {
          correctIndex = rawCorrect - 1;
        }
      } else if (typeof rawCorrect === 'string') {
        const trimmed = rawCorrect.trim();
        const upper = trimmed.toUpperCase();
        const letterIdx = ['A', 'B', 'C', 'D', 'E'].indexOf(upper);
        if (letterIdx >= 0 && letterIdx < options.length) {
          correctIndex = letterIdx;
        } else {
          const textIdx = options.findIndex((o) => o.toLowerCase() === trimmed.toLowerCase());
          if (textIdx >= 0) {
            correctIndex = textIdx;
          } else {
            const num = Number(trimmed);
            if (!Number.isNaN(num) && num >= 0 && num < options.length) {
              correctIndex = num;
            }
          }
        }
      }

      const explanation = String(item.explanation ?? '').trim();
      return { question, options, correctIndex, explanation };
    })
    .filter(Boolean);
}

const QuickQuiz = ({ quiz, onBackToSummary }) => {
  const questions = useMemo(() => normalizeQuiz(quiz), [quiz]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showScore, setShowScore] = useState(false);

  if (questions.length === 0) {
    return (
      <div className="p-10 rounded-3xl border border-white/10 bg-white/[0.02] text-center space-y-3">
        <HelpCircle className="mx-auto text-slate-500" size={32} />
        <p className="text-slate-400 text-sm font-medium">
          No quiz yet. Upload your notes and click Generate.
        </p>
      </div>
    );
  }

  const safeIdx = Math.min(currentIdx, questions.length - 1);
  const currentQ = questions[safeIdx];
  const selectedOpt = answers[safeIdx];
  const hasAnswered = selectedOpt !== undefined;

  const score = questions.reduce(
    (acc, q, idx) => (answers[idx] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const handleSelect = (optIdx) => {
    if (hasAnswered) return;
    setAnswers((prev) => ({ ...prev, [safeIdx]: optIdx }));
  };

  const handleRetry = () => {
    setAnswers({});
    setCurrentIdx(0);
    setShowScore(false);
  };

  if (showScore) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="glass-card p-10 rounded-[2.5rem] border border-white/10 text-center space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto">
          <span className="text-2xl font-black text-primary">{pct}%</span>
        </div>
        <div>
          <h3 className="text-2xl font-black text-white">Quiz Complete</h3>
          <p className="text-slate-400 text-sm mt-1">
            You scored <span className="text-white font-bold">{score}</span> out of{' '}
            <span className="text-white font-bold">{questions.length}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleRetry}
            className="px-6 py-3 rounded-xl bg-primary text-white font-bold text-sm flex items-center gap-2 hover:opacity-90 transition-opacity"
          >
            <RotateCcw size={16} /> Retry quiz
          </button>
          {onBackToSummary && (
            <button
              type="button"
              onClick={onBackToSummary}
              className="px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-slate-300 font-bold text-sm flex items-center gap-2 hover:bg-white/10 transition-colors"
            >
              <FileText size={16} /> Back to summary
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-8 rounded-[2.5rem] border border-white/10 space-y-6">
      <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
        <span>Question {safeIdx + 1} of {questions.length}</span>
        <span>Score: {score}/{questions.length}</span>
      </div>

      <p className="font-bold text-white text-lg leading-snug">{currentQ.question}</p>

      <div className="space-y-3">
        {currentQ.options.map((opt, idx) => {
          const isSelected = selectedOpt === idx;
          const isCorrect = idx === currentQ.correctIndex;
          let cls = 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10';
          if (hasAnswered) {
            if (isCorrect) {
              cls = 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300';
            } else if (isSelected) {
              cls = 'bg-rose-500/15 border-rose-500/40 text-rose-300';
            } else {
              cls = 'bg-white/[0.02] border-white/5 text-slate-500';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={hasAnswered}
              onClick={() => handleSelect(idx)}
              className={`w-full text-left p-4 rounded-2xl border font-medium text-sm transition-all flex items-center justify-between gap-3 ${cls}`}
            >
              <span>{opt}</span>
              {hasAnswered && isCorrect && <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />}
              {hasAnswered && isSelected && !isCorrect && <XCircle size={18} className="text-rose-400 shrink-0" />}
            </button>
          );
        })}
      </div>

      {hasAnswered && currentQ.explanation && (
        <div className="flex items-start gap-3 p-4 bg-primary/10 rounded-2xl border border-primary/20">
          <Lightbulb size={18} className="text-primary shrink-0 mt-0.5" />
          <p className="text-xs text-slate-200 leading-relaxed">{currentQ.explanation}</p>
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          disabled={safeIdx === 0}
          onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-slate-300 disabled:opacity-40 flex items-center gap-1.5"
        >
          <ChevronLeft size={16} /> Previous
        </button>

        {safeIdx < questions.length - 1 ? (
          <button
            type="button"
            onClick={() => setCurrentIdx((i) => i + 1)}
            className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold flex items-center gap-1.5"
          >
            Next <ChevronRight size={16} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowScore(true)}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
          >
            Finish Quiz
          </button>
        )}
      </div>
    </div>
  );
};

export default QuickQuiz;
