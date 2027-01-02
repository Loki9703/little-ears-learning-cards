import { clearings, furnishings } from "./habitats";
import type { Camera, Screen } from "../island/world";
import { bloom, gradient, lily, oval, path, place, stroke, type Brush } from "../zoo/paint";
import { grid, guideStops as stops } from "./park";

// Leave scenery beyond the playable area for landscape screens and panning.
export const paper = { x: -500, y: -300, width: 2800, height: 2000 };

const circuit = "M" + stops[0].x + " " + stops[0].y + stops.map(s => s.road).join(" ") + "Z";
const hills = "M-520 338Q-100 45 127 270Q245 417 425 246Q550 118 717 240Q836 340 1009 228T1275 237Q1428 384 1628 266Q1912 130 2340 352V1760H-520Z";
const lake = "M1096 788C1118 727 1105 632 1187 615C1243 608 1252 532 1334 576C1387 606 1358 647 1407 671C1446 693 1411 754 1444 790C1468 823 1419 840 1420 898Q1417 935 1354 941Q1329 974 1305 980C1267 1008 1286 932 1244 940Q1205 973 1158 924C1120 881 1075 858 1096 788Z";
export const lakeOutline = lake;
const rivers = [
  ["M207 1430Q302 1393 438 1392C644 1390 649 1366 912 1357S1196 1348 1341 1296S1580 1263 1711 1185", 44],
  ["M792 1367C810 1278 738 1186 746 1084S791 933 809 851C818 794 880 810 926 818S1040 851 1112 811", 30],
  ["M813 829Q765 775 685 799C590 832 700 877 596 899C524 918 606 995 539 1025Q477 1046 495 1114C505 1173 647 1235 743 1191", 21],
  ["M681 800Q650 768 579 817T478 840", 14],
  ["M594 895C759 905 662 1027 704 1091Q729 1147 674 1202M540 1025Q617 1010 646 1114T608 1194", 16],
  ["M1200 923C1264 969 1190 1056 1223 1136S1182 1291 1207 1326", 23],
  ["M1372 925C1472 909 1495 1032 1515 1085S1484 1201 1549 1238", 23],
  ["M1303 573C1353 471 1470 536 1557 578S1664 532 1728 436", 24],
  ["M788 664Q781 625 790 598Q793 560 824 547", 16],
] as const;

const lanes = [
  // Paths from the north end of the bird walk and the east forecourt.
  "M1541 707C1633 653 1636 476 1650 368M1719 388C1597 338 1506 418 1417 418S1302 346 1302 270L1234 96",
  "M1265 491Q1208 454 1223 384L1244 304Q1262 235 1234 96M1223 384Q1197 414 1197 482T1150 614",
  "M1543 835H1707M1515 1000Q1622 996 1608 1138H1707",
  "M1541 819Q1501 782 1465 741L1391 586M1536 879C1488 838 1484 900 1421 886",
  // Lake causeway, wetland and the two small footbridges.
  "M1405 596Q1308 556 1255 635C1176 736 1255 805 1201 877Q1170 921 1217 990L1273 1151",
  "M1142 617Q1164 666 1217 704M1201 877Q1310 793 1358 892L1361 1038Q1378 1080 1323 1151M1217 990Q1319 1020 1361 1038L1458 1088",
  // Elephant house and the smaller paddocks, with a link across to monkey island.
  "M1201 877C1143 934 1076 957 1014 922C928 871 860 903 812 978L706 1046",
  "M832 1203C956 1143 877 1090 966 1081Q1002 1080 1054 1027Q1088 988 1087 936L1143 918M969 1082L979 1163M1117 1152Q1086 1127 1095 1068L1101 1007",
  "M747 771Q829 818 742 893Q690 930 717 1020C754 1133 718 1193 645 1171Q587 1155 527 1171Q438 1183 441 1235",
  "M383 758C423 875 501 883 559 853Q597 834 618 879L581 997Q570 1048 516 1076T485 1183M581 997L627 1045Q677 1067 717 1020M536 1171L579 1239",
  "M665 1254L666 1413M667 1315L589 1335Q551 1345 574 1361L666 1344",
  // West slope, big cats, high trail, bears and central exhibition halls.
  "M272 1060L148 1104M281 963Q403 943 383 758M307 844C261 754 123 690 161 516",
  "M378 760Q244 534 392 558C497 572 544 668 492 747M380 556Q320 625 358 724",
  "M625 776C556 721 595 600 732 564Q881 517 914 501Q1044 454 1179 572M755 554L766 759M920 497L889 337M914 501Q967 566 924 664",
  "M826 737C819 782 829 846 931 848Q1004 842 1075 813C1185 786 1124 694 1102 623M924 664L963 706L963 842",
];

