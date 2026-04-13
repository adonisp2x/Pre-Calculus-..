import { useRef, useState, type CSSProperties, type ChangeEvent, type KeyboardEvent } from "react";

interface TopicItem {
  id: string;
  title: string;
  icon: string;
  concepts: string[];
  summary: string;
}

interface QuizQuestion {
  q: string;
  opts: string[];
  ans: number;
  exp: string;
}

interface SyllabusUnit {
  unit: string;
  title: string;
  subtopics: string[];
}

interface SyllabusData {
  className?: string;
  teacher?: string;
  topics?: SyllabusUnit[];
  error?: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

type Level = "Beginner" | "Intermediate" | "Advanced" | "Teacher";
type View = "home" | "topics" | "detail" | "quiz" | "result" | "ai" | "syllabus";

const LEVELS: Level[] = ["Beginner", "Intermediate", "Advanced", "Teacher"];

const TOPICS: Record<Level, TopicItem[]> = {
  Beginner: [
    { id: "b1", title: "Real Numbers & Number Line", icon: "①", concepts: ["Integers, rationals, irrationals", "Absolute value", "Ordering on a number line"], summary: "The foundation of all math — understanding different types of numbers and how they relate." },
    { id: "b2", title: "Order of Operations", icon: "②", concepts: ["PEMDAS/BODMAS", "Parentheses and grouping", "Exponents before multiply/divide"], summary: "Rules that ensure everyone gets the same answer when solving an expression." },
    { id: "b3", title: "Algebraic Expressions", icon: "③", concepts: ["Variables and constants", "Combining like terms", "Distributive property"], summary: "Using letters to represent unknown values and manipulating expressions." },
    { id: "b4", title: "Linear Equations", icon: "④", concepts: ["Solving one-step and two-step equations", "Balance method", "Checking solutions"], summary: "Finding the value of x that makes an equation true." },
    { id: "b5", title: "Graphing Basics", icon: "⑤", concepts: ["Coordinate plane", "Plotting points (x, y)", "Quadrants I–IV"], summary: "Reading and placing points on a two-dimensional grid." },
  ],
  Intermediate: [
    { id: "i1", title: "Functions & Function Notation", icon: "f(x)", concepts: ["Definition of a function", "f(x) notation", "Domain and range", "Vertical line test"], summary: "A function is a rule: each input has exactly one output. Central to all of pre-calc." },
    { id: "i2", title: "Polynomial Functions", icon: "xⁿ", concepts: ["Degree and leading coefficient", "End behavior", "Zeros / roots", "Factor theorem"], summary: "Polynomials are sums of power terms. Their shape and roots tell a complete story." },
    { id: "i3", title: "Rational Functions", icon: "p/q", concepts: ["Vertical & horizontal asymptotes", "Holes in the graph", "Long division of polynomials"], summary: "Ratios of polynomials — watch for undefined points and asymptotic behavior." },
    { id: "i4", title: "Exponential & Logarithmic Functions", icon: "eˣ", concepts: ["Exponential growth/decay", "Laws of logarithms", "Change of base", "Natural log ln"], summary: "Inverses of each other — exponents describe growth, logs undo it." },
    { id: "i5", title: "Systems of Equations", icon: "≡", concepts: ["Substitution method", "Elimination method", "Graphical interpretation", "No/infinite solutions"], summary: "Finding values that satisfy two or more equations simultaneously." },
  ],
  Advanced: [
    { id: "a1", title: "Trigonometry Fundamentals", icon: "sin", concepts: ["Unit circle", "Radian vs degree", "sin, cos, tan definitions", "Reference angles"], summary: "Trigonometry connects angles to ratios of sides — essential for modeling periodic phenomena." },
    { id: "a2", title: "Trig Identities & Equations", icon: "cos²", concepts: ["Pythagorean identities", "Sum/difference formulas", "Double-angle formulas", "Solving trig equations"], summary: "Identities are provable equalities; solving equations means finding all angle solutions." },
    { id: "a3", title: "Vectors & Parametric Equations", icon: "→v", concepts: ["Vector magnitude & direction", "Dot product", "Parametric curves", "Eliminating the parameter"], summary: "Vectors give math a direction. Parametric equations trace paths over time." },
    { id: "a4", title: "Conic Sections", icon: "⊙", concepts: ["Circle, ellipse, parabola, hyperbola", "Standard vs general form", "Foci and eccentricity"], summary: "Shapes formed by slicing a cone — each has a unique reflective or geometric property." },
    { id: "a5", title: "Sequences & Series", icon: "Σ", concepts: ["Arithmetic & geometric sequences", "Sigma notation", "Partial sums", "Convergence intro"], summary: "Patterns of numbers, and the sums of those patterns — a bridge to calculus." },
  ],
  Teacher: [
    { id: "t1", title: "Limits (Conceptual Foundation)", icon: "lim", concepts: ["Intuitive definition of limit", "One-sided limits", "Limit at infinity", "Continuity"], summary: "Limits formalize the idea of 'approaching' — the gateway concept to calculus." },
    { id: "t2", title: "Proof Techniques", icon: "∴", concepts: ["Direct proof", "Proof by contradiction", "Mathematical induction", "Counterexamples"], summary: "How mathematicians rigorously establish truth — a critical thinking framework." },
    { id: "t3", title: "Complex Numbers", icon: "i", concepts: ["Imaginary unit i = √−1", "Polar form & Euler's formula", "De Moivre's theorem", "Roots of unity"], summary: "Extending the real line to a plane — complex numbers complete the algebraic picture." },
    { id: "t4", title: "Matrices & Transformations", icon: "[]", concepts: ["Matrix operations", "Determinants", "Linear transformations", "Eigenvalue intuition"], summary: "Matrices encode transformations of space — foundational for linear algebra and beyond." },
    { id: "t5", title: "Polar & Spherical Coordinates", icon: "(r,θ)", concepts: ["Polar coordinate system", "Converting rectangular ↔ polar", "Polar graphs", "Rose curves & limaçons"], summary: "Alternative coordinate systems that make certain shapes and equations far simpler." },
  ],
};

const QUIZZES: Record<string, QuizQuestion[]> = {
  b1: [
    { q: "Which of these is irrational?", opts: ["0.5", "√2", "3/4", "−7"], ans: 1, exp: "√2 is irrational because its decimal never ends or repeats." },
    { q: "|−8| = ?", opts: ["−8", "8", "0", "64"], ans: 1, exp: "Absolute value is distance from zero, so it is always non-negative." },
  ],
  b2: [
    { q: "Evaluate: 3 + 4 × 2", opts: ["14", "11", "10", "24"], ans: 1, exp: "Multiply first, then add." },
    { q: "Evaluate: (2 + 3)² − 1", opts: ["8", "24", "25", "26"], ans: 1, exp: "Parentheses first, then exponent, then subtraction." },
  ],
  i1: [
    { q: "If f(x) = 2x + 1, what is f(3)?", opts: ["5", "7", "8", "6"], ans: 1, exp: "Substitute x = 3 into the function." },
    { q: "Which relation is NOT a function?", opts: ["{(1,2),(2,3)}", "{(1,2),(1,3)}", "{(2,1),(3,1)}", "{(0,0)}"], ans: 1, exp: "A function cannot send one input to two outputs." },
  ],
  a1: [
    { q: "sin(90°) = ?", opts: ["0", "1", "−1", "√2/2"], ans: 1, exp: "On the unit circle, sine is the y-value." },
    { q: "π radians = ?°", opts: ["90°", "270°", "180°", "360°"], ans: 2, exp: "π radians equals 180 degrees." },
  ],
  t1: [
    { q: "lim x→2 of (x² − 4)/(x − 2) = ?", opts: ["0", "2", "4", "undefined"], ans: 2, exp: "Factor first, then simplify to x + 2." },
    { q: "A function is continuous at x = a if…", opts: ["f(a) is defined only", "limit exists only", "limit = f(a) and both exist", "no vertical asymptote"], ans: 2, exp: "Continuity requires the value and limit to exist and match." },
  ],
};

const LEVEL_COLORS: Record<Level, { accent: string }> = {
  Beginner: { accent: "#2e7d32" },
  Intermediate: { accent: "#1565c0" },
  Advanced: { accent: "#6a1b9a" },
  Teacher: { accent: "#e65100" },
};

const navBtn: CSSProperties = {
  background: "rgba(255,255,255,0.06)",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: 7,
  padding: "5px 12px",
  color: "#e8e8f0",
  fontSize: 12,
  cursor: "pointer",
  fontFamily: "inherit",
};

const backBtn: CSSProperties = {
  background: "none",
  border: "none",
  color: "#9ca3af",
  fontSize: 13,
  cursor: "pointer",
  padding: "4px 0",
  fontFamily: "inherit",
};

const actionBtn: CSSProperties = {
  border: "none",
  borderRadius: 11,
  padding: "13px",
  fontSize: 14,
  fontWeight: 600,
  cursor: "pointer",
  color: "#fff",
  fontFamily: "inherit",
};

function makePracticeReply(question: string, topic: TopicItem | null, level: Level | null, syllabus: SyllabusData | null): string {
  const q = question.toLowerCase();

  if (q.includes("study first")) {
    return "Start with functions, algebra review, and graphing basics. Those show up again and again in pre-calculus.";
  }

  if (q.includes("hardest")) {
    return "Many students struggle most with function notation, trig identities, logs, and connecting graphs to equations.";
  }

  if (q.includes("practice")) {
    const label = topic?.title ?? syllabus?.topics?.[0]?.title ?? "functions";
    return `Practice problem on ${label}: If f(x) = x² - 4x + 3, find f(5), the zeros, and the vertex. Then explain what each answer means on the graph.`;
  }

  if (topic) {
    return `${topic.title}: Focus on ${topic.concepts.join(", ")}. Start with one simple example, solve a similar one on your own, then explain each step out loud.`;
  }

  return `You are studying ${level ?? "pre-calculus"}. A good next move is to review functions, graph behavior, and the exact skills your teacher is testing next.`;
}

export default function PreCalcApp() {
  const [level, setLevel] = useState<Level | null>(null);
  const [topic, setTopic] = useState<TopicItem | null>(null);
  const [view, setView] = useState<View>("home");
  const [quizIdx, setQuizIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [syllabusLoading, setSyllabusLoading] = useState(false);
  const [syllabusTopics, setSyllabusTopics] = useState<SyllabusData | null>(null);
  const [syllabusName, setSyllabusName] = useState("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const hiddenFileRef = useRef<HTMLInputElement | null>(null);

  const colors = level ? LEVEL_COLORS[level] : LEVEL_COLORS.Beginner;
  const completedCount = Object.values(progress).filter((value) => value >= 50).length;
  const totalTopics = level ? TOPICS[level].length : 0;

  const handleSyllabusUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSyllabusName(file.name);
    setSyllabusLoading(true);
    setSyllabusTopics(null);

    try {
      const text = await file.text();
      const lines = text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

      const detectedTopics: SyllabusUnit[] = lines.slice(0, 8).map((line, index) => ({
        unit: `Unit ${index + 1}`,
        title: line.slice(0, 60),
        subtopics: [],
      }));

      setSyllabusTopics({
        className: "Pre-Calculus",
        teacher: "Uploaded syllabus",
        topics: detectedTopics.length > 0 ? detectedTopics : [{ unit: "Unit 1", title: "Uploaded syllabus content", subtopics: ["Review teacher topics here"] }],
      });
    } catch {
      setSyllabusTopics({
        error: "Could not read syllabus. Try a text-based file or paste the course outline into a .txt file.",
      });
    } finally {
      setSyllabusLoading(false);
      e.target.value = "";
    }
  };

  const askAI = async () => {
    const trimmed = aiQuestion.trim();
    if (!trimmed) return;

    setAiLoading(true);
    const updatedHistory: ChatMessage[] = [...chatHistory, { role: "user", content: trimmed }];
    const reply = makePracticeReply(trimmed, topic, level, syllabusTopics);

    window.setTimeout(() => {
      setChatHistory([...updatedHistory, { role: "assistant", content: reply }]);
      setAiLoading(false);
      setAiQuestion("");
    }, 250);
  };

  const startQuiz = () => {
    setQuizIdx(0);
    setSelected(null);
    setScore(0);
    setView("quiz");
  };

  const handleAnswer = (idx: number) => {
    if (selected !== null || !topic) return;

    setSelected(idx);
    const question = QUIZZES[topic.id]?.[quizIdx];
    const total = QUIZZES[topic.id]?.length ?? 0;
    const isCorrect = Boolean(question && idx === question.ans);

    if (isCorrect) {
      setScore((prev) => prev + 1);
    }

    window.setTimeout(() => {
      if (quizIdx + 1 < total) {
        setQuizIdx((prev) => prev + 1);
        setSelected(null);
      } else {
        const finalScore = score + (isCorrect ? 1 : 0);
        setProgress((prev) => ({
          ...prev,
          [topic.id]: Math.round((finalScore / Math.max(total, 1)) * 100),
        }));
        setView("result");
      }
    }, 900);
  };

  const onChatKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void askAI();
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0f0f23 0%, #1a1a3e 50%, #0f0f23 100%)", fontFamily: "'Georgia', serif", color: "#e8e8f0" }}>
      <div style={{ background: "rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", backdropFilter: "blur(12px)", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => { setView("home"); setLevel(null); setTopic(null); }}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>∑</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>PreCalc Mastery</div>
            {level && <div style={{ fontSize: 10, color: colors.accent, fontStyle: "italic" }}>{level}</div>}
          </div>
        </div>
        <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
          {syllabusTopics && !syllabusTopics.error && (
            <div onClick={() => setView("syllabus")} style={{ background: "rgba(74,222,128,0.12)", border: "1px solid #4ade80", borderRadius: 7, padding: "5px 10px", fontSize: 11, color: "#4ade80", cursor: "pointer" }}>
              📋 {syllabusTopics.className ?? "Syllabus"}
            </div>
          )}
          {level && view !== "home" && <button onClick={() => setView("topics")} style={navBtn}>📚 Topics</button>}
          {level && <button onClick={() => setView("ai")} style={{ ...navBtn, background: "rgba(99,102,241,0.2)", borderColor: "#6366f1" }}>✦ AI Tutor</button>}
        </div>
      </div>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "20px 14px" }}>
        {view === "home" && (
          <div>
            <div style={{ textAlign: "center", paddingTop: 20, marginBottom: 32 }}>
              <div style={{ fontSize: 56, marginBottom: 6 }}>∫</div>
              <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 6, background: "linear-gradient(135deg,#a78bfa,#6366f1)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>PreCalc Mastery</h1>
              <p style={{ color: "#9ca3af", fontSize: 14, maxWidth: 360, margin: "0 auto" }}>From first variables to teacher-level mastery. Upload your syllabus to personalize everything.</p>
            </div>

            <div
              onClick={() => fileInputRef.current?.click()}
              style={{ background: "rgba(99,102,241,0.07)", border: `2px dashed ${syllabusTopics && !syllabusTopics.error ? "#4ade80" : "rgba(99,102,241,0.4)"}`, borderRadius: 16, padding: "22px 20px", marginBottom: 28, cursor: "pointer", textAlign: "center", transition: "all 0.2s" }}
            >
              <input ref={fileInputRef} type="file" accept=".txt,.md,.csv" style={{ display: "none" }} onChange={handleSyllabusUpload} />
              {syllabusLoading ? (
                <div>
                  <div style={{ fontSize: 28, marginBottom: 6 }}>⏳</div>
                  <div style={{ color: "#8b5cf6", fontWeight: 600 }}>Reading your syllabus…</div>
                  <div style={{ fontSize: 12, color: "#6b7280", marginTop: 4 }}>Loading topics from your file</div>
                </div>
              ) : syllabusTopics && !syllabusTopics.error ? (
                <div>
                  <div style={{ fontSize: 28, marginBottom: 6 }}>✅</div>
                  <div style={{ fontWeight: 700, color: "#4ade80", fontSize: 16 }}>{syllabusTopics.className} loaded!</div>
                  <div style={{ fontSize: 13, color: "#9ca3af", marginTop: 4 }}>{syllabusTopics.topics?.length ?? 0} units · {syllabusName}</div>
                  <div style={{ fontSize: 12, color: "#8b5cf6", marginTop: 6 }}>View your syllabus →</div>
                </div>
              ) : syllabusTopics?.error ? (
                <div>
                  <div style={{ fontSize: 28, marginBottom: 6 }}>⚠️</div>
                  <div style={{ color: "#f87171", fontSize: 14 }}>{syllabusTopics.error}</div>
                  <div style={{ fontSize: 12, color: "#8b5cf6", marginTop: 6 }}>Click to try again</div>
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>📋</div>
                  <div style={{ fontWeight: 700, fontSize: 16, color: "#a78bfa", marginBottom: 4 }}>Upload Your Class Syllabus</div>
                  <div style={{ fontSize: 13, color: "#6b7280" }}>Text-based files work best in this version</div>
                  <div style={{ fontSize: 12, color: "#4b5563", marginTop: 6 }}>This fixed file is focused on compiling cleanly</div>
                </div>
              )}
            </div>

            <div style={{ fontSize: 11, color: "#4b5563", textTransform: "uppercase", letterSpacing: 2, marginBottom: 12 }}>Select Your Level</div>
            <div style={{ display: "grid", gap: 12 }}>
              {LEVELS.map((l, idx) => {
                const c = LEVEL_COLORS[l];
                const labels = ["Just starting out", "Building fluency", "Deep understanding", "Conceptual mastery"];
                const icons = ["🌱", "📘", "🔭", "🎓"];
                return (
                  <button
                    key={l}
                    onClick={() => { setLevel(l); setTopic(null); setView("topics"); }}
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 14, padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", textAlign: "left", color: "#e8e8f0" }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div style={{ fontSize: 26 }}>{icons[idx]}</div>
                      <div>
                        <div style={{ fontSize: 16, fontWeight: 700, color: c.accent }}>{l}</div>
                        <div style={{ fontSize: 12, color: "#9ca3af" }}>{labels[idx]} · {TOPICS[l].length} topics</div>
                      </div>
                    </div>
                    <div style={{ color: "#4b5563" }}>→</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {view === "syllabus" && syllabusTopics && (
          <div>
            <button onClick={() => setView("home")} style={backBtn}>← Home</button>
            <div style={{ marginTop: 18, marginBottom: 22 }}>
              <div style={{ fontSize: 30, marginBottom: 6 }}>📋</div>
              <h2 style={{ fontSize: 22, fontWeight: 700 }}>{syllabusTopics.className ?? "Your Syllabus"}</h2>
              {syllabusTopics.teacher && <div style={{ fontSize: 13, color: "#9ca3af" }}>{syllabusTopics.teacher}</div>}
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              {(syllabusTopics.topics ?? []).map((item, i) => (
                <div key={`${item.unit}-${i}`} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 13, padding: "14px 16px" }}>
                  <div style={{ fontSize: 10, color: "#6b7280", textTransform: "uppercase", letterSpacing: 1 }}>{item.unit}</div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: "#a78bfa", margin: "3px 0 8px" }}>{item.title}</div>
                  <div style={{ fontSize: 12, color: "#9ca3af" }}>{item.subtopics.join(", ") || "No subtopics detected"}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === "topics" && level && (
          <div>
            <button onClick={() => setView("home")} style={backBtn}>← Home</button>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginTop: 12, marginBottom: 4 }}>{level} Topics</h2>
            {totalTopics > 0 && (
              <div style={{ marginBottom: 18 }}>
                <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 4 }}>{completedCount}/{totalTopics} completed</div>
                <div style={{ height: 3, background: "rgba(255,255,255,0.08)", borderRadius: 3 }}>
                  <div style={{ height: "100%", width: `${(completedCount / totalTopics) * 100}%`, background: `linear-gradient(90deg, ${colors.accent}, #6366f1)`, transition: "width 0.5s", borderRadius: 3 }} />
                </div>
              </div>
            )}
            <div style={{ display: "grid", gap: 10 }}>
              {TOPICS[level].map((item) => (
                <button
                  key={item.id}
                  onClick={() => { setTopic(item); setView("detail"); }}
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: 13, padding: "14px 16px", cursor: "pointer", textAlign: "left", color: "#e8e8f0" }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                    <div style={{ fontSize: 18, minWidth: 30, textAlign: "center", color: colors.accent, paddingTop: 2 }}>{item.icon}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{item.title}</div>
                      <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 2 }}>{item.summary}</div>
                    </div>
                    {progress[item.id] !== undefined && (
                      <div style={{ fontSize: 11, color: progress[item.id] >= 50 ? "#4ade80" : "#f59e0b", fontWeight: 700 }}>{progress[item.id]}%</div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {view === "detail" && topic && (
          <div>
            <button onClick={() => setView("topics")} style={backBtn}>← Topics</button>
            <div style={{ marginTop: 18, marginBottom: 22 }}>
              <div style={{ fontSize: 34, marginBottom: 6, color: colors.accent }}>{topic.icon}</div>
              <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>{topic.title}</h2>
              <p style={{ color: "#9ca3af", lineHeight: 1.7, fontSize: 14 }}>{topic.summary}</p>
            </div>
            <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 13, padding: "16px 18px", marginBottom: 14 }}>
              <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 2, color: colors.accent, marginBottom: 10 }}>Key Concepts</div>
              {topic.concepts.map((concept, i) => (
                <div key={concept} style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 9 }}>
                  <div style={{ width: 20, height: 20, borderRadius: 50, background: colors.accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, flexShrink: 0, color: "#fff" }}>{i + 1}</div>
                  <div style={{ fontSize: 14, color: "#d1d5db", lineHeight: 1.5 }}>{concept}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {QUIZZES[topic.id] && (
                <button onClick={startQuiz} style={{ ...actionBtn, background: `linear-gradient(135deg, ${colors.accent}, #6366f1)` }}>📝 Take Quiz</button>
              )}
              <button onClick={() => { setChatHistory([]); setView("ai"); }} style={{ ...actionBtn, background: "rgba(99,102,241,0.2)", border: "1px solid #6366f1" }}>✦ Ask AI Tutor</button>
            </div>
          </div>
        )}

        {view === "quiz" && topic && (() => {
          const questions = QUIZZES[topic.id] ?? [];
          const q = questions[quizIdx];
          if (!q) return null;

          return (
            <div>
              <button onClick={() => setView("detail")} style={backBtn}>← Back</button>
              <div style={{ marginTop: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
                  <div style={{ fontSize: 12, color: "#9ca3af" }}>Q {quizIdx + 1}/{questions.length}</div>
                  <div style={{ fontSize: 12, color: "#4ade80" }}>Score: {score}</div>
                </div>
                <div style={{ height: 3, background: "rgba(255,255,255,0.08)", borderRadius: 3, marginBottom: 24 }}>
                  <div style={{ height: "100%", width: `${(quizIdx / questions.length) * 100}%`, background: colors.accent, borderRadius: 3 }} />
                </div>
                <div style={{ fontSize: 19, fontWeight: 700, marginBottom: 22, lineHeight: 1.5 }}>{q.q}</div>
                <div style={{ display: "grid", gap: 9 }}>
                  {q.opts.map((opt, i) => {
                    let bg = "rgba(255,255,255,0.04)";
                    let border = "rgba(255,255,255,0.1)";
                    if (selected !== null) {
                      if (i === q.ans) {
                        bg = "rgba(74,222,128,0.14)";
                        border = "#4ade80";
                      } else if (i === selected) {
                        bg = "rgba(248,113,113,0.14)";
                        border = "#f87171";
                      }
                    }

                    return (
                      <button
                        key={`${opt}-${i}`}
                        onClick={() => handleAnswer(i)}
                        style={{ background: bg, border: `1px solid ${border}`, borderRadius: 11, padding: "14px 15px", color: "#e8e8f0", cursor: selected !== null ? "default" : "pointer", textAlign: "left", fontSize: 14 }}
                        disabled={selected !== null}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {selected !== null && (
                  <div style={{ marginTop: 16, padding: "12px 14px", borderRadius: 10, background: "rgba(255,255,255,0.04)", color: "#cbd5e1", fontSize: 13 }}>
                    {q.exp}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {view === "result" && topic && (
          <div>
            <button onClick={() => setView("topics")} style={backBtn}>← Topics</button>
            <div style={{ textAlign: "center", marginTop: 20 }}>
              <div style={{ fontSize: 52, marginBottom: 8 }}>{score >= Math.ceil((QUIZZES[topic.id]?.length ?? 1) / 2) ? "🎉" : "📘"}</div>
              <h2 style={{ fontSize: 26, marginBottom: 8 }}>Quiz Complete</h2>
              <div style={{ fontSize: 16, color: "#9ca3af", marginBottom: 18 }}>
                You got {score} out of {QUIZZES[topic.id]?.length ?? 0}.
              </div>
              <div style={{ display: "grid", gap: 10 }}>
                <button onClick={startQuiz} style={{ ...actionBtn, background: `linear-gradient(135deg, ${colors.accent}, #6366f1)` }}>Retake Quiz</button>
                <button onClick={() => setView("detail")} style={{ ...actionBtn, background: "rgba(255,255,255,0.08)", color: "#fff" }}>Back to Topic</button>
              </div>
            </div>
          </div>
        )}

        {view === "ai" && (
          <div>
            <button onClick={() => setView(topic ? "detail" : level ? "topics" : "home")} style={backBtn}>← Back</button>
            <div style={{ marginTop: 18, marginBottom: 18 }}>
              <div style={{ fontSize: 24, marginBottom: 3 }}>✦</div>
              <h2 style={{ fontSize: 20, fontWeight: 700 }}>AI Tutor</h2>
              <p style={{ color: "#9ca3af", fontSize: 12 }}>
                {syllabusTopics && !syllabusTopics.error
                  ? `Using your uploaded class outline${topic ? ` · ${topic.title}` : ""}`
                  : topic ? `Topic: ${topic.title}` : `${level ?? "Pre-Calculus"} level`}
              </p>
            </div>

            {chatHistory.length > 0 && (
              <div style={{ marginBottom: 14, maxHeight: 340, overflowY: "auto", display: "flex", flexDirection: "column", gap: 9 }}>
                {chatHistory.map((m, i) => (
                  <div key={i} style={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start", background: m.role === "user" ? "rgba(99,102,241,0.22)" : "rgba(255,255,255,0.05)", border: `1px solid ${m.role === "user" ? "rgba(99,102,241,0.35)" : "rgba(255,255,255,0.07)"}`, borderRadius: 11, padding: "9px 13px", maxWidth: "85%", fontSize: 13, lineHeight: 1.7, color: "#d1d5db", whiteSpace: "pre-wrap" }}>
                    {m.role === "assistant" && <div style={{ fontSize: 10, color: "#8b5cf6", fontWeight: 700, marginBottom: 3 }}>STUDY COACH</div>}
                    {m.content}
                  </div>
                ))}
                {aiLoading && (
                  <div style={{ alignSelf: "flex-start", background: "rgba(255,255,255,0.04)", borderRadius: 11, padding: "9px 13px", fontSize: 12, color: "#6b7280" }}>Thinking…</div>
                )}
              </div>
            )}

            <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 13, padding: 4, marginBottom: 12 }}>
              <textarea
                value={aiQuestion}
                onChange={(e) => setAiQuestion(e.target.value)}
                onKeyDown={onChatKeyDown}
                placeholder="Ask what to study, get a practice problem, or ask for a simpler explanation…"
                style={{ width: "100%", minHeight: 74, background: "transparent", border: "none", color: "#e8e8f0", fontSize: 14, padding: "11px 13px", resize: "vertical", outline: "none", fontFamily: "inherit", boxSizing: "border-box" }}
              />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "3px 7px 7px" }}>
                <span style={{ fontSize: 10, color: "#374151" }}>Enter to send · Shift+Enter for newline</span>
                <button
                  onClick={() => void askAI()}
                  disabled={aiLoading || !aiQuestion.trim()}
                  style={{ background: aiLoading || !aiQuestion.trim() ? "rgba(99,102,241,0.25)" : "linear-gradient(135deg, #6366f1, #8b5cf6)", border: "none", borderRadius: 7, padding: "7px 18px", color: "#fff", fontSize: 13, fontWeight: 600, cursor: aiLoading ? "default" : "pointer" }}
                >
                  {aiLoading ? "…" : "Ask →"}
                </button>
              </div>
            </div>

            {chatHistory.length === 0 && (
              <div>
                <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 7, textTransform: "uppercase", letterSpacing: 1 }}>Try asking</div>
                {[
                  "What should I study first?",
                  "What's the hardest part of pre-calc?",
                  "Give me a practice problem",
                ].map((s, i) => (
                  <button key={i} onClick={() => setAiQuestion(s)} style={{ display: "block", width: "100%", textAlign: "left", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 9, padding: "9px 13px", marginBottom: 6, color: "#9ca3af", fontSize: 12, cursor: "pointer" }}>
                    💬 {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
