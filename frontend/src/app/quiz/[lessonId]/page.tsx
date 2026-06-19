"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import {
  fetchLessonQuiz,
  fetchQuizAttempts,
  submitQuizAnswers,
  explainAnswer,
} from "@/lib/api";
import { Quiz, QuizAttemptHistory, QuizResult } from "@/types";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Award,
  Star,
  ChevronRight,
  AlertTriangle,
  History,
  Sparkles,
  Loader2,
} from "lucide-react";
import clsx from "clsx";

type Phase = "loading" | "quiz" | "submitting" | "result" | "error";

export default function QuizPage() {
  const { user, loading, refreshUser } = useAuth();
  const router = useRouter();
  const { lessonId } = useParams<{ lessonId: string }>();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [attempts, setAttempts] = useState<QuizAttemptHistory[]>([]);
  const [questionCount, setQuestionCount] = useState<10 | 20 | 30 | 40>(20);
  const [submitError, setSubmitError] = useState("");
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showResultPopup, setShowResultPopup] = useState(false);
  const [reviewAttemptId, setReviewAttemptId] = useState<number | null>(null);
  const [reviewCurrent, setReviewCurrent] = useState(0);
  const [quizRunKey, setQuizRunKey] = useState(0);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (user && lessonId) {
      setPhase("loading");
      setSelected({});
      setCurrent(0);
      setReviewAttemptId(null);
      setReviewCurrent(0);
      setSubmitError("");
      setSubmitAttempted(false);
      fetchLessonQuiz(lessonId, questionCount)
        .then((r) => {
          setQuiz(r.data);
          setPhase("quiz");
        })
        .catch(() => setPhase("error"));
      fetchQuizAttempts(lessonId)
        .then((r) => setAttempts(r.data))
        .catch(() => setAttempts([]));
    }
  }, [user?.id, lessonId, questionCount, quizRunKey]);

  const handleSelect = (questionId: number, answerId: number) => {
    setSelected((prev) => ({ ...prev, [questionId]: answerId }));
  };

  const handleNext = () => {
    if (quiz && current < quiz.questions.length - 1) setCurrent((c) => c + 1);
  };

  const handleSubmit = async () => {
    if (!quiz) return;
    setSubmitError("");
    setSubmitAttempted(true);
    const answers = quiz.questions
      .map((q) => ({
        questionId: q.id,
        answerId: selected[q.id],
      }))
      .filter((a) => a.answerId !== undefined);

    if (answers.length !== quiz.questions.length) return;

    setPhase("submitting");
    try {
      const res = await submitQuizAnswers(lessonId, answers);
      setResult(res.data);
      setShowResultPopup(true);
      fetchQuizAttempts(lessonId)
        .then((r) => setAttempts(r.data))
        .catch(() => setAttempts([]));
      setPhase("result");
      refreshUser();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      setSubmitError(msg || "Không nộp được bài. Vui lòng thử lại.");
      setPhase("quiz");
    }
  };

  const handleRetry = () => {
    setResult(null);
    setShowResultPopup(false);
    setSelected({});
    setCurrent(0);
    setSubmitError("");
    setSubmitAttempted(false);
    setReviewAttemptId(null);
    setReviewCurrent(0);
    setQuizRunKey((key) => key + 1);
  };

  const resultPopup = showResultPopup && result && (
    <ResultPopup
      result={result}
      onRetry={handleRetry}
      onReview={() => setShowResultPopup(false)}
    />
  );

  if (loading) return <LoadingScreen />;
  if (!user) return null;

  if (phase === "loading") return <LoadingScreen text="Đang tải câu hỏi..." />;
  if (phase === "error") return <ErrorScreen lessonId={lessonId} />;

  if (phase === "result" && result)
    return (
      <>
        {resultPopup}
        <ResultScreen
          result={result}
          lessonId={lessonId}
          attempts={attempts}
          showHistory={showHistory}
          onRetry={handleRetry}
          onToggleHistory={() => setShowHistory((value) => !value)}
        />
      </>
    );

  if (!quiz) return null;

  const question = quiz.questions[current];
  const totalQ = quiz.questions.length;
  const answered = Object.keys(selected).length;
  const isLastQ = current === totalQ - 1;
  const canAdvance = !!selected[question?.id];
  const allAnswered = answered === totalQ;
  const reviewAttempt =
    attempts.find((attempt) => attempt.id === reviewAttemptId) || null;

  return (
    <div className="min-h-screen flex flex-col">
      {resultPopup}
      <Navbar />

      {/* Header */}
      <div className="hist-banner">
        <div className="hist-banner-grid" />
        <div className="relative max-w-6xl mx-auto px-4 py-6">
          <Link
            href={`/lessons/${lessonId}`}
            className="inline-flex items-center gap-1.5 text-amber-100/80 hover:text-amber-50 text-sm mb-4 transition-colors"
          >
            <ArrowLeft size={14} /> Quay lại bài học
          </Link>
          <h1 className="font-playfair text-2xl font-bold text-amber-50 mb-1">
            {quiz.title || "Bài kiểm tra"}
          </h1>
          <p className="text-amber-100/80 text-sm">
            {totalQ} câu hỏi · Trả lời tất cả để nộp bài
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {([10, 20, 30, 40] as const).map((count) => (
              <button
                key={count}
                onClick={() => setQuestionCount(count)}
                className={clsx(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors border",
                  questionCount === count
                    ? "bg-amber-200 text-red-900 border-amber-300"
                    : "bg-red-900/25 text-amber-100 border-amber-200/30 hover:bg-red-900/40",
                )}
              >
                {count} câu
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 flex-1 w-full">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">
          <main>
            {reviewAttempt ? (
              <AttemptReview
                attempt={reviewAttempt}
                current={reviewCurrent}
                onCurrentChange={setReviewCurrent}
                onClose={() => {
                  setReviewAttemptId(null);
                  setReviewCurrent(0);
                }}
              />
            ) : (
              <>
                {/* Progress bar */}
                <div className="mb-8">
                  <div className="flex justify-between text-xs text-stone-600 mb-2">
                    <span>
                      Câu {current + 1}/{totalQ}
                    </span>
                    <span>
                      {answered}/{totalQ} đã trả lời
                    </span>
                  </div>
                  <div
                    className="h-2 rounded-full overflow-hidden"
                    style={{ background: "rgba(120, 53, 15, 0.15)" }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${((current + 1) / totalQ) * 100}%`,
                        background:
                          "linear-gradient(to right, #B91C1C, #D97706)",
                      }}
                    />
                  </div>
                  {/* Question dots */}
                  <div className="flex gap-1.5 mt-3 flex-wrap">
                    {quiz.questions.map((q, i) => (
                      <button
                        key={q.id}
                        onClick={() => setCurrent(i)}
                        className={clsx(
                          "w-6 h-6 rounded text-xs font-bold transition-all border",
                          i === current
                            ? "ring-2 ring-amber-500 border-amber-500"
                            : "border-transparent",
                          selected[q.id]
                            ? "bg-emerald-100 text-emerald-700 border-emerald-300"
                            : i < current
                              ? "bg-amber-100 text-amber-800"
                              : "bg-amber-50 text-stone-500 border-amber-200",
                        )}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Question card */}
                <div className="dark-card rounded-2xl p-6 mb-6 animate-in">
                  <div className="flex items-start gap-3 mb-5">
                    <div
                      className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-amber-50"
                      style={{
                        background: "linear-gradient(135deg, #B91C1C, #7F1D1D)",
                        border: "1px solid rgba(252, 211, 77, 0.45)",
                      }}
                    >
                      {current + 1}
                    </div>
                    <h2 className="font-playfair text-red-900 text-lg font-semibold leading-tight">
                      {question.questionText}
                    </h2>
                    <span className="ml-auto flex-shrink-0 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
                      +{question.xpReward ?? 10} XP
                    </span>
                  </div>

                  <div className="space-y-3">
                    {question.answers.map((answer) => {
                      const isSelected = selected[question.id] === answer.id;
                      return (
                        <button
                          key={answer.id}
                          onClick={() => handleSelect(question.id, answer.id)}
                          className={clsx(
                            "w-full text-left px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200",
                            isSelected
                              ? "text-red-900 ring-2 ring-amber-500/50"
                              : "text-stone-700 hover:text-red-800",
                          )}
                          style={{
                            background: isSelected
                              ? "linear-gradient(135deg, #FEF3C7, #FDE68A)"
                              : "#FFFAEC",
                            border: isSelected
                              ? "1px solid #D97706"
                              : "1px solid rgba(180, 83, 9, 0.22)",
                          }}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={clsx(
                                "w-5 h-5 rounded-full border-2 flex-shrink-0 transition-all flex items-center justify-center",
                                isSelected
                                  ? "border-amber-600 bg-amber-500"
                                  : "border-amber-700/40",
                              )}
                            >
                              {isSelected && (
                                <div className="w-2 h-2 rounded-full bg-white" />
                              )}
                            </div>
                            <span>{answer.answerText}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Navigation */}
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setCurrent((c) => Math.max(0, c - 1))}
                    disabled={current === 0}
                    className="btn-outline flex items-center gap-1.5 text-sm disabled:opacity-30"
                  >
                    <ArrowLeft size={14} /> Câu trước
                  </button>

                  {isLastQ ? (
                    <button
                      onClick={handleSubmit}
                      disabled={phase === "submitting"}
                      className={clsx(
                        "btn-gold flex items-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed",
                        !allAnswered && "opacity-70",
                      )}
                    >
                      {phase === "submitting" ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <Award size={15} />
                      )}
                      {phase === "submitting"
                        ? "Đang nộp bài..."
                        : `Nộp bài (${answered}/${totalQ})`}
                    </button>
                  ) : (
                    <button
                      onClick={handleNext}
                      disabled={!canAdvance}
                      className="btn-red flex items-center gap-1.5 text-sm disabled:opacity-40"
                    >
                      Câu tiếp <ChevronRight size={14} />
                    </button>
                  )}
                </div>

                {submitAttempted && !allAnswered && (
                  <div className="alert-info mt-4 flex items-center gap-2 text-xs p-3 rounded-lg">
                    <AlertTriangle size={13} />
                    Còn {totalQ - answered} câu chưa trả lời. Quay lại bằng các
                    nút số bên trên.
                  </div>
                )}
                {submitError && (
                  <div className="alert-error mt-4 flex items-center gap-2 text-xs p-3 rounded-lg">
                    <AlertTriangle size={13} />
                    {submitError}
                  </div>
                )}
              </>
            )}
          </main>

          <aside className="lg:sticky lg:top-4">
            <QuizHistory
              attempts={attempts}
              selectedAttemptId={reviewAttemptId}
              onSelectAttempt={(attemptId) => {
                setReviewAttemptId(attemptId);
                setReviewCurrent(0);
              }}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}

function ResultPopup({
  result,
  onRetry,
  onReview,
}: {
  result: QuizResult;
  onRetry: () => void;
  onReview: () => void;
}) {
  const correctCount = result.results.filter((r) => r.isCorrect).length;
  const score10 = toScore10(result.score);
  const isPassed = result.score >= 70;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/55 px-4">
      <div className="dark-card w-full max-w-md rounded-2xl p-6 text-center shadow-2xl">
        <div className="text-5xl mb-3">{isPassed ? "🏆" : "📚"}</div>
        <h2 className="font-playfair text-2xl font-bold text-red-900 mb-1">
          Bạn đạt {score10}/10 điểm
        </h2>
        <p className="text-stone-600 text-sm mb-5">
          Đúng {correctCount}/{result.total} câu · Nhận {result.xpEarned} XP
        </p>
        <div className="grid sm:grid-cols-2 gap-3">
          <button
            onClick={onRetry}
            className="btn-gold flex items-center justify-center gap-2 text-sm"
          >
            <Award size={14} /> Làm lại
          </button>
          <button
            onClick={onReview}
            className="btn-red flex items-center justify-center gap-2 text-sm"
          >
            <CheckCircle size={14} /> Xem lại kết quả
          </button>
        </div>
      </div>
    </div>
  );
}

function AttemptReview({
  attempt,
  current,
  onCurrentChange,
  onClose,
}: {
  attempt: QuizAttemptHistory;
  current: number;
  onCurrentChange: (value: number) => void;
  onClose: () => void;
}) {
  const answers = attempt.answers || [];
  const currentAnswer = answers[current];
  const question = currentAnswer?.question;
  const questionAnswers = uniqueAnswers([
    ...(question?.answers || []),
    currentAnswer?.selectedAnswer,
    currentAnswer?.correctAnswer,
  ]);
  const total = answers.length;

  if (!currentAnswer || !question) {
    return (
      <div className="dark-card rounded-2xl p-6">
        <p className="text-stone-600 text-sm">
          Không tìm thấy chi tiết lần làm này.
        </p>
        <button onClick={onClose} className="btn-outline mt-4 text-sm">
          Quay lại làm quiz
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600 mb-2">
          <span>
            Xem lại câu {current + 1}/{total}
          </span>
          <span>
            Lần làm: {toScore10(attempt.score)}/10 điểm · {attempt.correctCount}
            /{attempt.questionCount} đúng
          </span>
        </div>
        <div
          className="h-2 rounded-full overflow-hidden"
          style={{ background: "rgba(120, 53, 15, 0.15)" }}
        >
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${((current + 1) / Math.max(total, 1)) * 100}%`,
              background: "linear-gradient(to right, #B91C1C, #D97706)",
            }}
          />
        </div>
        <div className="flex gap-1.5 mt-3 flex-wrap">
          {answers.map((answer, i) => (
            <button
              key={answer.id}
              onClick={() => onCurrentChange(i)}
              className={clsx(
                "w-6 h-6 rounded text-xs font-bold transition-all border",
                i === current
                  ? "ring-2 ring-amber-500 border-amber-500"
                  : "border-transparent",
                answer.isCorrect
                  ? "bg-emerald-100 text-emerald-700 border-emerald-300"
                  : "bg-red-100 text-red-700 border-red-300",
              )}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="dark-card rounded-2xl p-6 mb-6 animate-in">
        <div className="flex items-start gap-3 mb-5">
          <div
            className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-amber-50"
            style={{
              background: currentAnswer.isCorrect
                ? "linear-gradient(135deg, #15803D, #166534)"
                : "linear-gradient(135deg, #B91C1C, #7F1D1D)",
              border: "1px solid rgba(252, 211, 77, 0.45)",
            }}
          >
            {current + 1}
          </div>
          <div className="flex-1">
            <h2 className="font-playfair text-red-900 text-lg font-semibold leading-tight">
              {question.questionText}
            </h2>
            <p className="text-xs text-amber-700 font-semibold mt-1">
              {currentAnswer.isCorrect ? `+${question.xpReward ?? 10} XP` : `0/${question.xpReward ?? 10} XP`}
            </p>
            <p
              className={clsx(
                "text-xs font-semibold mt-2",
                currentAnswer.isCorrect ? "text-emerald-700" : "text-red-700",
              )}
            >
              {currentAnswer.isCorrect
                ? "Bạn đã trả lời đúng"
                : "Bạn đã trả lời sai"}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {questionAnswers.map((answer) => {
            const isSelected = currentAnswer.selectedAnswer?.id === answer.id;
            const isCorrect = currentAnswer.correctAnswer?.id === answer.id;
            return (
              <div
                key={answer.id}
                className={clsx(
                  "w-full text-left px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200",
                  isCorrect
                    ? "text-emerald-900 ring-2 ring-emerald-500/40"
                    : isSelected
                      ? "text-red-900 ring-2 ring-red-500/40"
                      : "text-stone-700",
                )}
                style={{
                  background: isCorrect
                    ? "#DCFCE7"
                    : isSelected
                      ? "#FEE2E2"
                      : "#FFFAEC",
                  border: isCorrect
                    ? "1px solid #16A34A"
                    : isSelected
                      ? "1px solid #DC2626"
                      : "1px solid rgba(180, 83, 9, 0.22)",
                }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={clsx(
                      "w-5 h-5 rounded-full border-2 flex-shrink-0 transition-all flex items-center justify-center mt-0.5",
                      isCorrect
                        ? "border-emerald-600 bg-emerald-500"
                        : isSelected
                          ? "border-red-600 bg-red-500"
                          : "border-amber-700/40",
                    )}
                  >
                    {isCorrect ? (
                      <CheckCircle size={13} className="text-white" />
                    ) : isSelected ? (
                      <XCircle size={13} className="text-white" />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span>{answer.answerText}</span>
                    {isSelected && (
                      <p className="text-xs mt-1 text-red-700">Bạn đã chọn</p>
                    )}
                    {isCorrect && (
                      <p className="text-xs mt-1 text-emerald-700">
                        Đáp án đúng
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {question.explanation && (
          <div
            className="mt-4 p-3 rounded-lg text-xs text-stone-700 font-lora italic"
            style={{
              background: "#FFFAEC",
              border: "1px solid rgba(180, 83, 9, 0.2)",
            }}
          >
            💡 {question.explanation}
          </div>
        )}
        {!currentAnswer.isCorrect && (
          <AiExplainBtn
            questionText={question.questionText}
            correctAnswer={currentAnswer.correctAnswer?.answerText || ""}
            wrongAnswer={currentAnswer.selectedAnswer?.answerText || ""}
          />
        )}
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={() => onCurrentChange(Math.max(0, current - 1))}
          disabled={current === 0}
          className="btn-outline flex items-center gap-1.5 text-sm disabled:opacity-30"
        >
          <ArrowLeft size={14} /> Câu trước
        </button>
        <button onClick={onClose} className="btn-outline text-sm">
          Quay lại làm quiz
        </button>
        <button
          onClick={() => onCurrentChange(Math.min(total - 1, current + 1))}
          disabled={current === total - 1}
          className="btn-red flex items-center gap-1.5 text-sm disabled:opacity-40"
        >
          Câu tiếp <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

function uniqueAnswers(
  answers: Array<{ id: number; answerText: string } | undefined>,
) {
  const byId = new Map<number, { id: number; answerText: string }>();
  answers.filter(Boolean).forEach((answer) => {
    if (answer)
      byId.set(answer.id, { id: answer.id, answerText: answer.answerText });
  });
  return Array.from(byId.values());
}

function ResultScreen({
  result,
  lessonId,
  attempts,
  showHistory,
  onRetry,
  onToggleHistory,
}: {
  result: QuizResult;
  lessonId: string;
  attempts: QuizAttemptHistory[];
  showHistory: boolean;
  onRetry: () => void;
  onToggleHistory: () => void;
}) {
  const isPassed = result.score >= 70;
  const correctCount = result.results.filter((r) => r.isCorrect).length;
  const score10 = toScore10(result.score);
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-10 flex-1 w-full">
        {/* Score hero */}
        <div
          className={clsx(
            "rounded-2xl p-8 text-center mb-6",
            isPassed ? "red-card" : "dark-card",
          )}
        >
          <div className="text-6xl mb-4">{isPassed ? "🏆" : "📚"}</div>
          <h2
            className={clsx(
              "font-playfair text-3xl font-bold mb-1",
              isPassed ? "text-amber-50" : "text-red-900",
            )}
          >
            {score10}/10 điểm
          </h2>
          <p
            className={clsx(
              "text-sm mb-4",
              isPassed ? "text-amber-100/85" : "text-stone-600",
            )}
          >
            Bạn làm đúng {correctCount}/{result.total} câu
          </p>
          <div
            className={clsx(
              "mx-auto mb-4 max-w-md rounded-xl px-4 py-3 text-sm font-semibold",
              isPassed
                ? "bg-amber-100/15 text-amber-50 border border-amber-200/30"
                : "bg-amber-50 text-red-900 border border-amber-200",
            )}
          >
            Kết quả lần này: {score10}/10 điểm, {correctCount} câu đúng, nhận{" "}
            {result.xpEarned} XP.
          </div>
          {isPassed ? (
            <p className="text-amber-50 font-semibold">
              Xuất sắc! Bạn đã vượt qua bài kiểm tra 🎉
            </p>
          ) : (
            <p className="text-amber-700 font-semibold">
              Cần cố gắng hơn! Hãy đọc lại bài và thử lại
            </p>
          )}
          {result.xpEarned > 0 && (
            <div
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full"
              style={{
                background: isPassed
                  ? "rgba(252, 211, 77, 0.22)"
                  : "rgba(217, 119, 6, 0.18)",
                border: isPassed
                  ? "1px solid rgba(252, 211, 77, 0.5)"
                  : "1px solid rgba(180, 83, 9, 0.35)",
              }}
            >
              <Star
                size={14}
                className={isPassed ? "text-amber-200" : "text-amber-700"}
                fill="currentColor"
              />
              <span
                className={clsx(
                  "text-sm font-bold",
                  isPassed ? "text-amber-50" : "text-amber-800",
                )}
              >
                +{result.xpEarned} XP
              </span>
            </div>
          )}
          {result.newBadges?.length > 0 && (
            <div className="mt-3 flex gap-2 justify-center flex-wrap">
              {result.newBadges.map((b) => (
                <span
                  key={b.id}
                  className="px-3 py-1 rounded-full text-xs badge-glow"
                  style={{
                    background: isPassed
                      ? "rgba(255, 250, 236, 0.22)"
                      : "#FEF3C7",
                    color: isPassed ? "#FEF3C7" : "#92400E",
                    border: isPassed
                      ? "1px solid rgba(252, 211, 77, 0.5)"
                      : "1px solid #FCD34D",
                  }}
                >
                  {b.icon} {b.name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Detailed results */}
        <h3 className="font-playfair text-red-900 font-bold text-lg mb-4">
          Chi tiết kết quả
        </h3>
        <div className="space-y-4 mb-8">
          {result.results.map((r, i) => (
            <div
              key={r.questionId}
              className={clsx("rounded-xl p-5", r.isCorrect ? "dark-card" : "")}
              style={
                r.isCorrect
                  ? undefined
                  : { background: "#FEF2F2", border: "1px solid #FCA5A5" }
              }
            >
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-0.5">
                  {r.isCorrect ? (
                    <CheckCircle size={18} className="text-emerald-600" />
                  ) : (
                    <XCircle size={18} className="text-red-600" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-stone-800 text-sm font-medium mb-2">
                    <span className="text-amber-700 mr-2">Câu {i + 1}.</span>
                    {r.questionText}
                  </p>
                  <p className="text-xs text-amber-700 font-semibold mb-2">
                    {r.isCorrect ? `+${r.xpReward ?? 10} XP` : `0/${r.xpReward ?? 10} XP`}
                  </p>
                  <div className="space-y-1 text-xs mb-2">
                    <p className="text-stone-600">
                      Bạn chọn:{" "}
                      <span
                        className={
                          r.isCorrect
                            ? "text-emerald-700 font-semibold"
                            : "text-red-700 font-semibold"
                        }
                      >
                        {r.selectedAnswer || "Không trả lời"}
                      </span>
                    </p>
                    {!r.isCorrect && (
                      <p className="text-stone-600">
                        Đáp án đúng:{" "}
                        <span className="text-emerald-700 font-semibold">
                          {r.correctAnswer}
                        </span>
                      </p>
                    )}
                  </div>
                  {r.explanation && (
                    <div
                      className="mt-2 p-2.5 rounded-lg text-xs text-stone-700 font-lora italic"
                      style={{
                        background: "#FFFAEC",
                        border: "1px solid rgba(180, 83, 9, 0.2)",
                      }}
                    >
                      💡 {r.explanation}
                    </div>
                  )}
                  {!r.isCorrect && (
                    <AiExplainBtn
                      questionText={r.questionText}
                      correctAnswer={r.correctAnswer}
                      wrongAnswer={r.selectedAnswer || ""}
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link href={`/lessons/${lessonId}`} className="flex-1">
            <button className="btn-outline w-full flex items-center justify-center gap-2 text-sm">
              <ArrowLeft size={14} /> Quay lại bài học
            </button>
          </Link>
          <button
            onClick={onRetry}
            className="btn-gold flex-1 flex items-center justify-center gap-2 text-sm"
          >
            <Award size={14} /> Làm lại quiz
          </button>
          <button
            onClick={onToggleHistory}
            className="btn-outline flex-1 flex items-center justify-center gap-2 text-sm"
          >
            <History size={14} /> {showHistory ? "Ẩn lịch sử" : "Xem lịch sử"}
          </button>
          <Link href="/lessons" className="flex-1">
            <button className="btn-red w-full flex items-center justify-center gap-2 text-sm">
              Bài học tiếp theo <ChevronRight size={14} />
            </button>
          </Link>
        </div>

        {showHistory && (
          <div className="mt-8 dark-card rounded-xl p-5">
            <h3 className="font-playfair text-red-900 font-bold text-lg mb-4 flex items-center gap-2">
              <History size={17} /> Lịch sử làm bài
            </h3>
            {attempts.length === 0 ? (
              <p className="text-stone-500 text-sm">Chưa có lịch sử làm bài.</p>
            ) : (
              <div className="space-y-3">
                {attempts.map((attempt, index) => (
                  <div
                    key={attempt.id}
                    className="rounded-lg border border-amber-200 bg-amber-50 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-red-900">
                          Lần làm {attempts.length - index}
                        </p>
                        <p className="text-stone-500 text-xs">
                          {new Date(attempt.submittedAt).toLocaleString(
                            "vi-VN",
                          )}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-playfair text-xl font-bold text-red-900">
                          {toScore10(attempt.score)}/10 điểm
                        </p>
                        <p className="text-xs text-stone-600">
                          {attempt.correctCount}/{attempt.questionCount} câu
                          đúng · +{attempt.xpEarned} XP
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function QuizHistory({
  attempts,
  selectedAttemptId,
  onSelectAttempt,
}: {
  attempts: QuizAttemptHistory[];
  selectedAttemptId: number | null;
  onSelectAttempt: (attemptId: number) => void;
}) {
  return (
    <div className="dark-card rounded-xl p-5">
      <h2 className="font-playfair text-red-900 font-bold text-lg mb-4 flex items-center gap-2">
        <History size={17} /> Lịch sử làm quiz
      </h2>
      {attempts.length === 0 ? (
        <p className="text-stone-500 text-sm">Bạn chưa làm quiz này lần nào.</p>
      ) : (
        <div className="max-h-[560px] space-y-3 overflow-y-auto pr-1">
          {attempts.map((attempt, index) => (
            <div
              key={attempt.id}
              className={clsx(
                "rounded-lg border bg-amber-50",
                selectedAttemptId === attempt.id
                  ? "border-red-500 ring-2 ring-red-200"
                  : "border-amber-200",
              )}
            >
              <button
                onClick={() => onSelectAttempt(attempt.id)}
                className="w-full p-3 text-left"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-red-900">
                      Lần làm {attempts.length - index}
                    </p>
                    <p className="text-stone-500 text-xs">
                      {new Date(attempt.submittedAt).toLocaleString("vi-VN")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-playfair text-lg font-bold text-red-900">
                      {toScore10(attempt.score)}/10
                    </p>
                    <p className="text-xs text-stone-600">
                      {attempt.correctCount}/{attempt.questionCount} đúng
                    </p>
                    <p className="text-xs font-semibold text-amber-700">
                      +{attempt.xpEarned} XP
                    </p>
                  </div>
                </div>
                <p className="text-amber-800 text-xs mt-2 font-semibold">
                  {selectedAttemptId === attempt.id
                    ? "Đang xem ở bên trái"
                    : "Xem chi tiết"}
                </p>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AiExplainBtn({
  questionText,
  correctAnswer,
  wrongAnswer,
}: {
  questionText: string;
  correctAnswer: string;
  wrongAnswer: string;
}) {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [text, setText] = useState("");

  const explain = async () => {
    setState("loading");
    try {
      const res = await explainAnswer(questionText, correctAnswer, wrongAnswer);
      setText(res.data.explanation);
      setState("done");
    } catch {
      setState("error");
    }
  };

  if (state === "idle")
    return (
      <button
        onClick={explain}
        className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
        style={{ background: "rgba(127,29,29,0.07)", color: "#7F1D1D", border: "1px solid rgba(127,29,29,0.18)" }}
      >
        <Sparkles size={11} /> Hỏi AI tại sao
      </button>
    );

  if (state === "loading")
    return (
      <div className="mt-3 flex items-center gap-2 text-xs text-stone-500">
        <Loader2 size={12} className="animate-spin" /> AI đang giải thích...
      </div>
    );

  if (state === "error")
    return (
      <div className="mt-3 text-xs text-red-600">
        Không lấy được giải thích.{" "}
        <button onClick={explain} className="underline">Thử lại</button>
      </div>
    );

  return (
    <div
      className="mt-3 rounded-lg p-3 text-xs leading-relaxed text-stone-700"
      style={{ background: "linear-gradient(135deg,rgba(127,29,29,0.06),rgba(180,83,9,0.06))", border: "1px solid rgba(127,29,29,0.15)" }}
    >
      <p className="mb-1 flex items-center gap-1 font-semibold text-red-900">
        <Sparkles size={11} /> Giải thích từ AI
      </p>
      {text}
    </div>
  );
}

function toScore10(score100: number) {
  return (score100 / 10).toFixed(1).replace(/\.0$/, "");
}

function LoadingScreen({ text }: { text?: string }) {
  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: "#FBF4E2" }}
    >
      <div className="text-center">
        <div className="text-5xl animate-pulse mb-4 text-red-700">★</div>
        <p className="text-red-900 font-playfair">{text || "Đang tải..."}</p>
      </div>
    </div>
  );
}

function ErrorScreen({ lessonId }: { lessonId: string }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center max-w-sm">
          <AlertTriangle size={48} className="text-amber-700 mx-auto mb-4" />
          <h2 className="font-playfair text-red-900 text-xl font-bold mb-2">
            Không tải được quiz
          </h2>
          <p className="text-stone-600 text-sm mb-6">
            Bài học này chưa có quiz hoặc đã xảy ra lỗi
          </p>
          <Link href={`/lessons/${lessonId}`}>
            <button className="btn-red flex items-center gap-2 mx-auto text-sm">
              <ArrowLeft size={14} /> Quay lại bài học
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
