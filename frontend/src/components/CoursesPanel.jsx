import { useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, BookOpen, Clock, Wallet } from "lucide-react";
import Modal from "./Modal";
import ConfirmDialog from "./ConfirmDialog";
import EmptyState from "./EmptyState";
import { CoursesAPI, extractErrorMessage } from "../api/client";
import { useToast } from "./Toast";

const emptyForm = { title: "", duration: "", fee: "" };

export default function CoursesPanel({ courses, enrollmentDetails, refresh }) {
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  const enrollmentCountByCourse = useMemo(() => {
    const map = {};
    for (const e of enrollmentDetails) {
      map[e.course.id] = (map[e.course.id] || 0) + 1;
    }
    return map;
  }, [enrollmentDetails]);

  const filtered = courses.filter((c) => c.title.toLowerCase().includes(query.toLowerCase()));

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setFormOpen(true);
  }

  function openEdit(course) {
    setEditing(course);
    setForm({ title: course.title, duration: String(course.duration), fee: String(course.fee) });
    setErrors({});
    setFormOpen(true);
  }

  function validate() {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required";
    const durationNum = Number(form.duration);
    if (!form.duration || Number.isNaN(durationNum) || durationNum <= 0)
      e.duration = "Enter the number of weeks";
    const feeNum = Number(form.fee);
    if (form.fee === "" || Number.isNaN(feeNum) || feeNum < 0) e.fee = "Enter a valid fee";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      duration: Number(form.duration),
      fee: Number(form.fee),
    };
    try {
      if (editing) {
        await CoursesAPI.update(editing.id, payload);
        toast.success(`"${payload.title}" was updated`);
      } else {
        await CoursesAPI.create(payload);
        toast.success(`"${payload.title}" was added to the catalog`);
      }
      setFormOpen(false);
      await refresh();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await CoursesAPI.remove(toDelete.id);
      toast.success(`"${toDelete.title}" was removed`);
      setToDelete(null);
      await refresh();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses…"
            className="w-full pl-9 pr-3 py-2.5 text-sm rounded-md border border-line bg-card focus:outline-none focus:ring-2 focus:ring-ledger-500/40"
          />
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 bg-ledger-600 text-white text-sm font-medium px-4 py-2.5 rounded-md hover:bg-ledger-700 transition-colors shadow-card shrink-0"
        >
          <Plus size={16} /> Add course
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-card bg-card border border-line shadow-card">
          <EmptyState
            icon={BookOpen}
            title={query ? "No matching courses" : "The catalog is empty"}
            message={
              query ? "Try a different title." : "Add your first course to start building the catalog."
            }
            action={
              !query && (
                <button
                  onClick={openCreate}
                  className="inline-flex items-center gap-1.5 bg-ledger-600 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-ledger-700 transition-colors"
                >
                  <Plus size={15} /> Add course
                </button>
              )
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c) => (
            <div
              key={c.id}
              className="rounded-card bg-card border border-line shadow-card p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-base text-ink leading-snug">{c.title}</h3>
                  <span className="text-[11px] shrink-0 font-mono-num text-gold-600 bg-gold-100 px-2 py-0.5 rounded">
                    #{c.id}
                  </span>
                </div>
                <div className="flex items-center gap-4 mt-3 text-xs text-muted">
                  <span className="flex items-center gap-1">
                    <Clock size={12} /> {c.duration} weeks
                  </span>
                  <span className="flex items-center gap-1 font-mono-num">
                    <Wallet size={12} /> Rs {c.fee.toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-ledger-600 bg-ledger-50 inline-block px-2 py-1 rounded mt-3">
                  {enrollmentCountByCourse[c.id] || 0} student{(enrollmentCountByCourse[c.id] || 0) === 1 ? "" : "s"} enrolled
                </p>
              </div>
              <div className="perforated mt-4 pt-3 flex justify-end gap-1.5">
                <button
                  onClick={() => openEdit(c)}
                  className="p-2 rounded-md text-muted hover:text-ledger-600 hover:bg-ledger-50 transition-colors"
                  aria-label={`Edit ${c.title}`}
                >
                  <Pencil size={15} />
                </button>
                <button
                  onClick={() => setToDelete(c)}
                  className="p-2 rounded-md text-muted hover:text-rust-600 hover:bg-rust-500/10 transition-colors"
                  aria-label={`Remove ${c.title}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {formOpen && (
        <Modal
          title={editing ? "Edit course" : "Add a course"}
          subtitle={editing ? `Record #${editing.id}` : "New entry in the catalog"}
          onClose={() => setFormOpen(false)}
        >
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="text-xs font-medium text-muted uppercase tracking-wide">Course title</label>
              <input
                autoFocus
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1.5 w-full px-3 py-2.5 text-sm rounded-md border border-line focus:outline-none focus:ring-2 focus:ring-ledger-500/40"
                placeholder="e.g. Data Structures"
              />
              {errors.title && <p className="text-xs text-rust-600 mt-1">{errors.title}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted uppercase tracking-wide">Duration (weeks)</label>
                <input
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  inputMode="numeric"
                  className="mt-1.5 w-full px-3 py-2.5 text-sm rounded-md border border-line focus:outline-none focus:ring-2 focus:ring-ledger-500/40"
                  placeholder="16"
                />
                {errors.duration && <p className="text-xs text-rust-600 mt-1">{errors.duration}</p>}
              </div>
              <div>
                <label className="text-xs font-medium text-muted uppercase tracking-wide">Fee (Rs)</label>
                <input
                  value={form.fee}
                  onChange={(e) => setForm({ ...form, fee: e.target.value })}
                  inputMode="decimal"
                  className="mt-1.5 w-full px-3 py-2.5 text-sm rounded-md border border-line focus:outline-none focus:ring-2 focus:ring-ledger-500/40"
                  placeholder="15000"
                />
                {errors.fee && <p className="text-xs text-rust-600 mt-1">{errors.fee}</p>}
              </div>
            </div>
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
                {saving ? "Saving…" : editing ? "Save changes" : "Add course"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Remove this course?"
          message={`"${toDelete.title}" and all of its enrollment records will be permanently removed. This can't be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
          busy={deleting}
        />
      )}
    </div>
  );
}
