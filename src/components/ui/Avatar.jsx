export default function Avatar({ name, color = '#0B6E5F', size = 48, className = '' }) {
  const initials = (name || '').trim().split(' ').slice(0, 2).map((p) => p[0]).join('')
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full font-extrabold text-white ${className}`}
      style={{ width: size, height: size, background: color, fontSize: size * 0.36 }}
    >
      {initials}
    </div>
  )
}
