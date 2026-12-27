import type { TreeLayout } from "./monkey";
import { bloom, gradient, oval, path, place, stroke, type Brush } from "./paint";

// Root, branch and crown are painted once on the fixed part of the landscape.
export function paintMonkeyTree(c: Brush, tree: TreeLayout, night: boolean) {
  const { left, branch, u, height: h } = tree;
  const shade = night ? "#593844" : "#864224", bark = night ? "#945445" : "#ba6334";
  const warm = night ? "#ba7751" : "#e49a50";
  const deep = night ? "#174c45" : "#237449", green = night ? "#277160" : "#4ca644";
  const lime = night ? "#5c9e63" : "#a8d945";

  function tuft(x: number, y: number, size: number) {
    place(c, x, y, size, () => {
      for (let i = -2; i <= 2; i++) {
        place(c, 0, 0, i % 2 ? 1 : .8, () => {
          path(c, "M0 0Q-11-10-1-22Q8-12 0 0", i % 2 ? green : deep);
          path(c, "M0 0L-1-22Q8-12 0 0", i % 2 ? lime : green);
        }, i * .62);
      }
    });
  }

  place(c, left + 11 * u, branch, u, () => {
    oval(c, 0, h + 2, 48, 8, "#1d422e42");
    // Forks behind the crown, with a long, nearly level perch.
    path(c, "M-15-79L-57-113L-48-119L-9-98L-5-144H8L10-100Q34-103 49-130L58-121Q45-94 9-80Z", shade);
    path(c, "M-2 37Q14 16 53 12Q85 12 96-7Q77-1 45 0Q15 1 2-13Z", shade);
    path(c, "M5 15Q16 4 43 4Q76 4 96-7Q71 0 44-2Q16-3 6-14Z", warm);
    stroke(c, "M71 2Q90-1 101-19", bark, 4);
    tuft(100, -14, .75);
    const trunk = `M-36 ${h + 3}Q-12 ${h-13} -16 ${.52*h}C-18 10 -8-43 -15-98L9-106C18-72 7-41 14-10Q19 19 14 ${.54*h}Q15 ${h-10} 34 ${h+2}L11 ${h-2}L-4 ${h+6}L-14 ${h-2}Z`;
    path(c, trunk, shade);
    path(c, `M-23 ${h}Q-10 ${h-13} -11 ${.45*h}C-14 15-2-58-9-96L9-102C18-72 7-41 14-10Q19 19 14 ${.54*h}Q14 ${h-11} 25 ${h}L5 ${h-5}L-5 ${h+2}Q-3 ${h-26} -5 ${h*.65}Q-7 ${h-9}-23 ${h}Z`, bark);
    path(c, `M9-93C14-47 7-40 13-10Q17 13 12 ${h*.5}Q11 ${h-10} 20 ${h-2}Q7 ${h-10} 7 ${h*.56}Q13 8 7-16Q4-67 9-93Z`, warm);
    for (let y = -66; y < h - 20; y += 32) {
      stroke(c, `M-5 ${y}q5 5 3 15m6 0q-3 6-1 11`, "#52282256", 1.9);
    }
    oval(c, -3, -17, 6, 10, warm, -.18);
    oval(c, -3, -18, 4.6, 8, shade, -.18);
    oval(c, -3, -18, 2, 4.2, bark, -.18);
    for (const [x, y, r] of [[-40,-107,34],[4,-128,43],[46,-118,30],[69,-111,21],[-16,-104,26],[24,-108,28]]) {
      const canopy = gradient(c, y-r, y+r, lime, green);
      oval(c, x, y, r*1.26, r, deep);
      oval(c, x-2, y-r*.22, r*1.24, r*.87, canopy);
      for (let i = 0; i < 4; i++) {
        oval(c, x+(i-2)*r*.3, y+r*(i%2 ? -.65 : -.41), r*.16, r*.07, "#eeffab65", -.55+i*.26);
      }
    }
    // The fruit hangs where the left hand reaches from the branch.
    stroke(c, "M-14-94Q-19-81-6-73", deep, 3.5);
    tuft(-8, -73, .75);
    for (let i = 0; i < 3; i++) {
      place(c, -6 + i * 2, -74, 1, () => {
        path(c, "M-2 0Q0 12 14 13Q6 24-4 14Q-9 9-4 0Z", "#df731b");
        path(c, "M-2 0Q0 11 14 13Q3 20-4 11Q-7 7-4 0Z", "#ffda46");
        stroke(c, "M-3 4Q-1 13 8 14", "#fff3a8", 1.6);
        oval(c, 14, 13, 1.3, 1.1, shade);
      }, .76 - .55*i);
    }
    tuft(-29, h+3, .86);
    tuft(25, h+3, .65);
    bloom(c, -21, h, 3.5, "#ff9f8b");
    bloom(c, 34, h+1, 2.9, "#fff2b3");
  });
}
