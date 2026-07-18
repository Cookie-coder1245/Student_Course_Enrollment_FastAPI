import { Users, BookOpen, ClipboardList, Wallet, ArrowRight } from "lucide-react";
import StatCard from "./StatCard";
import EmptyState from "./EmptyState";

export default function Dashboard({ students, courses, enrollmentDetails, onNavigate }) {
  const totalFees = courses.reduce((sum, c) => sum + (c.fee || 0), 0);
  const recent = [...enrollmentDetails].sort((a, b) => new Date(b.enrolled_at) - new Date(a.enrolled_at)).slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Students on roll" value={students.length} accent="ledger" />
        <StatCard icon={BookOpen} label="Courses offered" value={courses.length} accent="gold" />
        <StatCard icon={ClipboardList} label="Active enrollments" value={enrollmentDetails.length} accent="ledger" />
        <StatCard
          icon={Wallet}
          label="Combined course fees"
          value={`Rs ${totalFees.toLocaleString()}`}
          accent="gold"
        />
      </div>

      <div className="rounded-card bg-card border border-line shadow-card overflow-hidden">
        <div className="ledger-tab bg-ledger-600 px-6 py-3.5 flex items-center justify-between">
          <h2 className="font-display text-white text-base tracking-wide">Recent enrollment activity</h2>
          <button
            onClick={() => onNavigate("enrollments")}
            className="text-ledger-100 hover:text-white text-xs flex items-center gap-1 transition-colors"
          >
            View ledger <ArrowRight size={13} />
          </button>
        </div>

        {recent.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No enrollments recorded yet"
            message="Once students are enrolled into courses, the most recent activity will appear here."
          />
        ) : (
          <ul className="divide-y divide-line/70">
            {recent.map((e) => (
              <li key={e.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm text-ink font-medium truncate">{e.student.name}</p>
                  <p className="text-xs text-muted truncate">enrolled in {e.course.title}</p>
                </div>
                <span className="text-xs text-muted font-mono-num shrink-0">
                  {new Date(e.enrolled_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
