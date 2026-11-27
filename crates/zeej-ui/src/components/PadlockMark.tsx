/**
 * The ZEEJ open padlock — locked brand mark (brand/build_logo_padlock_v1.py):
 * ink body, blue shackle popped open, white keyhole, whole mark tilted
 * -10 degrees so it feels alive, not static. A closed lock is security;
 * an open lock is hacking — a locked system, opened.
 *
 * Pure inline SVG (no asset file) so it renders identically in the React
 * shell and in the static first-paint shell in each app's index.html.
 */
export function PadlockMark({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 240"
      role="img"
      aria-label="ZEEJ — open padlock"
      style={{ display: "block" }}
    >
      <g transform="rotate(-10 100 140)">
        {/* Shackle: left leg into the body, arc over the top, right leg
            raised short — the open side, hovering above the body. */}
        <path
          d="M 70 100 L 70 115 M 70 100 A 30 30 0 0 1 130 100 M 130 100 L 130 88"
          fill="none"
          stroke="#2563EB"
          strokeWidth="11"
          strokeLinecap="round"
        />
        {/* Body: ink rounded rect. */}
        <rect x="55" y="100" width="90" height="100" rx="12" fill="#0A0E17" />
        {/* Keyhole: white circle + tapered slot. */}
        <circle cx="100" cy="139" r="8" fill="#FFFFFF" />
        <polygon points="95.5,143 104.5,143 103,159 97,159" fill="#FFFFFF" />
      </g>
    </svg>
  );
}
