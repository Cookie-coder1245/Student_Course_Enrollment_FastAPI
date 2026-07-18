import { useCallback, useEffect, useState } from "react";
import { LayoutDashboard, Users, BookOpen, ClipboardList, RefreshCw, WifiOff } from "lucide-react";
import Seal from "./components/Seal";
import Dashboard from "./components/Dashboard";
import StudentsPanel from "./components/StudentsPanel";
import CoursesPanel from "./components/CoursesPanel";
import EnrollmentsPanel from "./components/EnrollmentsPanel";
import { StudentsAPI, CoursesAPI, EnrollmentsAPI, extractErrorMessage } from "./api/client";
import { ToastProvider } from "./components/Toast";

const TABS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "students", label: "Students", icon: Users },
  { id: "courses", label: "Courses", icon: BookOpen },
  { id: "enrollments", label: "Enrollments", icon: ClipboardList },
];

function AppShell() {
  const [tab, setTab] = useState("dashboard");
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [enrollmentDetails, setEnrollmentDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const [s, c, e] = await Promise.all([
        StudentsAPI.list(),
        CoursesAPI.list(),
        EnrollmentsAPI.details(),
      ]);
      setStudents(s);
      setCourses(c);
      setEnrollmentDetails(e);
      setConnectionError("");
    } catch (err) {
      setConnectionError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-card/70 backdrop-blur sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Seal size={38} />
            <div>
              <h1 className="font-display text-lg text-ink leading-tight">The Registrar's Ledger</h1>
              <p className="text-xs text-muted leading-tight">Student &amp; course enrollment records</p>
            </div>
          </div>
          <button
            onClick={refresh}
            className="p-2 rounded-md text-muted hover:text-ledger-600 hover:bg-ledger-50 transition-colors"
            aria-label="Refresh data"
            title="Refresh"
          >
            <RefreshCw size={17} />
          </button>
        </div>
        <nav className="max-w-6xl mx-auto px-5 sm:px-8 flex gap-1 -mb-px overflow-x-auto">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`ledger-tab flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-t-md border transition-colors whitespace-nowrap ${
                  active
                    ? "bg-paper border-line border-b-paper text-ledger-700"
                    : "border-transparent text-muted hover:text-ink"
                }`}
                style={active ? { marginBottom: "-1px" } : undefined}
              >
                <Icon size={15} /> {t.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-7">
        {connectionError && (
          <div className="mb-5 rounded-card border border-rust-500/40 bg-rust-500/5 px-4 py-3 flex items-start gap-3">
            <WifiOff size={18} className="text-rust-600 mt-0.5 shrink-0" />
            <div className="text-sm">
              <p className="text-ink font-medium">Couldn't reach the API</p>
              <p className="text-muted mt-0.5">{connectionError}</p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-24 text-muted text-sm gap-2">
            <RefreshCw size={16} className="animate-spin" /> Loading the ledger…
          </div>
        ) : (
          <>
            {tab === "dashboard" && (
              <Dashboard
                students={students}
                courses={courses}
                enrollmentDetails={enrollmentDetails}
                onNavigate={setTab}
              />
            )}
            {tab === "students" && (
              <StudentsPanel students={students} enrollmentDetails={enrollmentDetails} refresh={refresh} />
            )}
            {tab === "courses" && (
              <CoursesPanel courses={courses} enrollmentDetails={enrollmentDetails} refresh={refresh} />
            )}
            {tab === "enrollments" && (
              <EnrollmentsPanel
                students={students}
                courses={courses}
                enrollmentDetails={enrollmentDetails}
                refresh={refresh}
              />
            )}
          </>
        )}
      </main>

      <footer className="max-w-6xl mx-auto px-5 sm:px-8 pb-8 pt-2">
        <p className="text-xs text-muted text-center">Registrar's Ledger — a student course enrollment system</p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppShell />
    </ToastProvider>
  );
}
