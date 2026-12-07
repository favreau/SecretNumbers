// Champ des multiples — Phaser 3 (rendu pseudo-3D sur Graphics)
const COLS = 9, ROWS = 100, R = 0.3, G = 26, BASE_V = 3.6, CAM_Y = 2.6, HOR = 0.42, W = 390, H = 700;
const K = () => Math.min(H * 0.62, W * 0.5);
const hx = s => parseInt(s.slice(1), 16);
const TYPES = [['#dddd55','#8a8a33'],['#aa7733','#6b4a1f'],['#00aa55','#00673a'],['#f0f0f0','#9a9a9a'],
  ['#0088ff','#00558f'],['#88cc33','#5a8022'],['#333399','#1f1f5c']].map(([c, d]) => ({ c: hx(c), d: hx(d) }));
const SFX = ['boing', 'accel', 'slow', 'tremp', 'super', 'left', 'right'];
const STAMPS = [
  ['....X....', '.........', '...X.X...', '.........'],
  ['..X.....X', '.........', '.X.....X.', '.........'],
  ['.........', 'X.......X', '.........', '....X....'],
  ['.X...X...', '.........', '...X...X.', '.........'],
  ['..X...X..', '.........', '.........', '.........']
];

// ---------- son (Web Audio, aucun fichier) ----------
let audioCtx = null, muted = false;
function audio(){
  if (!audioCtx){ try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audioCtx = null; } }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function tone(f, d, type, v, slide){
  const a = audio(); if (!a || muted) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t + d);
  g.gain.setValueAtTime(v || 0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d);
}
function sweep(f0, f1, d, type, v, pan){
  const a = audio(); if (!a || muted) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g);
  if (pan && a.createStereoPanner){ const p = a.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(a.destination); }
  else g.connect(a.destination);
  o.start(t); o.stop(t + d);
}
function spring(f0, peak, d, v){
  const a = audio(); if (!a || muted) return;
  const t = a.currentTime;
  const o = a.createOscillator(), wob = a.createOscillator(), wg = a.createGain(), f = a.createBiquadFilter(), g = a.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(peak, t); o.frequency.exponentialRampToValueAtTime(f0, t + d);
  wob.type = 'sine'; wob.frequency.value = 22;
  wg.gain.setValueAtTime(f0 * 0.3, t); wg.gain.exponentialRampToValueAtTime(0.001, t + d);
  wob.connect(wg); wg.connect(o.frequency);
  f.type = 'lowpass'; f.frequency.setValueAtTime(2500, t); f.frequency.exponentialRampToValueAtTime(400, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(f); f.connect(g); g.connect(a.destination);
  o.start(t); wob.start(t); o.stop(t + d); wob.stop(t + d);
}
function sfx(name){
  switch (name){
    case 'paint': tone(880, 0.08, 'square', 0.04); break;
    case 'jump': spring(180, 520, 0.35, 0.12); break;
    case 'boing': spring(260, 620, 0.2, 0.09); break;
    case 'accel': sweep(300, 1400, 0.25, 'sawtooth', 0.04); break;
    case 'slow': sweep(1100, 200, 0.35, 'sawtooth', 0.04); break;
    case 'tremp': spring(120, 380, 0.5, 0.14); break;
    case 'super': [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => tone(f, 0.12, 'triangle', 0.06), i * 70)); break;
    case 'left': sweep(300, 140, 0.3, 'triangle', 0.08, -0.9); break;
    case 'right': sweep(140, 300, 0.3, 'triangle', 0.08, 0.9); break;
    case 'good': tone(660, 0.1, 'square', 0.06); setTimeout(() => tone(990, 0.14, 'square', 0.06), 80); break;
    case 'wrong': tone(180, 0.25, 'sawtooth', 0.06, 0.6); break;
    case 'fall': [392, 370, 349, 311].forEach((f, i) => setTimeout(() => tone(f, i === 3 ? 0.7 : 0.3, 'triangle', 0.08, 0.97), i * 280)); break;
    case 'win': [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.2, 'square', 0.06), i * 120)); break;
    case 'over': [392, 311, 262].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.08), i * 200)); break;
  }
}

