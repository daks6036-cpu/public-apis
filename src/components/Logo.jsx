export default function Logo({ size = 26 }) {
  return (
    <svg
      className="logo-mark"
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      style={{ width: size, height: size }}
    >
      {/* signal-orange tile with an ink spark — the instrument mark */}
      <rect width="48" height="48" rx="9" fill="#ff6a2b" />
      <path
        d="M24 8.5c1.1 6.4 5.1 10.4 11.5 11.5C29.1 21.1 25.1 25.1 24 31.5 22.9 25.1 18.9 21.1 12.5 20 18.9 18.9 22.9 14.9 24 8.5z"
        fill="#0a0a0b"
      />
      <circle cx="35.5" cy="34.5" r="4.2" fill="#0a0a0b" />
      <circle cx="14" cy="35" r="2.4" fill="#0a0a0b" opacity="0.85" />
    </svg>
  )
}
