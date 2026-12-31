// Parth and Jiya: how they look, their faces and their poses.
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .78, ...o });
const mesh = (geo, mat, x = 0, y = 0, z = 0, parent) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; if (parent) parent.add(m); return m;
};
const SPH = new THREE.SphereGeometry(1, 28, 20);
const ball = (r, mat, x, y, z, parent, sx = 1, sy = 1, sz = 1) => { const m = mesh(SPH, mat, x, y, z, parent); m.scale.set(r * sx, r * sy, r * sz); return m; };

const REST = { L: [0, 0, .12, -.12, 0], R: [0, 0, .12, -.12, 0], lL: [0, 0], lR: [0, 0], head: [0, 0, 0], lean: [0, 0], y: 0 };
// arm = [raise forward (-), swing inward (+), lift sideways (+), bend elbow (-), wrap inward (+)], leg = [hip, knee]
const POSES = {
  rest: {},
  hold: { L: [-.05, 0, .42, -.1, 0], R: [-.05, 0, .42, -.1, 0] },
  wave: { R: [-.3, 0, 2.5, -.5, 0] },
  come: { R: [-1.3, -.2, .1, -.9, 0], L: [-1.1, -.2, .1, -.8, 0] },
  sit: { lL: [-1.45, 1.35], lR: [-1.45, 1.35], L: [-.5, -.3, .35, -.9, 0], R: [-.5, -.3, .35, -.9, 0] },
  angry: { L: [-.75, .5, .1, -.75, 1.2], R: [-.75, .5, .1, -.75, 1.2], head: [-.06, 0, 0], lean: [-.05, 0] },
  sorry: { L: [-.95, .3, 0, -1.25, .42], R: [-.95, .3, 0, -1.25, .42], head: [.24, 0, 0], lean: [.12, 0] },
  cheer: { L: [0, 0, 2.6, -.3, 0], R: [0, 0, 2.6, -.3, 0] },
  orange: { L: [0, 0, 2.2, -.2, 0], R: [-.2, .5, .5, -1.4, .7], head: [0, 0, .3], lean: [0, .16], lR: [-.6, .9] },
  pineapple: { R: [0, 0, 2.2, -.2, 0], L: [-.2, .5, .5, -1.4, .7], head: [0, 0, -.3], lean: [0, -.16], lL: [-.6, .9] },
  windup: { R: [-1.45, -1.2, 0, -.2, 0], lean: [0, 0], head: [0, .1, 0] },
  smack: { R: [-1.6, .75, 0, -.1, .1], lean: [.08, 0], head: [0, 0, 0] },
  ouch: { L: [-1.25, .2, .3, -1.5, .5], head: [.05, -.45, -.22], lean: [0, -.14] },
  hug: { L: [-1.35, .2, .1, -.1, 1.0], R: [-1.15, .2, .1, -.1, 1.0], head: [.08, 0, .2], lean: [.08, 0] },
  deep: { L: [-1.45, .3, .1, -.1, 1.35], R: [-1.2, .3, .1, -.1, 1.35], head: [.16, 0, .3], lean: [.13, 0] },
  whisper: { L: [-1.35, .2, .1, -.1, 1.0], R: [-1.5, .25, .1, -1.0, .7], head: [.02, .25, .1], lean: [.12, 0] },
  kiss: { L: [-1.05, .12, .1, -.25, .7], R: [-1.05, .12, .1, -.25, .7], head: [0, 0, .2], lean: [.13, 0] },
  peaceL: { L: [-.7, -.25, .75, -2.0, 0], R: [-.05, 0, .35, -.1, 0], head: [0, 0, -.16] },
  peaceR: { R: [-.7, -.25, .75, -2.0, 0], L: [-.05, 0, .35, -.1, 0], head: [0, 0, .16] },
  kneel: { lL: [-1.5, 1.5], lR: [.1, 1.45], L: [-1.45, .25, 0, -.12, .2], R: [-1.45, .25, 0, -.12, .2], head: [-.3, 0, 0], y: -.25 },
  shock: { L: [-1.05, .3, 0, -1.6, .5], R: [-1.05, .3, 0, -1.6, .5], head: [.12, 0, 0] },
  give: { L: [-1.25, .1, .1, -.15, .2], head: [.15, 0, 0] },
  look: { L: [-.9, .35, 0, -.7, .25], R: [-.9, .35, 0, -.7, .25], head: [.32, 0, 0] },
  lookUp: { head: [-.32, 0, 0], L: [-.05, 0, .42, -.1, 0], R: [-.05, 0, .42, -.1, 0] },
};

