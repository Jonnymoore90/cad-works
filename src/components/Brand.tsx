type BrandProps = {
  invert?: boolean
  showTagline?: boolean
}

export function Brand({ invert = false, showTagline = false }: BrandProps) {
  const primaryText = invert ? 'text-white' : 'text-gray-900'
  const secondaryText = invert ? 'text-white/70' : 'text-gray-500'

  return (
    <div className="flex items-center gap-3">
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 via-indigo-500 to-purple-600 shadow-lg shadow-indigo-900/20">
        <svg
          width="26"
          height="26"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden
        >
          <path d="M8 21L32 10L56 21V43L32 54L8 43V21Z" fill="url(#brandGradient)" />
          <path d="M32 54V33L8 21V43L32 54Z" fill="#182969" opacity="0.6" />
          <path d="M32 54V33L56 21V43L32 54Z" fill="#5220A9" opacity="0.6" />
          <path d="M18 24L44 36" stroke="url(#beam)" strokeWidth="5" strokeLinecap="round" />
          <circle cx="20.5" cy="25" r="5.5" fill="#FFFFFF" opacity="0.9" />
          <defs>
            <linearGradient id="brandGradient" x1="10" y1="12" x2="54" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#4cf2ff" />
              <stop offset="0.5" stopColor="#3d7bff" />
              <stop offset="1" stopColor="#8a2bff" />
            </linearGradient>
            <linearGradient id="beam" x1="18" y1="24" x2="44" y2="36" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#ffe585" />
              <stop offset="1" stopColor="#ff6cd7" />
            </linearGradient>
          </defs>
        </svg>
      </span>
      <div className="flex flex-col leading-tight">
        <span className={`text-xl font-black tracking-tight ${primaryText}`}>CAD Works</span>
        {showTagline && (
          <span className={`text-xs font-semibold uppercase tracking-[0.2em] ${secondaryText}`}>
            Print · Ship · Repeat
          </span>
        )}
      </div>
    </div>
  )
}
