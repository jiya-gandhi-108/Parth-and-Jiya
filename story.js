// ===== Change any words here =====
const WORDS = {
  start: new Date(2026, 1, 9), // the day it all began
  swing: [ // Jiya's message on the swing: [words, sticker]
    ['Bebuuuuuu… Gadhedu… it is 2027 now ❤️', 'florkShy'],
    ["But don't forget, I'll still be doing all the kalesh with you that I used to do, bbyyyyy 😌💕", 'angryBear'],
    ['…because you are still MY Gadhedu. Meriiiiiii jaannnnnn 😘😘❤️', 'catHeart'],
    ['And if you are ready, we can finally step into 2027 together 🤗❤️', 'bearShare'],
    ['It will be just us, fixing all the things that have been going on till now, and letting all the bad memories stay in the past 🤗💞', 'puzzle'],
    ['Starting a new year together, better, with our own strongest bond, cutuuuuuu 💪❤️', 'bearsHeart'],
    ["And I'll always loveeeeeeeeeee youuuuuuuuu soooooooooo muchhhhhhhhhh! 😘😘😘❤️❤️❤️", 'heartEyes'],
    ["And if you ever try to leave me na… I'm gonna kill you 🔪😘❤️", 'threat'],
  ],
  manifest: [ // the big screen: one page at a time, add or change as many as you like
    ['Big plans', ['Dandiya night in matching outfits', 'One more trip together', 'All the cafe dates', 'Play dates at the arcade', 'A long drive with our playlist', 'One sunrise, actually awake for it']],
    ['Cute dates', ['A street food crawl, golgappe first', 'Movie night under one blanket', 'Cooking together, burning nothing', 'Stargazing from a terrace', 'A bookstore date, picking for each other', 'A real photo booth, just like ours']],
    ['Small things that make the day', ['Good morning texts', 'Chai when it rains', 'One dessert, two spoons', 'Random hugs for no reason', 'Long calls about absolutely nothing', '“Reached home?” every single time']],
  ],
  letter: `Happy New Year, bebuuuuuu ❤️

On 9th February 2026 we became "us", and this became my favourite year.

We laughed, we fought, we did full kalesh, and every single time we still came back to each other.

So let the bad memories stay in 2026. In 2027 it is just you and me, fixing what needs fixing, with our strongest bond yet.

I love you, meriiiii jaannnnn. Yesterday, today, always. 😘🤗

Your Snorlax ❤️`,
};
// =================================
const $ = id => document.getElementById(id), stage = $('stage');
const DAYS = () => Math.max(0, Math.floor((Date.now() - WORDS.start) / 864e5));
let P, J, jobs = [], hold = false, chapter = 0, rate = 1, T = 0, tapPics = false, shots = {}, bubble = null, party = 0;
const mid = V(0, 0, 40); let yaw = Math.PI, ready = false;

// ---- time: everything waits on these, so jumping to a chapter simply drops the queue
const job = (t, fn) => new Promise(res => jobs.push({ t, d: t, fn, res }));
const wait = t => job(t);
const ease = k => k * k * (3 - 2 * k);
const tween = (t, fn) => job(t, k => fn(ease(k)));

// ---- camera
const cam = { p: V(0, 2, 52), l: V(0, 1, 40), gp: V(), gl: V(), k: 2, follow: null };
const tall = () => SW < SH;
const shot = (px, py, pz, lx, ly, lz, k = 2) => { cam.follow = null; cam.gl.set(lx, ly, lz); cam.gp.set(px, py, pz); if (tall() && chapter) cam.gp.sub(cam.gl).multiplyScalar(1.17).add(cam.gl); cam.k = k; if (k === 0) { cam.p.copy(cam.gp); cam.l.copy(cam.gl); } };
const fov = (c, base = 42, side = 17.5) => { c.aspect = SW / SH; c.fov = Math.max(base, 2 * Math.atan(Math.tan(side * Math.PI / 180) / c.aspect) * 180 / Math.PI); c.updateProjectionMatrix(); };
let SW = innerWidth, SH = innerHeight, TOP = 0; // the scene's own area: once the story starts, bars above and below hold every button and sticker
function resize() { const on = chapter > 0, phone = innerWidth < 700, bot = on ? Math.round(Math.max(phone ? 150 : 118, innerHeight * (phone ? .2 : .19))) : 0; TOP = on ? 60 : 0; SW = innerWidth; SH = innerHeight - TOP - bot;
  document.body.style.setProperty('--top', TOP + 'px'); document.body.style.setProperty('--bot', bot + 'px'); stage.style.top = TOP + 'px'; stage.style.height = SH + 'px'; renderer.setSize(SW, SH, false); fov(camera); } addEventListener('resize', resize);

// ---- the two of them
const spot = (o, side, x = mid.x, z = mid.z, a = yaw) => o.at(x + Math.cos(a) * side, z - Math.sin(a) * side, a, 0);
function pair(x, z, a, y = 0) { scene.add(P.root, J.root); mid.set(x, 0, z); yaw = a; spot(P, -.42); spot(J, .42); P.root.position.y = J.root.position.y = y; }
const both = (n, k) => { P.pose(n, k); J.pose(n, k); }, moods = (e, m, o) => { P.mood(e, m, o); J.mood(e, m, o); };
const face = (x, z, d, off = 0, y = 0, turn = 0) => { P.at(x - d / 2, z + off, Math.PI / 2 - turn, y); J.at(x + d / 2, z - off, -Math.PI / 2 + turn, y); mid.set(x, 0, z); yaw = 0; };
const turnTo = (a, b) => { let d = (b - a) % 6.28318; if (d > Math.PI) d -= 6.28318; if (d < -Math.PI) d += 6.28318; return d; };
async function glide(list, t = .7) { // [[person,x,z,yaw,y?]]
  const s = list.map(([o, x, z, a, y = 0]) => ({ o, p: o.root.position.clone(), a: o.root.rotation.y, q: V(x, y, z), da: turnTo(o.root.rotation.y, a), far: Math.hypot(o.root.position.x - x, o.root.position.z - z) > .12 }));
  s.forEach(e => e.o.walking = e.far ? 1.6 : 0);
  await tween(t, k => s.forEach(e => { e.o.root.position.lerpVectors(e.p, e.q, k); e.o.root.rotation.y = e.a + e.da * k; })); s.forEach(e => e.o.walking = 0);
}
const facing = (x, z, d, off = 0, t = .7, y = 0, turn = 0) => { mid.set(x, 0, z); yaw = 0; return glide([[P, x - d / 2, z + off, Math.PI / 2 - turn, y], [J, x + d / 2, z - off, -Math.PI / 2 + turn, y]], t); };
const beside = (x, z, a, t = .8, y = 0) => { mid.set(x, 0, z); yaw = a; return glide([[P, x - Math.cos(a) * .42, z + Math.sin(a) * .42, a, y], [J, x + Math.cos(a) * .42, z - Math.sin(a) * .42, a, y]], t); };
async function walk(pts, endYaw, view = 'back', speed = 2.7) {
  moods('open', 'smile'); both('hold'); P.free = 'L'; J.free = 'R';
  const c = new THREE.CatmullRomCurve3([mid.clone(), ...pts.map(p => V(p[0], 0, p[1]))], false, 'centripetal'), L = c.getLength(), y0 = yaw; P.walking = J.walking = speed / 1.5; P.phase = J.phase = 0;
  cam.follow = view; cam.k = 2.2;
  await job(L / speed, k => { const u = Math.min(1, k); c.getPointAt(u, mid); const t = c.getTangentAt(Math.min(.999, u)), a = Math.atan2(t.x, t.z); yaw += turnTo(yaw, a) * Math.min(1, (k * L / speed < .5 ? .08 : .16) * rate); spot(P, -.42); spot(J, .42); });
  P.walking = J.walking = 0; P.free = J.free = null; await beside(mid.x, mid.z, endYaw, .55);
}

