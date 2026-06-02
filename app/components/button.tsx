import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'icon'

const base = 'font-medium transition-all duration-200 ease-out active:scale-[0.98]'

const variants: Record<Variant, string> = {
  primary:
    'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30',
  secondary:
    'bg-white border-2 border-blue-600 text-blue-600 hover:bg-blue-50 hover:border-blue-700 hover:text-blue-700 hover:shadow-lg hover:shadow-blue-400/20',
  ghost:
    'text-gray-600 hover:text-gray-900 hover:shadow-sm hover:shadow-blue-400/10',
  icon:
    'w-10 h-10 rounded-full flex items-center justify-center bg-white ring-1 ring-gray-200 text-gray-600 hover:bg-blue-50 hover:ring-blue-300 hover:shadow-md hover:shadow-blue-400/20',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

export default function Button({ variant = 'primary', className = '', children, ...props }: ButtonProps) {
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  )
}
