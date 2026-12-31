import { bloom, gradient, lily, oval, path, place, stroke, type Brush } from "../zoo/paint";

// Shared by the painter, camera and animal paths, in illustration coordinates.
export const island = { width: 2080, height: 1280 };
export const pond = { x: 1010, y: 650 };
export const pads = [{ x: 1058, y: 794 }, { x: 1170, y: 773 }];
export const riverX = (y: number) => 1340 - 98 * Math.cos((y - 225) / 117);
export const riverHalfWidth = (y: number) => Math.max(48, Math.min(116, 48 + (y - 220) * .2));

// The riverbed and the moving highlights share the exact same bends.
export function riverPath(top: number, bottom: number, inset = 0) {
  const bank = (side: number, y: number) => (riverX(y) + side * (riverHalfWidth(y) - inset)) + " " + y;
  let d = "M" + bank(-1, top);
  for (let y = top + 8; y < bottom; y += 8) d += "L" + bank(-1, y);
  d += "L" + bank(-1, bottom) + "L" + bank(1, bottom);
  for (let y = bottom - 8; y > top; y -= 8) d += "L" + bank(1, y);
  return d + "L" + bank(1, top) + "Z";
}

const shore = "M116 433C75 284 214 140 394 160C573 174 683 71 895 132C1054 176 1171 111 1331 158C1539 181 1600 94 1793 182C1959 247 2027 374 1958 537C1908 656 2046 792 1932 944C1832 1105 1621 1068 1496 1132C1272 1235 1155 1114 984 1134C791 1156 669 1211 440 1158C257 1116 66 988 127 790C178 625 44 643 116 433Z";
const pool = "M791 577C828 506 926 542 1002 483C1100 409 1242 486 1245 575C1248 662 1324 709 1232 808C1164 879 1036 831 963 851C843 884 700 751 791 577Z";
const palettes = [
  ["#217d60", "#44a957", "#79c94f", "#b4e564"],
  ["#186955", "#25996a", "#46ba75", "#85dc87"],
  ["#57883e", "#8cb335", "#bfcd37", "#f6dd59"],
];

function tuft(c: Brush, x: number, y: number, size: number, color: string) {
  place(c, x, y, size, () => path(c, "M-3 0Q-5-8-13-10Q-6-11-1-6L-2-16Q4-12 3-6Q6-11 14-10Q7-6 5 0Z", color));
}

function tree(c: Brush, x: number, y: number, size: number, hue = 0, flat = false) {
  const [shade, base, light, tip] = palettes[hue];
  place(c, x, y, size, () => {
    oval(c, 7, 0, 61, 14, "#30613b30");
    oval(c, 1, 0, 28, 8, "#30613b35");
    path(c, "M-19 1Q-5-9-10-48L-44-90L-4-60L3-95L12-48L43-68L13-33Q7-9 20 1Z", "#945a3c");
    path(c, "M-10 0Q-1-13-5-50L-23-72L1-55L2-18Z", "#d99457");
    c.translate(0, flat ? -91 : -80);
    if (flat) c.scale(1.65, .57);
    for (const [dx, dy, r] of [[0, 0, 42], [-37, 6, 31], [40, 2, 32], [-25, -26, 35], [16, -32, 42]]) {
      oval(c, dx, dy, r, r, shade);
      oval(c, dx - 2, dy - 6, r * .94, r * .87, base);
      oval(c, dx - 6, dy - r * .43, r * .76, r * .56, light, -.32);
      oval(c, dx - 15, dy - r * .67, 8, 4, tip, -.57);
      oval(c, dx - 4, dy - r * .73, 3.5, 3.5, tip);
    }
  });
}

function pine(c: Brush, x: number, y: number, size: number) {
  place(c, x, y, size, () => {
    oval(c, 5, 0, 47, 10, "#155c4e3d");
    stroke(c, "M0-40V-4", "#865335", 15);
    for (let i = 0; i < 3; i++) {
      place(c, 0, -24 - i * 33, 1 - i * .17, () => {
        path(c, "M-58-5Q-23-42-11-84Q0-106 11-84Q23-42 58-5Q28 22-58-5Z", "#196a58");
        path(c, "M-58-5Q-23-42-11-84Q0-106 11-84Q23-42 53-10Q16-14 8-25L-9-11L-19-21Q-27-12-58-5Z", "#32a775");
        path(c, "M-54-8Q-23-42-11-84Q-3-97 2-90Q0-50-17-33L-18-41Z", "#80ce77");
      });
    }
  });
}

