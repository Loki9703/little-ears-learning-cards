import { grid, ground } from "./park";
import { fishPond, LakeFish } from "./LakeFish";

export const discoveries = {
  shanFish: fishPond,
  shanCarousel: { name: "转动旋转木马", ...ground(467, 922), width: 126, height: 126 },
  shanBloom: { name: "花丛找蝴蝶", ...ground(408, 1124), width: 109, height: 76 },
};
export type Discovery = keyof typeof discoveries;
const ids = Object.keys(discoveries) as Discovery[];

export function activityAt(x: number, y: number) {
  return ids.find(id => {
    const spot = discoveries[id];
    return Math.abs(x - spot.x) <= spot.width * grid / 2 && Math.abs(y - spot.y) <= spot.height * grid / 2;
  });
}

function Horses() {
  return <svg width="110" height="44" viewBox="0 0 110 44" aria-hidden="true">
    {[-1,0,1].map(i=><g key={i} transform={`translate(${55+34*i} 0)`}>
      <g className="sf-pony" style={{ animationDelay: i * -.72 + "s" }}>
        <path d="M0 0V42" stroke="#9f5937" strokeWidth="5"/>
        <path d="M0 0V42" stroke="#ffe07c" strokeWidth="3"/>
        <g transform={`translate(0 ${i===0 ? 26 : 19}) scale(.75)`} stroke="#97442c" strokeWidth="2">
          <path d="M-12 3Q-25 10 -19 -2L-12 -6" fill="#ff8125"/>
          <path d="M-9 0L-16 10M3 0L14 9" stroke="#fff4ca" strokeWidth="5" strokeLinecap="round"/>
          <path d="M-14 5Q-18 -13 2 -6L6 -18Q12 -24 17 -15L22 -9L19 -4L13 -6Q10 8 -14 5Z" fill={i ? "#9cecec" : "#fffadc"}/>
          <path d="M-10 -7H2L0 0H-7Z" fill="#f15d45" stroke="none"/>
          <circle cx="12" cy="-13" r="1.6" fill="#3a2f32" stroke="none"/>
        </g>
      </g>
    </g>)}
  </svg>;
}

function Butterflies() {
  return <svg width="124" height="100" viewBox="0 0 124 100" aria-hidden="true">
    {[0,1,2].map(i=><g transform={`translate(${24+i*39} ${35+i*12})`} key={i}>
      <g className="sf-flutter" style={{animationDelay: -i*.38+"s"}}>
        <path d="M-1 1Q-32 -23 -14 4Q-19 17 0 9Q19 17 14 4Q32 -23 1 1"
          fill={["#fb9062","#b68af5","#ffd842"][i]} stroke="#8d4848" strokeWidth="2"/>
        <path stroke="#64354e" strokeWidth="3.5" strokeLinecap="round" d="M0 0V10"/>
      </g>
    </g>)}
  </svg>;
}

export function Discoveries({ current, play, focus, greeting }: {
  current?: Discovery; greeting: number; play: (id: Discovery) => void; focus: (id: Discovery) => void;
}) {
  return ids.map(id=>{
    const { x,y,width,height,name } = discoveries[id];
    return <button className="sf-toy" data-toy={id} key={id} type="button" aria-label={name}
      data-active={current===id} style={{ left:x, top:y, width, height, transform: "scale("+grid+")" }}
      onFocus={e=>{ if (e.currentTarget.matches(":focus-visible")) focus(id); }}
      onClick={e=>{ if (e.detail===0) play(id); }}>
      {id==="shanCarousel" ? <Horses key={greeting}/> : id==="shanFish" ? <LakeFish/> : <Butterflies key={greeting}/>}
    </button>;
  });
}
