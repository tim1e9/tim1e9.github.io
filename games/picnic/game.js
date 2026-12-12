let mode = "menu",
  level = 0,
  sound = true,
  audio,
  points,
  lost,
  missing,
  remain,
  elapsed,
  spawnIn,
  threats = [],
  effects = [],
  player = 240,
  face = 1,
  attack = 0,
  aim,
  streak = 0,
  hover = "",
  buttons = [],
  held = {},
  touches = {},
  lastTime = 0;
const lanes = [78, 186, 294, 402],
  names = ["Easy", "Medium", "Hard"],
  duration = [60, 90, 120],
  mobile = matchMedia("(pointer:coarse)").matches;
function tone(a, b, d = 0.1, delay = 0, type = "square", vol = 0.045) {
  if (!audio || !sound) return;
  let o = audio.createOscillator(),
    g = audio.createGain(),
    now = audio.currentTime + delay;
  o.type = type;
  o.frequency.setValueAtTime(a, now);
  o.frequency.exponentialRampToValueAtTime(b, now + d);
  g.gain.setValueAtTime(vol, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + d);
  o.connect(g);
  g.connect(audio.destination);
  o.start(now);
  o.stop(now + d);
}
function chirp() {
  tone(1250, 2350, 0.12, 0, "sine", 0.15);
  tone(2160, 790, 0.28, 0.1, "triangle", 0.18);
  tone(1420, 690, 0.18, 0.28, "sine", 0.08);
}
function unlock() {
  if (!audio && window.AudioContext) audio = new AudioContext();
  if (audio?.state === "suspended") audio.resume();
}
function select(i) {
  level = (i + 3) % 3;
  tone(380 + level * 100, 540 + level * 110);
}
function start() {
  mode = "play";
  elapsed = points = lost = attack = streak = 0;
  remain = duration[level];
  spawnIn = 0.75;
  missing = [];
  threats = [];
  effects = [];
  player = 240;
  face = 1;
  [392, 523, 784].forEach((v, i) => tone(v, v, 0.18, i * 0.08));
}
function pause() {
  if (mode === "play" || mode === "paused") {
    mode = mode === "play" ? "paused" : "play";
    tone(480, 300);
  }
}
function mute() {
  sound = !sound;
  tone(650, 800);
}
function finish(win) {
  mode = win ? "won" : "lost";
  (win ? [523, 659, 784, 1046] : [440, 330, 220, 110]).forEach((v, i) => tone(v, v * 0.93, 0.32, i * 0.14));
}
function pressed(d) {
  return held[d] || Object.values(touches).includes(d);
}
function action() {
  if (mode !== "play" || attack > 0) return;
  let dir = pressed("up")
    ? "up"
    : pressed("down")
      ? "down"
      : pressed("left")
        ? "left"
        : pressed("right")
          ? "right"
          : "";
  let candidates = threats.filter(
    (o) => Math.abs(o.x - player) < (o.kind === "drop" ? 48 : 58) && o.y >= 96 && o.x >= 0 && o.x <= 480,
  );
  for (let o of candidates)
    o.dir =
      o.kind === "coon"
        ? "down"
        : o.kind === "drop" || (o.kind === "gull" && o.y < 136)
          ? "up"
          : o.x < player
            ? "left"
            : "right";
  candidates.sort((a, b) => Number(b.dir === dir) - Number(a.dir === dir) || a.life - b.life);
  let hit = candidates.find(
    (o) =>
      !dir ||
      o.dir === dir ||
      ((dir === "left" || dir === "right") &&
        (o.dir === "up" || o.dir === "down" || Math.abs(o.x - player) < 23)),
  );
  aim = hit?.dir || dir || (face < 0 ? "left" : "right");
  attack = 0.23;
  tone(530, 85, 0.14, 0, "triangle", 0.16);
  if (hit) {
    points++;
    threats.splice(threats.indexOf(hit), 1);
    effects.push({ x: hit.x, y: hit.y - 12, msg: "+1", age: 0 });
    tone(790, 790, 0.1, 0.03);
    tone(1185, 1185, 0.16, 0.1);
  }
}
function spawn() {
  let available = lanes
    .map((x, i) => i)
    .filter((i) => !missing.includes(i) && !threats.some((o) => o.target === i));
  if (!available.length) {
    spawnIn = 0.28;
    return;
  }
  let target = available[Math.floor(Math.random() * available.length)],
    kind =
      streak < 4
        ? ["gull", "coon", "drop", "bum"][streak]
        : ["gull", "drop", "bum", "coon", "gull"][Math.floor(Math.random() * 5)];
  streak++;
  let dest = lanes[target],
    from = Math.random() < 0.5 ? -32 : 512;
  let travel =
    kind === "drop"
      ? 2.65
      : kind === "gull"
        ? 1.23 + Math.abs(dest - from) / 228
        : kind === "bum"
          ? 3.9
          : 2.5 + Math.abs(dest - from) / 255;
  let wait = { gull: 1.15, drop: 0, bum: 2, coon: 1.25 }[kind];
  let rate = [1.14, 1, 0.91][level];
  travel *= rate;
  wait *= rate;
  threats.push({ kind, target, dest, from, travel, wait, life: travel + wait, x: from, y: -40 });
  spawnIn =
    [3.75, 2.43, 1.82][level] * (0.87 + Math.random() * 0.26) * (1 - (0.19 * elapsed) / duration[level]);
  if (kind === "gull") chirp();
  else if (kind === "drop") tone(900, 260, 0.5, 0, "sine", 0.11);
  else tone(180, 340, 0.15);
}
function update(dt) {
  if (mode !== "play") return;
  elapsed += dt;
  remain = Math.max(0, duration[level] - elapsed);
  if (!remain) {
    finish(true);
    return;
  }
  let move = Number(!!pressed("right")) - Number(!!pressed("left"));
  if (move) face = move;
  player = Math.max(30, Math.min(450, player + move * dt * 207));
  attack = Math.max(0, attack - dt);
  spawnIn -= dt;
  if (spawnIn <= 0) spawn();
  for (let fx of effects) fx.age += dt;
  effects = effects.filter((f) => f.age < 0.72);
  for (let o of [...threats]) {
    o.life -= dt;
    let p = Math.min(1, 1 - (o.life - o.wait) / o.travel);
    o.x = o.from + (o.dest - o.from) * p;
    o.y = 150;
    if (o.kind === "gull") o.y = 75 + 76 * p + Math.sin(t * 8) * 4;
    if (o.kind === "drop") {
      o.x = o.dest;
      o.y = 32 + 151 * p;
    }
    if (o.kind === "coon") o.y = 230 + Math.sin(t * 17) * 2 - 12 * Math.max(0, 1 - o.life);
    if (o.kind === "bum") {
      o.x = o.dest + (o.from < 0 ? -1 : 1) * 65 * (1 - p);
      o.y = 85 + 48 * p + Math.sin(t * 10) * 2;
    }
    if (o.life <= 0) {
      missing.push(o.target);
      threats.splice(threats.indexOf(o), 1);
      lost++;
      effects.push({ x: o.dest, y: 169, msg: "Lost!", age: 0 });
      tone(270, 60, 0.48, 0, "sawtooth", 0.08);
      if (lost === 3) {
        finish(false);
        return;
      }
    }
  }
}
function panel(x, y, w, h, color = N, edge = N) {
  box(x - 2, y - 2, w + 4, h + 5, edge, 4);
  box(x, y, w, h, color, 3);
}
function button(id, x, y, w, h, click) {
  buttons.push({ id, x, y, w, h, click });
  return hover === id;
}
function bigButton(label, y, click) {
  let hi = button("go", 159, y - 2, 162, 32, click),
    col = hi ? "#ff694a" : R;
  panel(161, y, 158, 27, "#bb3042");
  box(161, y, 158, 23, col, 3);
  rect(165, y + 1, 150, 2, "#ff9374");
  let x = label.length * 6;
  text(label, 248, y + 7, 2, B);
  text(label, 248, y + 5, 2, W);
  for (let i = 0; i < 6; i++) rect(232 - x + i, y + 6 + i, 2, 12 - i * 2, W);
}
function icons() {
  let b = button("sound", 443, 9, 26, 23, mute);
  panel(445, 11, 22, 18, b ? "#33527a" : N);
  sprite(
    ["....w....", ".w.ww..w.", "wwwww...w", "wwwww.w.w", "wwwww...w", ".w.ww..w.", "....w...."],
    456,
    13,
    2,
  );
  if (!sound) for (let i = 0; i < 14; i++) rect(448 + i, 26 - i, 3, 2, R);
  if (mode === "play" || mode === "paused") {
    button("pause", 411, 9, 26, 23, pause);
    panel(413, 11, 22, 18);
    for (let x of [419, 426]) rect(x, 15, 3, 10, W);
  }
}
function sparkle(x, y) {
  let s = Math.sin(t * 4 + x) > 0 ? 2 : 1;
  rect(x - s, y - 5, s * 2, 11, W);
  rect(x - 5, y - s, 10, s * 2, W);
  rect(x - 2, y - 2, 4, 4, Y);
}
function title() {
  let rows = [
    "11110011111001111010001011111001111",
    "10001000100010000011001000100010000",
    "10001000100010000011001000100010000",
    "11110000100010000010101000100010000",
    "10000000100010000010011000100010000",
    "10000000100010000010011000100010000",
    "10000011111001111010001011111001111",
  ];
  for (let layer = 0; layer < 5; layer++)
    rows.forEach((line, j) => {
      for (let i = 0; i < line.length; i++)
        if (line[i] === "1") {
          let x = 119 + i * 7,
            y = 24 + j * 7 + Math.round(Math.abs(i - 17) * 0.32),
            r = [5, 5, 3, 2, 1][layer];
          rect(
            x - r,
            y - r + [6, 0, 5, 2, 0][layer],
            7 + r * 2,
            7 + r * 2,
            [N, N, "#af3841", "#f4772a", j < 4 ? "#ffe554" : "#ffc336"][layer],
          );
          if (layer === 4 && rows[j - 1]?.[i] !== "1") rect(x - 1, y - 1, 9, 2, "#fff8ad");
        }
    });
  sparkle(102, 36);
  sparkle(370, 76);
  sparkle(136, 91);
  sparkle(305, 92);
}
function menu() {
  beach(false);
  title();
  bird(171, 106, false);
  bird(309, 109, true, 1);
  sprite(hero, 240, 105 + Math.floor(Math.sin(t * 4)), 2);
  table(146, false);
  [139, 193, 283, 338].forEach((x, i) => food(i, x, 152));
  panel(128, 201, 224, 20);
  for (let i = 0; i < 3; i++) {
    let x = 130 + i * 74,
      hi = button(names[i], x, 201, 72, 20, () => select(i));
    if (level === i || hi) box(x, 202, 72, 18, level === i ? Y : "#3d5278");
    text(names[i], x + 36, 208, 1, level === i ? N : W);
    if (level === i) {
      text(">", x + 9, 208, 1, N);
      text("<", x + 63, 208, 1, N);
    }
  }
  bigButton("Start game", 231, start);
  legend();
  icons();
}
function keycap(x, y, w, str) {
  box(x, y, w, 13, N);
  text(str, x + w / 2, y + 3);
}
function legend() {
  if (mobile) {
    text("Hold arrows to move / tap shoo", 240, 278, 1, N);
    return;
  }
  let y = 274;
  keycap(92, y, 14, "<");
  keycap(109, y, 14, ">");
  text("Move", 140, y + 3, 1, N);
  for (let i = 0; i < 2; i++) {
    let x = 169 + i * 17;
    box(x, y, 14, 13, N);
    for (let j = -3; j <= 3; j++) rect(x + 7 + j, y + (i ? 8 : 4) + (i ? -1 : 1) * Math.abs(j), 1, 2, W);
  }
  text("Aim", 216, y + 3, 1, N);
  keycap(242, y, 41, "Space");
  text("Shoo", 301, y + 3, 1, N);
  keycap(330, y, 15, "P");
  text("Pause", 366, y + 3, 1, N);
}
function drawThreat(o) {
  let { kind, x, y } = o;
  box(x - 12, y - 11, 24, 23, "#fff4c1", 6);
  if (kind === "gull") bird(x, y - 7, o.from > 0);
  if (kind === "drop")
    sprite(
      [
        "....nn....",
        "...nwwn...",
        "...nwhn...",
        "..nwwhhn..",
        ".nwwwhhhn.",
        "nwwwhhaahn",
        "nwhhhhhahn",
        ".nnnnnnnn.",
      ],
      x,
      y - 8,
      2,
    );
  if (kind === "coon") {
    box(x - 21, 243, 43, 4, "#d88d4c");
    sprite(rac, x, y - 11, 2, o.from < 0);
  }
  if (kind === "bum") {
    sprite(bum, x, y - 30, 2, o.from > 0);
    panel(x - 18, y - 49, 36, 12, W);
    text("Food?", x, y - 46, 1, N);
  }
  if (o.life < 1.3 && Math.floor(t * 8) % 2) text("!", x, y - (kind === "bum" ? 64 : 27), 2, R, 1);
}
function playScene() {
  beach(true);
  for (let o of threats) if (o.kind === "bum") drawThreat(o);
  let bob = pressed("left") || pressed("right") ? Math.sin(t * 23) * 2 : Math.sin(t * 4);
  sprite(hero, player, 126 + bob, 3, face < 0);
  table(183, true);
  lanes.forEach((x, i) => {
    if (!missing.includes(i)) food(i, x, 190);
    else {
      box(x - 16, 188, 32, 6, B);
      text("X", x, 185, 1, W);
    }
  });
  for (let o of threats) {
    if (o.kind !== "bum") drawThreat(o);
    let x = o.dest;
    box(x - 12, 202, 24, 6, N);
    rect(x - 10, 204, Math.max(1, (20 * o.life) / (o.wait + o.travel)), 2, o.life > 1.3 ? Y : R);
  }
  if (attack > 0) {
    let x = player + (aim === "left" ? -42 : aim === "right" ? 42 : 0),
      y = aim === "up" ? 99 : aim === "down" ? 217 : 154;
    for (let i = 0; i < 8; i++) {
      let a = i * 0.785,
        r = 32 - attack * 80;
      rect(x + r * Math.cos(a), y + r * Math.sin(a), 4, 4, W);
    }
    sprite(
      [
        "....nn......",
        "..nnwwnn....",
        ".nwwnwhwnn..",
        ".nhwnwhnwwn.",
        ".nhwnwhnwhn.",
        "..nwwwwwwhn.",
        "nnnwwwwwwhn.",
        "nwwwwwwwwhn.",
        ".nhwwwwwhhn.",
        "..nnhhhhnn..",
        "....nnnn....",
      ],
      x,
      y - 12,
      2,
      aim === "left",
    );
  }
  for (let f of effects) {
    let y = f.y - f.age * 38;
    text(f.msg, f.x, y, 2, N, 2);
    text(f.msg, f.x, y, 2, f.msg === "+1" ? Y : R);
  }
  panel(13, 10, 379, 21);
  text("Score", 39, 17, 1, Y);
  text(String(points).padStart(3, "0"), 83, 14, 2);
  text("Time", 146, 17, 1, Y);
  let sec = Math.ceil(remain);
  text(Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0"), 195, 14, 2, sec <= 10 ? R : W);
  text("Lost", 270, 17, 1, Y);
  for (let i = 0; i < 3; i++) {
    box(299 + i * 27, 14, 22, 13, i < lost ? R : "#40567a");
    text(i < lost ? "X" : "-", 310 + i * 27, 17);
  }
  if (mobile) {
    for (let [id, x, w, label] of [
      ["left", 20, 60, "<"],
      ["right", 91, 60, ">"],
      ["shoo", 350, 108, "Shoo"],
    ]) {
      panel(x, 257, w, 32, id === "shoo" ? R : N);
      text(label, x + w / 2, 266, 2);
      button(id, x, 250, w, 50, () => {
        if (id === "shoo") action();
      });
    }
  } else legend();
  icons();
}
function overlay() {
  rect(-ox, -oy, canvas.width, canvas.height, "#14224188");
  buttons = [];
  let paused = mode === "paused";
  panel(99, 76, 282, 149, "#23365a");
  let label = paused ? "Paused" : mode === "lost" ? "Picnic lost!" : lost ? "You win!" : "Perfect win!";
  text(label, 240, 94, 3, Y);
  text("Score " + points + "  /  Lost " + lost + " of 3", 240, 132);
  bigButton(paused ? "Resume" : "Try again", 155, paused ? pause : start);
  let hi = button("menu", 183, 193, 114, 25, () => (mode = "menu"));
  text("Main menu", 240, 201, 1, hi ? Y : W);
  icons();
}
function frame(now) {
  let dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (mode !== "paused") t += dt;
  buttons = [];
  update(dt);
  if (mode === "menu") menu();
  else {
    playScene();
    if (mode !== "play") overlay();
  }
  requestAnimationFrame(frame);
}
const keys = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  KeyA: "left",
  KeyD: "right",
  KeyW: "up",
  KeyS: "down",
};
onkeydown = (e) => {
  let k = e.code,
    d = keys[k];
  if (d || k === "Space") e.preventDefault();
  if (e.repeat) return;
  unlock();
  if (d) held[d] = true;
  if (k === "KeyM") mute();
  else if (k === "Escape" || k === "KeyP") pause();
  else if (mode === "menu" && d) select(level + (["left", "up"].includes(d) ? -1 : 1));
  else if (k === "Enter" || k === "Space") {
    if (mode === "play") action();
    else if (mode === "paused") pause();
    else start();
  }
};
onkeyup = (e) => (held[keys[e.code]] = false);
onblur = () => {
  held = {};
  touches = {};
  if (mode === "play") pause();
};
function getButton(e) {
  let bounds = canvas.getBoundingClientRect(),
    x = (e.clientX * canvas.width) / bounds.width - ox,
    y = (e.clientY * canvas.height) / bounds.height - oy;
  return buttons.find((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
}
canvas.onpointermove = (e) => {
  hover = getButton(e)?.id;
  canvas.style.cursor = hover ? "pointer" : "default";
};
canvas.onpointerdown = (e) => {
  unlock();
  canvas.setPointerCapture(e.pointerId);
  let b = getButton(e);
  if (b) {
    touches[e.pointerId] = b.id;
    b.click();
  } else if (mode === "play") action();
};
canvas.onpointerup = canvas.onpointercancel = (e) => delete touches[e.pointerId];
requestAnimationFrame(frame);
