import { useState } from "react";
import { Plus, ClipboardList, Trash2, ArrowRight } from "lucide-react";
import Modal from "./Modal";
import ConfirmDialog from "./ConfirmDialog";
import EmptyState from "./EmptyState";
import { EnrollmentsAPI, extractErrorMessage } from "../api/client";
import { useToast } from "./Toast";

export default function EnrollmentsPanel({ students, courses, enrollmentDetails, refresh }) {
  const [formOpen, setFormOpen] = useState(false);
  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  function openCreate() {
    setStudentId("");
    setCourseId("");
    setError("");
    setFormOpen(true);
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    if (!studentId || !courseId) {
      setError("Choose both a student and a course");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await EnrollmentsAPI.create({ student_id: Number(studentId), course_id: Number(courseId) });
      toast.success("Enrollment recorded in the ledger");
      setFormOpen(false);
      await refresh();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await EnrollmentsAPI.remove(toDelete.id);
      toast.success("Enrollment removed from the ledger");
      setToDelete(null);
      await refresh();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  const sorted = [...enrollmentDetails].sort(
    (a, b) => new Date(b.enrolled_at) - new Date(a.enrolled_at)
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">
          {enrollmentDetails.length} record{enrollmentDetails.length === 1 ? "" : "s"} in the ledger
        </p>
        <button
          onClick={openCreate}
          disabled={students.length === 0 || courses.length === 0}
          className="inline-flex items-center gap-1.5 bg-ledger-600 text-white text-sm font-medium px-4 py-2.5 rounded-md hover:bg-ledger-700 transition-colors shadow-card disabled:opacity-50 disabled:cursor-not-allowed"
          title={students.length === 0 || courses.length === 0 ? "Add a student and a course first" : ""}
        >
          <Plus size={16} /> New enrollment
        </button>
      </div>

      <div className="rounded-card bg-card border border-line shadow-card overflow-hidden">
        {sorted.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No enrollments yet"
            message="Link a student to a course to record their first enrollment."
            action={
              students.length > 0 &&
              courses.length > 0 && (
                <button
                  onClick={openCreate}
                  className="inline-flex items-center gap-1.5 bg-ledger-600 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-ledger-700 transition-colors"
                >
                  <Plus size={15} /> New enrollment
                </button>
              )
            }
          />
        ) : (
          <ul className="divide-y divide-line/70">
            {sorted.map((e) => (
              <li key={e.id} className="px-5 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span className="text-xs font-mono-num text-gold-600 bg-gold-100 px-2 py-1 rounded shrink-0">
                    #{String(e.id).padStart(3, "0")}
                  </span>
                  <div className="flex items-center gap-2 min-w-0 text-sm">
                    <span className="text-ink font-medium truncate">{e.student.name}</span>
                    <ArrowRight size={13} className="text-muted shrink-0" />
                    <span className="text-muted truncate">{e.course.title}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-xs text-muted font-mono-num hidden sm:inline">
                    {new Date(e.enrolled_at).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                  <button
                    onClick={() => setToDelete(e)}
                    className="p-2 rounded-md text-muted hover:text-rust-600 hover:bg-rust-500/10 transition-colors"
                    aria-label="Remove enrollment"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {formOpen && (
        <Modal title="Record a new enrollment" subtitle="Link a student to a course" onClose={() => setFormOpen(false)}>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="text-xs font-medium text-muted uppercase tracking-wide">Student</label>
              <select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="mt-1.5 w-full px-3 py-2.5 text-sm rounded-md border border-line bg-card focus:outline-none focus:ring-2 focus:ring-ledger-500/40"
              >
                <option value="">Select a student…</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {s.email}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted uppercase tracking-wide">Course</label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="mt-1.5 w-full px-3 py-2.5 text-sm rounded-md border border-line bg-card focus:outline-none focus:ring-2 focus:ring-ledger-500/40"
              >
                <option value="">Select a course…</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.duration} weeks)
                  </option>
                ))}
              </select>
            </div>
            {error && <p className="text-xs text-rust-600">{error}</p>}
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="px-4 py-2 text-sm rounded-md border border-line text-ink hover:bg-paper transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-sm rounded-md bg-ledger-600 text-white hover:bg-ledger-700 transition-colors disabled:opacity-60"
              >
                {saving ? "Recording…" : "Record enrollment"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Remove this enrollment?"
          message={`${toDelete.student.name}'s enrollment in "${toDelete.course.title}" will be permanently removed.`}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
          busy={deleting}
        />
      )}
    </div>
  );
}
