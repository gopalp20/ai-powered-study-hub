import { useCallback, useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;

const Icon = ({ name, size = 20, className = "" }) => {
  const paths = {
    book: (
      <>
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
      </>
    ),
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    note: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6M8 13h8M8 17h6" />
      </>
    ),
    sparkles: (
      <>
        <path d="m12 3-1.7 5.3L5 10l5.3 1.7L12 17l1.7-5.3L19 10l-5.3-1.7L12 3Z" />
        <path d="m19 16-.8 2.2L16 19l2.2.8L19 22l.8-2.2L22 19l-2.2-.8L19 16Z" />
        <path d="m5 3-.6 1.4L3 5l1.4.6L5 7l.6-1.4L7 5l-1.4-.6L5 3Z" />
      </>
    ),
    plus: (
      <>
        <path d="M12 5v14M5 12h14" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    close: (
      <>
        <path d="m18 6-12 12M6 6l12 12" />
      </>
    ),
    menu: (
      <>
        <path d="M4 6h16M4 12h16M4 18h16" />
      </>
    ),
    logout: (
      <>
        <path d="M10 17l5-5-5-5M15 12H3" />
        <path d="M21 19V5a2 2 0 0 0-2-2h-5" />
      </>
    ),
    send: <path d="m22 2-7 20-4-9-9-4Z M22 2 11 13" />,
    edit: (
      <>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
      </>
    ),
    trash: (
      <>
        <path d="M3 6h18M8 6V4h8v2m-7 0 1 15h4l1-15" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 11h18" />
      </>
    ),
    sun: <circle cx="12" cy="12" r="4" />,
    moon: <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3 6.6 6.6 0 0 0 21 12.8Z" />,
  };
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
};

async function request(path, { token, method = "GET", body } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401 && token) {
    window.dispatchEvent(new Event("studyhub:session-expired"));
  }
  if (!response.ok)
    throw new Error(data.message || "Something went wrong. Please try again.");
  return data;
}

const fieldClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-600 focus:border-violet-500 focus:ring-4 focus:ring-violet-100";
const emptySubject = {
  name: "",
  code: "",
  semester: "1",
  credits: "0",
  color: "#7C3AED",
  description: "",
};

function ThemeToggle({ dark, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="theme-toggle"
      aria-label={`Switch to ${dark ? "light" : "dark"} mode`}
      title={`Switch to ${dark ? "light" : "dark"} mode`}
    >
      <Icon name={dark ? "sun" : "moon"} size={18} />
      <span>{dark ? "Light" : "Dark"}</span>
    </button>
  );
}