// ---- words, buttons, stickers
function hush() { bubble = null; $('cloud').className = ''; }
async function say(who, text, { mad, big, soft, extra = .8 } = {}) {
  const c = $('cloud'); c.className = ''; c.querySelector('b').textContent = who === J ? 'Jiya' : 'Parth'; c.querySelector('.puff b').style.color = who === J ? '#b32a5e' : '#2a56a8';
  const sp = c.querySelector('.puff span'), a = document.createTextNode(''), u = document.createElement('u'); sp.replaceChildren(a, u); u.textContent = text; void c.offsetWidth; c.className = 'on' + (mad ? ' mad' : '') + (big ? ' big' : '') + (soft ? ' soft' : '');
  const chars = text.match(/\p{Extended_Pictographic}\uFE0F?|[^]/gu); u.style.opacity = 0; Sound.pop(); const type = text.length / 26, d = type + extra + text.length * .016; who.talk = type; let last = 0;
  bubble = { who, w: c.offsetWidth, h: c.offsetHeight };
  const j = job(d, k => { const n = Math.min(chars.length, Math.ceil(k * d * 26)); if (n !== last) { a.data = chars.slice(0, n).join(''); u.textContent = chars.slice(n).join(''); if ((n >> 1) !== (last >> 1) && n < chars.length) Sound.blip(who === J); last = n; } });
  bubble.job = jobs[jobs.length - 1]; await j; who.talk = 0; who.redraw(); hush();
}
stage.addEventListener('pointerup', e => {
  if (tapPics) { const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(e.clientX / SW * 2 - 1, 1 - (e.clientY - TOP) / SH * 2), camera); const h = r.intersectObjects(W.frames)[0]; if (h) return zoomPhoto(h.object.userData.photo); }
  if (bubble) { const b = bubble.job; if (b.d - b.t > .35) b.t = Math.min(b.t, .001); }
  else if (chapter) puff('heart', P.headPos().lerp(J.headPos(), .5), 3);
});
const hint = s => { $('hint').textContent = s || $('hint').textContent; $('hint').classList.toggle('on', !!s); };
const ask = (...labels) => new Promise(res => $('act').replaceChildren(...labels.map((l, i) => { const b = document.createElement('button'); b.textContent = l; b.onclick = () => { Sound.pop(); $('act').replaceChildren(); res(i); }; return b; })));
let side = 0;
function stick(name, secs = 3.2, where) { // pops a sticker in a free corner
  const im = new Image(); im.src = STICKERS[name]; im.alt = ''; const w = (where ?? side++) % 2; im.className = w ? 'r' : 'l'; $('sticks').querySelector('.' + im.className)?.remove(); $('sticks').append(im); job(secs).then(() => { im.classList.add('bye'); setTimeout(() => im.remove(), 400); });
}
const flash = () => { Sound.shutter(); $('flash').animate([{ opacity: 1 }, { opacity: 0 }], 650); };
const between = () => P.headPos().lerp(J.headPos(), .5);
const over = (id, btn) => new Promise(res => { const o = $(id); o.hidden = false; o.scrollTop = 0; $(btn).onclick = () => { Sound.pop(); o.hidden = true; res(); }; });

// ---- photo booth camera: a real picture of the scene
const pcam = new THREE.PerspectiveCamera(40, 1, .1, 300);
function capture(px, py, pz, lx, ly, lz) {
  pcam.position.set(px, py, pz); pcam.lookAt(lx, ly, lz); pcam.aspect = SW / SH; const t = Math.tan(16 * Math.PI / 180); pcam.fov = 2 * Math.atan(pcam.aspect < 1 ? t / pcam.aspect : t) * 180 / Math.PI; pcam.updateProjectionMatrix();
  renderer.render(scene, pcam); const s = renderer.domElement, m = Math.min(s.width, s.height), c = document.createElement('canvas'); c.width = c.height = 560; c.getContext('2d').drawImage(s, (s.width - m) / 2, (s.height - m) / 2, m, m, 0, 0, 560, 560); renderer.render(scene, camera); return c;
}

// ---- the big screen: our 2027 manifestation list
function screen(draw) {
  const { g, t } = W.film, w = 960, h = 580, r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#1c0f3d'); r.addColorStop(1, '#4b1c4e'); g.shadowBlur = 0; g.globalAlpha = 1; g.fillStyle = r; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffe9b8'; for (let i = 0; i < 46; i++) { g.globalAlpha = .25 + (i * 37 % 50) / 90; g.beginPath(); g.arc(i * 211 % w, i * 127 % h, 1 + i % 3, 0, 7); g.fill(); } g.globalAlpha = 1; draw(g, w, h); t.needsUpdate = true;
}
const words = (g, s, x, y, f, c, al = 'center') => { g.font = f; g.fillStyle = c; g.textAlign = al; g.textBaseline = 'alphabetic'; const k = Math.min(1, (al === 'center' ? 880 : 740) / g.measureText(s).width); if (k < 1) g.font = f.replace(/(\d+)px/, (_, n) => Math.floor(n * k) + 'px'); g.fillText(s, x, y); };
const heartAt = (g, x, y, k, c, fill) => { g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-24, -3, -13, -19, 0, -7); g.bezierCurveTo(13, -19, 24, -3, 0, 14); g.lineWidth = 3; g.strokeStyle = g.fillStyle = c; fill ? g.fill() : g.stroke(); g.restore(); };
const card = () => screen(g => { words(g, 'Manifesting', 480, 190, '110px Yellowtail', '#ffd27a'); words(g, '2027', 480, 400, '800 210px "Baloo 2"', '#ffffff'); words(g, 'everything we are going to do together', 480, 490, '600 38px "Baloo 2"', '#ffb7cc'); });
const listPage = ([title, items], k) => screen(g => { words(g, title, 480, 92, '74px Yellowtail', '#ffd27a'); items.forEach((s, i) => { const q = Math.min(1, Math.max(0, k * (items.length + .6) - i)), y = 172 + i * 70; if (!q) return; g.globalAlpha = Math.min(1, q * 2.4); heartAt(g, 112, y - 11, 1.25 + Math.sin(Math.min(1, q * 1.4) * Math.PI) * .7, '#ff7fa5', q > .4); words(g, s, 160 - (1 - Math.min(1, q * 2)) * 40, y, '600 41px "Baloo 2"', '#ffffff', 'left'); g.globalAlpha = 1; }); });
const alphaPage = k => screen((g, w, h) => { words(g, 'My secret plan', 480, 88, '78px Yellowtail', '#ffd27a'); const C = ['#ff8fb0', '#ffc56e', '#7fd6c6', '#b9a4ff', '#ff9d7a'];
  for (let i = 0; i < 26; i++) { const row = i / 9 | 0, n = row < 2 ? 9 : 8, x = 480 + ((i % 9) - (n - 1) / 2) * 96, y = 178 + row * 102, q = Math.min(1, Math.max(0, (k * 1.2 * 26 - i) / 1.6)), sx = Math.abs(Math.cos(q * Math.PI)); g.save(); g.translate(x, y); g.scale(Math.max(.06, sx), 1); g.fillStyle = q > .5 ? C[i % 5] : '#38205f'; g.beginPath(); g.roundRect ? g.roundRect(-41, -43, 82, 86, 16) : g.rect(-41, -43, 82, 86); g.fill(); g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = '800 58px "Baloo 2"'; g.fillStyle = q > .5 ? '#24123a' : '#8f78c4'; g.fillText(q > .5 ? String.fromCharCode(65 + i) : '?', 0, 5); g.restore(); }
  g.globalAlpha = Math.min(1, Math.max(0, k * 6 - 5)); words(g, '26 dates, A to Z', 480, 488, '800 50px "Baloo 2"', '#ffffff'); words(g, 'All on me. All surprises.', 480, 544, '600 40px "Baloo 2"', '#ffb7cc'); g.globalAlpha = 1; });
