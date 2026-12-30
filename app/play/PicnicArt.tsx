import { memo } from "react";

export const PicnicArt = memo(function PicnicArt() {
  return (
    <svg className="world" viewBox="0 0 720 420" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="ep-sky" x2="0" y2="1">
          <stop stopColor="var(--sky)" />
          <stop offset=".61" stopColor="var(--mist)" />
        </linearGradient>
        <linearGradient id="ep-leaf" x2=".18" y2="1">
          <stop stopColor="#a1df63" />
          <stop offset="1" stopColor="#4ebf6c" />
        </linearGradient>
        <linearGradient id="ep-tree" x2=".1" y2="1">
          <stop stopColor="#63d585" />
          <stop offset="1" stopColor="#23a877" />
        </linearGradient>
        <linearGradient id="ep-red" x2=".24" y2="1">
          <stop stopColor="#ff8772" />
          <stop offset=".67" stopColor="#ff5148" />
          <stop offset="1" stopColor="#eb3344" />
        </linearGradient>
        <linearGradient id="ep-gold" x2=".18" y2="1">
          <stop stopColor="#ffda58" />
          <stop offset="1" stopColor="#ff8a1d" />
        </linearGradient>
        <linearGradient id="ep-bus" x2="0" y2="1">
          <stop stopColor="#ffe180" />
          <stop offset="1" stopColor="#ffb134" />
        </linearGradient>
        <pattern id="ep-cloth" patternUnits="userSpaceOnUse" width="27" height="22">
          <rect width="27" height="22" fill="#fff5d5" />
          <path d="M0 6H27M7 0V22" stroke="#ff8374" strokeOpacity=".43" strokeWidth="12" />
        </pattern>
        <g id="ep-cloud" fill="var(--cloud)">
          <path d="M-65 0c-12 0-9-23 7-27 5-2 12-1 17 0a35 35 0 0 1 69-3q27-13 32 13c23-6 25 17 13 17Z" />
        </g>
        <g id="ep-sprig" fill="#1c9866">
          <path d="M0 0Q-30 0-25-18Q-5-20 0 0M1 0Q-3-29 18-28Q23-8 1 0" />
        </g>
        <g id="ep-flower">
          <path d="M0-5V12" fill="none" stroke="#2f9f66" strokeWidth="4" strokeLinecap="round" />
          <path
            d="M-4 0C-18 0-12-13-6-8C-9-21 8-21 5-8C14-16 19 0 6 0C14 10 0 12 0 3C-5 15-16 4-4 0"
            fill="currentColor"
          />
          <circle cy="-3" r="4.5" fill="#ffbf3a" />
        </g>
        <g id="ep-spark">
          <path d="M0-17Q1-1 13 0Q1 1 0 17Q-1 1-13 0Q-1-1 0-17" fill="#fff9c9" />
        </g>
        <g id="ep-apple">
          <path d="M1-33Q-3-56 10-65" fill="none" stroke="#814031" strokeWidth="8" strokeLinecap="round" />
          <path d="M0-46Q-35-39-37-69Q-8-74 0-46" fill="#bced63" stroke="#238450" strokeWidth="3.5" />
          <path
            d="M0-37C-36-55-58-22-48 12C-38 49-20 54-1 46C20 54 38 48 48 12C58-23 35-56 0-37Z"
            fill="url(#ep-red)"
            stroke="#c33538"
            strokeWidth="4"
          />
          <path d="M-44 16Q-22 48 7 36Q32 38 46 12C39 38 25 54-1 44Q-29 56-44 16" fill="#d62139" opacity=".32" />
          <path d="M-32 -9Q-31-22-20-23" fill="none" stroke="#ffe5c5" strokeWidth="10" strokeLinecap="round" />
          <circle cx="-32" cy="5" r="3.7" fill="#ffb293" />
        </g>
        <g id="ep-orange">
          <path d="M2-35Q-5-65-12-67" fill="none" stroke="#874b24" strokeWidth="7" strokeLinecap="round" />
          <path d="M-4-50Q5-80 43-62Q34-37-4-50" fill="#c3eb66" stroke="#238450" strokeWidth="3.5" />
          <ellipse cy="3" rx="49" ry="47" fill="url(#ep-gold)" stroke="#eb761d" strokeWidth="4" />
          <path d="M-10-39Q0-45 11-39" stroke="#d2711e" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M-32-6Q-29-18-21-21" fill="none" stroke="#fff0ab" strokeWidth="10" strokeLinecap="round" />
          <g fill="#ec7415">
            <circle cx="14" cy="28" r="3" />
            <circle cx="22" cy="16" r="3" />
            <circle cx="28" cy="25" r="2.4" />
            <circle cx="-32" cy="8" r="3" />
          </g>
        </g>
        <g id="ep-focus">
          <circle r="64" fill="#fffbd4" opacity=".15" />
          <circle
            r="64"
            stroke="#fff7b1"
            strokeDasharray="2 13.5"
            strokeLinecap="round"
            strokeWidth="6"
            fill="none"
          />
          <use href="#ep-spark" x="47" y="-38" />
          <use href="#ep-spark" transform="translate(-53 33) scale(.83)" />
        </g>
        <g id="ep-wheel">
          <circle r="24" fill="#273942" />
          <circle r="15" fill="#53616a" />
          <circle r="11.5" fill="#fff7dc" />
          <circle r="5" fill="#ffad34" />
          <path d="M-14-11Q-6-20 5-17" fill="none" stroke="#89939a" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g id="ep-eye">
          <ellipse rx="6.8" ry="9" fill="#483332" />
          <circle cx="-2" cy="-3.3" r="2.6" fill="#fff" />
        </g>
        <path id="ep-heart" d="M0 13C-28-3-12-20 0-9C12-20 28-3 0 13Z" fill="currentColor" />
        <g id="ep-ear">
          <path d="M-15 6C-28-27-24-81-4-84C17-87 20-30 13 5" fill="#fffdf2" stroke="#a56750" strokeWidth="3.5" />
          <path d="M-7-7Q-20-66-4-69Q10-66 5-7" fill="#ffb0a6" />
        </g>
        <g id="ep-fence">
          <path d="M-7 0V-31L0-37L7-31V0" fill="#fff8dc" stroke="#e3d2a0" strokeWidth="1.5" />
        </g>
      </defs>
      <rect width="720" height="420" fill="url(#ep-sky)" />
      <g className="daylight" transform="translate(437 66)">
        <circle r="52" fill="#fff296" opacity=".32" />
        <path
          d="M0-43V-52M0 43V52M43 0H52M-43 0H-52M31-31L37-37M-31 31L-37 37M31 31L37 37M-31-31L-37-37"
          stroke="#fffbc9"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle r="34" fill="#ffda5a" stroke="#fff3ae" strokeWidth="4" />
      </g>
      <path className="moon" d="M443 25A39 39 0 1 0 474 78A35 35 0 0 1 443 25" fill="#fff0af" />
      <use href="#ep-cloud" transform="translate(353 115) scale(.66)" />
      <use href="#ep-cloud" transform="translate(593 71) scale(.78)" />
      <path d="M99 209Q239 66 422 178Q557 57 774 190V275H100Z" fill="var(--far)" />
      <path d="M150 176Q318 126 467 194Q619 120 720 157V280H120Z" fill="var(--hill)" />
      <g transform="translate(393 220)" strokeLinejoin="round">
        <path d="M-61 0V-42L-24-69L12-42V0" fill="#ffedb3" />
        <path d="M12 0V-43H45V0" fill="#f7ce8d" />
        <path d="M-69-39L-25-74H11L54-39H10L-25-65L-58-39Z" fill="#ed815c" stroke="#ed815c" strokeWidth="4" />
        <path d="M-38 0V-18A12 12 0 0 1-14-18V0" fill="#38a297" />
        <circle cx="-25" cy="-44" r="8" fill="#73cdd5" stroke="#fff9da" strokeWidth="3" />
        <rect x="19" y="-29" width="17" height="16" rx="3" fill="#82ccd4" stroke="#fff9da" strokeWidth="3" />
        <path d="M89-3V-53M-78 0V-23" stroke="#966548" strokeWidth="9" />
        <path d="M69-54Q92-134 112-54Q129-20 90-21Q50-19 69-54" fill="#279869" />
        <path d="M-107-34C-101-68-71-77-56-45C-39-12-112-3-107-34" fill="#35aa70" />
      </g>
      <path d="M0 222Q135 205 302 217Q446 203 583 216Q676 224 720 198V420H0Z" fill="var(--grass)" />
      <g transform="translate(271 242)">
        <path d="M0-20H290M0-7H290" stroke="#fff8da" strokeWidth="7" />
        <use href="#ep-fence" x="12" />
        <use href="#ep-fence" x="50" />
        <use href="#ep-fence" x="88" />
        <use href="#ep-fence" x="126" />
        <use href="#ep-fence" x="164" />
        <use href="#ep-fence" x="202" />
        <use href="#ep-fence" x="240" />
        <use href="#ep-fence" x="278" />
      </g>
      <path
        d="M-5 256Q20 161 82 238Q130 178 206 238Q223 199 266 224Q285 194 317 222Q344 201 358 252Z"
        fill="#55b65d"
      />
      <path d="M640 265Q632 200 679 201Q689 159 736 172V278Z" fill="#46b26a" />
      <path d="M0 0H44Q31 39 2 56Z" fill="#2fa569" />
      <g strokeLinejoin="round" strokeLinecap="round">
        <path
          d="M191 246Q218 219 208 120L195 76H220L230 117L274 70L288 81L240 146Q228 207 252 245Z"
          fill="#a96744"
        />
        <path d="M223 154Q216 204 229 230" stroke="#c68454" strokeWidth="10" fill="none" />
        <path
          d="M101-8C96-41 201-50 245-11C310-34 356 4 342 45C399 83 339 134 304 118C289 161 225 159 205 139C141 183 92 128 120 78C82 52 84 20 101-8"
          fill="#248e60"
        />
        <path
          d="M99-13C138-55 219-60 254-13C312-32 357 9 336 46C378 81 335 125 296 105C269 143 235 143 207 118C143 169 91 114 118 67Z"
          fill="url(#ep-leaf)"
        />
        <path
          d="M29 259Q72 219 45 114L-26 60L-11 34L55 86L75 5H99L78 94L148 58L154 76L80 129Q78 220 107 259Z"
          fill="#9e583b"
        />
        <path d="M49 251Q75 208 64 122L47 102L66 108L116 81L71 128Q67 212 84 254Z" fill="#c87a48" />
        <path
          d="M-7-21H149Q189-1 166 46C224 69 194 143 145 127C135 178 68 189 41 156Q4 182-28 146Z"
          fill="#168860"
        />
        <path
          d="M-7-21H144Q184 3 154 48C213 63 183 126 133 109C117 155 70 163 37 135Q-5 167-30 120Z"
          fill="url(#ep-tree)"
        />
        <path d="M-10 27Q45-10 80 37Q100 5 133 39Q157 2 112-14H-10Z" fill="#98e271" />
      </g>
      <g opacity=".87">
        <use
          href="#ep-sprig"
          transform="translate(204 53) rotate(-21) scale(.68)"
          style={{ filter: "brightness(1.45)" }}
        />
        <use href="#ep-sprig" transform="translate(120 68) rotate(17) scale(.62)" />
        <use href="#ep-sprig" transform="translate(308 79) rotate(29) scale(.65)" />
        <use href="#ep-sprig" transform="translate(32 76) rotate(-27) scale(.57)" />
      </g>
      <g fill="#d0ef7b">
        <ellipse cx="286" cy="24" rx="15" ry="7" transform="rotate(22 286 24)" />
        <circle cx="310" cy="35" r="5" />
        <circle cx="84" cy="60" r="4" />
        <ellipse cx="68" cy="48" rx="10" ry="5" transform="rotate(27 68 48)" />
      </g>
      <path
        d="M0 265Q-6 217 39 238Q71 223 86 254Q126 213 142 254Q152 223 178 245Q200 218 219 254Z"
        fill="#47ad52"
      />
      <g color="#fff9da">
        <use href="#ep-flower" transform="translate(32 247) scale(.76)" />
        <use href="#ep-flower" transform="translate(115 245) scale(.63)" />
        <use href="#ep-flower" transform="translate(300 249) scale(.74)" />
        <use href="#ep-flower" transform="translate(465 248) scale(.62)" />
        <use href="#ep-flower" transform="translate(693 231) scale(.89)" />
        <use href="#ep-flower" transform="translate(337 263) scale(.56)" color="#ff918b" />
      </g>
      <path
        d="M0 307Q213 275 409 303T720 318V413Q360 365 0 426Z"
        fill="var(--road)"
        stroke="var(--edge)"
        strokeWidth="7"
      />
      <path
        d="M-19 365Q191 319 439 352T748 366"
        fill="none"
        stroke="#fff6cf"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray="39 38"
      />
      <g fill="#d59b50" opacity=".42">
        <ellipse cx="302" cy="315" rx="8" ry="3" />
        <ellipse cx="318" cy="320" rx="4" ry="2" />
        <ellipse cx="568" cy="375" rx="9" ry="3.5" />
        <ellipse cx="674" cy="343" rx="5" ry="2.8" />
      </g>
      <path d="M480 295L530 257H673L716 294L710 301H489Z" fill="#de7866" />
      <path
        d="M474 292L525 254Q528 251 539 251H670L719 290Q722 295 710 295H482Q471 295 474 292"
        fill="url(#ep-cloth)"
        stroke="#fff6dd"
        strokeWidth="4"
      />
      <g transform="translate(596 178)">
        <ellipse cy="84" rx="81" ry="13" fill="#8f5b47" opacity=".22" />
        <g className="rabbit-prompt hint">
          <ellipse cy="10" rx="102" ry="121" fill="#fff4a0" opacity=".38" />
          <ellipse
            cy="10"
            rx="102"
            ry="121"
            stroke="#fffadc"
            strokeDasharray="3 14"
            fill="none"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <use href="#ep-spark" x="-96" y="-25" />
          <use href="#ep-spark" x="95" y="51" />
        </g>
        <g className="bunny">
          <circle cx="55" cy="64" r="19" fill="#fffced" stroke="#b17959" strokeWidth="3" />
          <path
            d="M-45 68Q-43 20-13 18L23 24Q54 40 42 80Q-7 91-45 68Z"
            fill="#5dc9c0"
            stroke="#37746b"
            strokeWidth="3.5"
          />
          <g fill="#fffdf0" stroke="#a56750" strokeWidth="3">
            <ellipse cx="-39" cy="77" rx="23" ry="14" />
            <ellipse cx="39" cy="77" rx="23" ry="14" />
          </g>
          <path
            d="M-20 53L-7 67L2 56L17 68L26 54"
            fill="none"
            stroke="#ffefa3"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g className="head">
            <g transform="translate(-27 -38) rotate(-16)">
              <use className="ear" href="#ep-ear" />
            </g>
            <g transform="translate(25 -37) rotate(14)">
              <use className="ear" href="#ep-ear" />
            </g>
            <path
              d="M-72 2C-78-27-45-60-3-59C39-60 73-37 73 1C78 59-67 59-72 2Z"
              fill="#fffdf2"
              stroke="#a56750"
              strokeWidth="3.5"
            />
            <ellipse cx="-48" cy="14" rx="14" ry="8" fill="#ffb8a7" />
            <ellipse cx="44" cy="14" rx="14" ry="8" fill="#ffb8a7" />
            <g className="open-eyes">
              <use href="#ep-eye" x="-31" y="-4" />
              <use href="#ep-eye" x="24" y="-4" />
            </g>
            <path
              className="happy-eyes"
              d="M-40-2Q-31-18-22-3M15-3Q24-18 33-2"
              stroke="#513530"
              fill="none"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path d="M-10 4Q-4 0 2 4Q-3 13-10 4" fill="#a4564a" />
            <path
              d="M-15 12Q-10 20-4 11Q2 20 8 12"
              fill="none"
              stroke="#7e493a"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <ellipse className="mouth" cx="-4" cy="19" rx="9" ry="8" fill="#e97568" />
          </g>
          <g fill="#fffdf3" stroke="#a56750" strokeWidth="3.2">
            <g transform="translate(-45 49)">
              <ellipse className="paw" rx="14" ry="21" transform="rotate(-30)" />
            </g>
            <ellipse cx="42" cy="49" rx="14" ry="21" transform="rotate(30 42 49)" />
          </g>
        </g>
        <ellipse cy="102" rx="55" ry="13" fill="#269b9e" />
        <ellipse cy="98" rx="56" ry="13" fill="#faf7dc" stroke="#42c3bf" strokeWidth="4" />
        <ellipse cy="97" rx="42" ry="7" fill="#b3e5d5" />
        <g className="serving">
          <g transform="translate(-2 78)">
            <g className="for-apple">
              <path
                d="M-44-18Q-30 39 24 6Z"
                fill="#fff8bf"
                stroke="#ea3a46"
                strokeWidth="6"
                strokeLinejoin="round"
              />
              <path
                d="M-21 4Q34 37 46-23Z"
                fill="#fff8bf"
                stroke="#fa4b48"
                strokeWidth="6"
                strokeLinejoin="round"
              />
              <path d="M7 0l5 3M16-4l5 3" stroke="#945635" strokeWidth="3.5" strokeLinecap="round" />
            </g>
            <g className="for-orange">
              <path
                d="M-42-21A43 43 0 0 0 42-21Z"
                fill="#ffb334"
                stroke="#ff841e"
                strokeWidth="6"
                strokeLinejoin="round"
              />
              <path d="M-39-21H39M0-21L-27 5M0-21V15M0-21L26 4" fill="none" stroke="#fff3b9" strokeWidth="4" />
            </g>
          </g>
        </g>
        <g className="hearts" color="#fa5256">
          <use href="#ep-heart" x="-84" y="-39" />
          <use href="#ep-heart" transform="translate(80 -65) scale(1.3)" />
          <use href="#ep-heart" transform="translate(6 -94) scale(.7)" color="#ff8f84" />
        </g>
      </g>
      <g transform="translate(470 174)">
        <g className="bird">
          <path d="M-23 3L-45-5L-33 14L-15 16" fill="#318dde" />
          <path
            d="M-29 7Q-14 7-14-11A21 21 0 0 1 28-9C30 38-18 34-29 7Z"
            fill="#60c9fa"
            stroke="#328eca"
            strokeWidth="2.5"
          />
          <path d="M-6 21Q-2-1 25 4Q22 28-6 21" fill="#fff5bf" />
          <circle cx="14" cy="-12" r="4" fill="#423737" />
          <path d="M26-11L40-5L26 0" fill="#ff9833" />
          <path className="wing" d="M-4 5Q-18-26-35-19Q-36-5-20 4Q-39 2-26 12Q-13 18-4 5" fill="#368dd8" />
        </g>
        <g className="butterfly">
          <g className="wings" stroke="#c65734" strokeWidth="3">
            <path d="M0 0C-48-66-57-3-29 2C-48 31-11 32 0 4C11 32 48 31 29 2C57-3 48-66 0 0" fill="#ffac37" />
            <circle cx="-25" cy="-12" r="6" fill="#fff795" stroke="none" />
            <circle cx="25" cy="-12" r="6" fill="#fff795" stroke="none" />
          </g>
          <path d="M-9-16Q0-11 0-4Q0-11 9-16" stroke="#764736" strokeWidth="3" fill="none" strokeLinecap="round" />
          <ellipse rx="5" ry="15" fill="#764736" />
        </g>
      </g>
      <g transform="translate(150 340)">
        <g className="bus">
          <g className="car-prompt hint">
            <rect x="-127" y="-108" width="255" height="163" rx="52" fill="#fff4a0" opacity=".5" />
            <rect
              x="-128"
              y="-109"
              width="257"
              height="165"
              rx="53"
              fill="none"
              stroke="#fffef1"
              strokeWidth="7"
              strokeDasharray="3 14"
              strokeLinecap="round"
            />
            <use href="#ep-spark" x="-110" y="-89" />
            <use href="#ep-spark" x="111" y="-94" />
          </g>
          <ellipse cx="2" cy="39" rx="119" ry="13" fill="#9d7446" opacity=".3" />
          <g className="chassis">
            <path
              d="M-100 19V-37Q-100-65-74-65H49Q73-65 81-48L97-17Q111-14 111 1V15Q111 25 100 25H-93Q-100 25-100 19"
              fill="url(#ep-bus)"
              stroke="#b36532"
              strokeWidth="4"
            />
            <path d="M-98-8H99V9H-98" fill="#fff4d9" />
            <g fill="#88e2e4" stroke="#385664" strokeWidth="3.8">
              <rect x="-87" y="-51" width="44" height="37" rx="8" />
              <rect x="-35" y="-51" width="40" height="37" rx="8" />
              <path d="M15-43Q15-51 24-51H59Q68-51 71-43L86-14H15Z" />
            </g>
            <path
              d="M-75-43L-81-30M-62-43L-73-21M-17-44L-25-27"
              fill="none"
              stroke="#e8ffff"
              strokeOpacity=".76"
              strokeLinecap="round"
              strokeWidth="6"
            />
            <g fill="#c47a43" stroke="#91512f" strokeWidth="2.7">
              <circle cx="33" cy="-41" r="6" />
              <circle cx="61" cy="-41" r="6" />
              <path d="M30-16Q24-42 46-43Q68-43 64-16Z" />
            </g>
            <ellipse cx="50" cy="-23" rx="10" ry="6" fill="#ffdf99" />
            <g fill="#4c3731">
              <circle cx="41" cy="-31" r="2.6" />
              <circle cx="57" cy="-31" r="2.6" />
              <ellipse cx="51" cy="-25" rx="3.2" ry="2.4" />
            </g>
            <path d="M20-15H78" stroke="#385664" strokeWidth="4" />
            <path d="M-97 15H105" stroke="#ed7831" strokeWidth="11" />
            <rect x="96" y="13" width="20" height="12" rx="5" fill="#345568" />
            <rect x="-107" y="12" width="18" height="11" rx="5" fill="#345568" />
            <rect x="96" y="-6" width="14" height="12" rx="5" fill="#fffad2" stroke="#de8b2c" strokeWidth="2.5" />
            <path d="M-98-4V4" stroke="#ef5b3e" strokeWidth="8" strokeLinecap="round" />
            <use href="#ep-heart" transform="translate(-1 2) scale(.8)" color="#ef6650" />
            <g transform="translate(-58 21)">
              <use href="#ep-wheel" className="wheel" />
            </g>
            <g transform="translate(66 21)">
              <use href="#ep-wheel" className="wheel" />
            </g>
            <rect x="-74" y="-72" width="103" height="9" rx="4.5" fill="#4e6164" />
            <path d="M-70-91H22L17-73H-64Z" fill="#eb9846" stroke="#9d5b39" strokeWidth="3" />
            <path d="M-52-89L-49-77M-33-89V-77M-15-89V-77M3-89V-77" stroke="#ffce75" strokeWidth="5" />
            <path d="M-72-92H25" stroke="#ac6036" strokeWidth="8" strokeLinecap="round" />
          </g>
        </g>
      </g>
      <g transform="translate(87 147)">
        <g className="hint pick-prompt">
          <use href="#ep-focus" />
        </g>
        <g className="fruit-a">
          <use className="bob" href="#ep-apple" />
        </g>
      </g>
      <g transform="translate(252 122)">
        <g className="hint pick-prompt">
          <use href="#ep-focus" />
        </g>
        <g className="fruit-b">
          <use className="bob" href="#ep-orange" />
        </g>
      </g>
      <path
        d="M-20 410Q47 388 92 406Q163 382 210 407C289 413 339 376 418 395Q543 418 595 400Q638 384 686 398L742 391V430H-10Z"
        fill="var(--lawn)"
      />
      <g color="#fffce5">
        <use href="#ep-sprig" transform="translate(57 411) scale(.87)" />
        <use href="#ep-flower" transform="translate(28 401) scale(1.12)" />
        <use href="#ep-flower" transform="translate(96 415) scale(.68)" color="#ff968b" />
        <use href="#ep-flower" transform="translate(371 402) scale(.88)" />
        <use href="#ep-flower" transform="translate(399 409) scale(.6)" color="#ffd566" />
        <use href="#ep-flower" transform="translate(644 404) scale(.98)" color="#ff9898" />
        <use href="#ep-sprig" transform="translate(677 407) scale(.9)" />
        <use href="#ep-flower" transform="translate(707 396) scale(.79)" />
      </g>
    </svg>
  );
});
