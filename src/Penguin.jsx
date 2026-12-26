// The big penguin's face. mood is 'calm', 'happy' or 'oops'.
export function PenguinFace({ mood }) {
  return (
    <svg className={`face face-${mood}`} viewBox="0 0 200 116" aria-hidden="true">
      <path
        fill="#fff"
        d="M100 114C58 90 28 68 28 41 28 19 46 8 65 8c17 0 29 9 35 21 6-12 18-21 35-21 19 0 37 11 37 33 0 27-30 49-72 73Z"
      />

      {mood === 'happy' ? (
        <g fill="none" stroke="#22305c" strokeWidth="6" strokeLinecap="round">
          <path d="M60 48q11-15 22 0" />
          <path d="M118 48q11-15 22 0" />
        </g>
      ) : (
        <g className="eyes">
          <circle cx="71" cy="44" r={mood === 'oops' ? 12 : 10} fill="#22305c" />
          <circle cx="129" cy="44" r={mood === 'oops' ? 12 : 10} fill="#22305c" />
          <circle cx="74.5" cy="40" r="3.5" fill="#fff" />
          <circle cx="132.5" cy="40" r="3.5" fill="#fff" />
        </g>
      )}

      <g fill="#ff9fc4">
        <path d="M54 72c-7-5-11-9-11-14 0-7 8-8 11-2 3-6 11-5 11 2 0 5-4 9-11 14Z" />
        <path d="M146 72c-7-5-11-9-11-14 0-7 8-8 11-2 3-6 11-5 11 2 0 5-4 9-11 14Z" />
      </g>

      {mood === 'oops' ? (
        <ellipse cx="100" cy="70" rx="9" ry="11" fill="#ff9d2e" />
      ) : (
        <>
          {mood === 'happy' && (
            <path d="M88 68q12 30 24 0Z" fill="#d9467a" />
          )}
          <path d="M82 65q18-17 36 0-18 17-36 0Z" fill="#ff9d2e" />
        </>
      )}
    </svg>
  )
}

// A little penguin that waddles out to be counted.
export function PenguinChick({ style }) {
  return (
    <svg className="chick" style={style} viewBox="0 0 40 50" aria-hidden="true">
      <ellipse cx="14" cy="47" rx="6" ry="3" fill="#ff9d2e" />
      <ellipse cx="26" cy="47" rx="6" ry="3" fill="#ff9d2e" />
      <path d="M8 22Q0 30 3 37l6-5ZM32 22q8 8 5 15l-6-5Z" fill="#1a2549" />
      <path d="M20 2C9 2 6 12 6 26s4 20 14 20 14-6 14-20S31 2 20 2Z" fill="#22305c" />
      <path d="M20 43c-7-4-10-9-10-16 0-8 7-9 10-4 3-5 10-4 10 4 0 7-3 12-10 16Z" fill="#fff" />
      <circle cx="15" cy="14" r="2.4" fill="#fff" />
      <circle cx="25" cy="14" r="2.4" fill="#fff" />
      <path d="M16 18h8l-4 5Z" fill="#ff9d2e" />
    </svg>
  )
}