function bamboo(c: Brush, x: number, y: number, size: number) {
  place(c, x, y, size, () => {
    oval(c, 0, 3, 68, 12, "#166b5240");
    for (let i = -2; i <= 2; i++) {
      place(c, 20 * i, 0, 1 - .09 * Math.abs(i), () => {
        stroke(c, "M0 0V-183", "#31904d", 15);
        stroke(c, "M-2 0V-183", "#9aca3e", 7);
        for (let j = 1; j <= 4; j++) stroke(c, "M-7 " + -j * 39 + "h14", "#d8ec75", 3);
        for (const dy of [-78, -160]) {
          place(c, 0, dy, 1, () => {
            if ((i < 0) !== (dy === -78)) c.scale(-1, 1);
            path(c, "M0 0Q10-42 54-38Q28-11 0 0Q51-20 73 16Q24 17 0 0", "#238450");
            path(c, "M0 0Q16-19 29-10Q59-13 57 23Q23 14 0 0", "#66c543");
          });
        }
      }, i * .13);
    }
  });
}

function rock(c: Brush, x: number, y: number, size: number) {
  place(c, x, y, size, () => {
    oval(c, 1, 0, 39, 10, "#386b6140");
    path(c, "M-32-7Q-26-36-1-32Q27-31 31-4Q14 12-27 2Z", "#798e84");
    path(c, "M-32-7Q-26-36-1-32Q19-29 20-10Q-7 2-32-7Z", "#adc0aa");
    path(c, "M-28-16Q-9-44 10-28L-8-23L-17-15Z", "#e6e4c6");
  });
}

function fence(c: Brush, x: number, y: number, count: number, angle = 0) {
  place(c, x, y, 1, () => {
    for (let i = 0; i <= count; i++) {
      place(c, i * 53, 0, 1, () => {
        if (i < count) {
          stroke(c, "M0-26H53M0-9H53", "#b67846", 11);
          stroke(c, "M0-29H53M0-12H53", "#ffe1a1", 8);
        }
        stroke(c, "M0-37V1", "#be8252", 14);
        stroke(c, "M-2-39V-2", "#fff5cc", 10);
        oval(c, -1, -27, 2, 2, "#b8773a");
      });
    }
  }, angle);
}

function barn(c: Brush) {
  place(c, 295, 332, 1, () => {
    oval(c, 0, 3, 116, 21, "#537d433b");
    path(c, "M-88 0V-79L-59-129L0-150L59-129L88-79V0Z", "#ce4740");
    path(c, "M-82 0V-75L-50-121H50L82-75V0Z", "#ef6850");
    for (let x = -72; x < 85; x += 18) stroke(c, "M" + x + " 0v-78", "#d34a3a", 4);
    const roof = "M-103-66L-63-132L0-160L63-132L103-66";
    stroke(c, roof, "#7d3c38", 24);
    stroke(c, roof, "#fff4d5", 13);
    path(c, "M-37 1V-67H37V1Z", "#ad3d37");
    stroke(c, "M-35-62L35-3M35-62L-35-3M-37 0V-66H37V0M-87-77V-1H-37M87-77V-1H37", "#fff0c9", 8);
    oval(c, 0, -105, 23, 23, "#fff0c9");
    oval(c, 0, -105, 16, 16, "#468596");
    stroke(c, "M0-124V-86M-18-105H18", "#fff0c9", 5);
  });
  place(c, 165, 702, .86, () => {
    oval(c, 3, 2, 80, 13, "#527c4338");
    path(c, "M-56 0V-80L0-114L56-80V0Z", "#f6b351");
    path(c, "M-25 0V-36A25 25 0 0 1 25-36V0Z", "#844728");
    stroke(c, "M-67-67L0-120L67-67", "#b94733", 24);
    stroke(c, "M-67-73L0-126L67-73", "#ff7353", 18);
    stroke(c, "M-13-80H13", "#fff8dc", 9);
    for (const x of [-15, 15]) for (const y of [-84, -76]) oval(c, x, y, 7, 7, "#fff8dc");
  });
}

function windmill(c: Brush) {
  place(c, 871, 356, 1, () => {
    oval(c, 4, 0, 75, 14, "#35614a40");
    path(c, "M-61 0L-43-139H43L61 0Z", "#f0ae61");
    path(c, "M-61 0L-43-139H21L33 0Z", "#fff4c4");
    path(c, "M-53-126Q-47-175 0-184Q47-175 53-126Z", "#ed6250");
    path(c, "M-20 0V-32A20 20 0 0 1 20-32V0Z", "#ab633c");
    oval(c, 0, -67, 12, 12, "#478b9b");
    for (let i = 0; i < 4; i++) {
      place(c, 0, -123, 1, () => {
        stroke(c, "M0 0V-102", "#935135", 9);
        path(c, "M0-26V-101H29L16-26Z", "#ffffe5");
        path(c, "M0-84V-101H29L26-84Z", "#ff915e");
      }, .63 + i * Math.PI / 2);
    }
    oval(c, 0, -123, 16, 16, "#b05334");
    oval(c, -2, -126, 11, 11, "#ffd25f");
  });
}