const lastPage = k => screen(g => { g.globalAlpha = Math.min(1, k * 4); words(g, 'And at the end of it all,', 480, 170, '600 48px "Baloo 2"', '#ffb7cc'); g.globalAlpha = Math.max(0, Math.min(1, k * 4 - 1)); words(g, 'we just stay together.', 480, 290, '106px Yellowtail', '#ffffff'); g.globalAlpha = Math.max(0, Math.min(1, k * 4 - 2)); heartAt(g, 480, 420, 4.2 + Math.sin(k * 26) * .25, '#ff6f9a', true); g.globalAlpha = 1; });

// ===== THE STORY =====
const chapters = [
  { name: 'The pier', at: [0, 40, 0], async go() {
    J.at(.2, 40, 0); J.pose('rest').mood('open', 'smile'); P.at(-1.1, 60, Math.PI); P.root.visible = false; shot(.4, 1.6, 43.6, .2, 1.45, 40, 0); shot(.6, 1.55, 43.9, .2, 1.4, 40, 1);
    await wait(1); J.pose('wave').mood('happy', 'open'); await say(J, "Bebuuuuuu! Come Gadhedu, let's step into 2027 together! ❤️😘", { extra: 1.3 }); stick('florkWave', 3, 1);
    J.pose('come').mood('open', 'smile'); shot(3.8, 2, 36.6, -.4, 1.2, 43, 1.6); P.root.visible = true; P.at(-1.1, 48.8, Math.PI); P.mood('open', 'open'); P.walking = 2.6; const cry = say(P, 'Wait for meee, Snorlax! I am comiiing!', { extra: .6 });
    await job(2.6, k => P.at(-1.1 + .45 * k, 48.8 - 8.8 * k, Math.PI)); P.walking = 0; J.pose('rest'); await cry;
    await facing(0, 40, 1.15, 0, .5); shot(.2, 1.7, 44.2, 0, 1.2, 40, 2.4); P.pose('hold'); await say(P, 'Reached. Miss me?'); J.mood('happy', 'smile'); await say(J, 'It has been two minutes, bbyyyyy… Yes! 🥺❤️🤗'); stick('catWink', 3); puff('heart', between(), 9);
    await beside(0, 40, Math.PI, .7); hint('Parth & Jiya, stepping into 2027'); await walk([[0, 34], [0, 29.5]], Math.PI); hint();
  } },
  { name: 'The swing', at: [0, 29.5, Math.PI], async go() {
    await walk([[-2, 24], [-6, 20], [-7, 17.3]], Math.PI); tall() ? shot(-5.6, 2.2, 22, -6.8, 1.8, 15.5) : shot(-3.4, 2.4, 20.6, -7, 1.7, 14.8); await say(J, 'Cutuuuuuu, a swing! Push push push! 🤗💕'); J.pose('cheer');
    await ask('Sit on the swing'); let amp = .12, goal = .16, ph = 0; const st = [[P, -.44], [J, .44]];
    for (const [o, x] of st) { W.swing.add(o.root); o.root.position.set(x, -2.93 - .52 * o.c.size, .02); o.root.rotation.y = 0; o.pose('sit'); } moods('happy', 'open'); W.swingOn = dt => { ph += dt * 1.8; amp += (goal - amp) * dt * 1.4; W.swing.rotation.x = Math.sin(ph) * amp; };
    shot(-5.4, 1.7, 19.2, -7, 1.5, 14.7); for (let i = 0; i < 3; i++) { await ask(['Push the swing', 'Higher!', 'One more!'][i]); goal += .16; Sound.boing(300 + i * 90); puff('heart', V(-7, 2, 15.4), 7); if (i === 1) stick('ride', 4.5, 0); await wait(1.5); }
    J.mood('happy', 'open'); P.mood('wide', 'shout'); await say(P, 'Snorlaaax! Too hiiigh!'); goal = .07; moods('open', 'smile'); await wait(1.2);
    tall() ? shot(-6.4, 1.7, 18.9, -6.95, 2.4, 14.7, 1.4) : shot(-6.0, 1.6, 18.7, -6.9, 1.85, 14.7, 1.4); J.pose('sit'); J.goal = { ...J.goal, head: [0, -.5, .08] }; P.goal = { ...P.goal, head: [0, .5, -.05] };
    for (const [i, [s, k]] of WORDS.swing.entries()) { if (i === 1) J.mood('angry', 'smile'); else if (i === 6) { J.mood('happy', 'open', { blush: .95 }); puff('heart', between(), 22, .9, 1); Sound.chime(); } else if (i === 7) { J.mood('angry', 'smile', { blush: .9 }); P.mood('wide', 'o'); } else J.mood('open', 'smile', { blush: .7 }); stick(k, 4.4, i % 2 ? 0 : 1); await say(J, s, { big: i === 6, extra: 1.3 }); }
    await say(P, 'Okay okay! Not going anywhere. Ever.'); J.mood('happy', 'open'); P.mood('happy', 'smile'); puff('heart', between(), 10); await ask('Keep walking');
    W.swingOn = null; W.swing.rotation.x = 0; pair(-7, 16.6, 0); both('hold'); shot(-7, 2, 22, -7, 1.2, 16.6);
  } },
  { name: 'Manifesting 2027', at: [-7, 16.6, 0], async go() {
    card(); await walk([[-4, 16.6], [2, 14], [7, 9.6]], Math.PI); shot(7, 2.6, 13.2, 7, 2.3, 3); await say(P, 'What are we watching, Snorlax?'); await say(J, 'Not a movie, cutuuuuu! We are manifesting our 2027 ✨❤️'); stick('heartEyes', 4, 0); await ask('Start manifesting');
    both('hold'); shot(7, tall() ? 3.3 : 2.7, tall() ? 13.4 : 9.3, 7, 2.82, 3, 1.6); await wait(.5); const st = ['popcorn', 'catTulips', 'cuddleCats'];
    for (const [i, page] of WORDS.manifest.entries()) { stick(st[i % 3], 5, i % 2 ? 0 : 1); let n = -1; await job(page[1].length * .95 + .9, k => { const m = Math.floor(k * (page[1].length + .6)); if (m !== n) { n = m; if (m < page[1].length) Sound.boing(420 + m * 60); } listPage(page, k); }); await ask(i < WORDS.manifest.length - 1 ? 'Manifest more' : 'What else?'); }
    // Jiya's secret plan: 26 surprise dates, A to Z
    const talk = () => tall() ? shot(5.6, 1.9, 13.9, 6.9, 1.75, 9.4, 1.8) : shot(5.2, 1.8, 13.4, 7, 1.6, 9.4, 1.8); P.at(6.55, 9.6, Math.PI + .9); J.at(7.45, 9.6, Math.PI - .9); talk(); alphaPage(0); await wait(.6); J.mood('happy', 'smile', { blush: 1 });
    await say(J, 'Bebuuuuuu… I have one secret plan 🤫❤️'); P.mood('wide', 'open'); await say(P, 'Secret?! Tell me, tell me!'); stick('catWink', 4, 0); await ask('Open the secret plan'); shot(7, tall() ? 3.3 : 2.7, tall() ? 13.4 : 9.3, 7, 2.82, 3, 1.8); Sound.chime(); let c0 = 0; await wait(.7);
    await job(5.2, k => { const n = Math.floor(k * 1.2 * 26); if (n !== c0 && n <= 26) { c0 = n; if (n % 2) Sound.boing(380 + n * 18); } alphaPage(k); }); await wait(1.2); talk(); J.mood('happy', 'open', { blush: 1 }); await say(J, "In 2027 I'm taking you on ALL the alphabet dates, A to Z, bbyyyyyy! 😘🤗❤️", { extra: 1.4 }); stick('bearGift', 5, 1);
    await say(J, "And it's all on me, meriiiiii jaannnnnn. Every single one is a surprise 🎁😘❤️", { extra: 1.4 }); P.mood('wide', 'o', { blush: 1 }); await say(P, 'All 26?! At least tell me what A is!'); await say(J, 'Surpriseeeeee! No spoilers, cutuuuuuu 🤭😘💕'); puff('heart', between(), 10); await ask('And at the end?'); shot(7, tall() ? 3.3 : 2.7, tall() ? 13.4 : 9.3, 7, 2.82, 3, 1.8);
    Sound.chime(); stick('puzzle', 5, 1); await job(5, lastPage); shot(5.2, 1.8, 13.4, 7, 1.6, 9.4); P.at(6.55, 9.6, Math.PI + .9); J.at(7.45, 9.6, Math.PI - .9); puff('heart', between(), 10); await say(P, 'All of it. With you.'); await say(J, 'Universe, note this down pleaseee. Meriiiii jaannnn and me, forever 😘❤️'); await beside(7, 9.6, Math.PI, .4);
  } },
  { name: 'The kalesh', at: [7, 9.6, Math.PI], async go() {
    await walk([[4, 8], [0, 5], [-3, 2]], 0); await facing(-3, 1.5, 1.7, 0, .6, 0, .45); shot(-3, 1.75, 7.1, -3, 1.2, 1.5); both('rest');
    P.mood('happy', 'open'); await say(P, 'Snorlax… you know you actually snore like a Snorlax, right?', { extra: 1.3 }); J.mood('wide', 'flat'); await wait(.9);
    J.pose('angry').mood('angry', 'frown'); J.hotGoal = 1; Sound.angry(); shot(-2.7, 1.65, 4.6, -2.3, 1.4, 1.5, 3.5); const steam = async () => { for (let i = 0; i < 6; i++) { puff('steam', J.headPos().add(V(0, .4, 0)), 4, .5, 1.3, .34); await wait(.45); } }; steam(); stick('angryBear', 5, 0);
    await say(J, 'WHAT did you just say?! 😡', { mad: true, big: true }); P.mood('wide', 'o'); P.pose('shock'); await say(J, 'No bebu. No bby. Go to 2027 ALONE 😤', { mad: true }); glide([[J, -2.15, 1.5, .75]], .4);
    shot(-3, 1.75, 6.6, -3, 1.2, 1.5); await ask('Say sorry, Gadhedu'); P.pose('sorry').mood('sad', 'frown'); stick('bearPlease', 4, 1); await say(P, 'Sorry sorry sorry! Please, Snorlax!'); await say(J, 'Hmph. No 😤', { mad: true });
    await ask('Do something funny'); stick('sillyCats', 7, 0); P.mood('happy', 'open'); await glide([[P, -3.9, 2, .35]], .35);
    const moves = [['Orange!', 'orange', 300], ['Pineapple!', 'pineapple', 400], ['Orange!', 'orange', 330], ['PINEAPPLE!', 'pineapple', 470]]; for (let i = 0; i < 4; i++) { P.pose(moves[i][1], 16); Sound.boing(moves[i][2]); const s = say(P, moves[i][0], { big: true, extra: .35 }); const x = -3.9 + (i % 2 ? .25 : -.25), x0 = P.root.position.x; await job(.55, k => { P.root.position.x = x0 + (x - x0) * k; P.root.position.y = Math.sin(k * Math.PI) * .42; P.root.rotation.y = .35 + (i === 3 ? k * 6.283 : 0); }); await s; if (i === 1) { J.mood('angry', 'smile'); J.hotGoal = .45; } }
    P.pose('cheer'); await say(P, 'Orange pineapple, orange pineapple!'); J.mood('open', 'flat'); await facing(-3, 1.5, 1.02, 0, .6, 0, .12); P.pose('rest'); shot(-2.8, 1.65, 5, -3, 1.3, 1.5, 3); await ask('Slap him, just once');
    J.pose('windup', 14); J.mood('angry', 'smile'); await wait(.45); J.pose('smack', 34); await wait(.09); Sound.slap(); P.pose('ouch', 30).mood('wide', 'o', { blush: 1 }); puff('star', P.headPos().add(V(0, .15, .3)), 9, 1.2, .9, .26); shot(-2.8, 1.62, 4.8, -3.1, 1.32, 1.5, 9); await wait(.7);
    J.pose('rest'); J.hotGoal = 0; await say(P, 'Ow! …Okay. I deserved that.'); J.mood('happy', 'open'); stick('catPoint', 3, 1); await say(J, 'Hahaha! Come here meriiiiii jaannnnn 🤗😘'); await facing(-3, 1.5, .8, .09, .6); both('hug', 7); moods('happy', 'smile', { blush: .8 }); stick('bearHug', 4, 0); Sound.chime(); shot(-3, 1.6, 4.9, -3, 1.2, 1.5, 1.2);
    for (let i = 0; i < 4; i++) { puff('heart', between(), 7); await wait(.7); } await say(J, 'Kalesh over, bebuuuuu. Chalo, next! ❤️❤️'); both('hold');
    await beside(-3, 1.5, Math.PI, .6);
  } },
  { name: 'Love gallery', at: [-3, 1.5, Math.PI], async go() {
    await walk([[-5, -2], [-7.6, -5], [-8, -7.6]], Math.PI); shot(-8, 2.5, -2.2, -8, 2.35, -11); P.pose('lookUp'); J.pose('lookUp'); await say(J, 'Look bbyyyyyy! All of this is us 🥹❤️😘'); stick('selfie', 4, 1); hint('Tap any photo to hold it closer'); tapPics = true; await ask('Walk on'); tapPics = false; hint();
  } },
  { name: 'Dance floor', at: [-8, -7.6, Math.PI], async go() {
    await walk([[-7, -4.8], [-2, -4.4], [3, -6.4], [6.6, -10]], 0); shot(7, 2.3, -4.4, 7, 1.7, -11.4); P.at(6.3, -10.8, .1); J.at(7.7, -10.8, -.1); await say(P, 'May I have this dance, Snorlax?'); stick('cat67', 4, 0); await ask('Dance with me');
    W.party = true; Sound.mood('dance'); moods('happy', 'open'); let m = 1; for (let i = 0; i < 4; i++) { P.dance = J.dance = m; const a = i * 1.25 - .6; shot(7 + Math.sin(a) * 5.4, 1.9 + (i % 2) * .9, -10.8 + Math.abs(Math.cos(a)) * 5.4, 7, 1.35, -10.8, 1.1); puff(i % 2 ? 'star' : 'heart', between(), 8, 1); if (i === 2) stick('catCap', 4, 1); await wait(1.4); if (i < 3) await ask(['Change the step', 'Spin her', 'Last one'][i]); if (i === 1) { Sound.boing(500); await job(1.1, k => J.root.rotation.y = -.1 + ease(k) * 12.566); } m = m % 3 + 1; }
    P.dance = J.dance = 0; W.party = false; Sound.mood('soft'); await facing(7, -10.8, .8, .09, .5); both('hug'); shot(7, 1.7, -6.8, 7, 1.2, -10.8); puff('heart', between(), 12); await wait(1.7); both('hold'); await beside(7, -10.4, 0, .5);
  } },
  { name: 'Ferris wheel', at: [7, -10.4, 0], async go() {
    await walk([[9, -8.6], [12.5, -11], [15, -16.6]], Math.PI); shot(15, 2.8, tall() ? -5 : -7.5, 15, tall() ? 4.4 : 5.6, -20); await say(J, 'Bebuuuuuu, up there! I want to see 2027 from the top 🎡❤️'); await ask('Hop on');
    const v0 = W.wheelV; W.wheelV = 0; const s = Math.PI / 5, a0 = Math.ceil((W.wheelA + .02) / s) * s, w0 = W.wheelA; await tween(.9, k => W.wheelA = w0 + (a0 - w0) * k); const n = ((-Math.round(a0 / s)) % 10 + 10) % 10, c = W.cabins[n];
    for (const [o, x] of [[P, -.4], [J, .4]]) { c.add(o.root); o.root.position.set(x, -1.07 - .52 * o.c.size, -.12); o.root.rotation.y = 0; o.pose('sit'); } moods('happy', 'smile'); W.ride = () => { const q = c.position; cam.follow = null; cam.gp.set(q.x + 1.2, q.y + .3, q.z + 5.8); cam.gl.set(q.x, q.y - .55, q.z); cam.k = 3; };
    Sound.chime(); await job(8, k => W.wheelA = a0 + ease(k) * Math.PI); stick('spiderKiss', 5, 1); await say(P, 'The whole island looks tiny. You look perfect.'); J.mood('happy', 'smile', { blush: 1 }); await ask('Steal a kiss up here');
    P.goal = { ...P.goal, head: [0, .75, -.2] }; J.goal = { ...J.goal, head: [0, -.75, .2] }; moods('closed', 'kiss', { blush: 1 }); Sound.chime(); for (let i = 0; i < 4; i++) { puff('heart', between(), 8); await wait(.5); } moods('happy', 'open', { blush: 1 }); both('sit'); await say(J, 'Best. View. Ever. And I mean you, cutuuuuuuu 😘😘❤️'); await job(7, k => W.wheelA = a0 + Math.PI + ease(k) * Math.PI);
    W.ride = null; W.wheelV = .12; pair(15, -16.8, 0); both('hold'); shot(15, 2, -11, 15, 1.2, -16.8);
  } },
  { name: 'The proposal', at: [15, -16.8, 0], async go() {
    await walk([[12, -16], [6, -16.6], [0, -19.4]], Math.PI); shot(0, 2.1, SW < SH ? -8 : -14.6, 0, 3.1, -33, 1.5); both('lookUp'); await say(J, 'Bbyyyyyy we reached! It is right there! ❤️🤗'); hint(); await walk([[0, -22], [0, -24.4]], Math.PI);
    shot(.2, 1.7, -29.6, 0, 1.35, -24.4, 2);
    J.mood('happy', 'open'); await say(J, 'Meriiiiii jaannnn… are you ready to light up the whole sky? ✨❤️', { extra: 1.2 }); P.mood('wide', 'open'); await say(P, 'Born ready!'); stick('catWink', 3.5, 1); await ask('Light up the whole sky');
    // Parth steps forward and looks up. Jiya quietly stays behind.
    both('rest'); glide([[P, 0, -26, Math.PI]], 1.2); shot(0, 1.3, -19.6, 0, 7.5, -44, 1.5); P.pose('lookUp', 4); hint('The whole sky, just for you');
    const sky = async () => { for (let i = 0; i < 26; i++) { if (i % 3 === 0) Sound.whistle(); const w = tall() ? 11 : 24; firework(rnd(-w, w), rnd(13, 27), rnd(-64, -50), i % 4 === 1); await wait(i < 18 ? .3 : .8); } }; sky(); await wait(.7); J.root.visible = false; await wait(5); hint();
    shot(-.9, 1.25, -28.9, .1, 1.6, -25.4, 0); shot(-.5, 1.3, -28.5, .05, 1.6, -25.6, .6); P.mood('wide', 'open', { blush: .8 });
    J.at(0, -23.2, Math.PI); J.pose('kneel').mood('open', 'smile', { blush: 1 }); W.flowerOn = () => { const a = V(), b = V(); J.arm.L.el.localToWorld(a.set(0, -.25, 0)); J.arm.R.el.localToWorld(b.set(0, -.25, 0)); W.flower.position.copy(a.lerp(b, .5)); W.flower.position.y += .08; W.flower.rotation.x = -.18; };
    await say(P, 'Snorlax, look at this! The whole sky is…', { extra: .5 }); P.mood('open', 'flat'); await say(P, '…Snorlax?', { extra: .4 });
    J.root.visible = W.flower.visible = true; shot(-1.9, 1.75, -28, 0, 1.0, -23.6, 2.6); await glide([[P, 0, -25.5, 0]], .55); P.pose('shock', 14).mood('wide', 'o', { blush: 1 }); Sound.chime(); puff('heart', J.headPos(), 12); tall() ? shot(-4.9, 1.5, -24.9, 0, 1.25, -24.35, 1.6) : shot(-3.6, 1.4, -26.2, .1, 1.05, -24.1, 1.3); await wait(1.1); stick('catRose', 5, 1);
    J.mood('open', 'open', { blush: 1 }); await say(J, 'Bebuuuuuuu… 2026 gave me you 🥹❤️'); await say(J, 'Will you be mine in 2027, 2028, and every single year after that, meriiiiii jaannnnnn? 🌷😘❤️', { extra: 1.8 }); stick('cupid', 5, 0); J.mood('happy', 'smile', { blush: 1 });
    await say(J, 'Saal aayenge, jaayenge… par hum aapki zindagi se kabhi nahi jaayenge 🥹❤️', { extra: 2.4 }); P.mood('sad', 'smile', { blush: .9 }); P.pose('shock', 5); shot(-1.1, 1.6, -22.5, 0, 1.45, -25.5, 1.8); let tk = -1; const cry = (from, to, t) => job(t, k => { const n = Math.floor(k * 24); if (n !== tk) { tk = n; P.face.tear = from + (to - from) * k; P.redraw(); } }); await cry(.02, .95, 2.4); await say(P, 'Snorlax… 🥹', { extra: 1 }); tall() ? shot(-4.9, 1.5, -24.9, 0, 1.25, -24.35, 1.6) : shot(-3.6, 1.4, -26.2, .1, 1.05, -24.1, 1.3); const no = await ask('Yes! A million times yes', 'Haan, but no more slapping'); if (no) { P.mood('happy', 'open'); await say(P, 'Haan… but no more slapping?'); J.mood('angry', 'smile'); await say(J, 'No promises, bbyyyyy 😌😘'); await ask('Okay fine, YES!'); }
    P.pose('cheer').mood('happy', 'open', { blush: 1 }); J.mood('happy', 'open', { blush: 1 }); for (let i = 0; i < 3; i++) puff('petal', between().add(V(0, 1.1, 0)), 12, 1.1, .5, .24); Sound.chime(); const s = say(P, 'YESSS! Always yes, Snorlax! ❤️', { big: true }); await wait(.4); P.pose('look'); await wait(.6); shots.flower = capture(-3.7, 1.35, -25.9, 0, 1.02, -24.2); flash(); await s; for (let i = 0; i < 3; i++) firework();
    P.pose('give'); await tween(.8, k => { W.flowerOn = null; const h = P.arm.L.el.localToWorld(V(0, -.25, 0)); h.y += .08; W.flower.position.lerp(h, k); }); W.flower.visible = false; J.pose('rest'); await wait(.5); await facing(0, -24.6, .8, .09, .7); shot(0, 1.6, -20.4, 0, 1.6, -25, 1.6); both('hug'); P.mood('closed', 'smile', { blush: .9, tear: .55 }); J.mood('closed', 'smile', { blush: .9 }); stick('cuddleCats', 5, 1); Sound.chime(); for (let i = 0; i < 3; i++) { puff('heart', between(), 6); await wait(.7); }
    // the whisper
    shot(.7, 1.65, -21.7, 0, 1.42, -24.6, 1.3); await wait(.8); J.pose('whisper', 5); await wait(.7); await say(J, '(whispers) orange… pineappleeee 🤭❤️', { soft: true, extra: 1.5 }); P.mood('wide', 'o', { blush: 1 }); await wait(.6); P.mood('happy', 'open', { blush: 1 }); J.mood('happy', 'open', { blush: 1 }); P.hotGoal = J.hotGoal = .22; stick('bearHug', 5, 0); await wait(.9);
    await facing(0, -24.6, .7, .11, .5); both('deep', 5); moods('closed', 'smile', { blush: 1 }); shot(0, 1.7, -20.2, 0, 1.5, -25, .8); Sound.chime(); for (let i = 0; i < 6; i++) { puff('heart', between(), 9, .8); if (i === 2) stick('bearKiss', 4, 1); await wait(.7); } P.hotGoal = J.hotGoal = 0; both('hold');
  } },
  { name: 'The letter', at: [0, -24.6, 0], async go() {
    await beside(0, -24.4, Math.PI / 2, .5); await walk([[.8, -24.7], [1.5, -25.2]], Math.PI - .2, 'back', 1.8); shot(1.9, 1.8, tall() ? -19 : -20.6, 2, 1.35, -26); await facing(1.4, -25.2, 1.2, 0, .6, 0, .45); await say(J, 'This one is for you, cutuuuuuu. Read it slowly 💌😘❤️'); stick('florkHeart', 4, 0); await ask('Open the letter');
    const s = WORDS.letter, full = Array.from(s), la = document.createTextNode(''), lu = document.createElement('u'); lu.style.opacity = 0; lu.textContent = s; $('ltext').replaceChildren(la, lu); const done = over('letter', 'lclose'); stick('tulips', 9, 3); stick('iLoveYou', 9, 0); job(s.length / 34, k => { const n = Math.ceil(k * full.length); la.data = full.slice(0, n).join(''); lu.textContent = full.slice(n).join(''); }); await done; $('sticks').replaceChildren(); P.mood('happy', 'smile', { blush: 1 }); await say(P, 'I am not crying. There is sand in my eye.'); puff('heart', between(), 9);
  } },
  { name: 'Photo booth', at: [1.4, -25.2, 0], async go() {
    shot(1.7, 1.8, tall() ? -19 : -20.6, 1.7, 1.35, -26); await facing(1.4, -25.2, 1.2, 0, .4, 0, .45);
    await say(J, "Bebuuuuuu come, let's click our first pic of this year together! 📸😘❤️"); stick('catCamera', 4, 1); await walk([[.5, -22.6], [-3, -20.4], [-7.6, -19]], Math.PI); const bx = -9, bz = -24.6; pair(bx, bz, 0); P.root.position.y = J.root.position.y = .12; shot(bx + .2, 1.65, -21.4, bx, 1.4, bz, 0); shot(bx + .5, 1.65, -19.9, bx, 1.45, bz, 2.2);
    const poses = [
      ['peace', 'Peace sign!', 'selfie', () => { beside(bx, bz, 0, .4, .12); P.pose('peaceR'); J.pose('peaceL'); P.mood('happy', 'open'); J.mood('open', 'open'); }],
      ['hug', 'Biggest hug!', 'cuddle', () => { facing(bx, bz, .8, .09, .5, .12, .1); both('hug'); moods('happy', 'smile', { blush: .9 }); }],
      ['kiss', 'Kissi!', 'batKiss', () => { facing(bx, bz, 1.0, 0, .5, .12); both('kiss'); moods('closed', 'kiss', { blush: 1 }); }],
    ];
    for (const [k, label, st, set] of poses) { await ask(k === 'peace' ? 'Click: ' + label : 'Next pose: ' + label); set(); stick(st, 4, 0); await wait(.5); for (const n of [3, 2, 1]) { $('count').hidden = false; $('count').textContent = n; Sound.beep(); await wait(.65); } $('count').hidden = true; puff('heart', between().add(V(0, .35, 0)), 6, .7, .6, .24); await wait(.35); shots[k] = capture(bx + .1, 1.45, -20.4, bx, 1.32, bz); flash(); await wait(k === 'kiss' ? 1.6 : .7); }
    const t = new THREE.CanvasTexture(shots.kiss); t.colorSpace = THREE.SRGBColorSpace; W.polaPic.material.map = t; W.polaPic.material.color.set(0x222222); W.polaPic.material.needsUpdate = true;
    both('rest'); moods('open', 'smile'); pair(-8.1, -22.1, .35); tall() ? shot(-6.9, 1.8, -16.6, -7.4, 1.3, -22, 0) : shot(-5.2, 1.7, -17.7, -7.1, 1.25, -21.9, 0); Sound.print(); hint('Printing…'); W.pola.visible = true; W.pola.scale.setScalar(1); const C = W.cam, slot = d => C.localToWorld(V(0, 1.36 - d * .3, .26 + d * .3)); await job(1.8, k => { W.pola.position.copy(slot(k)); W.pola.rotation.set(-.7, C.rotation.y, 0, 'YXZ'); W.pola.scale.setScalar(.15 + .55 * k); }); hint();
    both('look'); const from = W.pola.position.clone(), h = V(-8.1 + Math.sin(.35) * .62, 1.0, -22.1 + Math.cos(.35) * .62); await tween(.9, k => { W.pola.position.lerpVectors(from, h, k); W.pola.position.y += Math.sin(k * 3.14) * .5; W.pola.scale.setScalar(.7); W.pola.rotation.set(.75 * k - .7 * (1 - k), .35 + Math.PI * k, 0, 'YXZ'); });
    shot(-6.6, 1.75, -18.7, -7.9, 1.15, -22, 1.6); tween(2, k => W.polaPic.material.color.setScalar(.13 + .87 * k)); await say(P, 'Look at us, Snorlax…'); moods('happy', 'open'); stick('catHeart', 3, 1); await say(J, 'Bbyyyyyy wait… does this remind you of something? 🥺❤️');
    const a = W.pola.position.clone(), q = W.pola.quaternion.clone(), D = new THREE.Object3D(); await tween(1.3, k => { const f = V(0, 0, -1).applyQuaternion(camera.quaternion); D.position.copy(camera.position).addScaledVector(f, 1.25); D.quaternion.copy(camera.quaternion); W.pola.position.lerpVectors(a, D.position, k); W.pola.quaternion.slerpQuaternions(q, D.quaternion, k); });
    const list = [['peace', 'Peace out, 2026'], ['hug', 'My safe place'], ['kiss', 'First pic of 2027'], ['flower', 'He said yes']].filter(x => shots[x[0]]); $('prints').querySelector('.row').replaceChildren(...list.map(([k, s], i) => { const d = document.createElement('div'); d.className = 'pola'; d.style.setProperty('--r', [-5, 3, -2, 5][i] + 'deg'); d.style.setProperty('--d', i * .35 + 's'); const im = new Image(); im.src = shots[k].toDataURL('image/jpeg', .9); im.alt = s; const c = document.createElement('span'); c.textContent = s; d.append(im, c); return d; }));
    await over('prints', 'pzoom'); W.pola.visible = false; Sound.chime(); both('hold'); await over('first', 'fwall'); $('sticks').replaceChildren(); $('wclose').textContent = 'Now, step into 2027'; await over('wall', 'wclose');
  } },
  { name: 'Happy New Year', at: [-8.1, -22.1, 0], async go() {
    W.pola.visible = false; pair(0, -21.5, Math.PI); both('hold'); moods('happy', 'smile'); shot(0, 2.2, -13, 0, 3.4, -33, 0); shot(0, 2.4, -14.5, 0, 3.6, -33, .8); (async () => { for (;;) { Sound.whistle(); await wait(.5); firework(); if (Math.random() < .5) firework(); await wait(rnd(.4, 1)); } })();
    await wait(1.4); await walk([[0, -25.2]], Math.PI, 'back', 1.6); await facing(0, -25.2, 1.2, 0, .6); shot(0, 1.5, -20.6, 0, 2.1, -26, 1.5); await say(J, 'Happy New Year meriiiiiii jaannnnnnn! 😘🤗❤️❤️', { big: true }); await say(P, 'Happy New Year, Snorlax. Forever us ❤️', { big: true }); await facing(0, -25.2, 1.0, 0, .4); both('kiss'); moods('closed', 'kiss', { blush: 1 }); stick('bearKiss', 5, 1); stick('florkLove', 5, 0); puff('heart', between(), 20, .9); await wait(2.4);
    both('hug'); if (tall()) { flash(); face(0, -8, .8, .09); shot(0, 2.2, -5, 0, 6, -33, 0); } else await facing(0, -25.2, .8, .09, .4); moods('happy', 'smile', { blush: 1 }); $('days').textContent = `${DAYS()} days of us, and counting`; $('end').hidden = false; shot(0, 2.2, SW < SH ? -5 : -14.5, 0, SW < SH ? 6 : 4.2, -33, .7); (async () => { for (;;) { await wait(2.2); puff('heart', between(), 6); } })();
    const love = Object.keys(STICKERS); (async () => { for (let i = 0; ; i++) { await wait(3.6); stick(['cuddle', 'florkHug', 'cuddleCats', 'bearGift', 'catRose', 'florkArms', 'batKiss', 'catTulips'][i % 8], 3.4, i % 2); } })();
    for (;;) { if (await ask('Memory wall', 'Watch again')) return jump(0); $('wclose').textContent = 'Back to 2027'; await over('wall', 'wclose'); }
  } },
];
async function play(from) { for (let i = from; i < chapters.length; i++) { chapter = i + 1; await chapters[i].go(); } }
function jump(i) {
  jobs = []; hush(); hint(); tapPics = false; W.swingOn = W.ride = W.flowerOn = null; W.party = false; W.wheelV = .12; W.swing.rotation.x = 0; W.flower.visible = W.pola.visible = false; Sound.mood('soft'); for (const id of ['act', 'sticks']) $(id).replaceChildren(); for (const id of ['letter', 'prints', 'first', 'wall', 'light', 'end', 'count', 'menu']) $(id).hidden = true;
  for (const o of [P, J]) { o.walking = o.dance = o.talk = o.hotGoal = 0; o.free = null; o.root.visible = true; o.pose('hold').mood('open', 'smile'); } const [x, z, a] = chapters[i].at; pair(x, z, a); shot(x - Math.sin(a) * 4.6, 2.3, z - Math.cos(a) * 4.6, x, 1.3, z, 0); play(i);
}