function water(c: Brush) {
  for (const [border, color] of [[10,"#7bae5d"], [6,"#fff3bb"], [0,"#43b5be"], [-6,"#75dce0"]] as const) {
    for (const [d,w] of rivers) stroke(c,d,color,w + border);
  }
  function pool(d: string) {
    stroke(c,d,"#779f56",17);
    stroke(c,d,"#f9f2bc",11);
    path(c,d,gradient(c,560,1000,"#4bc5ba","#4fc9e1","#3db9cc"));
    c.save();
    c.clip(new Path2D(d));
    stroke(c,d,"#83e5d8",39);
    stroke(c,d,"#bdf4db",14);
    stroke(c,d,"#eaffd8",5);
    for (let j=0; j<28; j++) for (let i=0;i<5;i++) {
      const x=1070 + i*82 + (j*139 + i*17)%64, y=585+j*15;
      stroke(c,`M${x} ${y}q6 6 12 0q6 6 12 0`, j%3 ? "#e1ffff85" : "#239eae73", 2.8);
      oval(c,x-19,y+12,11,1.4,"#edfffeb3");
    }
    c.restore();
  }
  pool(lake);
  pool("M842 772Q834 744 868 729Q907 712 938 737Q959 755 946 784Q913 806 858 791Z");
  pool("M79 1076Q137 1047 175 1097T139 1163Q47 1166 79 1076Z");
  pool("M1036 762C1028 706 1098 680 1126 742Q1139 816 1056 789Z");
  for (const [x,y] of [[1393,805],[1377,699],[1146,734],[1261,794],[1384,899],[149,1146],[1144,923]]) {
    lily(c,x-21,y+6,11,false); lily(c,x,y,18);
    for (let i=-1;i<=1;i++) oval(c,x+i*6,y-7,4.5,10,i ? "#fb7e98" : "#fff3ea",i*.72);
    oval(c,x,y,5,2.8,"#ffdd41");
  }
}

function tree(c: Brush, tone: number) {
  const fir = tone < 2;
  const [shadow, mid, light] = [
    ["#126951","#288564","#5bb56a"], ["#19806d","#4ca86d","#8fd765"],
    ["#369650","#71c654","#b9e85e"], ["#237c57","#49af5a","#91d55a"],
    ["#b18129","#ffb933","#ffe672"], ["#ce6b63","#ff9b89","#ffd0af"],
    ["#218268","#49ad80","#8fdb80"],
  ][tone];
  oval(c,3,2,23,7,"#28623a41");
  stroke(c,"M0 -35V-1","#764e32",8);
  stroke(c,"M-1 -22V-4","#c48c4a",3);
  if (fir) {
    for(let i=0;i<3;i++) place(c,0,-13-i*16,1-i*.17,()=>{
      path(c,"M0 -48Q-9 -26 -26 -7Q-31 3 0 4Q29 4 26 -6Q12 -22 0 -48",shadow);
      path(c,"M0 -48Q-7 -28 -25 -7Q-4 -2 10 -10Q13 -28 0 -48",mid);
      path(c,"M0 -48Q-7 -28 -23 -10Q-6 -16 0 -30",light);
    });
  } else {
    path(c,"M0 -15Q-34 -11 -29 -37Q-29 -51 -17 -54Q-13 -72 3 -70Q20 -71 23 -49Q40 -40 27 -21Q19 -12 0 -15",shadow);
    path(c,"M-9 -23Q-34 -24 -29 -41Q-26 -53 -17 -54Q-13 -72 3 -70Q19 -71 19 -48Q29 -26 6 -27Q-1 -21 -9 -23",mid);
    path(c,"M-26 -43Q-23 -54 -16 -54Q-12 -72 3 -70Q13 -70 15 -60Q-2 -61 -5 -50Q-17 -53 -26 -43",light);
    oval(c,-13,-38,5,2.7,light,-.7); oval(c,-5,-40,3,2,light);
    stroke(c,"M0 -6V-34M0 -20L11 -29M0 -25L-8 -33","#66512eb0",3);
  }
}

