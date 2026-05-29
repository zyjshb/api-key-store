export default function HeroIllustration() {
  return (
    <svg viewBox="0 0 520 380" fill="none" xmlns="http://www.w3.org/2000/svg"
      style={{ width: '100%', maxWidth: 520 }}
    >
      <defs>
        <radialGradient id="hg2" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="c1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6366f1" /><stop offset="100%" stopColor="#a78bfa" />
        </linearGradient>
        <linearGradient id="c2" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a78bfa" /><stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
        <filter id="gl2"><feGaussianBlur stdDeviation="2.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>

      <circle cx="260" cy="190" r="170" fill="url(#hg2)" />

      {/* Left server */}
      <rect x="32" y="72" width="90" height="90" rx="18" fill="#14141f" stroke="#2a2a40" strokeWidth="1.5" />
      <rect x="47" y="87" width="20" height="8" rx="4" fill="#6366f1" opacity="0.7" />
      <rect x="73" y="87" width="34" height="8" rx="4" fill="#6366f1" opacity="0.3" />
      <rect x="47" y="104" width="28" height="8" rx="4" fill="#22d3ee" opacity="0.5" />
      <rect x="47" y="121" width="22" height="8" rx="4" fill="#a78bfa" opacity="0.4" />
      <rect x="47" y="138" width="38" height="8" rx="4" fill="#6366f1" opacity="0.2" />
      <circle cx="112" cy="77" r="4" fill="#34d399">
        <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" />
      </circle>

      {/* Right server */}
      <rect x="398" y="218" width="90" height="90" rx="18" fill="#14141f" stroke="#2a2a40" strokeWidth="1.5" />
      <rect x="413" y="233" width="26" height="8" rx="4" fill="#a78bfa" opacity="0.7" />
      <rect x="413" y="250" width="42" height="8" rx="4" fill="#a78bfa" opacity="0.3" />
      <rect x="413" y="267" width="18" height="8" rx="4" fill="#22d3ee" opacity="0.5" />
      <rect x="413" y="284" width="34" height="8" rx="4" fill="#a78bfa" opacity="0.2" />
      <circle cx="398" cy="223" r="4" fill="#34d399">
        <animate attributeName="opacity" values="0.3;1;0.3" dur="2.5s" repeatCount="indefinite" />
      </circle>

      {/* Database cylinder */}
      <ellipse cx="380" cy="88" rx="55" ry="9" fill="#14141f" stroke="#22d3ee" strokeWidth="1.5" />
      <path d="M325 88v50c0 4.5 24.6 8 55 8s55-3.5 55-8V88" fill="#14141f" stroke="#22d3ee" strokeWidth="1.5" />
      <ellipse cx="380" cy="106" rx="55" ry="9" fill="none" stroke="#22d3ee" strokeWidth="0.8" opacity="0.3" />
      <ellipse cx="380" cy="124" rx="55" ry="9" fill="none" stroke="#22d3ee" strokeWidth="0.8" opacity="0.2" />

      {/* Connecting lines */}
      <path d="M122 120c30-10 80-15 130-5" stroke="url(#c1)" strokeWidth="1.4" strokeDasharray="5 4" opacity="0.4" />
      <path d="M252 132c40 20 80 40 126 76" stroke="url(#c2)" strokeWidth="1.4" strokeDasharray="6 5" opacity="0.4" />
      <path d="M380 130c0 18 0 40 0 68" stroke="#6366f1" strokeWidth="1.2" strokeDasharray="4 5" opacity="0.35" />
      <path d="M468 268c-20-20-50-35-70-45" stroke="#a78bfa" strokeWidth="1.2" strokeDasharray="4 5" opacity="0.35" />

      {/* Animated data packets */}
      <circle cx="160" cy="110" r="5" fill="#6366f1" filter="url(#gl2)">
        <animate attributeName="cx" values="160;210" dur="1.8s" repeatCount="indefinite" />
        <animate attributeName="cy" values="110;122" dur="1.8s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;0.15;1" dur="1.8s" repeatCount="indefinite" />
      </circle>
      <circle cx="290" cy="170" r="4.5" fill="#a78bfa" filter="url(#gl2)">
        <animate attributeName="cx" values="290;350" dur="2.2s" repeatCount="indefinite" />
        <animate attributeName="cy" values="170;215" dur="2.2s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.15;1;0.15" dur="2.2s" repeatCount="indefinite" />
      </circle>
      <circle cx="380" cy="140" r="4" fill="#22d3ee" filter="url(#gl2)">
        <animate attributeName="cy" values="140;210" dur="2s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.15;1;0.15" dur="2s" repeatCount="indefinite" />
      </circle>
      <circle cx="450" cy="250" r="4.5" fill="#6366f1" filter="url(#gl2)">
        <animate attributeName="cx" values="450;410" dur="2.4s" repeatCount="indefinite" />
        <animate attributeName="cy" values="250;268" dur="2.4s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;0.15;1" dur="2.4s" repeatCount="indefinite" />
      </circle>

      {/* Center Key */}
      <circle cx="260" cy="175" r="36" fill="#6366f1" opacity="0.08" stroke="#6366f1" strokeWidth="1" strokeOpacity="0.2" />
      <circle cx="260" cy="175" r="16" fill="none" stroke="#f1f1f5" strokeWidth="2.2">
        <animate attributeName="stroke" values="#f1f1f5;#a78bfa;#f1f1f5" dur="3s" repeatCount="indefinite" />
      </circle>
      <rect x="257" y="175" width="6" height="18" rx="3" fill="#f1f1f5" opacity="0.9" />
      <rect x="257" y="189" width="6" height="6" rx="3" fill="#f1f1f5" opacity="0.6" />
      <circle cx="260" cy="196" r="2" fill="#f1f1f5" opacity="0.5" />
    </svg>
  )
}
