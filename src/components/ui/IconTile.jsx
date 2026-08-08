export default function IconTile({ icon: Icon, color = '#0B6E5F', size = 44, iconSize = 22 }) {
  return (
    <div
      className="flex items-center justify-center rounded-2xl shadow-[0_8px_16px_-6px_rgba(0,0,0,0.25)]"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(155deg, ${color}f2, ${color})`,
      }}
    >
      <Icon size={iconSize} color="white" strokeWidth={2} />
    </div>
  )
}
