import type { ReactNode } from "react";
import type { JointName } from "./joints";

type Placement = { x?: number; y?: number; angle?: number; size?: number; flip?: boolean };

export function Joint({ part, x = 0, y = 0, angle = 0, size = 1, flip, children }:
  Placement & { part: JointName; children: ReactNode }) {
  const placement = `rotate(${angle}) scale(${flip ? -size : size} ${size})`;
  // The head and scarf move towards the centre as the body turns.
  if (part === "head" || part === "scarf") {
    return <g transform={`translate(${x} ${y})`}>
      <g data-joint={part} data-origin-x={x}><g transform={placement}>{children}</g></g>
    </g>;
  }
  const hidden = part === "splash" || part === "roosterFarEye" || part === "farEye" || part === "bleat" || part === "gooseFarWing";
  return <g transform={`translate(${x} ${y}) ${placement}`}>
    <g data-joint={part} transform={hidden ? "scale(0)" : undefined}>{children}</g>
  </g>;
}

export function Shade({ id, light, dark }: { id: string; light: string; dark: string }) {
  return <linearGradient id={id} x2="0" y2="1">
    <stop stopColor={light} /><stop offset="1" stopColor={dark} />
  </linearGradient>;
}

export function Eye({ x = 0, y = 0, size = 1 }: Placement) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <g data-joint="lid">
      <ellipse fill="#392224" rx="5.7" ry="6.6" />
      <path fill="#945030" d="M-4 2Q0 5 4 2C3 7-3 7-4 2Z" />
      <circle cx="-1.7" cy="-2.4" r="1.9" fill="white" />
      <circle cx="2" cy="1.1" r=".85" fill="#FFEABD" />
    </g>
    <g data-joint="blink" transform="scale(0)">
      <path d="M-4.6 1Q0-3.6 4.6 1" fill="none" stroke="#392224" strokeWidth="2.1" strokeLinecap="round" />
    </g>
  </g>;
}

export function Eyes({ x = 0, y = 0, size = 1, gap = 14, blush = "#FF9080" }:
  Placement & { gap?: number; blush?: string }) {
  return <g transform={`translate(${x} ${y})`}>
    {[-1, 1].map(side => <g key={side}>
      <ellipse cx={side * (gap + 3 * size)} cy={9 * size} rx={5.4 * size} ry={2.8 * size} opacity=".84" fill={blush} />
      <Eye x={side * gap} size={size} />
    </g>)}
  </g>;
}

export function Smile({ x = 0, y = 0, size = 1 }: Placement) {
  return <Joint part="smile" x={x} y={y} size={size}>
    <path fill="#58272B" d="M-8 0Q0 2 8 0C6 11-6 11-8 0Z" />
    <path fill="#FF7887" d="M-4.8 5.5Q0 2 4.8 5.5Q0 11-4.8 5.5Z" />
    <path fill="none" stroke="#482729" strokeWidth="1.8" strokeLinecap="round" d="M-8-.5Q0 2.5 8-.5" />
  </Joint>;
}

export function Muzzle({ x = 0, y = 0, size = 1, nose = "#412728", fur = "#FFF7E4" }:
  Placement & { nose?: string; fur?: string }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path fill={fur} d="M0-3C-10-7-18 1-14 9Q-10 16 0 14Q10 16 14 9C18 1 10-7 0-3Z" />
    <Smile y={6} size={.79} />
    <path fill="none" stroke="#502C28" strokeWidth="1.8" strokeLinecap="round" d="M0 2V5Q-4 9-7.5 5M0 5Q4 9 7.5 5" />
    <path fill={nose} d="M-5.6-1.8C-5.6-5.8 5.6-5.8 5.6-1.8C5.6.5 2.2 3.7 0 3.7S-5.6.5-5.6-1.8Z" />
    <ellipse cx="-1.5" cy="-2.1" rx="2" ry=".85" fill="#FFF" opacity=".38" />
  </g>;
}

const scarves = {
  mint: ["#20AE93", "#17786B"],
  sky: ["#429DE0", "#306EAF"],
  berry: ["#F85F72", "#BC4055"],
  grape: ["#9472D9", "#704DAF"],
  tangerine: ["#FF8D3C", "#CC5828"],
};

export function Heart({ x = 0, y = 0, size = 1, fill = "#FFE37C" }: Placement & { fill?: string }) {
  return <path transform={`translate(${x} ${y}) scale(${size})`} fill={fill}
    d="M0-2C-4-7-10-1 0 5C10-1 4-7 0-2Z" />;
}

export function Scarf({ x, y, angle, size, color = "mint" }: Placement & { color?: keyof typeof scarves }) {
  const [light, dark] = scarves[color];
  return <Joint part="scarf" x={x} y={y} angle={angle} size={size}>
    <path fill={dark} d="M-24-5Q-26-10-18-10H18Q27-10 24-3C20 6 9 19 2 23Q0 24-3 22C-13 16-21 5-24-5Z" />
    <path fill={light} d="M-24-5Q-4 5 24-5C21 3 9 16 2 20Q0 22-3 20Q-18 11-24-5Z" />
    <Heart y={11} size={.82} />
  </Joint>;
}

export function Collar({ x, y, size, angle, color }: Placement & { color: "berry" | "sky" }) {
  const [strap, edge] = scarves[color];
  return <Joint part="scarf" x={x} y={y} size={size} angle={angle}>
    <path fill={edge} d="M-18-6Q-2 2 18-6L17 .2Q0 10-18 0Z" />
    <path fill={strap} d="M-18-6Q-2 2 18-6L17-1.5Q0 8-18-1.4Z" />
    <path fill="none" stroke="#864620" strokeWidth="1.7" strokeLinecap="round" d="M-2 2V7" />
    <circle cx="-2" cy="10" r="5.6" fill="#D68432" />
    <circle cx="-2" cy="9.3" r="5.1" fill="#FFD357" />
    <Heart x={-2} y={9.5} size={.53} fill="#AF632A" />
    <path d="M-5 7Q-4 5.8-2.8 5.8" stroke="#FFF8B3" strokeWidth="1.2" strokeLinecap="round" fill="none" />
  </Joint>;
}
