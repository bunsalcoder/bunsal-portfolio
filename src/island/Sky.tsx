export function Sky({ idPrefix = 'sky' }: { idPrefix?: string }) {
  const vapor = `${idPrefix}-vapor`
  const cloud = `${idPrefix}-cloud`
  const bird = `${idPrefix}-bird`
  const sparkle = `${idPrefix}-sparkle`
  const wave = `${idPrefix}-wave`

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
        <g id={wave}>
          <path fill="currentColor" opacity=".32" d="M-112 3C-68 5 -50 -15 -8 -10S51 10 111 1Q70 14 19 6T-45 2Q-78 9 -112 3"/>
          <path d="M-92 2C-56 0 -49 -15 -8 -11Q13 -9 38 1C-28 -16 -47 2 -92 2M46 3Q72 6 97 2Q75 10 46 3"/>
          <path opacity=".65" d="M-52 9Q-23 3 5 9Q-23 7 -52 9M14 10l22 2 -14 1Z"/>
        </g>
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
      <g className="sea" fill="white">
        {/* Foreshorten the distant rows, including how far each crest travels. */}
        {Array.from({ length: 80 }, (_, i) => {
          const row = Math.floor(i / 8)
          const depth = (row + (i * .618 % 1)) / 10
          const x = (i % 8) * 195 + (row * 117 + i * 37) % 165 - 85
          const y = 376 + 510 * depth ** 1.4
          const width = .46 + .5 * depth + i % 3 * .14
          return <g key={i} transform={`translate(${x} ${y}) scale(${width} ${.22 + depth})`}>
            <use className="sea-wave" href={`#${wave}`} style={{
              animationDelay: `${-(i * 1.73 % 7)}s`, animationDuration: `${4.6 + i % 5 * .47}s`,
            }}/>
          </g>
        })}
        <g className="ripples">
          {Array.from({ length: 240 }, (_, i) => {
            const x = (i * 756.27) % 1480 - 20
            const y = 375 + (i ** 2 * 59.47) % 550
            return i % 17 === 0 ? <use key={i} className="glint" href={`#${sparkle}`} x={x} y={y}/> :
              <ellipse key={i} cx={x} cy={y} rx={3 + i % 21} ry={.5 + (y - 366) / 450} opacity={.18 + i % 7 * .089}/>
          })}
        </g>
      </g>
    </svg>
  </div>
}
