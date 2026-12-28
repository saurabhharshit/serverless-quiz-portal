import { useState, useEffect } from "react";
import {
  Cloud,
  Trophy,
  Play,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Loader2,
  Code2,
  Layers,
  Award,
  Sparkles,
} from "lucide-react";
import { API_BASE_URL } from "./config";

const CATEGORIES = [
  { id: "All", label: "All Topics", desc: "Mixed AWS, DSA & Web Dev", icon: Layers },
  { id: "AWS", label: "AWS Cloud", desc: "Lambda, IAM, DynamoDB & APIs", icon: Cloud },
  { id: "DSA", label: "DSA", desc: "Complexity, Graphs & Structures", icon: Code2 },
  { id: "Web Dev", label: "Web Dev", desc: "React, HTTP, CORS & Security", icon: Sparkles },
];

export default function App() {
  const [view, setView] = useState("home"); // home | quiz | result | leaderboard
  const [candidateName, setCandidateName] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [scoreSaved, setScoreSaved] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const [error, setError] = useState("");

  const fetchLeaderboard = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/leaderboard`);
      if (!res.ok) throw new Error("Failed to load leaderboard");
      const data = await res.json();
      setLeaderboard(data);
    } catch (err) {
      setError("Could not connect to AWS leaderboard endpoint.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (view === "leaderboard") {
      fetchLeaderboard();
    }
  }, [view]);

  const startQuiz = async () => {
    if (!candidateName.trim()) {
      setError("Please enter your name before starting the assessment.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const url =
        selectedCategory === "All"
          ? `${API_BASE_URL}/questions`
          : `${API_BASE_URL}/questions?category=${encodeURIComponent(selectedCategory)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch questions");
      const data = await res.json();
      if (!data.length) {
        setError("No questions found for this category.");
        return;
      }
      setQuestions(data);
      setCurrentIndex(0);
      setSelectedOption(null);
      setScore(0);
      setScoreSaved(false);
      setView("quiz");
    } catch (err) {
      setError("Failed to fetch questions from AWS API Gateway.");
    } finally {
      setLoading(false);
    }
  };

  const handleOptionSelect = (idx) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    if (idx === questions[currentIndex].correctAnswer) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = async () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setView("result");
      await submitScore(score);
    }
  };

  const submitScore = async (finalScore) => {
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/scores`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidateName: candidateName.trim(),
          category: selectedCategory,
          score: finalScore,
          total: questions.length,
        }),
      });
      if (res.ok) setScoreSaved(true);
    } catch (err) {
      console.error("Error saving score:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const currentQ = questions[currentIndex];
  const percentage = questions.length ? Math.round((score / questions.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Navbar */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button
            onClick={() => setView("home")}
            className="flex items-center gap-2.5 font-semibold tracking-tight text-white hover:opacity-90 cursor-pointer"
          >
            <div className="p-2 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400">
              <Cloud className="w-5 h-5" />
            </div>
            <span className="text-lg">
              CloudPrep <span className="text-indigo-400">Portal</span>
            </span>
          </button>

          <nav className="flex items-center gap-2">
            <button
              onClick={() => setView("home")}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                view === "home" || view === "quiz"
                  ? "bg-slate-800 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Assessments
            </button>
            <button
              onClick={() => setView("leaderboard")}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition flex items-center gap-1.5 cursor-pointer ${
                view === "leaderboard"
                  ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Trophy className="w-4 h-4" />
              Leaderboard
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10">
        {error && (
          <div className="mb-6 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
            {error}
          </div>
        )}

        {/* HOME VIEW */}
        {view === "home" && (
          <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Powered by AWS Lambda, API Gateway & DynamoDB
              </span>
              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
                Sharpen Your <span className="text-indigo-400">Cloud & Tech</span> Interview Skills
              </h1>
              <p className="text-slate-400 text-base sm:text-lg">
                Take an interactive serverless skill assessment, review instant explanations, and compete on the live AWS-backed leaderboard.
              </p>
            </div>

            <div className="max-w-3xl mx-auto bg-slate-900/70 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Candidate Name
                </label>
                <input
                  type="text"
                  value={candidateName}
                  onChange={(e) => {
                    setCandidateName(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="Enter your full name (e.g., Harshit Saurabh)"
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">
                  Select Assessment Track
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {CATEGORIES.map(({ id, label, desc, icon: Icon }) => {
                    const active = selectedCategory === id;
                    return (
                      <button
                        key={id}
                        onClick={() => setSelectedCategory(id)}
                        className={`p-4 rounded-xl border text-left transition cursor-pointer flex items-start gap-3 ${
                          active
                            ? "bg-indigo-500/15 border-indigo-500 text-white"
                            : "bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700"
                        }`}
                      >
                        <div
                          className={`p-2 rounded-lg ${
                            active
                              ? "bg-indigo-500 text-white"
                              : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-semibold text-sm">{label}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={startQuiz}
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center justify-center gap-2 transition disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" /> Loading Questions...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" /> Start Assessment
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* QUIZ VIEW */}
        {view === "quiz" && currentQ && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center justify-between text-sm text-slate-400">
              <span>
                Question <strong className="text-white">{currentIndex + 1}</strong> of{" "}
                {questions.length}
              </span>
              <span className="px-2.5 py-1 rounded-md bg-indigo-500/15 text-indigo-300 text-xs font-medium border border-indigo-500/20">
                {currentQ.category}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-500 transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
              />
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
              <h2 className="text-xl sm:text-2xl font-semibold text-white leading-snug">
                {currentQ.question}
              </h2>

              <div className="space-y-3">
                {currentQ.options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === currentQ.correctAnswer;
                  const answered = selectedOption !== null;

                  let style =
                    "bg-slate-950/70 border-slate-800 text-slate-200 hover:border-indigo-500/60";
                  if (answered) {
                    if (isCorrect) {
                      style = "bg-emerald-500/15 border-emerald-500 text-emerald-300";
                    } else if (isSelected && !isCorrect) {
                      style = "bg-rose-500/15 border-rose-500 text-rose-300";
                    } else {
                      style = "bg-slate-950/40 border-slate-800/60 text-slate-500";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      disabled={answered}
                      onClick={() => handleOptionSelect(idx)}
                      className={`w-full p-4 rounded-xl border text-left transition flex items-center justify-between gap-3 ${style} ${
                        !answered ? "cursor-pointer" : "cursor-default"
                      }`}
                    >
                      <span className="text-sm sm:text-base">{opt}</span>
                      {answered && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      )}
                      {answered && isSelected && !isCorrect && (
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-300">
                  <strong className="text-indigo-400 block mb-1">Explanation</strong>
                  {currentQ.explanation}
                </div>
              )}

              {selectedOption !== null && (
                <button
                  onClick={handleNext}
                  className="w-full py-3 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  {currentIndex + 1 < questions.length ? "Next Question" : "Finish & Save Score"}
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* RESULT VIEW */}
        {view === "result" && (
          <div className="max-w-lg mx-auto bg-slate-900/80 border border-slate-800 rounded-2xl p-8 text-center space-y-6 shadow-xl">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Award className="w-8 h-8" />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white">Assessment Complete!</h2>
              <p className="text-slate-400 mt-1">
                Great work, <span className="text-white font-medium">{candidateName}</span>
              </p>
            </div>

            <div className="py-6 px-4 rounded-2xl bg-slate-950 border border-slate-800">
              <div className="text-5xl font-bold text-indigo-400">{percentage}%</div>
              <div className="text-sm text-slate-400 mt-2">
                You scored <strong className="text-white">{score}</strong> out of{" "}
                <strong className="text-white">{questions.length}</strong> in{" "}
                <span className="text-indigo-300">{selectedCategory}</span>
              </div>
            </div>

            <div className="text-xs text-slate-400">
              {submitting ? (
                <span className="inline-flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving score to DynamoDB...
                </span>
              ) : scoreSaved ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Score saved to live AWS leaderboard!
                </span>
              ) : (
                <span>Score submission pending.</span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => setView("leaderboard")}
                className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Trophy className="w-4 h-4" /> View Leaderboard
              </button>
              <button
                onClick={() => setView("home")}
                className="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Try Another
              </button>
            </div>
          </div>
        )}

        {/* LEADERBOARD VIEW */}
        {view === "leaderboard" && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">Live Leaderboard</h2>
                <p className="text-sm text-slate-400">
                  Top scores stored in Amazon DynamoDB (`ap-south-1`)
                </p>
              </div>
              <button
                onClick={fetchLeaderboard}
                className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm text-slate-200 flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Refresh
              </button>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              {loading ? (
                <div className="p-12 text-center text-slate-400 flex flex-col items-center gap-3">
                  <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
                  Fetching scores from AWS...
                </div>
              ) : leaderboard.length === 0 ? (
                <div className="p-12 text-center text-slate-400">
                  No scores recorded yet. Take an assessment to claim #1!
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400 bg-slate-950/50">
                        <th className="py-3.5 px-5">Rank</th>
                        <th className="py-3.5 px-5">Candidate</th>
                        <th className="py-3.5 px-5">Track</th>
                        <th className="py-3.5 px-5 text-right">Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70 text-sm">
                      {leaderboard.map((entry, idx) => (
                        <tr key={entry.scoreId || idx} className="hover:bg-slate-800/40">
                          <td className="py-3.5 px-5 font-semibold text-indigo-400">
                            #{idx + 1}
                          </td>
                          <td className="py-3.5 px-5 font-medium text-white">
                            {entry.candidateName}
                          </td>
                          <td className="py-3.5 px-5">
                            <span className="px-2 py-0.5 rounded-md text-xs bg-slate-800 text-slate-300">
                              {entry.category}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-right font-semibold text-emerald-400">
                            {entry.score}/{entry.total}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/60 py-6 text-center text-xs text-slate-500">
        Built with React, Vite, Tailwind CSS • Serverless Backend on AWS (`ap-south-1`)
      </footer>
    </div>
  );
}