function forest(c: Brush, random: () => number, box:Sheet) {
  const trees: number[][] = [];
  function grove(x: number,y: number,rx: number,ry: number,n: number,scale: number) {
    for(let i=0;i<n;i++) {
      const angle=i*2.4, r=Math.sqrt((i+.5)/n);
      const px=x+Math.cos(angle)*rx*r, py=y+Math.sin(angle)*ry*r;
      const tone = random()<.095 ? (random()>.6 ? 5 : 4) : [0,1,2,2,3,3,6][Math.floor(random()*7)];
      trees.push([px,py,(.55+random()*.55)*scale,tone]);
    }
  }
  for(const side of [-225,2080]) {
    for(let i=0;i<7;i++) grove(side,396+i*176,285,130,50,1.45);
  }
  for (const [x,y,w,h,n,s] of [
    [95,408,185,79,43,1.14],[301,383,120,45,21,1.1],[524,395,147,99,62,1.2],
    [699,351,119,77,33,1.28],[825,332,64,58,17,1.15],[962,305,110,41,22,1.05],
    [1067,226,39,77,12,.95],[1336,250,42,103,17,.9],[1516,306,129,71,38,1.1],
    [1756,306,116,86,23,1.15],[1519,473,102,43,21,1.0],[1827,877,87,484,97,1.4],
    [41,744,83,300,90,1.24],[142,668,43,112,16,.9],[96,1248,153,85,43,1.22],
    [436,1360,92,58,18,1.14],[926,1308,100,32,20,.88],[1115,1274,73,48,17,.91],
    [1373,1219,91,31,20,.9],[1608,1177,44,7,5,.74],[1323,1472,530,69,76,1.35],
    [460,1513,430,71,64,1.4],[900,1632,1015,81,123,1.7],
    [388,1093,79,51,18,.91],[428,1170,42,18,5,.75],[357,933,27,65,10,.72],
    [632,1191,23,9,4,.6],[529,902,21,18,4,.7],[565,707,35,39,8,.87],
    [525,535,34,25,7,.76],[680,490,113,22,14,.83],[803,516,19,20,5,.84],
    [852,457,41,22,8,.72],[1145,518,26,17,6,.56],[1219,470,17,10,3,.75],
    [1429,563,26,19,5,.72],[1543,620,55,33,11,.86],[1581,998,25,19,5,.9],
    [1479,859,21,32,7,.67],[854,894,25,12,6,.6],
    [802,875,21,18,5,.65],[742,1161,11,15,3,.57],[1442,661,14,12,3,.6],
  ]) grove(x,y,w,h,n,s);
  // Keep tree trunks on dry land even where the canopy overhangs a canal.
  const channels = rivers.map(([d,width]) => ({ curve: new Path2D(d), width }));
  const shore = new Path2D(lake);
  c.save();
  c.resetTransform();
  const planted = trees.filter(([x,y]) => {
    if (x<box.x-100||y<box.y-30||x>box.x+box.width+100||y>box.y+box.height+180) return false;
    if (y < 410 || x < 0 || x > 1740) return true;
    return !c.isPointInPath(shore,x,y) && !channels.some(({curve,width}) => {
      c.lineWidth=width+14;
      return c.isPointInStroke(curve,x,y);
    });
  });
  c.restore();
  planted.sort((a,b)=>a[1]-b[1]);
  for(const [x,y,s,t] of planted) place(c,x,y,s,()=>tree(c,t));
}

