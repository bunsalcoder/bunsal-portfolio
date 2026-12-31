export function Sky({ idPrefix = 'sky' }: { idPrefix?: string }) {
  const vapor = `${idPrefix}-vapor`
  const cloud = `${idPrefix}-cloud`
  const bird = `${idPrefix}-bird`
  const sparkle = `${idPrefix}-sparkle`

  return <div className="sky" aria-hidden="true">
    <svg viewBox="0 0 1440 900" preserveAspectRatio="none" width="100%" height="100%">
      <defs>
        <linearGradient id={vapor} x2="0" y2="1">
          <stop stopColor="#fff"/><stop offset="1" stopColor="#fff" stopOpacity=".28"/>
        </linearGradient>
        <g id={cloud} fill={`url(#${vapor})`}>
          <path d="M0 84Q6 73 32 74Q36 56 59 61Q68 29 107 41C123 -14 200 -11 211 42Q240 32 252 63Q276 59 287 79Q335 79 338 85Q169 96 0 84"/>
          <path d="M44 87Q67 78 97 79Q111 48 150 61Q192 39 214 74Q247 68 259 86Z"/>
        </g>
        <path id={bird} d="M0 0Q10 0 14 8Q18 0 31 -2Q20 2 15 12Q9 4 0 0" />
        <path id={sparkle} d="M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9"/>
      </defs>
      <g className="clouds">
        <use href={`#${cloud}`} x="-155" y="130"/>
        <use href={`#${cloud}`} transform="translate(400 108) scale(.8)"/>
        <use href={`#${cloud}`} transform="translate(617 178) scale(.46)"/>
        <use href={`#${cloud}`} transform="translate(1170 114) scale(1.24)"/>
        <use href={`#${cloud}`} transform="translate(265 268) scale(.71)"/>
        <use href={`#${cloud}`} transform="translate(795 221) scale(1.5)"/>
      </g>
      <g fill="#6697ac" className="birds">
        <use href={`#${bird}`} transform="translate(548 234) rotate(-12) scale(.85)"/>
        <use href={`#${bird}`} transform="translate(587 212) rotate(11) scale(.64)"/>
        <use href={`#${bird}`} transform="translate(596 247) scale(.47)"/>
        <use href={`#${bird}`} transform="translate(1290 310) rotate(15) scale(.84)"/>
        <use href={`#${bird}`} transform="translate(1258 289) rotate(-10) scale(.5)"/>
      </g>
      <g className="horizon">
        <path fill="currentColor" opacity=".25" d="M0 300Q24 270 82 306T194 341T298 330T454 349Q510 289 579 312T655 294Q724 259 793 324T960 317T1114 292Q1183 236 1230 297T1342 311Q1391 280 1440 271V365H0Z"/>
        <path fill="currentColor" opacity=".37" d="M0 313Q52 308 90 339T260 355L340 367H0ZM417 364Q465 358 522 335T620 345Q643 324 680 324T807 365ZM1040 365Q1111 302 1160 331T1285 352Q1312 324 1360 329T1440 300V366Z"/>
        <path fill="currentColor" opacity=".65" d="M1440 340Q1405 333 1383 350T1274 375L1440 379ZM0 342Q28 331 60 356L153 374H0Z"/>
      </g>
      <g className="stars" fill="white">
        {Array.from({ length: 92 }, (_, i) => <circle key={i} cx={i * 433.12 % 1440} cy={(i ** 2 * 9.84) % 330} r={i % 3 * .6 + .36}/>)}
      </g>
      <g className="ripples" fill="white">
        {Array.from({ length: 320 }, (_, i) => {
          const x = (i * 756.27) % 1480 - 20
          const y = 369 + (i ** 2 * 59.47) % 550
          return i % 17 === 0 ? <use key={i} href={`#${sparkle}`} x={x} y={y}/> :
            <ellipse key={i} cx={x} cy={y} rx={3 + i % 21} ry={.5 + (y - 366) / 450} opacity={.18 + i % 7 * .089}/>
        })}
      </g>
    </svg>
  </div>
}
