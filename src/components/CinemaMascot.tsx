import React from 'react';

export type MascotPose = 'greet' | 'search' | 'map' | 'review';

interface CinemaMascotProps {
  pose?: MascotPose;
  className?: string;
}

/**
 * CINEHUB flat-vector mascot:
 * Extra-chubby plush red cinema-seat character with plump limbs.
 */
export const CinemaMascot: React.FC<CinemaMascotProps> = ({
  pose = 'greet',
  className = 'w-24 h-24',
}) => {
  const pupilOffsetX = pose === 'search' ? 1.5 : pose === 'map' ? 0 : 1;
  const pupilOffsetY = pose === 'search' ? -0.5 : pose === 'map' ? 4.2 : 0.5;

  return (
    <svg
      viewBox="0 0 188 166"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none ${className}`}
      aria-hidden="true"
    >
      {/* Soft Ground Shadow */}
      <ellipse cx="94" cy="153" rx="56" ry="8" fill="#9F1239" fillOpacity="0.12" />

      {/* Plump Chubby Legs & Rounded Feet */}
      <g>
        <path
          d="M72 124C64 124 61 131 61 139C54 140 52 146.5 56 149C60 151.5 72 151 75 146C77 142 78 130 76 124Z"
          fill="#9F1239"
        />
        <ellipse cx="64" cy="144.5" rx="8.5" ry="5.5" fill="#BE123C" />

        <path
          d="M116 124C124 124 127 131 127 139C134 140 136 146.5 132 149C128 151.5 116 151 113 146C111 142 110 130 112 124Z"
          fill="#9F1239"
        />
        <ellipse cx="124" cy="144.5" rx="8.5" ry="5.5" fill="#BE123C" />
      </g>

      {/* Right Chubby Arm (Behind/Beside Armrest for greet & review) */}
      {pose === 'greet' && (
        <g>
          <path
            d="M138 92C151 87 159 75 156 60"
            stroke="#9F1239"
            strokeWidth="13.5"
            strokeLinecap="round"
          />
          <circle cx="156" cy="59" r="8.5" fill="#BE123C" />
          <path
            d="M167 49C171 52 172 57 169 61"
            stroke="#E11D48"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      )}
      {pose === 'review' && (
        <g>
          <path
            d="M138 94C150 91 158 82 155 70"
            stroke="#9F1239"
            strokeWidth="13.5"
            strokeLinecap="round"
          />
          <circle cx="155" cy="69" r="8" fill="#BE123C" />
        </g>
      )}

      {/* Plump Left & Right Theater Armrests */}
      <rect x="33" y="85" width="19" height="34" rx="9.5" fill="#BE123C" />
      <rect x="136" y="85" width="19" height="34" rx="9.5" fill="#BE123C" />

      {/* Main Chubby Rounded Cinema Seat Backrest Body */}
      <path
        d="M42 62C42 34 63 20 94 20C125 20 146 34 146 62C149 87 146 123 129 128H59C42 123 39 87 42 62Z"
        fill="#E11D48"
      />

      {/* Soft Plush Inner Seat Backrest Highlight */}
      <path
        d="M52 63C52 42 69 29 94 29C119 29 136 42 136 63C138 80 136 100 131 104H57C52 100 50 80 52 63Z"
        fill="#F43F5E"
      />

      {/* Subtle Seat Number Tag on Backrest Corner (G12) */}
      <rect x="109" y="36" width="21" height="11" rx="4.5" fill="#FFFFFF" fillOpacity="0.24" />
      <text
        x="119.5"
        y="44"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="6.5"
        fontWeight="700"
        fontFamily="sans-serif"
      >
        G12
      </text>

      {/* Puffy Plump Seat Cushion Base */}
      <rect x="38" y="100" width="112" height="32" rx="16" fill="#9F1239" />
      <rect x="47" y="103" width="94" height="11" rx="5.5" fill="#BE123C" />

      {/* Chubby Rosy Cheeks */}
      <ellipse cx="64" cy="76" rx="6.5" ry="4" fill="#FECDD3" fillOpacity="0.75" />
      <ellipse cx="124" cy="76" rx="6.5" ry="4" fill="#FECDD3" fillOpacity="0.75" />

      {/* Expressive Cute Eyes */}
      {pose === 'review' ? (
        <>
          <path
            d="M68 65C71.5 58.5 78.5 58.5 82 65"
            stroke="#FFFFFF"
            strokeWidth="4.6"
            strokeLinecap="round"
          />
          <path
            d="M106 65C109.5 58.5 116.5 58.5 120 65"
            stroke="#FFFFFF"
            strokeWidth="4.6"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          {/* Raised Inquisitive Eyebrow Above Left Eye in Search Pose */}
          {pose === 'search' && (
            <path
              d="M66 47.5C70 42.5 78.5 43 82.5 47.5"
              stroke="#881337"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
          )}

          {/* Left Eye */}
          <ellipse cx="77" cy="64" rx="10" ry="11" fill="#FFFFFF" />
          <circle cx={77 + pupilOffsetX} cy={64 + pupilOffsetY} r="4.7" fill="#111827" />
          <circle
            cx={74.8 + pupilOffsetX * 0.4}
            cy={61.2 + pupilOffsetY * 0.4}
            r="1.7"
            fill="#FFFFFF"
          />

          {/* Right Eye (Regular for non-search; Enlarged inside Magnifying Glass for search) */}
          {pose !== 'search' && (
            <>
              <ellipse cx="111" cy="64" rx="10" ry="11" fill="#FFFFFF" />
              <circle cx={111 + pupilOffsetX} cy={64 + pupilOffsetY} r="4.7" fill="#111827" />
              <circle
                cx={108.8 + pupilOffsetX * 0.4}
                cy={61.2 + pupilOffsetY * 0.4}
                r="1.7"
                fill="#FFFFFF"
              />
            </>
          )}
        </>
      )}

      {/* Mouth */}
      {pose === 'map' ? (
        <path
          d="M86 80C90 84.5 98 84.5 102 80"
          stroke="#7F1D1D"
          strokeWidth="4"
          strokeLinecap="round"
        />
      ) : pose === 'search' ? (
        <path
          d="M78 83.5C82 80.5 86.5 85.5 91 82.8C93.5 81.2 95.5 82 97 83.5"
          stroke="#7F1D1D"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
      ) : (
        <>
          <path d="M78 79C81 91 107 91 110 79Z" fill="#7F1D1D" />
          <path d="M98.5 79.5L102.5 84L105 79.5Z" fill="#FFFFFF" />
        </>
      )}

      {/* POSE-SPECIFIC ARMS & PROPS */}
      {pose === 'map' ? (
        /* MAP POSE: Popcorn Cup Beside Foot + Wide Map Held With BOTH Hands */
        <>
          <g transform="translate(8, 102) scale(0.76) rotate(-6 26 32)">
            <circle cx="14" cy="19" r="7.5" fill="#FEF3C7" />
            <circle cx="24" cy="13.5" r="8.5" fill="#FFFBEB" />
            <circle cx="35" cy="16" r="8" fill="#FDE68A" />
            <circle cx="42" cy="21" r="6.5" fill="#FEF3C7" />
            <circle cx="19" cy="23" r="6.5" fill="#FDE68A" />
            <circle cx="30" cy="22" r="7" fill="#FFFBEB" />
            <rect x="8.5" y="22.5" width="37" height="5" rx="2.5" fill="#FFFFFF" stroke="#881337" strokeWidth="2.4" />
            <path d="M10.5 27H43.5L38.2 57H15.8L10.5 27Z" fill="#FFFFFF" />
            <path d="M15.5 27H20.8L19.5 57H16.6L15.5 27Z" fill="#1428A0" />
            <path d="M24.8 27H29.2L28.5 57H25.5L24.8 27Z" fill="#F59E0B" />
            <path d="M33.2 27H38.5L37.4 57H34.5L33.2 27Z" fill="#1428A0" />
            <path
              d="M10.5 27H43.5L38.2 57H15.8L10.5 27Z"
              stroke="#881337"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
          </g>

          <g transform="translate(52, 84)">
            <polygon points="0,9 28,2 28,45 0,52" fill="#F8FAFC" stroke="#881337" strokeWidth="2.3" strokeLinejoin="round" />
            <polygon points="28,2 56,9 56,52 28,45" fill="#EFF6FF" stroke="#881337" strokeWidth="2.3" strokeLinejoin="round" />
            <polygon points="56,9 84,2 84,45 56,52" fill="#F0FDF4" stroke="#881337" strokeWidth="2.3" strokeLinejoin="round" />
            <circle cx="14" cy="21" r="4" fill="#BAE6FD" />
            <ellipse cx="69" cy="33" rx="6" ry="4" fill="#86EFAC" />
            <path
              d="M8 38C18 33 28 24 41 28C53 32 63 22 75 16"
              stroke="#1428A0"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeDasharray="4 4"
            />
            <path
              d="M42 12C38.8 12 36.2 14.6 36.2 17.8C36.2 22.3 42 28.5 42 28.5C42 28.5 47.8 22.3 47.8 17.8C47.8 14.6 45.2 12 42 12Z"
              fill="#E11D48"
              stroke="#FFFFFF"
              strokeWidth="1.4"
            />
            <circle cx="42" cy="17.6" r="2.1" fill="#FFFFFF" />
          </g>

          <path d="M44 96C41 106 46 112 54 111" stroke="#9F1239" strokeWidth="13.5" strokeLinecap="round" />
          <circle cx="55" cy="110" r="8" fill="#BE123C" />

          <path d="M144 96C147 106 142 112 134 111" stroke="#9F1239" strokeWidth="13.5" strokeLinecap="round" />
          <circle cx="133" cy="110" r="8" fill="#BE123C" />
        </>
      ) : pose === 'search' ? (
        /* SEARCH POSE: No Popcorn — Magnifying Glass Held Up Right Over Right Eye + '?' Bubble */
        <>
          {/* Left Chubby Arm Resting Thoughtfully Toward Cheek */}
          <path
            d="M42 96C29 94 27 81 36 74"
            stroke="#9F1239"
            strokeWidth="13"
            strokeLinecap="round"
          />
          <circle cx="37" cy="73" r="8" fill="#BE123C" />

          {/* Floating Quizzical '?' Bubble Above Head */}
          <g transform="translate(141, 10) rotate(10 14 14)">
            <circle cx="14" cy="14" r="12" fill="#EFF6FF" stroke="#1428A0" strokeWidth="2.2" />
            <path
              d="M11 11.2C11 9.4 12.4 8.2 14.3 8.2C16.2 8.2 17.5 9.3 17.5 11C17.5 12.6 16.2 13.3 15 14C14.3 14.4 14.1 14.9 14.1 15.8"
              stroke="#1428A0"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="14.1" cy="19.3" r="1.5" fill="#1428A0" />
          </g>

          {/* Magnifying Glass Held Directly Over Right Eye (Magnified Eye Effect!) */}
          <g>
            {/* Glass Tint Backdrop */}
            <circle cx="113" cy="63" r="18" fill="#E0F2FE" fillOpacity="0.92" />
            {/* Giant Magnified Right Eye */}
            <ellipse cx="113" cy="63" rx="13.5" ry="14.5" fill="#FFFFFF" />
            <circle cx="114.5" cy="62.5" r="7.2" fill="#111827" />
            <circle cx="111.5" cy="59" r="2.5" fill="#FFFFFF" />
            {/* Glass Shine Reflection */}
            <path
              d="M103 52.5C105.5 49.5 109.5 48 113.5 48.2"
              stroke="#FFFFFF"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            {/* Handle Going Down Into Chubby Right Hand */}
            <path
              d="M126 76L143 93"
              stroke="#881337"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Outer Lens Frame */}
            <circle cx="113" cy="63" r="18" stroke="#881337" strokeWidth="4.4" />
          </g>

          {/* Right Chubby Arm & Paw Gripping the Magnifying Glass Handle */}
          <path
            d="M142 98C151 101 154 96 146 93"
            stroke="#9F1239"
            strokeWidth="13.5"
            strokeLinecap="round"
          />
          <circle cx="145" cy="94" r="8.2" fill="#BE123C" />
        </>
      ) : (
        /* GREET & REVIEW POSES: Large Prominent Popcorn Bucket Held in Left Hand */
        <>
          <g transform="translate(4, 42) rotate(-10 26 32)">
            <circle cx="14" cy="19" r="7.5" fill="#FEF3C7" />
            <circle cx="24" cy="13.5" r="8.5" fill="#FFFBEB" />
            <circle cx="35" cy="16" r="8" fill="#FDE68A" />
            <circle cx="42" cy="21" r="6.5" fill="#FEF3C7" />
            <circle cx="19" cy="23" r="6.5" fill="#FDE68A" />
            <circle cx="30" cy="22" r="7" fill="#FFFBEB" />
            <circle cx="23" cy="13" r="2.2" fill="#F59E0B" fillOpacity="0.45" />
            <circle cx="35" cy="16" r="2" fill="#F59E0B" fillOpacity="0.45" />

            <rect x="8.5" y="22.5" width="37" height="5" rx="2.5" fill="#FFFFFF" stroke="#881337" strokeWidth="2.2" />

            <path d="M10.5 27H43.5L38.2 57H15.8L10.5 27Z" fill="#FFFFFF" />
            <path d="M15.5 27H20.8L19.5 57H16.6L15.5 27Z" fill="#1428A0" />
            <path d="M24.8 27H29.2L28.5 57H25.5L24.8 27Z" fill="#F59E0B" />
            <path d="M33.2 27H38.5L37.4 57H34.5L33.2 27Z" fill="#1428A0" />
            <path
              d="M10.5 27H43.5L38.2 57H15.8L10.5 27Z"
              stroke="#881337"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </g>

          <path
            d="M46 95C38 100 32 97 29 89"
            stroke="#9F1239"
            strokeWidth="13.5"
            strokeLinecap="round"
          />
          <circle cx="28.5" cy="87.5" r="8" fill="#BE123C" />
        </>
      )}

      {/* Review Note Prop */}
      {pose === 'review' && (
        <g transform="rotate(14 158 60)">
          <rect
            x="149"
            y="48"
            width="17"
            height="22"
            rx="4"
            fill="#FDE68A"
            stroke="#9F1239"
            strokeWidth="2.4"
          />
          <line
            x1="153"
            y1="54.5"
            x2="162"
            y2="54.5"
            stroke="#9F1239"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <line
            x1="153"
            y1="60"
            x2="160"
            y2="60"
            stroke="#9F1239"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
};