// ---- photo viewer and memory wall
let cur = 0; const zoomPhoto = i => { cur = (i + PHOTOS.length) % PHOTOS.length; $('light').querySelector('img').src = PHOTOS[cur]; $('light').hidden = false; };
$('lprev').onclick = e => { e.stopPropagation(); zoomPhoto(cur - 1); }; $('lnext').onclick = e => { e.stopPropagation(); zoomPhoto(cur + 1); }; $('light').onclick = e => { if (e.target.tagName !== 'IMG') $('light').hidden = true; };
addEventListener('keydown', e => { if ($('light').hidden) return; if (e.key === 'Escape') $('light').hidden = true; if (e.key === 'ArrowLeft') zoomPhoto(cur - 1); if (e.key === 'ArrowRight') zoomPhoto(cur + 1); });
$('first').querySelector('img').src = FIRST_PHOTO;
$('pics').replaceChildren(...PHOTOS.map((s, i) => { const b = document.createElement('button'); b.style.setProperty('--r', ((i * 37) % 7 - 3) * .8 + 'deg'); b.onclick = () => zoomPhoto(i); const m = new Image(); m.src = s; m.alt = `Memory ${i + 1} of ${PHOTOS.length}`; b.append(m); return b; }));
$('lights').innerHTML = '<path d="M0 6Q150 52 300 6T600 6T900 6T1200 6" fill="none" stroke="#2b1320" stroke-width="2"/>' + Array.from({ length: 41 }, (_, i) => { const x = i * 30, k = (x % 300) / 300, y = 6 + 4 * 23 * k * (1 - k) * ((x / 300 | 0) % 2 ? -.2 : 1); return `<ellipse cx="${x}" cy="${y + 5}" rx="4" ry="6" fill="${['#ffd27a', '#ff9fbe', '#9fe6d6'][i % 3]}"/>`; }).join('');
$('menu').replaceChildren(...chapters.map((c, i) => { const b = document.createElement('button'); b.textContent = c.name; b.onclick = () => jump(i); return b; }));
$('bMenu').onclick = () => { const m = $('menu'); m.hidden = !m.hidden; $('bMenu').setAttribute('aria-expanded', !m.hidden); }; $('bSound').onclick = () => $('bSound').textContent = Sound.toggle() ? 'Sound on' : 'Sound off';

