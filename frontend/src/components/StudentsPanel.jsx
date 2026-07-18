import { useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, Users, Mail, Cake } from "lucide-react";
import Modal from "./Modal";
import ConfirmDialog from "./ConfirmDialog";
import EmptyState from "./EmptyState";
import { StudentsAPI, extractErrorMessage } from "../api/client";
import { useToast } from "./Toast";

const emptyForm = { name: "", email: "", age: "" };

export default function StudentsPanel({ students, enrollmentDetails, refresh }) {
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  const enrollmentCountByStudent = useMemo(() => {
    const map = {};
    for (const e of enrollmentDetails) {
      map[e.student.id] = (map[e.student.id] || 0) + 1;
    }
    return map;
  }, [enrollmentDetails]);

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.email.toLowerCase().includes(query.toLowerCase())
  );

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setFormOpen(true);
  }

  function openEdit(student) {
    setEditing(student);
    setForm({ name: student.name, email: student.email, age: String(student.age) });
    setErrors({});
    setFormOpen(true);
  }

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email";
    const ageNum = Number(form.age);
    if (!form.age || Number.isNaN(ageNum)) e.age = "Age is required";
    else if (ageNum < 1 || ageNum > 120) e.age = "Enter an age between 1 and 120";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);
    const payload = { name: form.name.trim(), email: form.email.trim(), age: Number(form.age) };
    try {
      if (editing) {
        await StudentsAPI.update(editing.id, payload);
        toast.success(`${payload.name}'s record was updated`);
      } else {
        await StudentsAPI.create(payload);
        toast.success(`${payload.name} was added to the roll`);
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
      await StudentsAPI.remove(toDelete.id);
      toast.success(`${toDelete.name} was removed`);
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
            placeholder="Search by name or email…"
            className="w-full pl-9 pr-3 py-2.5 text-sm rounded-md border border-line bg-card focus:outline-none focus:ring-2 focus:ring-ledger-500/40"
          />
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 bg-ledger-600 text-white text-sm font-medium px-4 py-2.5 rounded-md hover:bg-ledger-700 transition-colors shadow-card shrink-0"
        >
          <Plus size={16} /> Add student
        </button>
      </div>

      <div className="rounded-card bg-card border border-line shadow-card overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title={query ? "No matching students" : "The roll is empty"}
            message={
              query
                ? "Try a different name or email."
                : "Add your first student to begin building the roll."
            }
            action={
              !query && (
                <button
                  onClick={openCreate}
                  className="inline-flex items-center gap-1.5 bg-ledger-600 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-ledger-700 transition-colors"
                >
                  <Plus size={15} /> Add student
                </button>
              )
            }
          />
        ) : (
          <ul className="divide-y divide-line/70">
            {filtered.map((s) => (
              <li key={s.id} className="px-5 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="shrink-0 w-9 h-9 rounded-full bg-ledger-50 text-ledger-600 flex items-center justify-center font-display text-sm">
                    {s.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{s.name}</p>
                    <div className="flex items-center gap-3 text-xs text-muted mt-0.5">
                      <span className="flex items-center gap-1 truncate">
                        <Mail size={11} /> {s.email}
                      </span>
                      <span className="flex items-center gap-1 shrink-0">
                        <Cake size={11} /> {s.age}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="hidden sm:inline-block text-xs font-mono-num text-ledger-600 bg-ledger-50 px-2 py-1 rounded">
                    {enrollmentCountByStudent[s.id] || 0} course{(enrollmentCountByStudent[s.id] || 0) === 1 ? "" : "s"}
                  </span>
                  <button
                    onClick={() => openEdit(s)}
                    className="p-2 rounded-md text-muted hover:text-ledger-600 hover:bg-ledger-50 transition-colors"
                    aria-label={`Edit ${s.name}`}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => setToDelete(s)}
                    className="p-2 rounded-md text-muted hover:text-rust-600 hover:bg-rust-500/10 transition-colors"
                    aria-label={`Remove ${s.name}`}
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
        <Modal
          title={editing ? "Edit student record" : "Add a student"}
          subtitle={editing ? `Record #${editing.id}` : "New entry in the roll"}
          onClose={() => setFormOpen(false)}
        >
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="text-xs font-medium text-muted uppercase tracking-wide">Full name</label>
              <input
                autoFocus
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1.5 w-full px-3 py-2.5 text-sm rounded-md border border-line focus:outline-none focus:ring-2 focus:ring-ledger-500/40"
                placeholder="e.g. Ayesha Malik"
              />
              {errors.name && <p className="text-xs text-rust-600 mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="text-xs font-medium text-muted uppercase tracking-wide">Email</label>
              <input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1.5 w-full px-3 py-2.5 text-sm rounded-md border border-line focus:outline-none focus:ring-2 focus:ring-ledger-500/40"
                placeholder="name@example.com"
              />
              {errors.email && <p className="text-xs text-rust-600 mt-1">{errors.email}</p>}
            </div>
            <div>
              <label className="text-xs font-medium text-muted uppercase tracking-wide">Age</label>
              <input
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                inputMode="numeric"
                className="mt-1.5 w-full px-3 py-2.5 text-sm rounded-md border border-line focus:outline-none focus:ring-2 focus:ring-ledger-500/40"
                placeholder="e.g. 21"
              />
              {errors.age && <p className="text-xs text-rust-600 mt-1">{errors.age}</p>}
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
                {saving ? "Saving…" : editing ? "Save changes" : "Add student"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Remove this student?"
          message={`${toDelete.name} and all of their enrollment records will be permanently removed. This can't be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
          busy={deleting}
        />
      )}
    </div>
  );
}
