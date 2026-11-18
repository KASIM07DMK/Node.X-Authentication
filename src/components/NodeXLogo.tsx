// Node.X SVG Logo
export default function NodeXLogo({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Node.X Logo"
    >
      <defs>
        <linearGradient id="nx-grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
        <filter id="nx-glow">
          <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      {/* Hexagon background */}
      <path
        d="M24 2 L42 12 L42 36 L24 46 L6 36 L6 12 Z"
        fill="url(#nx-grad)"
        opacity="0.15"
      />
      <path
        d="M24 4 L41 13.5 L41 34.5 L24 44 L7 34.5 L7 13.5 Z"
        stroke="url(#nx-grad)"
        strokeWidth="1.5"
        fill="none"
      />

      {/* Node dots */}
      <circle cx="24" cy="12" r="3" fill="url(#nx-grad)" filter="url(#nx-glow)" />
      <circle cx="36" cy="20" r="2.5" fill="url(#nx-grad)" opacity="0.7" />
      <circle cx="36" cy="30" r="2.5" fill="url(#nx-grad)" opacity="0.7" />
      <circle cx="24" cy="38" r="2.5" fill="url(#nx-grad)" opacity="0.5" />
      <circle cx="12" cy="30" r="2.5" fill="url(#nx-grad)" opacity="0.7" />
      <circle cx="12" cy="20" r="2.5" fill="url(#nx-grad)" opacity="0.7" />

      {/* Connection lines */}
      <line x1="24" y1="12" x2="36" y2="20" stroke="url(#nx-grad)" strokeWidth="1" opacity="0.4" />
      <line x1="36" y1="20" x2="36" y2="30" stroke="url(#nx-grad)" strokeWidth="1" opacity="0.4" />
      <line x1="12" y1="20" x2="12" y2="30" stroke="url(#nx-grad)" strokeWidth="1" opacity="0.4" />

      {/* X mark */}
      <line x1="19" y1="20" x2="29" y2="30" stroke="url(#nx-grad)" strokeWidth="2.5" strokeLinecap="round" filter="url(#nx-glow)" />
      <line x1="29" y1="20" x2="19" y2="30" stroke="url(#nx-grad)" strokeWidth="2.5" strokeLinecap="round" filter="url(#nx-glow)" />
    </svg>
  );
}
