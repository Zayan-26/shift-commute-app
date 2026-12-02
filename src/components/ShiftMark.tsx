interface ShiftMarkProps {
  size?: number
  className?: string
  /** Square corners for contexts that apply their own mask. */
  square?: boolean
}

export function ShiftMark({ size = 32, className, square = false }: ShiftMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="512" height="512" rx={square ? 0 : 112} fill="#154334" />
      <path
        d="M332 164H220a40 40 0 0 0-40 40v12a40 40 0 0 0 40 40h72a40 40 0 0 1 40 40v12a40 40 0 0 1-40 40H180"
        fill="none"
        stroke="#E6F0EC"
        strokeWidth="52"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
