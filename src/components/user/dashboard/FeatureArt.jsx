// Inline vector artwork used as the background of each dashboard tile.
// One scene per feature, drawn on the same 240x180 canvas so every tile has a
// consistent weight while still feeling hand-made for its page.

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const Art = ({ children }) => (
  <svg
    viewBox="0 0 240 180"
    width="100%"
    height="100%"
    preserveAspectRatio="xMaxYMax meet"
    aria-hidden="true"
    focusable="false"
  >
    {children}
  </svg>
);

export const FeatureArt = ({ variant }) => {
  switch (variant) {
    case "income":
      return (
        <Art>
          <circle cx="192" cy="40" r="34" fill="currentColor" opacity="0.14" />
          <path d="M22 148 H218" {...stroke} strokeWidth="2" opacity="0.35" />
          <rect x="34" y="102" width="32" height="46" rx="9" fill="currentColor" opacity="0.3" />
          <rect x="80" y="78" width="32" height="70" rx="9" fill="currentColor" opacity="0.5" />
          <rect x="126" y="52" width="32" height="96" rx="9" fill="currentColor" opacity="0.78" />
          <path d="M44 92 C92 86 126 58 184 32" {...stroke} strokeWidth="6" />
          <path d="M160 24 L188 30 L174 56" {...stroke} strokeWidth="6" />
        </Art>
      );

    case "expenses":
      return (
        <Art>
          <circle cx="52" cy="46" r="28" fill="currentColor" opacity="0.14" />
          <path
            d="M120 26 H196 V158 L180 146 L164 158 L148 146 L132 158 L120 148 Z"
            {...stroke}
            strokeWidth="4"
            opacity="0.75"
          />
          <path d="M136 58 H180 M136 78 H170 M136 98 H180" {...stroke} strokeWidth="4" opacity="0.55" />
          <path d="M42 80 L64 102 L44 124" {...stroke} strokeWidth="6" opacity="0.8" />
          <path d="M36 124 H70" {...stroke} strokeWidth="5" opacity="0.5" />
          <circle cx="70" cy="44" r="9" fill="currentColor" opacity="0.7" />
        </Art>
      );

    case "transactions":
      return (
        <Art>
          <rect x="34" y="34" width="172" height="112" rx="18" {...stroke} strokeWidth="4" opacity="0.7" />
          <path d="M56 64 H186 M56 88 H150 M56 112 H120" {...stroke} strokeWidth="4" opacity="0.45" />
          <circle cx="192" cy="120" r="26" fill="currentColor" opacity="0.18" />
          <path d="M180 120 H204 M196 110 L206 120 L196 130" {...stroke} strokeWidth="4.5" />
          <circle cx="72" cy="138" r="5" fill="currentColor" opacity="0.65" />
        </Art>
      );

    case "import":
      return (
        <Art>
          <path d="M70 26 H146 L186 66 V156 H70 Z" {...stroke} strokeWidth="4" opacity="0.75" />
          <path d="M146 26 V66 H186" {...stroke} strokeWidth="4" opacity="0.5" />
          <path d="M108 110 V64 M86 86 L108 62 L130 86" {...stroke} strokeWidth="6" />
          <rect x="36" y="130" width="64" height="26" rx="10" fill="currentColor" opacity="0.22" />
          <circle cx="204" cy="42" r="20" fill="currentColor" opacity="0.16" />
          <path d="M198 54 V32 M190 40 L198 30 L206 40" {...stroke} strokeWidth="3.5" opacity="0.7" />
        </Art>
      );

    case "split":
      return (
        <Art>
          <path d="M122 92 L62 52 M122 92 L62 132 M122 92 L184 52 M122 92 L184 132" {...stroke} strokeWidth="4" opacity="0.4" />
          <circle cx="122" cy="92" r="24" fill="currentColor" opacity="0.28" />
          <circle cx="122" cy="92" r="9" fill="currentColor" opacity="0.7" />
          <circle cx="58" cy="48" r="19" {...stroke} strokeWidth="4" opacity="0.7" />
          <circle cx="58" cy="136" r="19" {...stroke} strokeWidth="4" opacity="0.7" />
          <circle cx="186" cy="48" r="19" fill="currentColor" opacity="0.18" />
          <circle cx="186" cy="136" r="19" fill="currentColor" opacity="0.18" />
        </Art>
      );

    case "recurring":
      return (
        <Art>
          <circle cx="120" cy="94" r="58" {...stroke} strokeWidth="6" opacity="0.7" strokeDasharray="250 110" />
          <path d="M168 54 L182 74 L158 78" {...stroke} strokeWidth="5" />
          <path d="M72 134 L58 114 L82 110" {...stroke} strokeWidth="5" />
          <circle cx="120" cy="94" r="30" fill="currentColor" opacity="0.16" />
          <path d="M120 78 V94 L134 102" {...stroke} strokeWidth="5" />
          <circle cx="196" cy="34" r="12" fill="currentColor" opacity="0.35" />
        </Art>
      );

    case "budgets":
      return (
        <Art>
          <circle cx="150" cy="88" r="62" {...stroke} strokeWidth="5" opacity="0.55" />
          <circle cx="150" cy="88" r="40" {...stroke} strokeWidth="5" opacity="0.75" />
          <circle cx="150" cy="88" r="18" fill="currentColor" opacity="0.75" />
          <path d="M150 88 L202 34" {...stroke} strokeWidth="6" />
          <path d="M180 30 L206 30 L206 56" {...stroke} strokeWidth="6" />
          <circle cx="42" cy="40" r="14" fill="currentColor" opacity="0.18" />
        </Art>
      );

    case "bills":
      return (
        <Art>
          <rect x="52" y="38" width="142" height="118" rx="16" {...stroke} strokeWidth="4" opacity="0.72" />
          <path d="M52 72 H194" {...stroke} strokeWidth="4" opacity="0.5" />
          <path d="M86 26 V48 M160 26 V48" {...stroke} strokeWidth="6" />
          <rect x="76" y="92" width="26" height="22" rx="6" fill="currentColor" opacity="0.8" />
          <rect x="112" y="92" width="26" height="22" rx="6" fill="currentColor" opacity="0.3" />
          <rect x="148" y="92" width="26" height="22" rx="6" fill="currentColor" opacity="0.3" />
          <circle cx="198" cy="136" r="16" fill="currentColor" opacity="0.2" />
        </Art>
      );

    case "forecast":
      return (
        <Art>
          <path d="M28 150 H216 M28 150 V30" {...stroke} strokeWidth="3" opacity="0.35" />
          <path d="M28 126 C66 120 84 88 118 96 C152 104 166 52 214 40 L214 150 L28 150 Z" fill="currentColor" opacity="0.16" />
          <path d="M28 126 C66 120 84 88 118 96 C152 104 166 52 214 40" {...stroke} strokeWidth="6" />
          <circle cx="118" cy="96" r="7" fill="currentColor" />
          <circle cx="214" cy="40" r="8" fill="currentColor" opacity="0.8" />
          <path d="M188 88 L206 106 M206 88 L188 106" {...stroke} strokeWidth="3" opacity="0.3" />
        </Art>
      );

    case "investments":
      return (
        <Art>
          <path d="M120 92 L120 28 A64 64 0 0 1 178 116 Z" fill="currentColor" opacity="0.5" />
          <circle cx="120" cy="92" r="64" {...stroke} strokeWidth="4" opacity="0.55" />
          <circle cx="120" cy="92" r="26" fill="currentColor" opacity="0.16" />
          <rect x="178" y="132" width="20" height="24" rx="6" fill="currentColor" opacity="0.35" />
          <rect x="204" y="118" width="20" height="38" rx="6" fill="currentColor" opacity="0.6" />
          <circle cx="40" cy="42" r="16" fill="currentColor" opacity="0.18" />
        </Art>
      );

    case "purchases":
      return (
        <Art>
          <path d="M62 64 H178 L190 160 H50 Z" {...stroke} strokeWidth="4" opacity="0.72" />
          <path d="M92 76 C92 44 148 44 148 76" {...stroke} strokeWidth="5" opacity="0.7" />
          <circle cx="120" cy="110" r="22" fill="currentColor" opacity="0.22" />
          <path d="M110 110 L118 118 L132 102" {...stroke} strokeWidth="4.5" />
          <circle cx="198" cy="42" r="18" fill="currentColor" opacity="0.16" />
        </Art>
      );

    case "intelligence":
      return (
        <Art>
          <rect x="78" y="46" width="86" height="86" rx="18" {...stroke} strokeWidth="4" opacity="0.7" />
          <rect x="102" y="70" width="38" height="38" rx="9" fill="currentColor" opacity="0.55" />
          <path d="M98 46 V28 M120 46 V28 M142 46 V28 M98 150 V132 M120 150 V132 M142 150 V132 M78 66 H60 M78 88 H60 M78 110 H60 M164 66 H182 M164 88 H182 M164 110 H182" {...stroke} strokeWidth="4" opacity="0.55" />
          <path d="M198 34 L202 46 L214 50 L202 54 L198 66 L194 54 L182 50 L194 46 Z" fill="currentColor" opacity="0.75" />
          <circle cx="40" cy="132" r="14" fill="currentColor" opacity="0.2" />
        </Art>
      );

    case "reports":
      return (
        <Art>
          <rect x="62" y="30" width="124" height="132" rx="16" {...stroke} strokeWidth="4" opacity="0.72" />
          <path d="M86 60 H150 M86 78 H132" {...stroke} strokeWidth="4" opacity="0.45" />
          <rect x="86" y="102" width="18" height="38" rx="5" fill="currentColor" opacity="0.35" />
          <rect x="114" y="88" width="18" height="52" rx="5" fill="currentColor" opacity="0.55" />
          <rect x="142" y="74" width="18" height="66" rx="5" fill="currentColor" opacity="0.8" />
          <circle cx="198" cy="44" r="22" {...stroke} strokeWidth="4" opacity="0.5" />
          <path d="M214 60 L228 74" {...stroke} strokeWidth="5" opacity="0.5" />
        </Art>
      );

    case "settings":
      return (
        <Art>
          <circle cx="120" cy="92" r="34" {...stroke} strokeWidth="5" opacity="0.7" />
          <circle cx="120" cy="92" r="12" fill="currentColor" opacity="0.7" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <rect
              key={angle}
              x="114"
              y="28"
              width="12"
              height="24"
              rx="5"
              fill="currentColor"
              opacity="0.55"
              transform={`rotate(${angle} 120 92)`}
            />
          ))}
          <circle cx="196" cy="38" r="14" fill="currentColor" opacity="0.16" />
        </Art>
      );

    default:
      return null;
  }
};

export default FeatureArt;
