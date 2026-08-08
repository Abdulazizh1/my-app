const VARIANTS = {
  primary: 'bg-brand text-white hover:bg-brand-dark active:scale-[0.98]',
  accent: 'bg-accent text-white hover:brightness-95 active:scale-[0.98]',
  outline: 'border-2 border-brand text-brand bg-transparent hover:bg-brand-tint active:scale-[0.98]',
  ghost: 'text-text hover:bg-black/5 active:scale-[0.98]',
  danger: 'bg-danger text-white hover:brightness-95 active:scale-[0.98]',
}

export default function Button({ variant = 'primary', className = '', as: As = 'button', children, ...props }) {
  return (
    <As
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 font-bold transition-transform duration-150 disabled:opacity-50 disabled:pointer-events-none h-[52px] text-[15px] ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {children}
    </As>
  )
}
