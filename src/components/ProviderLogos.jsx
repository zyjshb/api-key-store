/* Clean SVG logos for API providers */
export function OpenAILogo({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10.5" fill="#10a37f" />
      <path d="M8 16c2-2 4-2 6 0M8 12c2-2 4-2 6 0M8 8c2-2 4-2 6 0" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export function ClaudeLogo({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10.5" fill="#d97706" />
      <path d="M7 14l2.5-4 2.5 4 2.5-4L17 14" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function GoogleLogo({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10.5" fill="#4285f4" />
      <path d="M8 12c0 2.2 1.8 4 4 4 1.1 0 2.1-.4 2.8-1.2M16 10h-4v2h2.5c-.2 1-1 2-2.5 2" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function AWSLogo({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10.5" fill="#ff9900" />
      <rect x="6" y="8" width="4" height="8" rx="1.5" fill="#fff" />
      <rect x="11" y="6" width="4" height="10" rx="1.5" fill="#fff" />
      <rect x="16" y="9" width="2" height="7" rx="1" fill="#fff" />
    </svg>
  )
}

export function AzureLogo({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10.5" fill="#0078d4" />
      <path d="M8 16l4-10 4 10-4-3-4 3z" fill="#fff" />
    </svg>
  )
}

export function StripeLogo({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10.5" fill="#635bff" />
      <path d="M7 8h4c1.5 0 3 .5 3 2s-1.5 2-3 2H7V8zm0 4h4.5c1.5 0 3 .5 3 2s-1.5 2-3 2H7v-4z" fill="#fff" />
    </svg>
  )
}

const logoMap = {
  OpenAI: OpenAILogo,
  Anthropic: ClaudeLogo,
  Google: GoogleLogo,
  'Amazon Web Services': AWSLogo,
  'Microsoft Azure': AzureLogo,
  Stripe: StripeLogo,
}

export function getProviderLogo(provider, size) {
  const Logo = logoMap[provider]
  return Logo ? <Logo size={size} /> : null
}