function drawFace(ctx, c, f) {
  const W = 720, H = 400, cx = 360; ctx.clearRect(0, 0, W, H); ctx.lineCap = ctx.lineJoin = 'round';
  if (c.beard) {
    ctx.fillStyle = 'rgba(28,18,20,.9)'; ctx.beginPath();
    ctx.moveTo(40, 150); ctx.bezierCurveTo(70, 290, 170, 296, 245, 288); ctx.quadraticCurveTo(300, 246, 360, 259);
    ctx.quadraticCurveTo(420, 246, 475, 288); ctx.bezierCurveTo(550, 296, 650, 290, 680, 150);
    ctx.lineTo(690, 400); ctx.lineTo(30, 400); ctx.fill();
    ctx.fillStyle = f.hot > .3 ? '#d8543f' : c.skin; ctx.beginPath(); ctx.ellipse(cx, 291, 58, 21, 0, 0, 7); ctx.fill();
  }
  const bl = ctx.globalAlpha; ctx.globalAlpha = f.blush ?? .5; ctx.fillStyle = '#f0607a';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * 168, 246, 38, 20, 0, 0, 7); ctx.fill(); } ctx.globalAlpha = bl;
  for (const s of [-1, 1]) {
    const x = cx + s * 104, y = 200; ctx.strokeStyle = ctx.fillStyle = '#1b0f16'; ctx.lineWidth = 9;
    const e = f.blink ? 'closed' : f.eyes;
    if (e === 'closed' || e === 'happy') { ctx.beginPath(); e === 'happy' ? ctx.arc(x, y + 14, 28, Math.PI * 1.12, Math.PI * 1.88) : ctx.arc(x, y - 8, 28, .15 * Math.PI, .85 * Math.PI); ctx.stroke(); }
    else {
      const k = e === 'wide' ? 1.16 : e === 'angry' ? .86 : 1;
      ctx.beginPath(); ctx.ellipse(x, y, 28 * k, 37 * k, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#5a3020'; ctx.beginPath(); ctx.ellipse(x, y + 13, 18, 17 * k, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + 9, y - 14, 10, 0, 7); ctx.arc(x - 9, y + 12, 5, 0, 7); ctx.fill();
    }
    if (c.lash) { ctx.strokeStyle = '#1b0f16'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x + s * 24, y - 20); ctx.lineTo(x + s * 43, y - 33); ctx.moveTo(x + s * 29, y - 8); ctx.lineTo(x + s * 48, y - 14); ctx.stroke(); }
    ctx.strokeStyle = '#1f1216'; ctx.lineWidth = c.beard ? 17 : 10; ctx.beginPath();
    const a = f.eyes === 'angry' ? 24 : f.eyes === 'sad' ? -16 : 0, by = y - 62;
    ctx.moveTo(x - s * 36, by + a); ctx.quadraticCurveTo(x, by - 13, x + s * 40, by - a * .5 + 3); ctx.stroke();
  }
  if (f.tear) for (const [s, lag] of [[-1, 0], [1, .35]]) { // happy tears rolling down
    const q = Math.max(0, f.tear - lag) % 1.0001; if (!q) continue; const x = cx + s * 112, y0 = 236, y = y0 + q * 88; ctx.fillStyle = 'rgba(150,215,255,.55)'; ctx.fillRect(x - 4, y0, 8, y - y0); ctx.fillStyle = '#bfe8ff'; ctx.beginPath(); ctx.moveTo(x, y - 19); ctx.quadraticCurveTo(x + 17, y + 6, x, y + 13); ctx.quadraticCurveTo(x - 17, y + 6, x, y - 19); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - 4, y + 2, 3.5, 0, 7); ctx.fill(); }
  ctx.strokeStyle = 'rgba(110,50,35,.55)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, 229, 11, .2 * Math.PI, .8 * Math.PI); ctx.stroke();
  const my = 288, lip = c.lash ? '#a92245' : '#7c2b2b'; ctx.strokeStyle = ctx.fillStyle = lip; ctx.lineWidth = 9; ctx.beginPath();
  switch (f.mouth) {
    case 'open': ctx.fillStyle = '#6d1326'; ctx.moveTo(cx - 34, my - 9); ctx.quadraticCurveTo(cx, my - 3, cx + 34, my - 9); ctx.quadraticCurveTo(cx + 24, my + 33, cx, my + 33); ctx.quadraticCurveTo(cx - 24, my + 33, cx - 34, my - 9); ctx.fill(); ctx.fillStyle = '#ff8b94'; ctx.beginPath(); ctx.ellipse(cx, my + 23, 15, 8, 0, 0, 7); ctx.fill(); break;
    case 'frown': ctx.arc(cx, my + 24, 28, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke(); break;
    case 'shout': ctx.fillStyle = '#6d1326'; ctx.ellipse(cx, my + 4, 32, 23, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(cx - 21, my - 13, 42, 9); break;
    case 'o': ctx.ellipse(cx, my + 3, 12, 15, 0, 0, 7); ctx.fill(); break;
    case 'kiss': ctx.ellipse(cx, my, 15, 12, 0, 0, 7); ctx.fill(); break;
    case 'flat': ctx.moveTo(cx - 20, my); ctx.lineTo(cx + 20, my); ctx.stroke(); break;
    default: ctx.arc(cx, my - 22, 31, .2 * Math.PI, .8 * Math.PI); ctx.stroke();
  }
}

class Person {
  constructor(c) {
    this.c = c; this.root = new THREE.Group(); this.root.scale.setScalar(c.size); scene.add(this.root);
    const skin = std(c.skin), facial = this.skin = std(c.skin), hair = std(0x1a1014, { roughness: .68 }), top = std(c.top), pants = std(c.pants), shoe = std(c.shoe);
    const b = this.body = new THREE.Group(); this.root.add(b);
    const tor = this.torso = new THREE.Group(); tor.position.y = .52; b.add(tor);
    const cap = (r, h, m, x, y, z, p) => mesh(new THREE.CapsuleGeometry(r, h, 6, 18), m, x, y, z, p);
    const chest = cap(.225, .2, top, 0, .27, 0, tor); chest.scale.set(1.08, 1, .82);
    ball(.215, pants, 0, .06, 0, tor, 1.12, .75, .86);
    if (c.girl) { const sk = mesh(new THREE.CylinderGeometry(.215, .36, .3, 24, 1), std(c.pants, { side: 2 }), 0, .02, 0, tor); sk.scale.z = .86; }
    else { // open collar and shirt buttons
      for (const s of [-1, 1]) { const k = mesh(new THREE.BoxGeometry(.13, .05, .03), std(c.trim), s * .07, .45, .165, tor); k.rotation.set(-.5, 0, s * .7); }
      for (let i = 0; i < 3; i++) ball(.013, std(0xf3e3d0), 0, .36 - i * .1, .193, tor);
    }
    this.arm = {}; this.leg = {};
    for (const [k, s] of [['L', 1], ['R', -1]]) {
      const sh = new THREE.Group(); sh.position.set(s * .245, .42, 0); tor.add(sh);
      cap(.073, .15, c.girl ? skin : top, 0, -.1, 0, sh); ball(.092, top, 0, -.02, 0, sh);
      const el = new THREE.Group(); el.position.y = -.23; sh.add(el);
      cap(.064, .13, skin, 0, -.08, 0, el); if (!c.girl) cap(.076, .03, top, 0, -.005, 0, el);
      ball(.078, skin, 0, -.215, 0, el);
      const f = new THREE.Group(); el.add(f); f.visible = false;
      for (const a of [-1, 1]) { const q = cap(.02, .11, skin, a * .033, -.33, 0, f); q.rotation.z = a * .3; }
      if (k === 'R' && !c.girl) { const kada = mesh(new THREE.TorusGeometry(.072, .013, 8, 24), std(0xdfe3ea, { metalness: .8, roughness: .25 }), 0, -.14, 0, el); kada.rotation.x = 1.57; }
      this.arm[k] = { sh, el, f, s };
      const hip = new THREE.Group(); hip.position.set(s * .115, .52, 0); b.add(hip);
      cap(.095, .16, c.girl ? skin : pants, 0, -.12, 0, hip);
      const kn = new THREE.Group(); kn.position.y = -.25; hip.add(kn);
      cap(.085, .12, c.girl ? skin : pants, 0, -.08, 0, kn); ball(.105, shoe, 0, -.2, .045, kn, .95, .62, 1.35);
      this.leg[k] = { hip, kn };
    }
    const nk = this.head = new THREE.Group(); nk.position.y = .53; tor.add(nk);
    ball(.09, skin, 0, 0, 0, nk);
    const h = new THREE.Group(); h.position.y = .33; nk.add(h); this.h = h;
    ball(.4, facial, 0, 0, 0, h, 1, .95, .96); for (const s of [-1, 1]) ball(.075, facial, s * .4, -.03, 0, h, .6, 1, 1);
    const cv = document.createElement('canvas'); cv.width = 720; cv.height = 400; this.ctx = cv.getContext('2d');
    this.tex = new THREE.CanvasTexture(cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    const patch = mesh(new THREE.SphereGeometry(.4, 40, 24, Math.PI / 2 - 1.35, 2.7, .85, 1.5), new THREE.MeshStandardMaterial({ map: this.tex, transparent: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2 }), 0, 0, 0, h);
    patch.scale.set(1.012, .962, .975); patch.castShadow = false;
    const crown = mesh(new THREE.SphereGeometry(.435, 32, 20, 0, 6.29, 0, 1.75), std(0x1a1014, { roughness: .68, side: 2 }), 0, .015, -.025, h); crown.rotation.x = -.62;
    if (c.girl) {
      ball(.4, hair, 0, -.12, -.14, h, 1.04, 1.1, .8);
      for (const [x, y, z, r] of [[-.33,-.34,-.1,.16],[.33,-.34,-.1,.16],[-.18,-.46,-.22,.19],[.18,-.46,-.22,.19],[0,-.48,-.25,.2],[-.31,-.56,-.08,.13],[.31,-.56,-.08,.13],[-.14,-.68,-.22,.16],[.14,-.68,-.22,.16],[-.26,-.74,-.1,.1],[.26,-.74,-.1,.1]]) ball(r, hair, x, y, z, h, 1, 1.35, .9);
      for (const s of [-1, 1]) { const q = ball(.13, hair, s * .2, .285, .235, h, 1.5, .6, .62); q.rotation.z = -s * .62; const w = ball(.1, hair, s * .375, .02, .1, h, .6, 2.4, 1); w.rotation.z = s * .08; }
      const bow = new THREE.Group(); bow.position.set(.25, .37, .13); bow.rotation.set(-.2, .3, -.5); h.add(bow); const pk = std(0xff6fa0, { emissive: 0x661030, emissiveIntensity: .4 });
      for (const s of [-1, 1]) { const q = mesh(new THREE.ConeGeometry(.085, .15, 14), pk, s * .075, 0, 0, bow); q.rotation.z = s * 1.57; q.scale.z = .55; } ball(.04, pk, 0, 0, 0, bow);
      const nl = mesh(new THREE.TorusGeometry(.115, .007, 6, 30), std(0xffd98a, { metalness: .7, roughness: .3 }), 0, -.04, .05, nk); nl.rotation.x = 1.15;
    } else {
      for (const [x, y, z, r, rz] of [[-.22,.31,.2,.13,.5],[-.05,.36,.24,.14,.25],[.13,.35,.23,.14,-.1],[.27,.28,.17,.12,-.6],[0,.42,.05,.19,0],[-.2,.38,-.02,.17,.3],[.2,.38,-.02,.17,-.3],[0,.33,-.2,.22,0],[-.3,.12,-.1,.15,0],[.3,.12,-.1,.15,0]]) { const q = ball(r, hair, x, y, z, h, 1.35, .82, 1); q.rotation.z = rz; }
      for (const s of [-1, 1]) ball(.07, hair, s * .375, .04, .08, h, .6, 1.7, 1);
    }
    this.cur = structuredClone(REST); this.goal = REST; this.k = 9; this.face = { eyes: 'open', mouth: 'smile', blush: .45, hot: 0 };
    this.hot = 0; this.hotGoal = 0; this.next = 2 + Math.random() * 3; this.talk = 0; this.walking = 0; this.phase = 0; this.sway = Math.random() * 6; this.dance = 0;
    this.redraw();
  }
  redraw() { drawFace(this.ctx, this.c, this.face); this.tex.needsUpdate = true; }
  mood(eyes, mouth, o = {}) { Object.assign(this.face, { eyes, mouth, blush: .45, tear: 0 }, o); this.redraw(); return this; }
  pose(n, k = 9) { this.goal = { ...REST, ...POSES[n] }; this.k = k; this.arm.L.f.visible = n === 'peaceL'; this.arm.R.f.visible = n === 'peaceR'; return this; }
  at(x, z, yaw = this.root.rotation.y, y = 0) { this.root.position.set(x, y, z); this.root.rotation.y = yaw; return this; }
  headPos() { return this.h.getWorldPosition(new THREE.Vector3()); }
  update(dt, t) {
    const g = structuredClone(this.goal), s = Math.sin(t * 1.9 + this.sway);
    if (this.walking) {
      this.phase += dt * this.walking * 5.2; const w = Math.sin(this.phase);
      g.lL = [w * .72, Math.max(0, -w) * .5 + .1]; g.lR = [-w * .72, Math.max(0, w) * .5 + .1];
      if (this.free !== 'L') { g.L = g.L.slice(); g.L[0] -= w * .6; } if (this.free !== 'R') { g.R = g.R.slice(); g.R[0] += w * .6; }
      g.y += Math.abs(Math.cos(this.phase)) * .045; g.lean = [.05, w * .03];
    }
    if (this.dance) {
      const q = t * 6.5, a = Math.sin(q), d = this.dance;
      if (d === 1) { g.L = [0, 0, 1.6 + a * .9, -.6, 0]; g.R = [0, 0, 1.6 - a * .9, -.6, 0]; g.lean = [0, a * .16]; g.head = [0, 0, -a * .2]; }
      if (d === 2) { g.L = [0, 0, 2.6, -.5 + a * .4, 0]; g.R = [0, 0, 2.6, -.5 - a * .4, 0]; g.lL = [-Math.max(0, a) * .9, Math.max(0, a) * 1.2]; g.lR = [-Math.max(0, -a) * .9, Math.max(0, -a) * 1.2]; }
      if (d === 3) { g.L = [-1.3, .2, 0, -.4 + a * .5, .3]; g.R = [-1.3, .2, 0, -.4 - a * .5, .3]; g.lean = [.1, a * .1]; }
      g.y += Math.abs(a) * .09;
    }
    const m = 1 - Math.exp(-dt * this.k), c = this.cur;
    for (const n of ['L', 'R', 'lL', 'lR', 'head', 'lean']) for (let i = 0; i < c[n].length; i++) c[n][i] += (g[n][i] - c[n][i]) * m;
    c.y += (g.y - c.y) * m; this.body.position.y = c.y;
    for (const n of ['L', 'R']) { const a = this.arm[n], v = c[n]; a.sh.rotation.set(v[0], -a.s * v[1], a.s * (v[2] + s * .02)); a.el.rotation.set(v[3], 0, -a.s * v[4]); const l = this.leg[n], u = c['l' + n]; l.hip.rotation.x = u[0]; l.kn.rotation.x = u[1]; }
    this.torso.rotation.set(c.lean[0], 0, c.lean[1]); this.torso.scale.y = 1 + s * .008;
    this.head.rotation.set(c.head[0] + s * .015, c.head[1], c.head[2]);
    this.hot += (this.hotGoal - this.hot) * (1 - Math.exp(-dt * 2.4));
    this.skin.color.set(this.c.skin).lerp(HOT, this.hot); if (Math.abs(this.hot - this.face.hot) > .15) { this.face.hot = this.hot; this.redraw(); }
    if (this.hot > .4) this.head.rotation.z += Math.sin(t * 42) * .018 * this.hot;
    this.next -= dt;
    if (this.next < 0) { this.face.blink = !this.face.blink; this.next = this.face.blink ? .12 : 2 + Math.random() * 3.5; this.redraw(); }
    if (this.talk > 0) { this.talk -= dt; const o = (this.talk * 8 | 0) % 2 && this.talk > 0; if (o !== this.tk) { this.tk = o; const mo = this.face.mouth; this.face.mouth = o ? (this.face.eyes === 'angry' ? 'shout' : 'open') : mo; drawFace(this.ctx, this.c, this.face); this.tex.needsUpdate = true; this.face.mouth = mo; } }
  }
}
const HOT = new THREE.Color(0xde2f22);