// ---------- état de jeu ----------
let level = 1, lives = 3, tableT = 2, nextK = 1, goodCount = 0, levelT = 0;
let tiles = [], ball = null, grounded = false, falling = false, jumpReq = false;
let effT = 0, effMult = 1, effName = '', superT = 0, push = 0;
let finishSpeed = 0, finishT = 0, deadT = 0, camX = 4, camZ = 0, T = 0;
let state = 'menu', mode = 'menu';
const keys = { left: false, right: false };
const stars = Array.from({ length: 420 }, () => ({ a: Math.random() * 6.283, r: Math.random(), z: 0.3 + Math.random() * 0.7 }));

function cellAt(i, j){
  if (j < 0 || j >= ROWS || i < 0 || i >= COLS) return { t: -1, p: false };
  return tiles[j][i];
}
function remaining(){
  let n = 0;
  for (const r of tiles) for (const c of r) if (c.t >= 0 && c.t !== 7 && !c.p) n++;
  return n;
}
function buildLevel(){
  const stampIds = level === 1 ? [0, 2, 4] : [0, 1, 2, 3, 4];
  const weights = level === 1 ? [4, 3, 3, 0, 0, 0, 0] : level === 2 ? [4, 3, 3, 2, 0, 1, 1] : [3, 3, 3, 2, 1, 2, 2];
  const pool = [];
  weights.forEach((w, k) => { for (let n = 0; n < w; n++) pool.push(k); });
  tiles = [];
  for (let j = 0; j < ROWS; j++){
    const row = [];
    if (j < 6 || j >= ROWS - 6){
      for (let i = 0; i < COLS; i++) row.push({ t: j >= ROWS - 4 ? 7 : 0, p: false, n: 0 });
    } else {
      const b = Math.floor((j - 6) / 8), r = (j - 6) % 8;
      let line = STAMPS[stampIds[b % stampIds.length]][r % 4];
      if (Math.floor(b / stampIds.length) % 2 === 1) line = line.split('').reverse().join('');
      for (let i = 0; i < COLS; i++) row.push({ t: line[i] === 'X' ? -1 : pool[Math.floor(Math.random() * pool.length)], p: false, n: 0 });
    }
    tiles.push(row);
  }
}
function placeCopy(v, row){
  for (let r = row; r < row + 8 && r < ROWS - 6; r++){
    const cols = [...Array(COLS).keys()].filter(i => tiles[r][i].t >= 0 && tiles[r][i].t !== 7 && !tiles[r][i].n && !tiles[r][i].p);
    if (cols.length){ tiles[r][cols[Math.floor(Math.random() * cols.length)]].n = v; return; }
  }
}
function ensureNext(){
  if (nextK > 10) return;
  const v = tableT * nextK, from = Math.floor(ball.z);
  let ahead = false;
  for (let j = from; j < ROWS - 6 && !ahead; j++) for (const c of tiles[j]) if (c.n === v && !c.p){ ahead = true; break; }
  if (!ahead) placeCopy(v, from + 8);
}
function spawn(z){
  const row = Math.max(1, Math.floor(z));
  const cand = [...Array(COLS).keys()].filter(i => tiles[row][i].t >= 0).sort((a, b) => Math.abs(a - 4) - Math.abs(b - 4));
  ball = { x: cand.length ? cand[0] : 4, y: R + 2, z: row, vy: 0 };
  grounded = false; falling = false;
  effT = 0; effMult = 1; effName = ''; superT = 0; push = 0;
}
function startLevel(){
  buildLevel();
  tableT = 2 + Math.floor(Math.random() * 8);
  nextK = 1; levelT = 0; goodCount = 0;
  for (let k = 1; k <= 10; k++) for (let c = 0; c < 2; c++) placeCopy(tableT * k, 8 + Math.floor(Math.random() * (ROWS - 24)));
  spawn(1);
  ensureNext();
  state = 'intro';
  setHud();
  show('NIVEAU ' + level + ' · TABLE DE ' + tableT,
    'Peins les multiples dans l\'ordre : ' + tableT + ', ' + 2 * tableT + ', ' + 3 * tableT + '… jusqu\'à ' + 10 * tableT + '.<br>Un mauvais nombre remet la table à zéro. Atteins le damier pour finir.',
    'C\'EST PARTI', 'intro');
}
function startGame(){ level = 1; lives = 3; startLevel(); }
function nextLevel(){ level++; startLevel(); }
function die(){
  lives--; falling = false;
  if (lives <= 0){
    sfx('over'); state = 'over';
    show('GAME OVER', 'Niveau atteint : <b>' + level + '</b>', 'REJOUER', 'over');
  } else { state = 'dead'; deadT = 1.4; }
}
function win(){
  state = 'win';
  show('NIVEAU ' + level + ' TERMINÉ', 'Temps : <b>' + levelT.toFixed(1) + ' s</b><br>Bons numéros : <b>' + goodCount + '</b>', 'NIVEAU SUIVANT', 'win');
}
function applyTile(c){
  if (c.t >= 0 && c.t <= 6) sfx(SFX[c.t]);
  if (c.t === 0){ ball.vy = 9; grounded = false; effName = 'Saut auto'; }
  else if (c.t === 1){ effT = 2; effMult = 1.8; effName = 'Accélération'; }
  else if (c.t === 2){ effT = 2; effMult = 0.5; effName = 'Ralentissement'; }
  else if (c.t === 3){ ball.vy = 13; grounded = false; effName = 'Tremplin'; }
  else if (c.t === 4){ superT = 4; effName = 'Super-saut'; }
  else if (c.t === 5){ push = -4; effName = 'Vent gauche'; }
  else if (c.t === 6){ push = 4; effName = 'Vent droite'; }
}
function landOn(c){
  if (c.n){
    const want = tableT * nextK;
    if (c.n === want){ nextK++; goodCount++; sfx('good'); c.p = true; c.n = 0; applyTile(c); ensureNext(); }
    else if (c.n > want){
      sfx('wrong'); c.n = 0; c.p = true;
      const from = Math.floor(ball.z);
      for (let k = 1; k < nextK; k++) placeCopy(tableT * k, from + 4 + Math.floor(Math.random() * 12));
      nextK = 1;
    } else { c.n = 0; c.p = true; applyTile(c); }
  } else { c.p = true; applyTile(c); sfx('paint'); }
}
function step(dt){
  if (effT > 0){ effT -= dt; if (effT <= 0){ effMult = 1; effName = ''; } }
  if (superT > 0) superT -= dt;
  const mv = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  ball.x = Math.max(-0.4, Math.min(COLS - 0.6, ball.x + mv * 5 * dt));
  ball.z += BASE_V * (1 + (level - 1) * 0.1) * effMult * dt;
  if (push !== 0){
    ball.x = Math.max(-0.4, Math.min(COLS - 0.6, ball.x + push * dt));
    push *= Math.exp(-2.5 * dt);
    if (Math.abs(push) < 0.05) push = 0;
  }
  if (jumpReq && grounded){ sfx('jump'); ball.vy = superT > 0 ? 14 : 9; grounded = false; }
  jumpReq = false;
  ball.vy -= G * dt;
  ball.y += ball.vy * dt;
  if (!falling && ball.vy <= 0 && ball.y <= R){
    ball.y = R; ball.vy = 0; grounded = true;
    const c = cellAt(Math.round(ball.x), Math.round(ball.z));
    if (c.t < 0){ falling = true; grounded = false; sfx('fall'); }
    else if (c.t !== 7 && !c.p) landOn(c);
  }
  if (falling && ball.y < -3){ die(); return; }
  if (ball.z >= ROWS - 4.5){
    state = 'finish'; sfx('win');
    finishSpeed = BASE_V * (1 + (level - 1) * 0.1) * effMult; finishT = 0;
  }
}