// ---- every frame
const clock = new THREE.Clock(), hv = V(); let slow = 0;
function tune(ms) { slow = slow * .96 + ms * .04; if (slow > .034 && PR > 1 && chapter && !navigator.webdriver) { PR = Math.max(1, PR - .25); renderer.setPixelRatio(PR); resize(); slow = .02; } } // softer picture, smoother film on older phones
function frame() {
  requestAnimationFrame(frame); const raw = clock.getDelta(); let dt = Math.min(.1, raw) * rate; if (document.hidden) return; if (raw < .3) tune(raw); T += dt;
  for (const j of jobs.slice()) { if (!jobs.includes(j)) continue; j.t -= dt; if (j.fn) j.fn(Math.min(1, Math.max(0, 1 - j.t / j.d))); if (j.t <= 0) { const i = jobs.indexOf(j); if (i >= 0) { jobs.splice(i, 1); j.res(); } } }
  W.swingOn?.(dt); worldTick(dt, T); P.update(dt, T); J.update(dt, T); W.flowerOn?.(); W.ride?.();
  if (!chapter) { const a = T * .09; shot(Math.sin(a) * 6, 4.6, 53, Math.sin(a) * 1.5, 4.2, 20, 0); }
  if (cam.follow) { const s = Math.sin(yaw), c = Math.cos(yaw); cam.gp.set(mid.x - s * 4.7 + c * .9, 2.25, mid.z - c * 4.7 - s * .9); cam.gl.set(mid.x + s * 2.5, 1.45, mid.z + c * 2.5); }
  const m = 1 - Math.exp(-dt * cam.k); const ox = cam.p.x - cam.l.x, oz = cam.p.z - cam.l.z, gx = cam.gp.x - cam.gl.x, gz = cam.gp.z - cam.gl.z, r0 = Math.hypot(ox, oz), a0 = Math.atan2(ox, oz), rr = r0 + (Math.hypot(gx, gz) - r0) * m, aa = a0 + turnTo(a0, Math.atan2(gx, gz)) * m; cam.l.lerp(cam.gl, m); cam.p.set(cam.l.x + Math.sin(aa) * rr, cam.p.y + (cam.gp.y - cam.p.y) * m, cam.l.z + Math.cos(aa) * rr); // the camera circles around, never cuts through
  camera.position.copy(cam.p); camera.position.y += Math.sin(T * .8) * .025; if (!W.ride) camera.position.y += Math.max(0, 1.7 - Math.hypot(cam.p.x - mid.x, cam.p.z - mid.z)) * 1.3; // rise over their heads instead of passing through
  camera.lookAt(cam.l);
  const q = P.root.getWorldPosition(hv); W.key.position.set(q.x + .9, q.y + 2.9, q.z + 1.8); moonL.target.position.set(q.x, 0, q.z); moonL.position.set(q.x + 9, 19, q.z + 10);
  if (bubble) { const h = bubble.who.headPos(); h.y += .5; h.project(camera); const w = SW, H = SH, half = bubble.w / 2, cx = (h.x * .5 + .5) * w, want = TOP + (-.5 * h.y + .5) * H - 40, top = bubble.h + (w > 700 ? 30 : TOP + 26), y = Math.max(top, Math.min(TOP + H * .72, want)); let x = cx; if (top - want > 24 && w > 700) x += (cx > w / 2 ? 1 : -1) * (half + H * .13); x = Math.min(w - half - (w > 700 && y - bubble.h < TOP + 24 ? 262 : 14), Math.max(half + 14, x)); $('cloud').style.transform = `translate(${x - half}px,${y - bubble.h}px)`; $('cloud').style.setProperty('--tx', Math.min(bubble.w - 40, Math.max(40, cx - x + half)) + 'px'); }
  renderer.render(scene, camera);
}
POSES.windup = { L: [-1.45, -1.2, 0, -.2, 0], head: [0, -.1, 0] }; POSES.smack = { L: [-1.7, .75, 0, -.1, .1], lean: [.08, 0] }; POSES.ouch = { R: [-1.25, .2, .3, -1.5, .5], head: [.05, .5, .22], lean: [0, .14] };
P = new Person({ size: 1, skin: '#c98d66', top: 0x8e2338, trim: 0xa8324a, pants: 0x1d1d28, shoe: 0xf2efe9, beard: true });
J = new Person({ size: .93, skin: '#d09a74', top: 0x17131f, pants: 0x17131f, shoe: 0xffffff, girl: true, lash: true });
J.at(.5, 40, 0); P.at(-.45, 40, 0); both('hold'); card(); resize(); frame();
$('go').disabled = false; $('go').textContent = 'Step into 2027'; ready = true;
$('go').onclick = () => { Sound.start(); $('start').classList.add('off'); setTimeout(() => $('start').hidden = true, 900); $('bars').className = 'on'; $('hud').hidden = false; jump(0); resize(); };