function AuthScreen({ onLogin, dark, onToggleTheme }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    college: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await request(
        `/auth/${mode === "login" ? "login" : "register"}`,
        { method: "POST", body: form },
      );
      onLogin(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <main className={`relative min-h-screen bg-[#f7f8ff] px-5 py-8 text-slate-900 md:grid md:place-items-center ${dark ? "dark" : ""}`}>
      <div className="absolute right-5 top-5 z-10"><ThemeToggle dark={dark} onToggle={onToggleTheme} /></div>
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/70 bg-white shadow-2xl shadow-indigo-200/50 md:grid-cols-[1.05fr_.95fr]">
        <section className="relative overflow-hidden bg-[#17213a] p-8 text-white md:p-12">
          <div className="absolute -left-16 top-32 h-52 w-52 rounded-full bg-sky-500/30 blur-3xl" />
          <div className="absolute -right-16 bottom-10 h-60 w-60 rounded-full bg-violet-500/40 blur-3xl" />
          <div className="relative">
            <Brand light />
            <div className="mt-20 max-w-sm md:mt-28">
              <div className="mb-5 inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs text-violet-200">
                Your study space, elevated
              </div>
              <h1 className="text-4xl font-semibold leading-tight tracking-tight">
                Turn your notes into{" "}
                <span className="text-violet-300">real progress.</span>
              </h1>
              <p className="mt-5 leading-7 text-slate-300">
                Organize subjects, keep focused notes, and learn faster with
                your personal AI study companion.
              </p>
            </div>
            <div className="mt-16 flex gap-3 text-sm text-slate-300">
              <span className="rounded-xl bg-white/10 px-3 py-2">
                ✦ AI summaries
              </span>
              <span className="rounded-xl bg-white/10 px-3 py-2">
                ✦ Smart quizzes
              </span>
            </div>
          </div>
        </section>
        <section className="p-7 sm:p-12">
          <p className="text-sm font-medium text-violet-600">
            WELCOME TO STUDYHUB
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="mt-2 text-sm text-slate-700">
            {mode === "login"
              ? "Continue your learning journey."
              : "Start building your better study routine."}
          </p>
          <form className="mt-8 space-y-4" onSubmit={submit}>
            {mode === "register" && (
              <>
                <input
                  className={fieldClass}
                  placeholder="Full name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                <input
                  className={fieldClass}
                  placeholder="College (optional)"
                  value={form.college}
                  onChange={(e) =>
                    setForm({ ...form, college: e.target.value })
                  }
                />
              </>
            )}
            <input
              required
              type="email"
              className={fieldClass}
              placeholder="Email address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <input
              required
              type="password"
              minLength="6"
              className={fieldClass}
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            {error && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">
                {error}
              </p>
            )}
            <button
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:opacity-60"
            >
              {loading
                ? "Please wait…"
                : mode === "login"
                  ? "Sign in to StudyHub"
                  : "Create account"}{" "}
              <Icon name="arrow" size={17} />
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-700">
            {mode === "login" ? "New here?" : "Already have an account?"}{" "}
            <button
              className="font-semibold text-violet-600"
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setError("");
              }}
            >
              {mode === "login" ? "Create account" : "Sign in"}
            </button>
          </p>
        </section>
      </div>
    </main>
  );
}

function Brand({ light = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-9 w-9 place-items-center rounded-xl bg-violet-600 text-white shadow-lg shadow-violet-600/30">
        <Icon name="sparkles" size={19} />
      </div>
      <span
        className={`text-lg font-bold tracking-tight ${light ? "text-white" : "text-slate-900"}`}
      >
        Study<span className="text-indigo-500">Hub</span>
      </span>
    </div>
  );
}