// ---------- overlay & HUD (DOM) ----------
function show(title, html, btn, m){
  document.getElementById('ot').textContent = title;
  document.getElementById('op').innerHTML = html;
  document.getElementById('go').textContent = btn;
  document.getElementById('overlay').classList.remove('hidden');
  mode = m;
}
function hideOverlay(){ document.getElementById('overlay').classList.add('hidden'); }
function setHud(){
  document.getElementById('lvl').textContent = level;
  document.getElementById('scr').textContent = levelT.toFixed(1);
  document.getElementById('lives').textContent = lives;
  document.getElementById('left').textContent = tiles.length ? remaining() : 0;
  document.getElementById('tb').textContent = tableT;
  document.getElementById('opline').textContent = nextK <= 10 ? tableT + ' × ' + nextK + ' = ?' : 'Table terminée ✓';
  document.getElementById('fx').textContent = effName || (superT > 0 ? 'Super-saut' : '—');
}
function onGo(){
  audio();
  if (mode === 'win') nextLevel();
  else if (mode === 'intro'){ state = 'play'; hideOverlay(); }
  else startGame();
}
document.getElementById('go').addEventListener('click', onGo);
addEventListener('keydown', e => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(e.code)) e.preventDefault();
  audio();
  if (e.code === 'KeyM'){ muted = !muted; return; }
  if (!document.getElementById('overlay').classList.contains('hidden')){
    if (e.code === 'Space' || e.code === 'Enter'){ e.preventDefault(); onGo(); }
    return;
  }
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
  if ((e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') && !e.repeat) jumpReq = true;
});
addEventListener('keyup', e => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
});