function bridge(c: Brush, y: number) {
  const span = riverHalfWidth(y) + 52;
  place(c, riverX(y), y, span / 165, () => {
    path(c, "M-165-20Q0-74 165-20V58Q0 13-165 58Z", "#12668665");
    for (const dy of [-41, 36]) {
      if (dy > 0) {
        for (let i = -8; i <= 8; i++) {
          place(c, i * 19, -20 + .31 * i * i, 1, () => {
            stroke(c, "M0-23V34", "#924625", 21);
            stroke(c, "M0-25V28", i % 2 ? "#ef9951" : "#ffbb69", 17);
            stroke(c, "M-4-21V21", "#ffce80", 4);
          });
        }
      }
      place(c, 0, dy, 1, () => {
        for (let j = -2; j <= 2; j++) {
          const x = j * 76, top = j * j * 5 - 52;
          stroke(c, "M" + x + " " + top + "v36", "#98512e", 13);
          oval(c, x, top, 7, 4, "#ffdc88");
        }
        stroke(c, "M-157-22Q0-65 157-22", "#ad5629", 12);
        stroke(c, "M-157-25Q0-68 157-25", "#ffd078", 6);
      });
    }
  });
}

function riverbed(c: Brush) {
  // Shallow stones and trailing leaves stay fixed below the swimmer.
  for (const [side, y, size] of [[-1, 485, .7], [1, 528, .9], [-1, 621, 1], [1, 705, .76], [-1, 785, .81]]) {
    const x = riverX(y) + side * (riverHalfWidth(y) - 19);
    place(c, x, y, size, () => {
      c.scale(-side, 1);
      for (let i = 0; i < 4; i++) {
        place(c, [7, 27, 2, 39][i], [0, -5, 13, 7][i], 1 - i * .19, () => {
          oval(c, 0, 3, 16, 9, "#09749566");
          oval(c, 0, 0, 16, 9, i % 2 ? "#89cccb" : "#57acba");
          oval(c, -3, -4, 10, 3.6, "#cdf8e966");
        }, i % 2 ? -.24 : .21);
      }
      for (const [angle, scale] of [[-.35, .82], [.18, 1.15], [.91, .7]]) {
        place(c, 8, -3, scale, () => {
          path(c, "M0 0C-17-19 11-30 2-52C28-30-1-19 0 0", "#188e988c");
          path(c, "M0 0Q-3-11 7-26Q4-13 0 0", "#9cf2c8b8");
        }, angle);
      }
    });
  }
}

