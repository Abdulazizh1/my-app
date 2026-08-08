export default function Card({ className = '', children, ...props }) {
  return (
    <div className={`rounded-2xl bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.06)] ${className}`} {...props}>
      {children}
    </div>
  )
}
