export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="rounded-full bg-ledger-50 p-4 text-ledger-500 mb-4">
        <Icon size={26} strokeWidth={1.75} />
      </div>
      <h3 className="font-display text-lg text-ink">{title}</h3>
      <p className="text-sm text-muted mt-1.5 max-w-sm">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