function waterside(c: Brush) {
  const river = riverPath(220, island.height);
  c.save();
  c.clip(new Path2D(shore));
  for (const d of [river, pool]) {
    stroke(c, d, "#f7df93", 43);
    stroke(c, d, "#c19756", 17);
    stroke(c, d, "#fff6b9", 9);
    path(c, d, d === pool ? gradient(c, 453, 863, "#3bbfc0", "#67e3cd", "#45c9c4")
      : gradient(c, 230, 1147, "#49cfdf", "#3bbae4", "#57d9e5"));
    c.save();
    c.clip(new Path2D(d));
    stroke(c, d, "#13a2be50", 36);
    stroke(c, d, "#b4fff5", 9);
    if (d === river) riverbed(c);
    for (let i = 0; i < 202; i++) {
      const x = 763 + (i * 113) % 836, y = 330 + (i * 67) % 816;
      oval(c, x, y, 7 + (i * 7) % 18, 1.5 + i % 2, i % 4 ? "#ebffff80" : "#1287ac3d");
      if (!(i % 6)) oval(c, x - 21, y + 9, 8, 2, "#ffffff9c");
    }
    c.restore();
  }
  c.restore();
  // Foamy river mouth and a spring cascading out of the mountains.
  path(c, "M1214 1106Q1335 1146 1430 1106L1436 1180Q1341 1243 1211 1172Z", gradient(c, 1106, 1205, "#57d9e5", "#57d9e500"));
  for (const [x, y, s] of [[1115, 227, .81], [1341, 225, 1.04], [1225, 223, 1.23]]) {
    place(c, x, y, s, () => {
      path(c, "M-133 0L-20-132Q0-158 20-132L133 0Z", "#408880");
      path(c, "M-133 0L-20-132Q-10-146 0-146L-12-54L12-64L-29 0Z", "#65b49a");
      path(c, "M-62-83L-20-132Q0-158 20-132L62-83L28-96L6-77L-20-101Z", "#fffde8");
    });
  }
  for (const [x, y, s] of [[1124, 240, 1.5], [1183, 252, 1.6], [1300, 239, 1.6], [1366, 252, 1.3]]) rock(c, x, y, s);
  path(c, "M1176 289Q1197 251 1195 205Q1230 194 1283 205Q1280 255 1307 289Z", gradient(c, 201, 290, "#b9ffff", "#47bad7"));
  stroke(c, "M1206 211Q1206 241 1194 271M1232 217L1230 254M1268 211L1273 248", "#e4ffff", 8);
  for (let j = 0; j < 9; j++) oval(c, 1176 + j * 17, 291, 18, 8 + j % 3 * 5, "#eafff9");
  for (const y of [388, 883]) bridge(c, y);

  for (const pad of pads) lily(c, pad.x, pad.y, 75);
  for (const [x, y, s] of [[872, 583, 1], [932, 557, .6], [997, 531, .61], [1190, 672, .9], [1220, 700, .63], [906, 802, .75]]) {
    lily(c, x, y, 49 * s);
    if (s < .65) continue;
    place(c, x, y - 4, s, () => {
      for (let j = -2; j <= 2; j++) {
        place(c, 0, 0, 1, () => path(c, "M0 2Q-18-9 0-38Q18-9 0 2", j % 2 ? "#ff85ae" : "#ffbfd2"), j * .62);
      }
      oval(c, 0, -4, 12, 6, "#ffe47a");
    });
  }
  for (const [x, y] of [[802, 557], [786, 755], [975, 860], [1240, 797], [1259, 627], [1303, 517], [1557, 742], [1124, 989], [1169, 1102]]) {
    for (let j = -2; j < 3; j++) {
      place(c, x, y, .7 + (j + 2) % 3 * .23, () => {
        stroke(c, "M0 0V-54", "#50874d", 4);
        if (j % 2) stroke(c, "M0-59V-80", "#ad5d33", 10);
        path(c, "M0 0Q-13-25-3-55Q7-34 0 0Z", j % 2 ? "#359660" : "#74b644");
      }, j * .35);
    }
  }
}

function beach(c: Brush) {
  // Two small sailing boats, one on either side of the island.
  for (const [x, y, s] of [[146, 159, .92], [1918, 1118, 1.2]]) {
    place(c, x, y, s, () => {
      oval(c, 0, 3, 71, 9, "#148ab675");
      path(c, "M-55-19H55L32 1H-31Z", "#ac552b");
      stroke(c, "M-55-18H55M0-18V-107", "#ffce62", 6);
      path(c, "M-5-99V-29H-52Z", "#ff7155");
      path(c, "M5-94L50-29H5Z", "#fffceb");
      stroke(c, "M-65 5H-15M32 8H72", "#b6fffd", 5);
    });
  }
  place(c, 865, 1131, 1, () => {
    oval(c, 8, 0, 52, 13, "#93632955");
    stroke(c, "M0 0L23-83", "#ac6637", 9);
    place(c, 23, -83, 1, () => {
      path(c, "M-69 0Q-10-91 69 0Q57 11 43 1Q27 15 0 1Q-23 14-41 0Q-52 12-69 0", "#ff6e56");
      path(c, "M-41 0Q-29-31-1-41Q-19-19-13 6Q-30 10-41 0M12 6Q17-14-1-41Q30-27 43 1Q28 11 12 6", "#fff5dd");
    }, .23);
  });
}

