export default function StatCard({ icon: Icon, label, value, accent = "ledger", hint }) {
  const accents = {
    ledger: "bg-ledger-50 text-ledger-600",
    gold: "bg-gold-100 text-gold-600",
    rust: "bg-rust-500/10 text-rust-600",
  };
  return (
    <div className="rounded-card bg-card border border-line shadow-card p-5 flex items-start justify-between">
      <div>
        <p className="text-xs uppercase tracking-[0.14em] text-muted font-medium">{label}</p>
        <p className="font-display text-3xl text-ink mt-2 font-mono-num">{value}</p>
        {hint && <p className="text-xs text-muted mt-1.5">{hint}</p>}
      </div>
      <div className={`rounded-full p-2.5 ${accents[accent]}`}>
        <Icon size={19} strokeWidth={1.8} />
      </div>
    </div>
  );
}
