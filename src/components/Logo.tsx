/**
 * The S that ends in the red full stop. The letter takes the current text
 * colour so it follows light and dark. The dot is a literal red, not a
 * token: `accent` and `hog-red` both shift per mode, and it has to match the
 * favicon.
 * Decorative: whatever it sits beside carries the accessible name.
 * Standalone files for use off the site live in /brand.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="8 6 48 52" aria-hidden="true" focusable="false" className={className}>
      <path
        fill="currentColor"
        d="M53 6.5H24.5A15.5 15.5 0 0 0 24.5 37.5H39.5A4.5 4.5 0 0 1 39.5 46.5H25.15A10.2 10.2 0 0 1 23.86 57.5H39.5A15.5 15.5 0 0 0 39.5 26.5H24.5A4.5 4.5 0 0 1 24.5 17.5H53Z"
      />
      <circle cx="16" cy="51" r="7" fill="#f33a11" />
    </svg>
  );
}