// Paint once per visit. Panning, zoom and the animals never rerasterise the trees.
export function paintIsland(canvas: HTMLCanvasElement) {
  const ratio = 1.5;
  canvas.width = island.width * ratio;
  canvas.height = island.height * ratio;
  const c = canvas.getContext("2d")!;
  c.scale(ratio, ratio);
  let seed = 43;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const [width, color] of [[126, "#84f4e35c"], [88, "#92fae3a8"], [62, "#eafff6"], [47, "#ffc675"], [39, "#ffe29a"]] as const) {
    stroke(c, shore, color, width);
  }
  path(c, shore, gradient(c, 126, 1145, "#83ca71", "#b4e575", "#b0e16b", "#7cd075"));
  c.save();
  c.clip(new Path2D(shore));
  stroke(c, shore, "#60b45d", 45);
  stroke(c, shore, "#d7f185", 15);
  path(c, "M1351 163Q1570 113 2020 185V761Q1903 671 1790 685T1513 632Z", gradient(c, 167, 674, "#4aad7a", "#92d96a"));
  path(c, "M1330 765Q1530 645 1658 709T2010 631V1139H1308Z", gradient(c, 696, 1078, "#ffdd70", "#f6c559", "#ffdf88"));
  const paths = [
    "M292 296C320 430 498 360 523 478C569 578 749 505 806 427C866 343 1028 439 1128 394C1278 329 1430 411 1575 478C1689 522 1906 473 1877 616Q1837 762 1673 762",
    "M523 478Q583 662 343 666C176 680 245 846 389 844C563 843 575 676 724 725C829 756 736 954 926 915C1110 875 1273 872 1378 845Q1584 812 1673 762",
    "M389 844Q638 879 629 1163M926 915Q1098 917 1078 1142M1673 762Q1775 827 1587 1110",
  ];
  for (const trail of paths) {
    stroke(c, trail, "#caa95f77", 59);
    stroke(c, trail, "#ffe6a7", 53);
  }
  for (let i = 0; i < 1900; i++) {
    const x = random() * island.width, y = random() * island.height;
    if (i % 7) oval(c, x, y, 2 + random() * 8, 1 + random() * 2, i % 3 ? "#fff7a958" : "#627f3124");
    else tuft(c, x, y, .4 + random() * .55, x > 1390 && y > 700 ? "#bc82205c" : "#429d4261");
  }
  for (let i = 0; i < 160; i++) {
    const x = random() * 651 + 100;
    const y = 943 + random() * 231 + Math.sin(x / 60) * 51;
    const radius = random() * 6 + 3;
    tuft(c, x, y + 13, radius / 6, "#419e57");
    bloom(c, x, y, radius, ["#fff9d0", "#ff8a91", "#ffc435", "#fffaf1", "#cba3ff"][i % 5]);
  }
  c.restore();
  for (const [x, y, s] of [[614, 215, .73], [722, 242, 1], [778, 249, .76], [1010, 308, .75], [1080, 313, .9], [1420, 268, 1.2], [1497, 230, 1], [1550, 240, 1.12], [1616, 225, .86]]) {
    pine(c, x, y, s);
  }
  waterside(c);
  for (const [x, y, s] of [[1733, 277, .98], [1815, 280, .84], [1911, 395, 1.12], [1893, 479, .81]]) bamboo(c, x, y, s);
  for (const [x, y, s, hue] of [
    [177, 358, .94, 0], [114, 522, .86, 1], [518, 234, .68, 0], [599, 250, .62, 1],
    [111, 600, .62, 0], [755, 403, .76, 0], [1692, 353, .9, 1], [1952, 605, .87, 1],
    [1572, 620, .86, 0], [1808, 638, 1.23, 1], [1915, 676, 1, 0], [192, 864, .84, 0],
    [674, 847, .78, 0], [726, 826, .65, 1], [1001, 1134, .67, 0], [1051, 1151, .77, 1],
  ]) tree(c, x, y, s, hue);
  tree(c, 1851, 818, 1.04, 2, true);
  tree(c, 1566, 1075, .83, 2, true);
  tree(c, 1487, 1101, .65, 0, true);
  fence(c, 163, 367, 4, -.03);
  fence(c, 384, 398, 3, -.04);
  fence(c, 202, 591, 3, .07);
  fence(c, 485, 684, 4, -.035);
  fence(c, 272, 859, 3, .16);
  barn(c);
  windmill(c);
  for (const [x, y, s] of [
    [671, 1094, .7], [706, 1090, 1.13], [750, 1095, .65], [1255, 728, .84], [1249, 756, .6],
    [1522, 713, .84], [1576, 705, 1.45], [1627, 712, .65], [1922, 880, 1.32], [1891, 896, .81],
    [1881, 1001, .6], [753, 659, .7], [787, 466, 1.02], [824, 471, .58], [1089, 900, .93],
  ]) rock(c, x, y, s);
  for (const [x, y] of [[260, 378], [417, 379], [564, 670], [856, 481], [974, 483], [815, 845], [1544, 496], [1118, 1032], [1821, 519], [1917, 939], [1620, 1000], [266, 617], [378, 897], [629, 918], [198, 714], [1616, 659]]) {
    for (let i = 0; i < 6; i++) {
      const dx = x + random() * 58 - 29, dy = y + random() * 24 - 12;
      tuft(c, dx, dy + 10, 1.18, "#4e9e4b");
      bloom(c, dx, dy, random() * 4 + 4, ["#ff8681", "#ffcd35", "#fff9e5"][i % 3]);
    }
  }
  beach(c);
}
