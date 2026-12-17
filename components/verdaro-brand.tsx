export function VerdaroBrand({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none" className={dark ? "text-[#d2ef8b]" : "text-field"} aria-hidden="true">
        <path
          d="M13 2.5C6.5 2.5 2.5 7.5 2.5 13S6.5 23.5 13 23.5c6.5 0 10.5-5 10.5-10.5S19.5 2.5 13 2.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M13 3C11.5 6.5 11.5 19.5 13 23"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      <span className={`font-display text-[1.35rem] leading-none tracking-tight ${dark ? "text-[#f1f5e9]" : "text-ink"}`}>Verdaro</span>
    </span>
  );
}
