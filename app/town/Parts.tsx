export function Wheel({ x, r = 22, travel, y = -r }: { x: number; r?: number; travel: number; y?: number }) {
  return <use href="#leTire" transform={`translate(${x} ${y}) rotate(${(travel / r) * 57.296}) scale(${r / 22})`} />;
}

export function Smile({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <g fill="#3e3141" className="leBlink">
        <ellipse cx="-14" rx="4" ry="5.5" />
        <ellipse cx="14" rx="4" ry="5.5" />
      </g>
      <path d="M-6 5Q0 14 6 5" stroke="#682f27" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M-20 8h5M15 8h5" stroke="#ff9581" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

export function Cross({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <circle r="25" fill="#fffaf1" />
      <path d="M-7-19H7V-7H19V7H7V19H-7V7H-19V-7H-7Z" fill="#f15450" />
    </g>
  );
}

export function Crate({ x = 0, y = 0, apples = false }: { x?: number; y?: number; apples?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {apples &&
        [-17, 4, 20].map((n, i) => (
          <use key={n} href="#leApple" transform={`translate(${n} ${i === 1 ? -51 : -45}) scale(.33)`} />
        ))}
      <rect x="-30" y="-45" width="60" height="44" rx="4" fill="#ffbd61" stroke="#aa6034" strokeWidth="4" />
      <path d="M-23-39L23-7M-23-7L23-39" stroke="#cd793d" strokeWidth="6" />
      <path d="M-27-42H27M-27-5H27" stroke="#ffdd8d" strokeWidth="5" />
    </g>
  );
}
export function Friend({ bear = false, hurt = false }: { bear?: boolean; hurt?: boolean }) {
  if (!bear)
    return (
      <>
        <use href="#leRabbit" />
        {hurt && (
          <g transform="translate(18 -99) rotate(17)">
            <rect x="-15" y="-8" width="30" height="16" rx="4" fill="#ffe395" />
            <Cross x={0} y={0} size={0.33} />
          </g>
        )}
      </>
    );
  return (
    <g>
      <g fill="#ae633e">
        <circle cx="-34" cy="-94" r="18" />
        <circle cx="34" cy="-94" r="18" />
        <ellipse cy="-30" rx="33" ry="31" />
      </g>
      <g fill="#fbc086">
        <circle cx="-34" cy="-94" r="10" />
        <circle cx="34" cy="-94" r="10" />
        <ellipse cy="-21" rx="18" ry="16" />
      </g>
      <path d="M-31-48H31Q0-6-31-48" fill="#2f9889" />
      <ellipse cy="-72" rx="49" ry="40" fill="#df914e" />
      <ellipse cy="-58" rx="19" ry="15" fill="#fff0cd" />
      <Smile x={0} y={-72} size={1.35} />
      <ellipse cy="-65" rx="7" ry="4" fill="#542e29" />
      <ellipse cx="-24" cy="-5" rx="16" ry="9" fill="#be723e" />
      <ellipse cx="24" cy="-5" rx="16" ry="9" fill="#be723e" />
    </g>
  );
}

export function Helmet({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="29" fill="#fde1aa" />
      <Smile x={7} y={4} size={0.85} />
      <path d="M-31 8Q-39-38 4-37Q32-35 36-9L-10-4L-14 15Q-26 23-31 8" fill={color} />
      <path d="M-24-16Q-14-31 5-30" stroke="#fff5c9" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M-10 10Q-2 28 16 24" fill="none" stroke="#443852" strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

export function Lamp({ x, y, on }: { x: number; y: number; on: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-20" y="-13" width="40" height="14" rx="6" fill="#f04a43" />
      <path d="M0-13H14Q20-13 20-8V0H0Z" fill="#4389cf" />
      <rect x="-23" y="-2" width="46" height="5" rx="2.5" fill="#38586c" />
      {on && (
        <g className="town-siren">
          <ellipse cy="-7" rx="31" ry="20" fill="#ffd84d" opacity=".55" />
          <path d="M-30-15L-40-22M0-22V-31M30-15L40-22" stroke="#fff0a3" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}
