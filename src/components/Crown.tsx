/** Kreide-Krone wie auf Zajshoos Wand: von Hand gezeichnet, Strichfarbe = currentColor. */
export function Crown({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 64"
      aria-hidden
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M13 53c26-3.2 64-3.6 95-.6" />
      <path d="M14 50.5 9.5 19.5l25 18.2L60.5 9l25.6 28.9 24.6-18.6-3.4 31.4" />
      <circle cx="9" cy="14" r="4.2" />
      <circle cx="60.5" cy="5.5" r="4.2" />
      <circle cx="111.5" cy="14" r="4.2" />
    </svg>
  );
}