function App() {
  const [dark, setDark] = useState(() => localStorage.getItem("studyhub-theme") === "dark");
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("studyhub-session"));
    } catch {
      return null;
    }
  });
  const [view, setView] = useState("dashboard"),
    [subjects, setSubjects] = useState([]),
    [dashboard, setDashboard] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [menuOpen, setMenuOpen] = useState(false);
  const [subjectModal, setSubjectModal] = useState(false),
    [editingSubject, setEditingSubject] = useState(null),
    [noteModal, setNoteModal] = useState(false),
    [selectedSubject, setSelectedSubject] = useState(null),
    [notes, setNotes] = useState([]),
    [toast, setToast] = useState("");
  useEffect(() => {
    localStorage.setItem("studyhub-theme", dark ? "dark" : "light");
  }, [dark]);
  useEffect(() => {
    const endExpiredSession = () => {
      localStorage.removeItem("studyhub-session");
      setSession(null);
    };

    window.addEventListener("studyhub:session-expired", endExpiredSession);
    return () =>
      window.removeEventListener("studyhub:session-expired", endExpiredSession);
  }, []);
  const token = session?.token;
  const user = session?.user;
  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const [subjectData, dashboardData] = await Promise.all([
        request("/subjects", { token }),
        request("/dashboard", { token }),
      ]);
      setSubjects(subjectData.subjects || []);
      setDashboard(dashboardData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);
  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);
  const notify = (message) => {
    setToast(message);
    setTimeout(() => setToast(""), 3000);
  };
  const openSubject = async (subject) => {
    setSelectedSubject(subject);
    setView("notes");
    setLoading(true);
    try {
      setNotes(await request(`/notes/subject/${subject._id}`, { token }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  const saveSubject = async (payload) => {
    const isEdit = Boolean(editingSubject);
    const data = await request(
      isEdit ? `/subjects/${editingSubject._id}` : "/subjects",
      { token, method: isEdit ? "PUT" : "POST", body: payload },
    );
    setSubjectModal(false);
    notify(isEdit ? "Subject updated" : "Subject created");
    await loadData();
    if (isEdit && selectedSubject?._id === editingSubject._id)
      setSelectedSubject(data.subject);
  };
  const saveNote = async (payload, id) => {
    await request(id ? `/notes/${id}` : "/notes", {
      token,
      method: id ? "PUT" : "POST",
      body: payload,
    });
    setNoteModal(false);
    notify(id ? "Note updated" : "Note saved");
    await Promise.all([openSubject(selectedSubject), loadData()]);
  };
  const logout = () => {
    localStorage.removeItem("studyhub-session");
    setSession(null);
  };
  if (!session)
    return (
      <AuthScreen
        dark={dark}
        onToggleTheme={() => setDark((current) => !current)}
        onLogin={(data) => {
          localStorage.setItem("studyhub-session", JSON.stringify(data));
          setSession(data);
        }}
      />
    );
  const navigation = [
    { id: "dashboard", label: "Dashboard", icon: "grid" },
    { id: "subjects", label: "My Subjects", icon: "book" },
    { id: "ai", label: "AI Study Room", icon: "sparkles" },
  ];
  return (
    <div className={`min-h-screen bg-[#f7f8ff] text-slate-900 ${dark ? "dark" : ""}`}>
      <aside className="app-sidebar fixed inset-y-0 z-30 hidden w-64 flex-col border-r border-slate-200/80 bg-white/95 p-6 backdrop-blur lg:flex">
        <Brand />
        <nav className="mt-12 space-y-2">
          {navigation.map((item) => (
            <NavItem
              key={item.id}
              {...item}
              active={
                view === item.id || (item.id === "subjects" && view === "notes")
              }
              onClick={() => {
                setView(item.id);
                setMenuOpen(false);
              }}
            />
          ))}
        </nav>
        <div className="mt-auto rounded-2xl bg-violet-50 p-4">
          <Icon name="sparkles" className="text-violet-600" />
          <p className="mt-3 text-sm font-semibold">Study smarter</p>
          <p className="mt-1 text-xs leading-5 text-slate-700">
            Create AI summaries, flashcards and quizzes from your notes.
          </p>
          <button
            onClick={() => setView("ai")}
            className="mt-3 text-xs font-semibold text-violet-600"
          >
            Open AI Study Room →
          </button>
        </div>
        <button
          onClick={logout}
          className="mt-5 flex items-center gap-3 text-sm text-slate-700 hover:text-rose-600"
        >
          <Icon name="logout" size={18} /> Sign out
        </button>
      </aside>
      <header className="app-header sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white/85 px-5 backdrop-blur lg:ml-64 lg:px-10">
        <button className="lg:hidden" onClick={() => setMenuOpen(!menuOpen)}>
          <Icon name="menu" />
        </button>
        <div className="hidden lg:block">
          <p className="text-xs font-medium uppercase tracking-[.18em] text-slate-600">
            {view === "notes" ? selectedSubject?.name : view}
          </p>
          <h1 className="text-xl font-semibold tracking-tight">
            {view === "dashboard"
              ? `Good ${new Date().getHours() < 12 ? "morning" : "afternoon"}, ${user?.name?.split(" ")[0] || "Learner"}!`
              : view === "notes"
                ? "Your notes"
                : view === "subjects"
                  ? "Your subjects"
                  : "AI Study Room"}
          </h1>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <ThemeToggle dark={dark} onToggle={() => setDark((current) => !current)} />
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold">{user?.name}</p>
            <p className="text-xs text-slate-600">
              {user?.college || "Student"}
            </p>
          </div>
          <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 font-semibold text-white shadow-md shadow-violet-200">
            {user?.name?.[0]?.toUpperCase() || "S"}
          </div>
        </div>
      </header>
      {menuOpen && (
        <div className="fixed inset-x-0 top-20 z-20 border-b bg-white p-4 shadow-lg lg:hidden">
          {navigation.map((item) => (
            <NavItem
              key={item.id}
              {...item}
              active={view === item.id}
              onClick={() => {
                setView(item.id);
                setMenuOpen(false);
              }}
            />
          ))}
          <button
            onClick={logout}
            className="mt-3 flex items-center gap-2 text-sm text-rose-600"
          >
            <Icon name="logout" size={17} /> Sign out
          </button>
        </div>
      )}
      <main className="app-content p-5 lg:ml-64 lg:p-10">
        {error && (
          <div className="mb-5 flex items-center justify-between rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <span>{error}</span>
            <button onClick={() => setError("")}>
              <Icon name="close" size={17} />
            </button>
          </div>
        )}
        {loading ? (
          <Loading />
        ) : view === "dashboard" ? (
          <Dashboard
            dashboard={dashboard}
            subjects={subjects}
            onAdd={() => {
              setEditingSubject(null);
              setSubjectModal(true);
            }}
            onOpen={openSubject}
            onViewSubjects={() => setView("subjects")}
          />
        ) : view === "subjects" ? (
          <Subjects
            subjects={subjects}
            onAdd={() => {
              setEditingSubject(null);
              setSubjectModal(true);
            }}
            onOpen={openSubject}
            onEdit={(s) => {
              setEditingSubject(s);
              setSubjectModal(true);
            }}
            onDelete={async (s) => {
              if (confirm(`Delete ${s.name}?`)) {
                try {
                  await request(`/subjects/${s._id}`, {
                    token,
                    method: "DELETE",
                  });
                  notify("Subject deleted");
                  loadData();
                } catch (e) {
                  setError(e.message);
                }
              }
            }}
          />
        ) : view === "notes" ? (
          <Notes
            subject={selectedSubject}
            notes={notes}
            onBack={() => setView("subjects")}
            onAdd={() => setNoteModal({})}
            onEdit={(note) => setNoteModal(note)}
            onDelete={async (id) => {
              if (confirm("Delete this note?")) {
                try {
                  await request(`/notes/${id}`, { token, method: "DELETE" });
                  notify("Note deleted");
                  await Promise.all([openSubject(selectedSubject), loadData()]);
                } catch (e) {
                  setError(e.message);
                }
              }
            }}
          />
        ) : (
          <AiRoom subjects={subjects} token={token} notify={notify} />
        )}
      </main>
      {subjectModal && (
        <SubjectModal
          subject={editingSubject}
          onClose={() => setSubjectModal(false)}
          onSave={saveSubject}
        />
      )}{" "}
      {noteModal && (
        <NoteModal
          note={noteModal}
          subject={selectedSubject}
          onClose={() => setNoteModal(false)}
          onSave={saveNote}
        />
      )}{" "}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}

const NavItem = ({ label, icon, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition ${active ? "bg-violet-600 text-white shadow-md shadow-violet-200" : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"}`}
  >
    <Icon name={icon} size={18} />
    {label}
  </button>
);
const Loading = () => (
  <div className="grid min-h-[55vh] place-items-center">
    <div className="h-9 w-9 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
  </div>
);
function Dashboard({ dashboard, subjects, onAdd, onOpen, onViewSubjects }) {
  const stats = dashboard?.statistics || {};
  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-700">
            Here’s your learning overview for today.
          </p>
        </div>
        <button
          onClick={onAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 hover:bg-violet-700"
        >
          <Icon name="plus" size={17} /> Add subject
        </button>
      </div>
      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <Stat
          label="Total subjects"
          value={stats.totalSubjects || 0}
          icon="book"
          tint="violet"
        />
        <Stat
          label="Saved notes"
          value={stats.totalNotes || 0}
          icon="note"
          tint="sky"
        />
        <Stat
          label="This semester"
          value={`${subjects.filter((s) => !s.isArchived).length} active`}
          icon="calendar"
          tint="amber"
        />
      </section>
      <section className="mt-9 grid gap-7 xl:grid-cols-[1.45fr_.85fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Your subjects</h2>
              <p className="mt-1 text-sm text-slate-700">
                Pick up where you left off.
              </p>
            </div>
            <button
              onClick={onViewSubjects}
              className="text-sm font-semibold text-violet-600"
            >
              View all
            </button>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {subjects.slice(0, 4).map((s) => (
              <button
                key={s._id}
                onClick={() => onOpen(s)}
                className="group rounded-xl border border-slate-100 p-4 text-left transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md"
              >
                <div
                  className="h-1.5 w-10 rounded-full"
                  style={{ background: s.color }}
                />
                <p className="mt-4 font-semibold">{s.name}</p>
                <p className="mt-1 text-xs text-slate-700">
                  {s.code} · Semester {s.semester}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-violet-600">
                  Open notes <Icon name="arrow" size={14} />
                </span>
              </button>
            ))}
            {!subjects.length && (
              <Empty text="No subjects yet. Add your first subject to begin." />
            )}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-semibold">Recent notes</h2>
          <p className="mt-1 text-sm text-slate-700">
            Your latest study material.
          </p>
          <div className="mt-5 space-y-3">
            {dashboard?.recentNotes?.length ? (
              dashboard.recentNotes.map((n) => (
                <div key={n._id} className="rounded-xl bg-slate-50 p-3.5">
                  <p className="text-sm font-semibold">{n.title}</p>
                  <p className="mt-1 text-xs text-slate-700">
                    {n.subject?.name || "Subject"} ·{" "}
                    {new Date(n.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            ) : (
              <Empty text="Your recent notes will appear here." />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
const Stat = ({ label, value, icon, tint }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5">
    <div
      className={`grid h-10 w-10 place-items-center rounded-xl ${tint === "violet" ? "bg-violet-100 text-violet-600" : tint === "sky" ? "bg-sky-100 text-sky-600" : "bg-amber-100 text-amber-600"}`}
    >
      <Icon name={icon} size={19} />
    </div>
    <p className="mt-5 text-2xl font-bold tracking-tight">{value}</p>
    <p className="mt-1 text-sm text-slate-700">{label}</p>
  </div>
);
const Empty = ({ text }) => (
  <p className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-sm leading-6 text-slate-700">
    {text}
  </p>
);
function Subjects({ subjects, onAdd, onOpen, onEdit, onDelete }) {
  const [search, setSearch] = useState("");
  const filtered = subjects.filter((s) =>
    `${s.name} ${s.code}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-slate-700">
          Keep every course and its notes in one calm workspace.
        </p>
        <button
          onClick={onAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white"
        >
          <Icon name="plus" size={17} /> New subject
        </button>
      </div>
      <div className="relative mt-7 max-w-sm">
        <Icon
          name="search"
          className="absolute left-3.5 top-3 text-slate-600"
          size={18}
        />
        <input
          className={`${fieldClass} pl-10`}
          placeholder="Search subjects"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((s) => (
          <article
            key={s._id}
            className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/60"
          >
            <div className="flex justify-between">
              <div
                className="grid h-11 w-11 place-items-center rounded-xl text-white"
                style={{ background: s.color }}
              >
                <Icon name="book" size={20} />
              </div>
              <div className="flex opacity-0 transition group-hover:opacity-100">
                <button
                  onClick={() => onEdit(s)}
                  className="p-2 text-slate-600 hover:text-violet-600"
                >
                  <Icon name="edit" size={17} />
                </button>
                <button
                  onClick={() => onDelete(s)}
                  className="p-2 text-slate-600 hover:text-rose-600"
                >
                  <Icon name="trash" size={17} />
                </button>
              </div>
            </div>
            <h2 className="mt-6 font-semibold">{s.name}</h2>
            <p className="mt-1 text-sm text-slate-700">
              {s.code} · Semester {s.semester}
            </p>
            {s.description && (
              <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-700">
                {s.description}
              </p>
            )}
            <button
              onClick={() => onOpen(s)}
              className="mt-6 flex w-full items-center justify-between rounded-xl bg-slate-50 px-3.5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-violet-50 hover:text-violet-700"
            >
              View notes <Icon name="chevron" size={17} />
            </button>
          </article>
        ))}
        {!filtered.length && (
          <div className="sm:col-span-2 xl:col-span-3">
            <Empty text="No subjects found. Create one to get started." />
          </div>
        )}
      </div>
    </div>
  );
}
function Notes({ subject, notes, onBack, onAdd, onEdit, onDelete }) {
  return (
    <div className="mx-auto max-w-5xl">
      <button
        onClick={onBack}
        className="mb-5 text-sm font-semibold text-violet-600"
      >
        ← Back to subjects
      </button>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#17213a] p-6 text-white shadow-lg shadow-slate-300/40">
        <div>
          <div
            className="mb-3 h-1.5 w-10 rounded-full"
            style={{ background: subject?.color }}
          />
          <h2 className="text-xl font-semibold">{subject?.name}</h2>
          <p className="mt-1 text-sm text-slate-300">
            {subject?.code} · Semester {subject?.semester}
          </p>
        </div>
        <button
          onClick={onAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-900"
        >
          <Icon name="plus" size={17} /> Add note
        </button>
      </div>
      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        {notes.map((n) => (
          <article
            key={n._id}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="flex justify-between gap-3">
              <div className="min-w-0">
                <h2 className="truncate font-semibold">{n.title}</h2>
                <p className="mt-1 text-xs text-slate-600">
                  Updated {new Date(n.updatedAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex shrink-0">
                <button
                  onClick={() => onEdit(n)}
                  className="p-1.5 text-slate-600 hover:text-violet-600"
                >
                  <Icon name="edit" size={16} />
                </button>
                <button
                  onClick={() => onDelete(n._id)}
                  className="p-1.5 text-slate-600 hover:text-rose-600"
                >
                  <Icon name="trash" size={16} />
                </button>
              </div>
            </div>
            <p className="mt-4 line-clamp-5 whitespace-pre-wrap text-sm leading-6 text-slate-700">
              {n.content}
            </p>
          </article>
        ))}
        {!notes.length && (
          <div className="sm:col-span-2">
            <Empty text="No notes yet. Add your first note for this subject." />
          </div>
        )}
      </div>
    </div>
  );
}

function StudyText({ text }) {
  return (
    <div className="space-y-3 text-sm leading-7 text-slate-700">
      {String(text)
        .split("\n")
        .filter((line) => line.trim())
        .map((line, index) => {
          const value = line.replace(/^#{1,6}\s*/, "").replace(/\*\*(.*?)\*\*/g, "$1");
          if (/^#{1,6}\s/.test(line))
            return <h4 key={index} className="pt-2 text-base font-semibold text-slate-900">{value}</h4>;
          if (/^(?:[-*•]|\d+\.)\s+/.test(line))
            return <p key={index} className="flex gap-2"><span className="text-violet-600">•</span><span>{value.replace(/^(?:[-*•]|\d+\.)\s+/, "")}</span></p>;
          return <p key={index}>{value}</p>;
        })}
    </div>
  );
}

function QuizResult({ quiz }) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const question = quiz[current];
  const selected = answers[current];
  if (!question) return null;
  const isAnswered = selected !== undefined;
  return (
    <div>
      <div className="mb-5 flex items-center justify-between text-xs font-semibold text-slate-600">
        <span>QUESTION {current + 1} OF {quiz.length}</span>
        <span className="rounded-full bg-violet-100 px-3 py-1 text-violet-700">{Object.keys(answers).length} answered</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-violet-600 transition-all" style={{ width: `${((current + 1) / quiz.length) * 100}%` }} /></div>
      <h4 className="mt-6 text-lg font-semibold leading-7 text-slate-900">{question.question}</h4>
      <div className="mt-5 grid gap-3">
        {question.options?.map((option, index) => {
          const correct = option === question.answer;
          const picked = option === selected;
          const colour = isAnswered
            ? correct ? "border-emerald-400 bg-emerald-50 text-emerald-800" : picked ? "border-rose-300 bg-rose-50 text-rose-800" : "border-slate-200 text-slate-500"
            : "border-slate-200 bg-white text-slate-700 hover:border-violet-300 hover:bg-violet-50";
          return <button key={`${option}-${index}`} disabled={isAnswered} onClick={() => setAnswers({ ...answers, [current]: option })} className={`flex items-center gap-3 rounded-xl border p-4 text-left text-sm font-medium transition disabled:cursor-default ${colour}`}>
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">{String.fromCharCode(65 + index)}</span>{option}
          </button>;
        })}
      </div>
      {isAnswered && <p className={`mt-4 text-sm font-medium ${selected === question.answer ? "text-emerald-700" : "text-rose-700"}`}>{selected === question.answer ? "Correct — nice work!" : `Correct answer: ${question.answer}`}</p>}
      <div className="mt-6 flex justify-between gap-3">
        <button disabled={current === 0} onClick={() => setCurrent(current - 1)} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 disabled:opacity-40">Previous</button>
        <button onClick={() => setCurrent(current === quiz.length - 1 ? 0 : current + 1)} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white">{current === quiz.length - 1 ? "Start again" : "Next question"}</button>
      </div>
    </div>
  );
}

function FlashcardsResult({ cards }) {
  const [current, setCurrent] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const card = cards[current];
  if (!card) return null;
  const move = (direction) => {
    setCurrent((current + direction + cards.length) % cards.length);
    setShowAnswer(false);
  };
  return (
    <div>
      <div className="mb-5 flex items-center justify-between text-xs font-semibold text-slate-600"><span>FLASHCARD {current + 1} OF {cards.length}</span><span>Tap to reveal the answer</span></div>
      <button onClick={() => setShowAnswer(!showAnswer)} className="min-h-56 w-full rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 p-7 text-left text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5">
        <span className="text-xs font-bold tracking-widest text-violet-200">{showAnswer ? "ANSWER" : "QUESTION"}</span>
        <p className="mt-5 text-xl font-semibold leading-8">{showAnswer ? card.answer : card.question}</p>
        <span className="mt-8 block text-sm text-violet-100">{showAnswer ? "Tap to see the question" : "Tap card to reveal answer"}</span>
      </button>
      <div className="mt-5 flex justify-between"><button onClick={() => move(-1)} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600">Previous</button><button onClick={() => move(1)} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Next card</button></div>
    </div>
  );
}

function AiRoom({ subjects, token, notify }) {
  const [subjectId, setSubjectId] = useState(""),
    [tool, setTool] = useState("summary"),
    [result, setResult] = useState(null),
    [message, setMessage] = useState(""),
    [loading, setLoading] = useState(false),
    [error, setError] = useState("");
  const run = async () => {
    setError("");
    setLoading(true);
    try {
      if (tool === "chat") {
        const d = await request("/ai/chat", {
          token,
          method: "POST",
          body: { message },
        });
        setResult({ type: "chat", content: d.reply });
      } else {
        if (!subjectId) throw new Error("Choose a subject first.");
        const d = await request(`/ai/subjects/${subjectId}/${tool}`, {
          token,
          method: "POST",
        });
        setResult({ type: tool, content: d[tool] || d.summary });
      }
      notify("AI result is ready");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  const labels = {
    summary: [
      "Create summary",
      "Turn all subject notes into a clear study guide.",
    ],
    quiz: [
      "Generate quiz",
      "Test yourself with ten questions from your notes.",
    ],
    flashcards: [
      "Make flashcards",
      "Create quick question and answer revision cards.",
    ],
    chat: ["Ask AI", "Get help with any topic or study question."],
  };
  return (
    <div className="mx-auto max-w-5xl">
      <div className="rounded-[1.75rem] bg-gradient-to-br from-violet-700 via-violet-600 to-fuchsia-600 p-7 text-white md:p-9">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-white/15">
            <Icon name="sparkles" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Your AI Study Room</h2>
            <p className="mt-1 text-sm text-violet-100">
              Transform the notes you already have into active learning.
            </p>
          </div>
        </div>
        <div className="mt-7 grid gap-2 sm:grid-cols-4">
          {Object.entries(labels).map(([key, [label]]) => (
            <button
              key={key}
              onClick={() => {
                setTool(key);
                setResult(null);
                setError("");
              }}
              className={`rounded-xl px-3 py-3 text-sm font-semibold transition ${tool === key ? "bg-white text-violet-700 shadow" : "bg-white/10 text-white hover:bg-white/20"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="max-w-xl">
          <h3 className="text-lg font-semibold">{labels[tool][0]}</h3>
          <p className="mt-1 text-sm text-slate-700">{labels[tool][1]}</p>
        </div>
        {tool === "chat" ? (
          <textarea
            className={`${fieldClass} mt-5 min-h-28`}
            placeholder="Ask something like: Explain the difference between a stack and a queue"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        ) : (
          <select
            className={`${fieldClass} mt-5 max-w-md`}
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
          >
            <option value="">Select a subject</option>
            {subjects.map((s) => (
              <option value={s._id} key={s._id}>
                {s.name} ({s.code})
              </option>
            ))}
          </select>
        )}
        {error && (
          <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">
            {error}
          </p>
        )}
        <button
          disabled={loading}
          onClick={run}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {loading ? "Creating…" : labels[tool][0]}{" "}
          <Icon name="sparkles" size={16} />
        </button>
        {result && (
          <div className="mt-7 rounded-xl border border-violet-100 bg-violet-50/50 p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-violet-700">
              <Icon name="sparkles" size={16} /> Your study material
            </div>
            {result.type === "quiz" ? <QuizResult quiz={result.content} /> : result.type === "flashcards" ? <FlashcardsResult cards={result.content} /> : <StudyText text={result.content} />}
          </div>
        )}
      </section>
    </div>
  );
}

function SubjectModal({ subject, onClose, onSave }) {
  const [form, setForm] = useState(
      subject
        ? {
            ...subject,
            semester: String(subject.semester),
            credits: String(subject.credits),
          }
        : emptySubject,
    ),
    [error, setError] = useState(""),
    [saving, setSaving] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave({
        ...form,
        semester: Number(form.semester),
        credits: Number(form.credits),
      });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };
  return (
    <Modal
      title={subject ? "Edit subject" : "Add new subject"}
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            required
            className={fieldClass}
            placeholder="Subject name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            required
            className={fieldClass}
            placeholder="Subject code"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
          />
          <select
            className={fieldClass}
            value={form.semester}
            onChange={(e) => setForm({ ...form, semester: e.target.value })}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((x) => (
              <option key={x} value={x}>
                Semester {x}
              </option>
            ))}
          </select>
          <input
            className={fieldClass}
            type="number"
            min="0"
            placeholder="Credits"
            value={form.credits}
            onChange={(e) => setForm({ ...form, credits: e.target.value })}
          />
        </div>
        <div className="flex items-center gap-3">
          <input
            type="color"
            className="h-11 w-12 cursor-pointer rounded-lg border border-slate-200 p-1"
            value={form.color}
            onChange={(e) => setForm({ ...form, color: e.target.value })}
          />
          <span className="text-sm text-slate-700">Subject color</span>
        </div>
        <textarea
          className={`${fieldClass} min-h-24`}
          placeholder="A short description (optional)"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <ModalActions
          onClose={onClose}
          saving={saving}
          label={subject ? "Save changes" : "Create subject"}
        />
      </form>
    </Modal>
  );
}
function NoteModal({ note, subject, onClose, onSave }) {
  const [form, setForm] = useState({
      title: note?.title || "",
      content: note?.content || "",
    }),
    [error, setError] = useState(""),
    [saving, setSaving] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({ ...form, subject: subject._id }, note?._id);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };
  return (
    <Modal title={note ? "Edit note" : "Add a note"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <p className="rounded-lg bg-violet-50 px-3 py-2 text-sm text-violet-700">
          Adding to <strong>{subject.name}</strong>
        </p>
        <input
          required
          className={fieldClass}
          placeholder="Note title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <textarea
          required
          className={`${fieldClass} min-h-52`}
          placeholder="Write your study notes here…"
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
        />
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <ModalActions
          onClose={onClose}
          saving={saving}
          label={note ? "Save changes" : "Save note"}
        />
      </form>
    </Modal>
  );
}
const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/40 p-4 backdrop-blur-sm">
    <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold">{title}</h2>
        <button
          onClick={onClose}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
        >
          <Icon name="close" size={19} />
        </button>
      </div>
      {children}
    </div>
  </div>
);
const ModalActions = ({ onClose, saving, label }) => (
  <div className="flex justify-end gap-3 pt-2">
    <button
      type="button"
      onClick={onClose}
      className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700"
    >
      Cancel
    </button>
    <button
      disabled={saving}
      className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
    >
      {saving ? "Saving…" : label}
    </button>
  </div>
);

export default App;