function roof(c: Brush, color: string) {
  path(c,"M-53 -7Q-32 -9 -21 -30H22Q34 -10 54 -7L50 1Q0 9 -51 1Z","#444754");
  path(c,"M-53 -8Q-32 -12 -23 -30H23Q34 -12 53 -8Q0 0 -53 -8Z",color);
  stroke(c,"M-25 -31H25","#ffda8f",4);
  for(let i=-3;i<=3;i++) stroke(c,`M${6*i} -27L${i*11} -9`,"#ffffff66",2);
  stroke(c,"M-51 -8Q0 1 52 -8","#fff2bc",2.5);
}

function lodge(c: Brush, shade: string, gate = false) {
  oval(c,2,4,55,11,"#5365354a");
  path(c,"M-42 1V-41H41V1Z","#b96543");
  path(c,"M-36 0V-35H33V0Z","#ffe4a4");
  for (let i=-1;i<=1;i++) {
    path(c,`M${i*23-8} -1v-24h16v24Z`,"#42646a");
    stroke(c,`M${i*23-6} -21h12M${i*23} -21v14`,"#88c3bd",3);
  }
  if (gate) {
    path(c,"M-15 0V-17Q0 -43 15 -17V0Z","#81533f");
    stroke(c,"M-33 -31V-3M33 -31V-3","#db5936",7);
    for(const x of [-43,43]) {
      oval(c,x,-20,6,8,"#fb5e37"); oval(c,x-2,-22,2,4,"#ffd06b");
      stroke(c,`M${x} -12v4`,"#ffe469",3);
    }
  }
  place(c,0,-35,1,()=>roof(c,shade));
  if(gate) {
    place(c,0,-51,.65,()=>roof(c,shade));
    path(c,"M-23 -48H23V-30H-23Z","#2b6756");
    c.fillStyle="#ffe686"; c.font="bold 12px sans-serif"; c.textAlign="center"; c.fillText("上方山",0,-35);
  }
}

function mountains(c: Brush) {
  path(c,"M-520 340Q-210 15 67 198Q215 73 382 172Q601 -27 804 146T1117 154Q1312 13 1490 166T1837 110Q2026 -20 2320 232V441H-520Z",
    gradient(c,78,280,"#8ccbb4","#e3f2bc"));
  path(c,"M-520 345Q-123 70 60 237Q229 141 333 200T576 178T892 203Q974 84 1108 186T1403 205T1713 208T2048 220L2320 401V448H-520Z",
    gradient(c,132,349,"#60b99c","#bce49a"));
  place(c,542,211,.8,()=>{
    stroke(c,"M0 0V-142","#5e8575",5);
    for(let i=0;i<5;i++) place(c,0,-i*22,1-i*.11,()=>{
      path(c,"M-26 5V-26H26V5Z","#ffda91");
      stroke(c,"M-18 -19V-1M0 -19V-1M18 -19V-1","#a97343",5);
      place(c,0,-14,.85,()=>roof(c,"#447d72"));
    });
  });
  path(c,hills,gradient(c,190,670,"#4caa77","#a7d95d","#bbe76c"));
  for (const [x,y,w] of [[198,121,1.25],[792,163,.94],[1498,138,1.3],[1873,86,1.6],[-121,178,1.12],[385,244,.6]]) {
    place(c,x,y,w,()=>path(c,"M-79 4Q-98 -11 -48 -13Q-31 -63 8 -27Q43 -47 49 -12Q113 -3 67 4Z","#fffde7de"));
  }
  for(const [x,y] of [[707,84],[739,64],[767,92],[1349,139],[1376,105]]) {
    place(c,x,y,1,()=>stroke(c,"M-9 -4Q-1 -4 0 1Q4 -5 11 -4","#407572",3.2));
  }
}

