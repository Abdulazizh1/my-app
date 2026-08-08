export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-white/60 px-6 py-12 text-center">
      {Icon && (
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-tint text-brand">
          <Icon size={30} strokeWidth={1.8} />
        </div>
      )}
      <p className="font-bold text-text">{title}</p>
      {description && <p className="max-w-xs text-sm text-text-soft">{description}</p>}
      {action}
    </div>
  )
}
