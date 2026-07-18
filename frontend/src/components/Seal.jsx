export default function Seal({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="22.5" stroke="#C0973A" strokeWidth="1.4" />
      <circle cx="24" cy="24" r="18.5" stroke="#C0973A" strokeWidth="1" strokeDasharray="1.5 3.4" />
      <circle cx="24" cy="24" r="15" fill="#1A4230" />
      <path
        d="M24 15.5L34 20.2L24 24.9L14 20.2L24 15.5Z"
        fill="#F1E4BE"
      />
      <path
        d="M18 22.3V27.4C18 27.4 20.4 29.8 24 29.8C27.6 29.8 30 27.4 30 27.4V22.3"
        stroke="#F1E4BE"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path d="M34 20.2V26" stroke="#F1E4BE" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}
