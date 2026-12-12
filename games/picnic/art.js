const canvas = document.querySelector("canvas"),
  c = canvas.getContext("2d"),
  N = "#192442",
  W = "#fffbea",
  Y = "#ffda42",
  R = "#f74845",
  B = "#873945";
let ox,
  oy,
  t = 0;
function resize() {
  let s = Math.min(innerWidth / 480, innerHeight / 300);
  canvas.width = Math.round(innerWidth / s);
  canvas.height = Math.round(innerHeight / s);
  ox = Math.round((canvas.width - 480) / 2);
  oy = Math.round((canvas.height - 300) / 2);
  c.translate(ox, oy);
}
onresize = resize;
resize();
function rect(x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function box(x, y, w, h, col, r = 2) {
  rect(x + r, y, w - 2 * r, h, col);
  rect(x, y + r, w, h - 2 * r, col);
}
const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?+:-./<>",
  codes = [
    "0e11111f111111",
    "1e11111e11111e",
    "0f10101010100f",
    "1e11111111111e",
    "1f10101e10101f",
    "1f10101e101010",
    "0f10101711110f",
    "1111111f111111",
    "1f04040404041f",
    "0702020212120c",
    "11121418141211",
    "1010101010101f",
    "111b1515111111",
    "11191515131111",
    "0e11111111110e",
    "1e11111e101010",
    "0e11111115120d",
    "1e11111e141211",
    "0f10100e01011e",
    "1f040404040404",
    "1111111111110e",
    "11111111110a04",
    "11111115151b11",
    "11110a040a1111",
    "11110a04040404",
    "1f01020408101f",
    "0e11131519110e",
    "040c040404040e",
    "0e11010204081f",
    "1e01010e01011e",
    "02060a121f0202",
    "1f10101e01011e",
    "0e10101e11110e",
    "1f010204080808",
    "0e11110e11110e",
    "0e11110f01010e",
    "04040404040004",
    "0e110102040004",
    "0004041f040400",
    "00040000000400",
    "0000001f000000",
    "00000000000404",
    "01010204081010",
    "02040810080402",
    "08040201020408",
  ];
function text(str, x, y, s = 1, col = W, thick = 0) {
  str = String(str).toUpperCase();
  x = Math.round(x - ((str.length * 6 - 1) * s) / 2);
  for (let l of str) {
    let code = codes[chars.indexOf(l)];
    if (code)
      for (let j = 0; j < 7; j++) {
        let v = parseInt(code.slice(j * 2, j * 2 + 2), 16);
        for (let i = 0; i < 5; i++)
          if (v & (16 >> i)) rect(x + i * s - thick, y + j * s - thick, s + 2 * thick, s + 2 * thick, col);
      }
    x += 6 * s;
  }
}
const pal = {
  n: N,
  w: W,
  h: "#bbebf4",
  a: "#7799bc",
  r: R,
  b: B,
  o: "#ed772b",
  y: Y,
  l: "#fff38c",
  g: "#73d339",
  d: "#25945c",
  s: "#ffb56e",
  p: "#df6945",
  k: "#64313c",
  c: "#34dded",
  u: "#198ddd",
  v: "#6343a5",
  m: "#ff8e93",
  f: "#9f6553",
  t: "#dc9971",
};
function sprite(rows, x, y, s = 1, flip = false) {
  x = Math.round(x);
  y = Math.round(y);
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      let col = pal[row[i]];
      if (col) rect(x + (flip ? -1 : 1) * (i - row.length / 2 + (flip ? 1 : 0)) * s, y + j * s, s, s, col);
    }
  });
}
const hero = [
  ".......nnnnnn.......",
  ".....nnrrrrrrnn.....",
  "....nrrmmrrrrrrn....",
  "...nrrmrrrrwwrrrn...",
  "...nrrrrrrrwwrrrn...",
  "...nbbbnnnnnnnnnnnn.",
  "...nknnrrrrrrrrrrrrn",
  "...nknnnnnnnnnnnnnn.",
  "..nssnnnwhnnnnwhnn..",
  "..nspsnnnhnnsnnhnn..",
  "...nkssnnnnssnnnn...",
  "....npsssssssssn....",
  ".....npssnwwnssn....",
  "....nbnpssnnssn.....",
  "...nrrrnnpppnnrn....",
  "..nrmwrrrnyrrwwrn...",
  "..nrwwwrrnyrrrwrrn..",
  "..nbrrrwrnorrwrrbn..",
  "..nssnbrwnyrrrnssn..",
  "..npsnbbrnorrbnspn..",
  "...nnnnnnnnnnnnnn...",
];
const foods = [
  [
    "....nnnnnnn....",
    "..nnooyyyoonn..",
    ".noylyyylyyyon.",
    "noyyyylyyyyyyon",
    "nooooooooooooon",
    "ngggddggggdgggn",
    ".ndrrrrrrrrrdn.",
    "nkkkkkkkkkkkkkn",
    "nkkyyyyyyookkkn",
    ".nnkkkkyykknnn.",
    "noyyyyyyyyyyyon",
    ".nooooooooooon.",
    "..nnnnnnnnnnn..",
  ],
  [
    ".......nn.....",
    "...nn.nlyn.nn.",
    "..nlynnyynnyyn",
    ".nnyynyynyylon",
    "nlynynyonnyyon",
    "nyonynyoynoyon",
    "noyoyoyyyoyoon",
    "nrrnoyoyyonrrn",
    "nrmrnnnnnnrrbn",
    ".nrrryyyrrrbn.",
    ".nmryylyyrrbn.",
    ".nrrryyyrrrbn.",
    ".nbrrrrrrrrbn.",
    "..nnnnnnnnnn..",
  ],
  [
    "...nnnnnnnnnnn...",
    "..noyyyyyyyyoon..",
    ".nornnnrrnnnrron.",
    "nrbyyyrryyyyrrbrn",
    "nrryrryyrrrryyrrn",
    ".nonnrrrrrrrnnyn.",
    ".nyyyyyyyyyyyyon.",
    ".nolyyyyyyyyyoon.",
    "..nooooooooooon..",
    "...nnnnnnnnnnn...",
  ],
  [
    ".........nnnn",
    "........nrrrn",
    ".......nrnnn.",
    ".......nwn...",
    "......nrn....",
    "..nnnnnnnnn..",
    ".nwwwwwwwwhn.",
    "nwwhhhhhhhwhn",
    "nnnnnnnnnnnnn",
    ".nrcwwwwuun..",
    ".nrcwwwwuun..",
    ".nuuuwcccrn..",
    ".nwwwwwwwhn..",
    "..ncccuuun...",
    "..ncccuuun...",
    "..nwwwwwhn...",
    "..nuuuuuun...",
    "...nnnnnn....",
  ],
];
const gull = [
  "..............nnnn...",
  "..nn.........nwwwwn..",
  ".nwwnn......nwwwnwn..",
  "..nhwwnnnnnnwwwwyyynn",
  "...nhwwwwwwwwwwnooon.",
  "..nnwwwwwwwwwhhnnnn..",
  ".nwwhhhhhwwhhhn......",
  "nnnnnnhhhhhhhn.......",
  "......nnnnnnn........",
];
const rac = [
  "..nn......nn......nn.",
  ".nann....nnan....nhan",
  "nnaannnnnnannn..nhhan",
  "nnhaaaaaaaahnn..nnaan",
  "naaaaahhaaaaan..naann",
  "nhnnnnhhnnnnhn.nhann.",
  "nnnwnnnnnnwnnn.nnnan.",
  "nnnnnwhwnnnnnnnaaan..",
  ".nhwwnnwwwhnaaannn...",
  "..nnwhhhwnnhaaan.....",
  "..nannnnnhaaaann.....",
  "..nnn...nnnnnn.......",
];
const bum = [
  "....nnnnnn....",
  "...nyyyyyyn...",
  "...nrrrrrrn...",
  ".nnyyyyyyyynn.",
  "nyyyyyyyyyyyyn",
  ".nnnnnnnnnnnn.",
  "..ntnnntnnntn.",
  "..nttnntnnttn.",
  "..nftttttttfn.",
  "...nfkkwkkfn..",
  "....nkkkk n...",
  "...ncnffncn...",
  "..ncccnncccn..",
  ".ncyyccncyycn.",
  "nccyyccncyyccn",
  "ntnccycncccntn",
  "ntncyccncycntn",
  "ntnccccncccntn",
  "ntnnnnnnnnnntn",
  ".nnuuunnuuunn.",
  "..nuuun nuuun.",
  "..nnnnn nnnnn.",
  "...ntn...ntn..",
  "...ntn...ntn..",
  "..nnnn...nnnn.",
];
function bird(x, y, flip, s = 2) {
  sprite(gull, x, y, s, flip);
  sprite(
    ["nnnn.......", ".nwwnn.....", "..nwwwnn...", "...nhwwwn..", "....nhwwwn.", ".....nhwwwn", "......nhwwn"],
    x + (flip ? 2 : -2) * s,
    y - 3 * s + Math.round(Math.sin(t * 14) * 3) * s,
    s,
    flip,
  );
}
function random(i) {
  let a = Math.sin(i * 41.846 + 5) * 23452;
  return a - Math.floor(a);
}
function cloud(x, y, s) {
  for (let [a, b, w, h] of [
    [0, 0, 58, 6],
    [6, -5, 42, 9],
    [12, -10, 17, 13],
    [21, -16, 18, 17],
    [25, -19, 11, 8],
    [37, -9, 8, 11],
    [46, -3, 7, 6],
  ])
    box(x + a * s, y + b * s, w * s, h * s, "#fffeee", 2 * s);
  rect(x + 3 * s, y + 5 * s, 51 * s, 2 * s, "#bbf4fb");
  rect(x - 5 * s, y + 9 * s, 24 * s, s, W);
}
function palm(x, y, dir, s) {
  c.save();
  c.translate(x, y);
  c.scale(dir * s, s);
  for (let i = 16; i >= 0; i--) {
    let q = -i * i * 0.21;
    rect(q - 6, i * 6, 15, 8, "#56334a");
    rect(q - 4, i * 6, 11, 6, "#a65339");
    rect(q + 2, i * 6, 5, 5, "#ef9452");
    rect(q - 5, i * 6, 8, 1, "#f39551");
  }
  for (let [d, dx, dy, bend] of [
    [-1, 46, -10, 18],
    [1, 48, -26, 12],
    [1, 64, 5, 16],
    [-1, 54, 28, 22],
    [1, 35, 38, 16],
    [-1, 13, 40, 10],
  ]) {
    for (let layer = 0; layer < 3; layer++)
      for (let j = 0; j < 22; j++) {
        let u = j / 21,
          w = (1 - u) * 8 + 1,
          X = d * u * dx,
          H = u * dy - Math.sin(u * 3.14) * bend;
        let cut = j % 5 === 3 ? 3 : 0;
        rect(
          X - 3,
          H - w + layer * 2 - 2,
          6,
          Math.max(1, w * 2 + 4 - layer * 4 - cut),
          ["#15454a", "#11875a", "#60c638"][layer],
        );
        if (layer === 2 && j < 16) rect(X - 2, H - w + 1, 4, 2, "#bfeb43");
      }
  }
  for (let q of [-6, 4]) {
    box(q, -1, 10, 11, "#583947");
    box(q + 1, 0, 7, 7, "#ac5937");
  }
  c.restore();
}
function beach(play) {
  let L = -ox,
    width = canvas.width;
  rect(L, -oy, width, oy + 130, "#46cafa");
  for (let i = 0; i < 6; i++)
    rect(L, 26 + i * 17, width, 18, ["#56d4ff", "#62daff", "#72e2ff", "#84e8fe", "#97efff", "#adf5ff"][i]);
  cloud(65 + Math.sin(t * 0.09) * 5, 86, 1.5);
  cloud(307 + Math.cos(t * 0.14) * 4, 63, 2);
  cloud(365, 104, 1);
  cloud(144, 112, 0.7);
  cloud(-24, 48, 1);
  for (let j = 0; j < 3; j++) {
    let x = 111 + j * 14,
      y = 51 + Math.sin(j * 4) * 7 + Math.sin(t * 2 + j);
    for (let i = -4; i <= 4; i++) rect(x + i, y - Math.min(2, Math.abs(i)), 1, 1, "#276290");
  }
  for (let side of [false, true])
    for (let i = 0; i < 150; i += 3) {
      let h = (150 - i) * (0.19 + 0.055 * Math.sin(i * 0.13)) + random(i) * 3;
      rect(side ? 480 - i : i, 124 - h, 4, h, "#4caab8");
      rect(side ? 480 - i : i, 124 - h * 0.53, 4, h * 0.55, "#318e9c");
    }
  rect(L, 123, width, 50, "#1d97df");
  rect(L, 126, width, 13, "#13b9e3");
  rect(L, 139, width, 16, "#1fd5df");
  rect(L, 154, width, 22, "#5ce9df");
  for (let i = 0; i < 120; i++)
    rect(
      random(i) * width + L + Math.sin(t * 2 + i) * 3,
      124 + random(i + 534) * 38,
      random(i + 321) * 13 + 1,
      1,
      i % 3 ? "#91fafa" : W,
    );
  c.save();
  c.translate(36, 0);
  let sy = 129 + Math.sin(t * 2);
  rect(339, sy - 23, 1, 24, N);
  for (let i = 1; i < 20; i++) {
    rect(338 - i * 0.6, sy - 22 + i, i * 0.6, 1, W);
    rect(341, sy - 22 + i, i * 0.45, 1, "#ff6651");
  }
  box(325, sy, 28, 4, N);
  rect(327, sy, 24, 2, "#ff7841");
  rect(324, sy + 4, 32, 1, W);
  c.restore();
  rect(L, 170, width, 140 + oy, "#ffda86");
  for (let i = L; i < 480 + ox; i += 4) {
    let y = 163 + Math.sin(i * 0.052 + t) * 3 + Math.sin(i * 0.12 + t) * 2;
    rect(i, y - 2, 4, 17, "#ffebac");
    rect(i, y - 4, 4, 5, W);
    rect(i, y + 11, 4, 2, "#ffcc75");
  }
  for (let i = 0; i < 410; i++) {
    let x = random(i + 33) * width + L,
      y = 181 + random(i + 727) * (120 + oy);
    rect(x, y, 2 + random(i + 47) * 4, i % 3 ? 1 : 2, i % 2 ? "#ffbf67" : "#fff0ad");
    if (i % 10 === 0) rect(x - 3, y + 3, 2, 1, "#f8b45d");
  }
  if (!play) {
    box(21, 213, 80, 7, "#edac5b", 3);
    rect(59, 142, 4, 74, "#a75c48");
    rect(59, 142, 2, 74, W);
    for (let i = -43; i <= 43; i++) {
      let h = Math.sqrt(1 - (i * i) / 1900) * 24,
        stripe = Math.floor((i + 43) / 17.4);
      rect(61 + i, 161 - h, 1, h + 3 + Math.sin(((i + 43) % 17.4) * 0.18) * 5, N);
      rect(61 + i, 163 - h, 1, h - 2, stripe % 2 ? W : R);
      rect(61 + i, 161, 1, Math.sin(((i + 43) % 17.4) * 0.18) * 5 + 1, stripe % 2 ? "#ffd4ae" : "#c52c49");
    }
    rect(59, 134, 4, 5, N);
    box(378, 224, 41, 6, "#eda559");
    sprite(
      [
        ".....nnnnn.....",
        "...nnwwwwwrn...",
        "..nwwwwrrrrrn..",
        ".nwwwwrrrrrrrn.",
        ".nwwwrrrrrryyn.",
        "nwwwrrrwwyyyyyn",
        "nhwrrrwwwwyyyyn",
        "nhwrrrhwwhyyyyn",
        "nhhrrruuuuyyyyn",
        "nahhruuuuuuyyon",
        ".nahhuuuuuuuon.",
        ".nnaahuuuuuunn.",
        "..nnaahhhuunn..",
        "....nnnnnnn....",
      ],
      396,
      198,
      2,
    );
  }
  palm(23, 65, 1, 1.12);
  palm(462, 52, -1, 1.27);
  for (let [x, y] of [
    [87, 253],
    [352, 189],
    [451, 266],
    [28, 275],
    [138, 182],
  ])
    sprite(
      [
        "....r....",
        "....ro...",
        "...oro...",
        "rrrorrorr",
        ".oryyrro.",
        "..rrrro..",
        "..or.ro..",
        ".or...ro.",
      ],
      x,
      y,
      x === 87 ? 2 : 1,
    );
}
function table(y, wide) {
  let w = wide ? 404 : 258,
    x = 240 - w / 2;
  box(x - 6, y + 39, w + 12, 8, "#e7a15a", 4);
  for (let X of [x + 16, x + w - 32]) {
    rect(X, y + 18, 16, 26, N);
    rect(X + 3, y + 22, 10, 20, "#9b5040");
    rect(X + 4, y + 31, 6, 11, "#d67a46");
  }
  box(x - 2, y - 2, w + 4, 30, N);
  rect(x, y, w, 26, "#ed4a46");
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < w; i += 9) {
      let a = i % 18 === 0,
        b = j % 2 === 0;
      rect(
        x + i,
        y + j * 7,
        Math.min(w - i, 9),
        j === 3 ? 5 : 7,
        a && b ? W : a || b ? "#ff9a91" : "#ed4247",
      );
    }
  rect(x, y + 12, w, 2, "#93264070");
  rect(x, y + 23, w, 3, "#9d173355");
  for (let i = 0; i < w - 5; i += 9) rect(x + i + 2, y + 24, 5, 1, W);
}
function food(i, x, y) {
  box(x - 17, y - 3, 34, 7, N);
  box(x - 16, y - 4, 32, 6, "#a7e0ef");
  box(x - 15, y - 4, 30, 4, W);
  sprite(foods[i], x, y - foods[i].length * 2, 2);
}