function rides(c: Brush) {
  oval(c,0,0,64,13,"#7c764747");
  oval(c,0,-7,58,14,"#c66040");
  oval(c,0,-13,56,12,"#ffe493");
  stroke(c,"M0 -61V-9","#a9603e",12);
  stroke(c,"M-2 -61V-9","#ffd071",7);
  stroke(c,"M0 -124V-83","#704529",4);
  path(c,"M2 -125L36 -115L2 -108Z","#eb4d36");
  path(c,"M-61 -62L0 -97L61 -62V-51H-61Z","#dc4742");
  for(let i=-2;i<=2;i++) {
    path(c,`M0 -97L${i*24-6} -62h12Z`,"#fff4b6");
    oval(c,i*24,-53,11,9,i%2 ? "#f87856" : "#ffe264");
  }
  oval(c,0,-98,6,6,"#ffdb57");
}

function buildings(c: Brush) {
  // Whitewashed pavilions, the ridged roof of the habitat hall and east gate.
  for (const [x,y,s] of [[157,524,.86],[489,522,.63],[566,627,.79],[357,876,.84],
    [115,1094,.84],[804,995,.64],[1596,1119,1.03],[1462,738,.9],
    [655,1149,.52],[1330,303,.48]]) {
    place(c,x,y,s,()=>lodge(c,y<770 ? "#55838a" : "#ea7750"));
  }
  place(c,1622,835,1.27,()=>lodge(c,"#426b71",true));
  place(c,1000,746,.71,()=>{
    oval(c,0,4,56,10,"#676d4759");
    for (let i=0;i<3;i++) {
      place(c,i*19-14,i*13-24,1,()=>{
        path(c,"M-28 0V-44L24 -31L28 -1Z","#a84d2c");
        for(let j=0;j<3;j++) stroke(c,`M${j*13-14} -4v-26`,"#a5e1c8",7);
        path(c,"M-41 -37Q-42 -64 -37 -84Q-30 -44 41 -40L38 -29Z","#ec6335");
        stroke(c,"M-37 -83Q-29 -45 41 -40","#ffb866",5);
      });
    }
  });
  place(c,467,981,.99,()=>rides(c));
  for(const [x,y] of [[392,1037],[544,971],[1570,649],[625,866]]) {
    place(c,x,y,.67,()=>{
      stroke(c,"M-19 0V-34M19 0V-34","#995034",6);
      oval(c,0,0,34,5,"#78513966");
      path(c,"M-35 -31L0 -61L35 -31Q0 -20 -35 -31","#d77934");
      stroke(c,"M-29 -35Q0 -25 29 -35","#ffcc5b",5);
    });
  }
  c.fillStyle="#89684c";
  c.font="bold 24px sans-serif"; c.textAlign="center";
  Array.from("吴越路").forEach((ch,i)=>c.fillText(ch,1716,616+i*38));
  // North arrow by the hills and flowers near the west playground.
  place(c,167,254,1,()=>{
    oval(c,0,0,37,37,"#fffdddde");
    path(c,"M-12 23L0 -25L12 23L0 14Z","#246b60");
    path(c,"M-12 23L0 -25V14Z","#f36742");
    c.fillStyle="#295e51"; c.fillText("北",0,-44);
  });
  for (let i=0;i<20;i++) {
    const x=365+(i*27)%86, y=1116+i*2+Math.sin(i)*17;
    stroke(c,`M${x} ${y}v9`,"#4a9a45",3);
    bloom(c,x,y,5,i%2 ? "#fff7ee" : "#ff7a61");
  }
}

