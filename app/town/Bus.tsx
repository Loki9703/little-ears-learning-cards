import { useId } from "react";

export function Bus({ rider, door }: { rider: boolean; door: number }) {
  const clip = useId();
  return (
    <>
      <path
        d="M-112-35V-104Q-112-134-80-134H65Q91-134 99-105L111-69V-27Q111-15 93-15H-91Q-112-15-112-35"
        fill="#ce6526"
      />
      <path
        d="M-112-38V-108Q-112-138-80-138H65Q91-138 99-109L111-73V-33Q111-22 93-22H-91Q-112-22-112-38"
        fill="url(#leGold)"
      />
      <path d="M-94-128H69" fill="none" stroke="#fff5b3" strokeWidth="5" strokeLinecap="round" />
      <path d="M-94-118H76Q82-118 86-105L98-76Q102-66 94-66H-94Q-103-66-103-75V-105Q-103-118-94-118Z" fill="#25506a" />
      <rect x="-98" y="-113" width="47" height="42" rx="6" fill="url(#leGlass)" />
      <rect x="-45" y="-113" width="50" height="42" rx="6" fill="url(#leGlass)" />
      <path d="M55-112H74Q79-112 82-104L93-77Q95-71 89-71H55Z" fill="url(#leGlass)" />
      <path
        d="M-76-112H-59L-80-72H-95ZM-28-112H-17L-38-72H-44V-81ZM69-112H78L60-72H55V-84Z"
        fill="#d1fbff"
        opacity=".34"
      />
      <clipPath id={clip}>
        <rect x="-45" y="-113" width="50" height="42" rx="6" />
      </clipPath>
      <g visibility={rider ? "visible" : "hidden"} clipPath={`url(#${clip})`}>
        <use href="#leRabbit" transform="translate(-20 -56) scale(.37)" />
      </g>
      <path d="M-112-55H29V-39H-112Z" fill="#fff5cf" />
      <path d="M-111-35H108V-29Q108-19 90-19H-92Q-111-19-111-35" fill="#ee7035" />
      <g fill="#2b3643">
        <path d="M-96-18a29 29 0 0 1 58 0Z" />
        <path d="M38-18a29 29 0 0 1 58 0Z" />
      </g>
      <rect x="8" y="-118" width="44" height="91" rx="6" fill="#3e4145" />
      <path d="M12-33H47M12-39H47" stroke="#ef9b44" strokeWidth="3" />
      <g transform={`translate(${-37 * door} 0)`}>
        <rect x="10" y="-116" width="40" height="86" rx="4" fill="#265269" />
        <rect x="14" y="-111" width="32" height="73" rx="3" fill="url(#leGlass)" />
        <path d="M30-114v78" stroke="#265269" strokeWidth="4" />
      </g>
      <rect x="-116" y="-34" width="18" height="15" rx="6" fill="#fdf6de" />
      <rect x="98" y="-34" width="18" height="15" rx="6" fill="#fdf6de" />
      <rect x="-113" y="-60" width="9" height="17" rx="4" fill="#ef5346" />
      <circle cx="105" cy="-48" r="7" fill="#fffad6" />
      <path d="M90-101L110-104V-91" fill="none" stroke="#2a4053" strokeWidth="5" />
      <rect x="103" y="-98" width="15" height="23" rx="6" fill="#285475" />
      <path d="M-21-61l4 9 10 1-8 7 2 9-8-5-9 5 2-9-7-7 10-1Z" fill="#ee7346" />
      <g fill="#4f3022">
        <ellipse cx="63" cy="-55" rx="3.6" ry="5" />
        <ellipse cx="91" cy="-55" rx="3.6" ry="5" />
      </g>
      <path d="M71-50Q77-41 83-50" fill="none" stroke="#713928" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M59-47H63M91-47H95" stroke="#fa8b5e" strokeWidth="5" strokeLinecap="round" />
    </>
  );
}