// ---------- rendu ----------
function project(x, y, z){
  const d = z - camZ;
  if (d < 0.25) return null;
  const s = K() / d;
  return [W / 2 + (x - camX) * s, H * HOR - (y - CAM_Y) * s, s];
}
function fillPoly(g, p, col, a){
  g.fillStyle(col, a); g.beginPath(); g.moveTo(p[0][0], p[0][1]);
  for (let k = 1; k < p.length; k++) g.lineTo(p[k][0], p[k][1]);
  g.closePath(); g.fillPath();
}
function strokePoly(g, p){
  g.lineStyle(1.2, 0x0a041e, 0.5); g.beginPath(); g.moveTo(p[0][0], p[0][1]);
  for (let k = 1; k < p.length; k++) g.lineTo(p[k][0], p[k][1]);
  g.closePath(); g.strokePath();
}

class Game extends Phaser.Scene {
  constructor(){ super('game'); this.numT = []; }
  create(){
    this.g = this.add.graphics();
    this.input.on('pointerdown', p => {
      if (state !== 'play') return;
      if (p.x < W / 3) keys.left = true;
      else if (p.x > W * 2 / 3) keys.right = true;
      else jumpReq = true;
    });
    const release = () => { keys.left = false; keys.right = false; };
    this.input.on('pointerup', release);
    this.input.on('pointerupoutside', release);
  }
  update(time, delta){
    const dt = Math.min(0.033, delta / 1000);
    T += dt;
    if (state === 'play'){ step(dt); if (state === 'play') levelT += dt; }
    else if (state === 'dead'){
      ball.vy -= G * dt; ball.y += ball.vy * dt; deadT -= dt;
      if (deadT <= 0){ spawn(ball.z - 6); state = 'play'; }
    } else if (state === 'finish'){
      finishSpeed *= Math.exp(-3 * dt); ball.z += finishSpeed * dt;
      ball.vy -= G * dt; ball.y += ball.vy * dt; if (ball.y < R){ ball.y = R; ball.vy = 0; }
      if (finishSpeed < 0.05){ finishT += dt; if (finishT >= 1) win(); }
    }
    if (ball && tiles.length){ this.draw(); setHud(); }
  }
  draw(){
    const g = this.g;
    g.clear();
    this.drawSpace(g);
    camX += (4 + (ball.x - 4) * 0.5 - camX) * 0.12;
    camZ = ball.z - 4.5;
    const far = Math.min(ROWS - 1, Math.floor(ball.z) + 12), near = Math.max(0, Math.floor(camZ));
    const nums = [];
    let drawn = false;
    for (let j = far; j >= near; j--){
      if (!drawn && j < ball.z - 0.5){ this.drawBall(g); drawn = true; }
      for (let i = 0; i < COLS; i++) this.drawCell(g, i, j, nums);
    }
    if (!drawn) this.drawBall(g);
    this.drawNumbers(nums);
    this.drawDrum(g);
  }
  drawSpace(g){
    const sp = state === 'play' ? Math.abs(BASE_V * effMult) * 0.8 + 0.4 : 0.3;
    g.fillStyle(0x0b0524, 1); g.fillRect(0, 0, W, H);
    [[0.2, 0.3, 0x7840ff], [0.8, 0.55, 0x00b4dc], [0.5, 0.15, 0xff46a0]].forEach(([bx, by, col], k) => {
      const cx = W * (bx + Math.sin(T * 0.07 + k) * 0.08), cy = H * (by + Math.cos(T * 0.05 + k) * 0.05), rad = Math.max(W, H) * 0.5;
      g.fillStyle(col, 0.12); g.fillCircle(cx, cy, rad);
    });
    for (const s of stars){
      s.r += (0.05 + 0.4 * s.z) * sp / 60;
      if (s.r > 1){ s.r = 0.02; s.a = Math.random() * 6.283; s.z = 0.3 + Math.random() * 0.7; }
      const x = W / 2 + Math.cos(s.a) * s.r * W * 0.8, y = H * HOR + Math.sin(s.a) * s.r * H * 0.9;
      const sz = s.r * 2.4 * s.z + 0.3;
      g.fillStyle(0xffffff, 0.3 + 0.7 * s.r); g.fillRect(x, y, sz, sz);
    }
  }
  drawCell(g, i, j, nums){
    const p = [project(i - 0.5, 0, j - 0.5), project(i + 0.5, 0, j - 0.5), project(i + 0.5, 0, j + 0.5), project(i - 0.5, 0, j + 0.5)];
    if (p.some(v => !v)) return;
    const c = tiles[j][i];
    if (c.t < 0){ fillPoly(g, p, 0x02000c, 0.92); return; }
    const col = c.t === 7 ? ((i + j) % 2 ? 0xffffff : 0xff2bd6) : (c.p ? TYPES[c.t].d : TYPES[c.t].c);
    fillPoly(g, p, col, 1);
    if ((i + j) % 2) fillPoly(g, p, 0x000000, 0.08);
    strokePoly(g, p);
    if (c.n && !c.p){
      const m = project(i, 0.6, j);
      if (m){ g.fillStyle(0x222222, 1); g.fillCircle(m[0], m[1], m[2] * 0.42); nums.push({ m, n: c.n }); }
    }
  }
  drawNumbers(nums){
    for (let k = 0; k < Math.max(nums.length, this.numT.length); k++){
      let t = this.numT[k];
      if (k >= nums.length){ if (t) t.setVisible(false); continue; }
      if (!t){
        t = this.add.text(0, 0, '', { fontFamily: '"DejaVu Sans", Verdana, sans-serif', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5);
        this.numT.push(t);
      }
      t.setVisible(true).setPosition(nums[k].m[0], nums[k].m[1]).setFontSize(Math.round(nums[k].m[2] * 0.4)).setText(String(nums[k].n));
    }
  }
  drawBall(g){
    const cell = cellAt(Math.round(ball.x), Math.round(ball.z));
    const gp = project(ball.x, 0, ball.z);
    if (gp && !falling && state !== 'dead' && cell.t >= 0){
      const a = Math.min(0.5, Math.max(0, 0.5 - (ball.y - R) * 0.15));
      g.fillStyle(0x000000, a); g.fillEllipse(gp[0], gp[1], gp[2] * R * 2.2, gp[2] * R * 0.8);
    }
    const b = project(ball.x, ball.y, ball.z);
    if (!b) return;
    const r = b[2] * R;
    g.fillStyle(0x15181d, 1); g.fillCircle(b[0], b[1], r);
    g.fillStyle(0x3a4048, 1); g.fillCircle(b[0], b[1], r * 0.98);
    g.fillStyle(0x8d97a4, 1); g.fillCircle(b[0] + r * 0.08, b[1] + r * 0.08, r * 0.8);
    g.fillStyle(0xdfe6ee, 1); g.fillCircle(b[0] - r * 0.2, b[1] - r * 0.25, r * 0.45);
    const sh = Math.sin(ball.z * 1.3);
    g.fillStyle(0xffffff, 0.28); g.fillEllipse(b[0] + sh * r * 0.35, b[1] - r * 0.25, r * 1.4, r * 0.44);
    g.fillStyle(0xffffff, 1); g.fillEllipse(b[0] - r * 0.38, b[1] - r * 0.42, r * 0.4, r * 0.22);
  }
  drawDrum(g){
    const Rc = 0.4, y0 = H * 0.84, d0 = K() * CAM_Y / (y0 - H * HOR), zc = camZ + d0, N = 60;
    let prev = null;
    for (let n = 0; n < N; n++){
      const p0 = Math.PI * n / N, p1 = Math.PI * (n + 1) / N, p = (p0 + p1) / 2;
      const za = zc - Rc * Math.sin(p0), ya = -Rc + Rc * Math.cos(p0);
      const zb = zc - Rc * Math.sin(p1), yb = -Rc + Rc * Math.cos(p1);
      const row = Math.floor(zc - Rc * p + 0.5), shade = 0.5 + 0.5 * Math.cos(p);
      for (let i = 0; i < COLS; i++){
        const q = [project(i - 0.5, ya, za), project(i + 0.5, ya, za), project(i + 0.5, yb, zb), project(i - 0.5, yb, zb)];
        if (q.some(v => !v)) continue;
        const c = cellAt(i, row);
        const col = c.t < 0 ? 0x05020c : c.t === 7 ? ((i + row) % 2 ? 0xffffff : 0xff2bd6) : (c.p ? TYPES[c.t].d : TYPES[c.t].c);
        fillPoly(g, q, col, 1);
        fillPoly(g, q, 0x05020f, 1 - shade);
        g.lineStyle(1.2, 0x0a041e, 0.5); g.beginPath();
        g.moveTo(q[0][0], q[0][1]); g.lineTo(q[3][0], q[3][1]);
        if (i === COLS - 1){ g.moveTo(q[1][0], q[1][1]); g.lineTo(q[2][0], q[2][1]); }
        g.strokePath();
      }
      if (prev !== null && row !== prev){
        const e = project(0, ya, za);
        if (e){ g.fillStyle(0x0a041e, 0.6); g.fillRect(0, e[1], W, 1.5); }
      }
      prev = row;
    }
    g.fillStyle(0xffffff, 0.18);
    const ysp = project(0, -Rc + Rc * Math.cos(1.1), zc - Rc * Math.sin(1.1));
    if (ysp) g.fillRect(0, ysp[1] - 1, W, 2);
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#03010a',
  width: W,
  height: H,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [Game]
});
