// Shared vector parts for the stage and all the miniature vehicles in the catalogue.
export default function TownSymbols() {
  return (
    <svg className="town-symbols" width="0" height="0" aria-hidden="true">
      <defs>
        <linearGradient id="leSky" x2="0" y2="1">
          <stop stopColor="var(--town-sky)" />
          <stop offset="1" stopColor="var(--town-air)" />
        </linearGradient>
        <linearGradient id="leGold" x2="0" y2="1">
          <stop stopColor="#ffe777" />
          <stop offset=".6" stopColor="#ffca3e" />
          <stop offset="1" stopColor="#ffa127" />
        </linearGradient>
        <linearGradient id="leGlass" x2="0.3" y2="1">
          <stop stopColor="#227998" />
          <stop offset="1" stopColor="#65c5ce" />
        </linearGradient>
        <linearGradient id="leFruit" x2=".25" y2="1">
          <stop stopColor="#ff7951" />
          <stop offset=".54" stopColor="#fa4334" />
          <stop offset="1" stopColor="#cb2537" />
        </linearGradient>
        <linearGradient id="leWood" x2="0" y2="1">
          <stop stopColor="#fbba52" />
          <stop offset="1" stopColor="#d87c39" />
        </linearGradient>
        <g id="leCloud" fill="var(--town-cloud)">
          <path d="M0 0C-22 0-22-18-1-18C2-39 24-42 35-33C48-67 97-49 94-21C122-24 137 0 111 0Z" />
          <rect x="40" y="7" width="51" height="4" rx="2" />
        </g>
        <g id="leTree">
          <path d="M-8 0L-4-68H5L10 0Z" fill="#945b36" />
          <path d="M0-20L18-40M-1-32L-19-54" stroke="#945b36" strokeWidth="7" strokeLinecap="round" />
          <path d="M0-38C-38-22-56-58-36-79C-40-120 21-138 30-85C61-64 38-29 0-38" fill="var(--town-pine)" />
          <path d="M-9-49C-32-40-52-66-35-85C-32-123 17-126 24-91C45-71 20-43-9-49" fill="var(--town-leaf)" />
          <ellipse cx="-13" cy="-99" rx="13" ry="6" fill="#b6e864" transform="rotate(-32 -13 -99)" />
        </g>
        <g id="leBush">
          <path d="M-52 0C-60-19-35-37-23-26C-13-59 26-52 26-25C44-34 63-12 50 0Z" fill="var(--town-pine)" />
          <path d="M-52 0C-59-20-36-36-22-26C-14-53 22-53 26-25Q11-27 4-9Q-20-19-21 0" fill="var(--town-leaf)" />
          <path d="M-23-23q-11-8-14 2q6 5 14-2M-13-28q7-12 17-8q-1 8-17 8" fill="#95db73" />
        </g>
        <g id="leFlw">
          <path
            d="M0 1V20M0 17Q-13 14-13 6Q-4 5 0 17M0 13Q5 2 13 4Q12 12 0 13"
            stroke="#449960"
            strokeWidth="3"
            fill="#449960"
          />
          <g fill="currentColor">
            <circle cy="-7" r="6" />
            <circle cx="7" cy="-2" r="6" />
            <circle cx="5" cy="6" r="6" />
            <circle cx="-5" cy="6" r="6" />
            <circle cx="-7" cy="-2" r="6" />
          </g>
          <circle r="5" fill="#ffc43b" />
        </g>
        <g id="leRabbit">
          <ellipse cy="-32" rx="32" ry="33" fill="#ffefd6" />
          <g fill="#fffaf1" stroke="#f5d6b2" strokeWidth="2">
            <ellipse cx="-18" cy="-6" rx="17" ry="9" />
            <ellipse cx="18" cy="-6" rx="17" ry="9" />
            <path d="M-33-81Q-61-154-34-154Q-16-154-12-91M7-91Q9-153 29-153Q54-153 29-80" />
          </g>
          <path d="M-31-93Q-45-140-34-141Q-26-142-20-94M15-94Q18-141 29-141Q41-142 25-94" fill="#ffacaa" />
          <path d="M-29-47Q0-61 29-47L23-19Q0-9-23-19Z" fill="#229e96" />
          <ellipse cy="-27" rx="6" ry="5" fill="#ffcf58" />
          <ellipse
            opacity="var(--resting-paws,1)"
            cx="-30"
            cy="-31"
            rx="10"
            ry="14"
            fill="ivory"
            transform="rotate(-26 -30 -31)"
          />
          <ellipse
            opacity="var(--resting-paws,1)"
            cx="30"
            cy="-31"
            rx="10"
            ry="14"
            fill="ivory"
            transform="rotate(26 30 -31)"
          />
          <path
            d="M-49-68C-49-95-27-107 0-107S49-95 49-68C51-47 28-37 0-37S-51-47-49-68Z"
            fill="#fffaf1"
            stroke="#f5d6b2"
            strokeWidth="1.6"
          />
          <g className="leBlink">
            <g fill="#482733">
              <ellipse cx="-18" cy="-73" rx="6.4" ry="8" />
              <ellipse cx="18" cy="-73" rx="6.4" ry="8" />
            </g>
            <g fill="white">
              <circle cx="-20" cy="-76" r="2.6" />
              <circle cx="16" cy="-76" r="2.6" />
            </g>
          </g>
          <g fill="#ffac9b">
            <ellipse cx="-29" cy="-61" rx="9" ry="4.5" />
            <ellipse cx="29" cy="-61" rx="9" ry="4.5" />
          </g>
          <path d="M-7-60Q0-51 7-60M0-64V-57" fill="none" stroke="#8a4742" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M-5-66Q0-70 5-66Q1-57-5-66" fill="#ed847f" />
        </g>
        <g id="leTire">
          <circle r="22" fill="#273443" />
          <circle r="16" fill="#4f586b" />
          <circle r="12" fill="#fff2d4" />
          <circle r="6" fill="#ff9e2c" />
          <path d="M0-9v2M9 0h-2M0 9V7M-9 0h2" stroke="#c3976a" strokeLinecap="round" strokeWidth="2.5" />
        </g>
        <g id="leApple">
          <path d="M0-24Q-3-41 9-47" stroke="#6b3c2b" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M3-34Q11-56 38-49Q31-26 3-34" fill="#97df41" />
          <path d="M2-34Q12-41 25-43" fill="none" stroke="#5ca129" strokeWidth="2" />
          <path
            d="M0-26C-36-46-54-11-32 22C-22 37-13 38 0 34C17 40 27 35 36 14C51-22 26-41 0-26Z"
            fill="url(#leFruit)"
          />
          <path d="M-28-4Q-27-18-16-19" fill="none" stroke="#ffdfb1" strokeLinecap="round" strokeWidth="7" />
          <ellipse cx="21" cy="16" rx="6" ry="4" fill="#ff917d" />
        </g>
        <g id="leHeart">
          <path d="M0 12C-34-10-12-24 0-12C13-24 34-10 0 12Z" fill="#ff5860" stroke="#ffebc8" strokeWidth="2.6" />
        </g>
      </defs>
    </svg>
  );
}
