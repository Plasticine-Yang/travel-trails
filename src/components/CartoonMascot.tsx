interface MascotProps {
  className?: string
}

/**
 * Saturday-morning cartoon paper-plane / folded-ticket mascot
 * Thick Pure Black outlines, flat Bone White / Hi-Vis Yellow / Bubblegum Pink / Matcha Cream fills.
 * Zero gradients, zero shading.
 */
export function HeroPaperMascot({ className = '' }: MascotProps) {
  return (
    <svg
      viewBox="0 0 260 220"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Floating confetti dots */}
      <circle
        cx="34"
        cy="56"
        r="10"
        fill="var(--pd-color-pink)"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="3"
      />
      <rect
        x="210"
        y="34"
        width="20"
        height="20"
        rx="4"
        transform="rotate(18 220 44)"
        fill="var(--pd-color-matcha)"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="3"
      />
      <path
        d="M214 152 L222 140 L230 152 L222 164 Z"
        fill="var(--pd-color-accent)"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Cartoon speed trail */}
      <path
        d="M28 166 C56 154, 72 178, 102 152"
        stroke="var(--pd-color-surface)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="10 10"
      />

      {/* Legs poking out underneath */}
      <path
        d="M118 158 L108 192 L124 196"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M158 150 L172 184 L188 180"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Cartoon boots */}
      <ellipse
        cx="118"
        cy="196"
        rx="13"
        ry="7"
        fill="var(--pd-color-accent)"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="3"
      />
      <ellipse
        cx="182"
        cy="182"
        rx="13"
        ry="7"
        fill="var(--pd-color-accent)"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="3"
      />

      {/* Folded paper-plane body (main wing) */}
      <path
        d="M36 108 L224 54 L164 168 L126 124 L36 108 Z"
        fill="var(--pd-color-surface)"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Inner yellow fold */}
      <path
        d="M126 124 L224 54 L108 148 L126 124 Z"
        fill="var(--pd-color-accent)"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Bottom shadow fold in Bubblegum Pink (flat fill, no shading gradient) */}
      <path
        d="M108 148 L126 124 L164 168 L128 158 L108 148 Z"
        fill="var(--pd-color-pink)"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Expressive cartoon eyes */}
      <ellipse
        cx="132"
        cy="98"
        rx="9"
        ry="12"
        fill="var(--pd-color-surface)"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="3"
      />
      <ellipse
        cx="154"
        cy="92"
        rx="9"
        ry="12"
        fill="var(--pd-color-surface)"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="3"
      />
      <circle cx="135" cy="97" r="4.2" fill="var(--pd-color-ink-pure)" />
      <circle cx="157" cy="91" r="4.2" fill="var(--pd-color-ink-pure)" />
      {/* Tiny eye highlights */}
      <circle cx="137" cy="94" r="1.5" fill="var(--pd-color-surface)" />
      <circle cx="159" cy="88" r="1.5" fill="var(--pd-color-surface)" />

      {/* Cheeky grin */}
      <path
        d="M138 112 Q150 120 162 108"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Waving gloved cartoon arm */}
      <path
        d="M78 114 C64 98, 56 84, 62 72"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle
        cx="62"
        cy="66"
        r="11"
        fill="var(--pd-color-surface)"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="3"
      />

      {/* Stamp sticker on wing */}
      <rect
        x="76"
        y="102"
        width="32"
        height="16"
        rx="4"
        transform="rotate(-14 92 110)"
        fill="var(--pd-color-matcha)"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="2.5"
      />
    </svg>
  )
}

/**
 * Compact cartoon suitcase mascot for the TripView poster header
 */
export function LuggageMascotStamp({ className = '' }: MascotProps) {
  return (
    <svg
      viewBox="0 0 180 160"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Top starburst sticker */}
      <circle
        cx="148"
        cy="34"
        r="11"
        fill="var(--pd-color-accent)"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="3"
      />
      <rect
        x="18"
        y="26"
        width="16"
        height="16"
        rx="3"
        transform="rotate(-16 26 34)"
        fill="var(--pd-color-pink)"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="3"
      />

      {/* Handle */}
      <path
        d="M68 48 V30 C68 24, 112 24, 112 30 V48"
        stroke="var(--pd-color-surface)"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M68 48 V30 C68 24, 112 24, 112 30 V48"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* Case body */}
      <rect
        x="34"
        y="48"
        width="112"
        height="84"
        rx="6"
        fill="var(--pd-color-surface)"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="3.5"
      />

      {/* Vertical straps */}
      <rect
        x="52"
        y="48"
        width="14"
        height="84"
        fill="var(--pd-color-accent)"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="3"
      />
      <rect
        x="114"
        y="48"
        width="14"
        height="84"
        fill="var(--pd-color-matcha)"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="3"
      />

      {/* Cartoon eyes on center panel */}
      <ellipse
        cx="80"
        cy="86"
        rx="8"
        ry="10"
        fill="var(--pd-color-surface)"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="2.8"
      />
      <ellipse
        cx="100"
        cy="86"
        rx="8"
        ry="10"
        fill="var(--pd-color-surface)"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="2.8"
      />
      <circle cx="82" cy="86" r="3.6" fill="var(--pd-color-ink-pure)" />
      <circle cx="102" cy="86" r="3.6" fill="var(--pd-color-ink-pure)" />

      {/* Smile */}
      <path
        d="M78 106 Q90 116 102 106"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Wheels */}
      <circle
        cx="58"
        cy="139"
        r="9"
        fill="var(--pd-color-ink-pure)"
      />
      <circle
        cx="58"
        cy="139"
        r="3.5"
        fill="var(--pd-color-accent)"
      />
      <circle
        cx="122"
        cy="139"
        r="9"
        fill="var(--pd-color-ink-pure)"
      />
      <circle
        cx="122"
        cy="139"
        r="3.5"
        fill="var(--pd-color-accent)"
      />

      {/* Travel sticker tag */}
      <rect
        x="128"
        y="96"
        width="30"
        height="18"
        rx="4"
        transform="rotate(14 143 105)"
        fill="var(--pd-color-pink)"
        stroke="var(--pd-color-ink-pure)"
        strokeWidth="2.5"
      />
    </svg>
  )
}