function paths(c: Brush) {
  const avenue = "M1716 193V1670";
  stroke(c,avenue,"#99bc6c",58);
  stroke(c,avenue,"#f5e8c6",49);
  for (const [color,width] of [["#8fb956",14],["#fff6d2",12],["#ffdb99",9]] as const)
    for(const d of lanes) stroke(c,d,color,width);
  for (const [color,width] of [["#80a352",35],["#ce8d4b",32],["#fffbe4",29],["#ffcf82",23]] as const)
    stroke(c,circuit,color,width);
  c.setLineDash([10,12]);
  stroke(c,circuit,"#fff5ce",3.2);
  c.setLineDash([]);
  for (const [x,y,angle,width] of [[1219,721,-1.61,1],[1238,852,-.41,.65],[1339,524,.78,1.1],
    [1223,1158,.03,1.11],[771,1241,-.32,1.12],[759,1026,-.52,.72],[722,1117,1.65,.64],
    [598,870,.86,.62],[854,838,.44,.58],[1452,1087,-.73,1.12]]) {
    place(c,x,y,width,()=>{
      path(c,"M-37 -19H37V22H-37Z","#ae5f33");
      for(let i=-3;i<=3;i++) {
        stroke(c,`M${i*11} -18V16`,"#edaa61",9.5);
        stroke(c,`M${i*11-4} -17V15`,"#ffd58f",2);
      }
      for(const edge of [-17,17]) {
        stroke(c,`M-38 ${edge}H38`,"#854428",7);
        stroke(c,`M-38 ${edge-2}H38`,"#ffc16a",3);
        for(const i of [-1,0,1]) {
          oval(c,36*i,edge,5.3,5.3,"#924c2d"); oval(c,36*i,edge-3,4.5,4.5,"#ffe2a1");
        }
      }
    },angle);
  }
  for(const { x,y } of stops) {
    oval(c,x,y,12,12,"#fffce4"); oval(c,x,y,8,8,"#d7883f");
  }
}

function drawPark(canvas: HTMLCanvasElement, box: Sheet, scale:number) {
  const c=canvas.getContext("2d");
  if(!c) return;
  canvas.width=Math.ceil(box.width*scale); canvas.height=Math.ceil(box.height*scale);
  c.scale(canvas.width/box.width,canvas.height/box.height); c.translate(-box.x,-box.y);
  c.fillStyle=gradient(c,-60,310,"#74d6ef","#a7e6ed","#fff5ce");
  c.fillRect(paper.x,paper.y,paper.width,paper.height);
  let seed=305;
  const random=()=> ((seed = Math.imul(1664525,seed)+1013904223 >>> 0)/4294967296);
  mountains(c);
  // Grass paddocks, woodland clearings and rock terraces.
  for(const [x,y,w,h] of [[197,903,125,222],[432,610,244,190],[762,605,257,166],[1030,460,168,155],
    [1190,336,121,198],[1008,1003,248,195],[530,1015,280,238],[1380,1036,166,131],[1588,867,106,198]]) {
    oval(c,x,y+9,w,h,"#91c956");
    oval(c,x,y,w,h,gradient(c,y-h,y+h,"#d3ec74","#b9df66"));
  }
  clearings(c);
  const outline = new Path2D(hills);
  for(let i=0;i<3600;i++) {
    const x=random()*2180-200, y=298+random()*1320;
    if(y<420 && !c.isPointInPath(outline,(x-box.x)*canvas.width/box.width,(y-box.y)*canvas.height/box.height)) continue;
    if(i%37===0) bloom(c,x,y,random()*3+2,i%2 ? "#fffde7" : "#ff9063");
    else if(i%4) oval(c,x,y,random()*5+1,random()*2+1,i%2 ? "#efff9b88" : "#7abc574f");
    else place(c,x,y,.5+random()*.8,()=>stroke(c,"M-5 -4L-2 0M2 -7L1 0M7 -5L4 0","#479d4266",2.6));
  }
  for(const [x,y,size] of [[216,984,.74],[394,1097,1.7],[794,573,1.2],[519,572,1],[911,521,1],
    [1083,578,1],[1083,1265,1.6],[119,880,1],[1191,403,.65],[567,692,1]]) {
    place(c,x,y,size,()=>{
      path(c,"M-38 -3L-24 -28L-11 -29L-1 -50L13 -46L25 -17L40 -14L46 -2L8 4Z","#828d85");
      path(c,"M-38 -4L-24 -28L-11 -29L0 -50L12 -46L3 -40L-2 -15L-20 -16Z","#ccd4b1");
      path(c,"M-15 -3L0 -13L24 -18L40 -14L30 -9Z","#acb8a4");
    });
  }
  water(c);
  for(const [x,y,w] of [[251,687,5],[440,693,4],[661,723,6],[1028,492,6],[1149,1123,3],
    [951,934,2],[935,1116,2],[407,840,5],[474,1046,5],[203,880,3],[672,1154,2]]) {
    const end=w*21;
    place(c,x-end/2,y,1,()=>{
      for(const top of [-3,-11]) stroke(c,`M0 ${top}q${end*.5} 17 ${end} 0`,"#b37637",5);
      for(let i=0;i<=w;i++) {
        const yy=Math.sin(i/w*Math.PI)*9;
        stroke(c,`M${21*i} ${yy}v-19`,"#975d32",8);
        stroke(c,`M${21*i} ${yy-3}v-16`,"#f2b565",5);
        oval(c,i*21,yy-19,3.5,2,"#fff2bc");
      }
    });
  }
  forest(c,random,box);
  furnishings(c);
  paths(c);
  buildings(c);
  if (box!==paper) return;
  c.globalCompositeOperation = "destination-in";
  for (const fade of [c.createLinearGradient(-500,0,2300,0),c.createLinearGradient(0,-300,0,1700)]) {
    fade.addColorStop(0,"transparent"); fade.addColorStop(.09,"black");
    fade.addColorStop(.91,"black"); fade.addColorStop(1,"transparent");
    c.fillStyle=fade;
    c.fillRect(paper.x,paper.y,paper.width,paper.height);
  }
}

// Keep a full low-resolution sheet for gestures. Once the camera stops,
// redraw just the visible habitat from the original curves at screen density.
// This keeps a phone from allocating a multi-hundred-megabyte park texture.
type Sheet = {x:number; y:number; width:number; height:number};
export function background(field:HTMLElement) {
  const base=field.querySelector<HTMLCanvasElement>(".sf-base")!;
  const inset=field.querySelector<HTMLCanvasElement>(".sf-detail")!;
  const paint=(canvas:HTMLCanvasElement, box:Sheet,density:number) => {
    canvas.style.left=box.x*grid+"px";
    canvas.style.top=box.y*grid+"px";
    canvas.style.width=box.width*grid+"px";
    canvas.style.height=box.height*grid+"px";
    drawPark(canvas,box,density);
  };
  paint(base,paper,1.25);
  let timeout=0, previous:Sheet|undefined, resolution=0;
  return {
    view(camera:Camera,screen:Screen,settled:boolean) {
      clearTimeout(timeout);
      const scale=camera.scale*grid;
      const density=Math.min(1.85,window.devicePixelRatio||1)*scale;
      if(scale<1.12) {
        inset.hidden=true;
        previous=undefined;
        return;
      }
      if(!settled) return;
      const w=screen.width/scale,h=screen.height/scale;
      const x=camera.x/grid-w/2,y=camera.y/grid-h/2;
      if(previous && x>=previous.x && y>=previous.y &&
        x+w<=previous.x+previous.width && y+h<=previous.y+previous.height && resolution>=density*.83) return;
      timeout=window.setTimeout(()=>{
        const box={x:Math.floor(x-w*.12),y:Math.floor(y-h*.12),width:Math.ceil(w*1.24)+1,height:Math.ceil(h*1.24)+1};
        resolution=density;
        previous=box;
        paint(inset,box,Math.min(density,2240/Math.max(box.width,box.height)));
        inset.hidden=false;
      },110);
    },
    dispose() { clearTimeout(timeout); base.width=inset.width=0; },
  };
}
