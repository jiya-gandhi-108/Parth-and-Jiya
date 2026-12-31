// The island: sea, sand, pier, swing, cinema, gallery, dance floor, ferris wheel, 2027 and the photo booth.
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('stage'), antialias: true, powerPreference: 'high-performance' });
const PHONE = Math.min(innerWidth, innerHeight) < 700; let PR = Math.min(devicePixelRatio, PHONE ? 1.7 : 1.75); renderer.setPixelRatio(PR);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x2a1658, 34, 120);
const camera = new THREE.PerspectiveCamera(42, 1, .1, 400);
const W = {}, D2 = new THREE.Object3D(), V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a);
let seed = 7; const sr = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + seed / 2147483647 * (b - a); };
const lam = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
const glow = (color, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) });
const canvasTex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const many = (geo, mat, list, shadow = true) => { // list: [x,y,z, rx,ry,rz, sx,sy,sz]
  const m = new THREE.InstancedMesh(geo, mat, list.length);
  list.forEach((a, i) => { D2.position.set(a[0], a[1], a[2]); D2.rotation.set(a[3] || 0, a[4] || 0, a[5] || 0, 'YXZ'); D2.scale.set(a[6] ?? 1, a[7] ?? a[6] ?? 1, a[8] ?? a[6] ?? 1); D2.updateMatrix(); m.setMatrixAt(i, D2.matrix); });
  m.castShadow = shadow; m.receiveShadow = shadow; m.frustumCulled = false; scene.add(m); return m;
};
const box = (w, h, d, mat, x, y, z, p = scene) => { const m = mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, p); m.receiveShadow = true; return m; };
const glowTex = canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.25, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const bulbs = [], bulbC = []; const bulb = (x, y, z, c = 0xffc56e) => { bulbs.push([x, y, z, 0, 0, 0, .062]); bulbC.push(new THREE.Color(c)); };
const string = (a, b, sag, n, cols = [0xffc56e]) => { for (let i = 0; i <= n; i++) { const t = i / n; bulb(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t, cols[i % cols.length]); } };
const sign = (text, w, h, { font = '110px Yellowtail', color = '#fff', halo = '#ff5f9a', bg, sub } = {}) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ transparent: true, side: 2, map: canvasTex(1024, Math.round(1024 * h / w), (g, W1, H1) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W1, H1); } g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font; const px = parseInt(font);
    const fit = Math.min(1, W1 * .88 / g.measureText(text).width); g.font = font.replace(px + 'px', Math.floor(px * fit) + 'px');
    g.shadowColor = halo; g.fillStyle = color; for (const b of [46, 22, 8]) { g.shadowBlur = b; g.fillText(text, W1 / 2, H1 * (sub ? .56 : .52)); }
    if (sub) { g.font = '600 40px "Baloo 2"'; g.shadowBlur = 10; g.fillText(sub, W1 / 2, H1 * .18); }
  }) })); scene.add(m); return m;
};

// ---- sky, sea, sand
scene.add(new THREE.Mesh(new THREE.SphereGeometry(180, 32, 20), new THREE.ShaderMaterial({ side: 1, fog: false, depthWrite: false, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float h=p.y;vec3 a=vec3(.36,.13,.42),b=vec3(.11,.05,.29),c=vec3(.022,.018,.1);vec3 k=mix(a,b,smoothstep(-.02,.2,h));k=mix(k,c,smoothstep(.15,.75,h));gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}' })));
{
  const p = [], c = []; for (let i = 0; i < 1100; i++) { const a = rnd(0, 6.283), y = Math.asin(rnd(.06, 1)); p.push(Math.cos(a) * Math.cos(y) * 170, Math.sin(y) * 170, Math.sin(a) * Math.cos(y) * 170); const b = rnd(.3, 1); c.push(b, b, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, map: glowTex, vertexColors: true, transparent: true, fog: false, depthWrite: false })));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(6, 32, 24), new THREE.MeshBasicMaterial({ color: 0xfff6dd, fog: false })); moon.position.set(48, 62, -140); scene.add(moon);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xcfc4ff, opacity: .55, transparent: true, fog: false, depthWrite: false, blending: 2 })); halo.scale.setScalar(52); halo.position.copy(moon.position); scene.add(halo);
}
const CZ = -6, RX = 26, RZ = 36, inside = (x, z) => ((x / RX) ** 2 + ((z - CZ) / RZ) ** 2);
W.sea = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShaderMaterial({ uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `varying vec3 w;uniform float t;
float n(vec2 p){return sin(p.x*1.3+t*.8+sin(p.y*.9-t*.5)*1.6)*sin(p.y*1.5-t*.6+sin(p.x*.7+t*.4)*1.4);}
void main(){vec2 p=w.xz;float e=length(vec2(p.x/${RX}.,(p.y-(${CZ}.))/${RZ}.));float d=(e-1.)*28.;
vec3 deep=vec3(.02,.03,.14),mid=vec3(.02,.2,.42),near=vec3(.12,.72,.8);vec3 c=mix(near,mid,smoothstep(0.,5.5,d));c=mix(c,deep,smoothstep(3.,22.,d));
float r=n(p*.9)*.5+n(p*2.1+3.)*.5;c+=smoothstep(.45,.95,r)*vec3(.16,.4,.5)*exp(-d*.045);c+=smoothstep(.55,1.,sin(d*2.2-t*1.1+r)*.5+.5)*exp(-d*.6)*.3;
float m=exp(-abs(p.x-48.*(-p.y+40.)/180.)*.11)*smoothstep(-20.,-110.,p.y);c+=m*(.25+.5*max(r,0.))*vec3(.8,.75,1.);
float f=smoothstep(50.,170.,length(w-cameraPosition));c=mix(c,vec3(.16,.07,.3),f*.85);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` })); W.sea.rotation.x = -Math.PI / 2; W.sea.position.y = -.42; scene.add(W.sea);
{
  const sand = canvasTex(512, 512, g => { g.fillStyle = '#b58aa0'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,225,200' : '70,35,80'},${Math.random() * .13})`; g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); } }); sand.wrapS = sand.wrapT = 1000; sand.repeat.set(9, 12);
  const isl = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.07, .9, 96, 1), [lam(0xa77d92), lam(0xffffff, { map: sand }), lam(0)]); isl.scale.set(RX, 1, RZ); isl.position.set(0, -.45, CZ); isl.receiveShadow = true; scene.add(isl);
}
// ---- light
scene.add(new THREE.HemisphereLight(0x9a8cff, 0x7a3a58, 1.55));
const moonL = new THREE.DirectionalLight(0xdcd8ff, 2.1); moonL.castShadow = true; moonL.shadow.mapSize.setScalar(PHONE ? 1024 : 1536); moonL.shadow.bias = -.0006; moonL.shadow.normalBias = .03;
Object.assign(moonL.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 60 }); scene.add(moonL, moonL.target);
const lamp = (x, y, z, c, i, d) => { const l = new THREE.PointLight(c, i, d, 1.7); l.position.set(x, y, z); scene.add(l); return l; };
W.key = lamp(0, 3, 40, 0xffdcb0, 16, 13); // a warm light that travels with the two of you

// ---- path, lanterns, pier
const road = new THREE.CatmullRomCurve3([[0,31],[-3,24],[-7,19],[-2,13],[6,10],[3,5],[-3,1.5],[-8,-4],[-7,-7],[0,-8],[6,-9],[11,-13],[13,-16],[6,-20],[0,-23]].map(p => V(p[0], 0, p[1])));
const stones = [], lan = []; road.getSpacedPoints(105).forEach((p, i) => { stones.push([p.x + sr(-.2, .2), .012, p.z + sr(-.2, .2), 0, sr(0, 6), 0, sr(.5, .72), 1, sr(.42, .6)]); });
many(new THREE.CylinderGeometry(1, 1.1, .05, 9), lam(0xe9cfc6), stones);
road.getSpacedPoints(17).forEach((p, i) => { const t = road.getTangentAt(i / 17); for (const s of i % 2 ? [1] : [-1, 1]) lan.push([p.x - t.z * 1.75 * s, p.z + t.x * 1.75 * s]); });
for (let i = lan.length; i--;) if ((Math.abs(lan[i][0]) < 4 && lan[i][1] < -20) || Math.hypot(lan[i][0] + 3, lan[i][1] - 3.5) < 3) lan.splice(i, 1); // keep the stages clear
for (let z = 32; z < 49; z += 4) for (const s of [-1, 1]) lan.push([s * 1.72, z]);
many(new THREE.BoxGeometry(.3, .36, .3), new THREE.MeshBasicMaterial({ color: 0xffd58a }), lan.map(a => [a[0], .28, a[1]]), false);
many(new THREE.BoxGeometry(.38, .07, .38), lam(0x2a1730), lan.flatMap(a => [[a[0], .06, a[1]], [a[0], .5, a[1]]]));
many(new THREE.ConeGeometry(.25, .16, 4), lam(0x2a1730), lan.map(a => [a[0], .6, a[1], 0, .785]));
const pools = many(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex, color: 0xffa35c, transparent: true, opacity: .5, blending: 2, depthWrite: false }), lan.map(a => [a[0], .035, a[1], -Math.PI / 2, 0, 0, 3.1]), false); pools.renderOrder = 1;
const wood = lam(0x8a5140), dark = lam(0x5b2f2c), planks = []; for (let z = 29.4; z < 49; z += .5) planks.push([sr(-.04, .04), -.05, z, 0, sr(-.012, .012), 0]);
many(new THREE.BoxGeometry(3.7, .1, .45), wood, planks);
many(new THREE.CylinderGeometry(.13, .15, 2, 10), dark, [30, 34, 38, 42, 46, 49].flatMap(z => [[-1.8, -.2, z], [1.8, -.2, z]]));
// ---- welcome arch
for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.16, .2, 4.3, 12), dark, s * 2.5, 2.1, 28.6, scene);
{ const b = mesh(new THREE.CylinderGeometry(1, 1, .16, 48), dark, 0, 4.25, 28.6, scene); b.rotation.x = Math.PI / 2; b.scale.set(3, 1, .92); const w = sign('Parth & Jiya', 5.4, 1.6, { font: '176px Yellowtail', color: '#fff3dc', halo: '#ff9a4a', sub: 'Welcome' }); w.position.set(0, 4.25, 28.7);
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; bulb(Math.cos(a) * 3.02, 4.25 + Math.sin(a) * .95, 28.72); } }
// ---- greenery
const palms = [[-6,27],[6.5,26],[-13,21],[13,20],[-18,10],[17,10],[-21,-2],[20,-2],[-20,-14],[-17,-22],[21,-10],[-13,-32],[12.5,-33],[-5,-37],[5.5,-38],[-14.5,14],[13,1]];
const trunks = [], leaves = [], nuts = [];
for (const [x, z] of palms) { const L = sr(.5, 1.3), a = sr(0, 6.28), H = sr(4.6, 6); for (let i = 0; i < 9; i++) { const k = i / 8; trunks.push([x + Math.cos(a) * k * k * L, k * H, z + Math.sin(a) * k * k * L, 0, sr(0, 3), 0, 1.25 - k * .5, 1.1, 1.25 - k * .5]); }
  const tx = x + Math.cos(a) * L, tz = z + Math.sin(a) * L; for (let i = 0; i < 9; i++) leaves.push([tx, H + .3, tz, 0, i / 9 * 6.283 + sr(-.15, .15), 0, 1, 1, sr(.9, 1.2)]); for (let i = 0; i < 3; i++) nuts.push([tx + Math.cos(i * 2.1) * .22, H + .05, tz + Math.sin(i * 2.1) * .22, 0, 0, 0, .15]); }
many(new THREE.CylinderGeometry(.15, .19, .62, 9), lam(0x7a4a45), trunks); many(SPH, lam(0x5a3028), nuts);
{ const g = new THREE.PlaneGeometry(.95, 3, 4, 10); g.rotateX(-Math.PI / 2); g.translate(0, 0, 1.5); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) / 3, x = p.getX(i); p.setX(i, x * Math.sin(Math.min(1, z * 1.15 + .12) * Math.PI) * 1.05); p.setY(i, z * .75 - z * z * 1.95 - Math.abs(x) * .55); } g.computeVertexNormals(); many(g, lam(0x2f8f7c, { side: 2 }), leaves); }
const nearRoad = road.getSpacedPoints(60); const bush = []; for (let i = 0; i < 160; i++) { const a = sr(0, 6.283), r = sr(.83, .96), x = Math.cos(a) * RX * r, z = CZ + Math.sin(a) * RZ * r; if (Math.abs(x) < 3.6 && z > 20) continue; if (nearRoad.some(p => Math.hypot(p.x - x, p.z - z) < 6)) continue; const s = sr(.5, 1.25); bush.push([x, s * .35, z, 0, sr(0, 6), 0, s, s * .78, s]); }
many(new THREE.IcosahedronGeometry(1, 2), lam(0x356f78), bush.filter((_, i) => i % 3)); many(new THREE.IcosahedronGeometry(1, 2), lam(0xb0588f), bush.filter((_, i) => i % 3 === 0));
const fl = [], fc = [0xffb3cc, 0xffe3a3, 0xd6b8ff]; for (let i = 0; i < 260; i++) { const a = sr(0, 6.283), r = sr(.62, .9), x = Math.cos(a) * RX * r, z = CZ + Math.sin(a) * RZ * r; if (Math.abs(x) < 4 && z > 18) continue; const s = sr(.07, .13); fl.push([x, s, z, 0, 0, 0, s]); }
{ const f = many(SPH, lam(0xffffff), fl, false); fl.forEach((_, i) => f.setColorAt(i, new THREE.Color(fc[i % 3]))); }
string([-6, 5, 27], [6.5, 5, 26], 1.1, 26); string([-13, 5, 21], [-6, 5, 27], 1, 20); string([13, 5, 20], [6.5, 5, 26], 1, 20); string([-14.5, 5, 14], [-13, 5, 21], .8, 14); string([17, 5, 10], [13, 5, 20], 1, 20);

// ---- swing
W.swing = new THREE.Group(); { const sx = -7, sz = 14.6, m = lam(0x9c4a48);
  for (const s of [-1, 1]) for (const q of [-1, 1]) { const l = mesh(new THREE.CylinderGeometry(.1, .12, 4.3, 10), m, sx + s * 1.75, 2, sz + q * .75, scene); l.rotation.x = -q * .36; }
  const bar = mesh(new THREE.CylinderGeometry(.11, .11, 4.1, 10), m, sx, 3.95, sz, scene); bar.rotation.z = Math.PI / 2; W.swing.position.set(sx, 3.95, sz); scene.add(W.swing);
  box(2.1, .09, .62, wood, 0, -3.05, 0, W.swing); box(2.1, .5, .07, wood, 0, -2.6, -.33, W.swing); for (const s of [-1, 1]) for (const q of [-.28, .28]) mesh(new THREE.CylinderGeometry(.02, .02, 3.05, 6), lam(0xffe0b0), s * 1.0, -1.52, q, W.swing);
  for (let i = 0; i < 21; i++) bulb(sx - 2 + i * .2, 4.13 + Math.sin(i * 1.4) * .06, sz + .13, [0xffc56e, 0xff9fc0][i % 2]); lamp(sx, 3.2, sz + 2.2, 0xffb27a, 10, 8); }

// ---- cinema
{ const x = 7, z = 2.6; const red = lam(0x7a2b36); box(6.8, 4.5, .4, red, x, 2.75, z); box(7.6, .55, 1.5, dark, x, .27, z + .3);
  W.film = { c: document.createElement('canvas') }; W.film.c.width = 960; W.film.c.height = 580; W.film.g = W.film.c.getContext('2d'); W.film.t = new THREE.CanvasTexture(W.film.c); W.film.t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 3.5), new THREE.MeshBasicMaterial({ map: W.film.t, toneMapped: false })); s.position.set(x, 2.9, z + .22); scene.add(s);
  for (const q of [-1, 1]) { box(.85, 1.9, .75, lam(0x241326), x + q * 3.9, 1.4, z + .4); for (const y of [1, 1.75]) { const c = mesh(new THREE.CylinderGeometry(.27, .27, .05, 20), lam(0x8a7a90), x + q * 3.9, y, z + .79, scene); c.rotation.x = 1.57; } }
  for (let i = 0; i < 34; i++) bulb(x - 3.4 + i * .206, 5.06, z + .25, [0xffc56e, 0xff8fb0, 0x8fe3d0][i % 3]); for (let i = 0; i < 20; i++) for (const q of [-1, 1]) bulb(x + q * 3.4, .9 + i * .21, z + .25);
  const lv = []; for (let i = 0; i < 90; i++) { const k = sr(0, 3); lv.push(k < 1 ? [x + sr(-3.6, 3.6), 5 + sr(-.12, .22), z + sr(-.1, .25), 0, 0, 0, sr(.13, .27)] : [x + (k < 2 ? -1 : 1) * sr(3.35, 3.65), sr(1.6, 5), z + sr(-.1, .25), 0, 0, 0, sr(.12, .25)]); } many(SPH, lam(0x3c8064), lv);
  const h = new THREE.Shape(); h.moveTo(0, -.6); h.bezierCurveTo(-1.3, .25, -.75, 1.05, 0, .42); h.bezierCurveTo(.75, 1.05, 1.3, .25, 0, -.6); W.heartShape = h;
  const ht = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(h.getPoints(30).map(p => V(p.x, p.y, 0)), true), 90, .06, 8, true), glow(0xff9fbe, 1.2), x, 5.95, z, scene); ht.castShadow = false;
  // cushions in front
  for (const [a, b, c] of [[-1.1, 5.3, 0xe26a82], [1.1, 5.3, 0xf0b35a], [-2.4, 4.8, 0x7b6bd6], [2.4, 4.8, 0x4fa79a]]) ball(.5, lam(c), x + a, .16, z + b, scene, 1, .42, 1); W.filmL = lamp(x, 2.6, z + 2.6, 0xffe0f0, 12, 9); }

// ---- heart of lights (where the fight happens)
{ const pts = W.heartShape.getSpacedPoints(46); for (const p of pts) bulb(-3 + p.x * 3, .09, 1.4 - p.y * 3, 0xffa6c0); const d = new THREE.Mesh(new THREE.ShapeGeometry(W.heartShape, 24), new THREE.MeshBasicMaterial({ color: 0xffa6c0, transparent: true, opacity: .16, side: 2, depthWrite: false })); d.rotation.x = -Math.PI / 2; d.scale.setScalar(3); d.position.set(-3, .045, 1.4); scene.add(d); }

// ---- love gallery
W.frames = []; const loader = new THREE.TextureLoader();
{ const gx = -8, gz = -11.4, wall = lam(0x6a2b3a), G = new THREE.Group(); G.position.set(gx, 0, gz); scene.add(G); box(9, 4.6, .25, wall, 0, 2.3, 0, G); for (const s of [-1, 1]) { const p = box(.25, 4.6, 5, wall, s * 4.5, 2.3, 2.4, G); box(.4, .3, 5.2, dark, s * 4.5, 4.7, 2.4, G); } box(9.6, .3, .5, dark, 0, 4.7, 0, G); box(9, .06, 5, lam(0x8c4c58), 0, .03, 2.4, G);
  const rug = mesh(new THREE.CylinderGeometry(1.8, 1.8, .04, 40), lam(0xe7a3b2), 0, .08, 2.9, G); rug.receiveShadow = true;
  const t = sign('Our love gallery', 5, 1, { font: '150px Yellowtail' }); t.position.set(gx, 5.45, gz + .1);
  const put = (i, x, y, z, ry, h) => { const F = new THREE.Group(); F.position.set(x, y, z); F.rotation.y = ry; G.add(F); const back = box(1, 1, .07, lam(0xe8c07a), 0, 0, 0, F); const im = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); im.position.z = .045; F.add(im); im.userData.photo = i; W.frames.push(im);
    im.material.map = loader.load(PHOTOS[i], tx => { const a = tx.image.width / tx.image.height, w = Math.min(h * a, 1.65), hh = w / a; im.scale.set(w, hh, 1); back.scale.set(w + .16, hh + .16, 1); }); im.material.map.colorSpace = THREE.SRGBColorSpace; };
  [[2, -3.35, 2.6, 1.95], [5, -1.75, 2.45, 2.2], [0, .05, 3.35, 1.3], [20, .05, 1.85, 1.3], [8, 1.85, 2.45, 2.1], [24, 3.45, 2.6, 1.95]].forEach(a => put(a[0], a[1], a[2], .17, 0, a[3])); put(13, -4.33, 2.5, 1.6, 1.571, 2.1); put(1, -4.33, 2.5, 3.5, 1.571, 2); put(10, 4.33, 2.5, 1.6, -1.571, 2); put(21, 4.33, 2.5, 3.5, -1.571, 2.1);
  string([gx - 4.3, 4.45, gz + .3], [gx + 4.3, 4.45, gz + .3], .32, 30); lamp(gx, 3.6, gz + 3.2, 0xffcf9a, 20, 9); }

// ---- dance floor
W.tiles = []; { const x = 7, z = -11; box(6.4, .1, 6.4, lam(0x1c1036), x, .05, z); for (let i = 0; i < 36; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.98, .06, .98), new THREE.MeshLambertMaterial({ color: 0x222244, emissive: 0 })); m.position.set(x - 2.6 + (i % 6) * 1.04, .1, z - 2.6 + (i / 6 | 0) * 1.04); m.receiveShadow = true; scene.add(m); W.tiles.push(m); }
  const c = []; for (let i = 0; i <= 26; i++) { const a = Math.PI * i / 26; c.push(V(x + Math.cos(a) * 3.7, .2 + Math.sin(a) * 4.3, z - 3.4)); } mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 60, .09, 8), glow(0x8fd8ff, 1.1), 0, 0, 0, scene).castShadow = false;
  const s = sign('Dance with me', 4.8, 1.15, { font: '170px Yellowtail', halo: '#4aa8ff' }); s.position.set(x, 3.2, z - 3.4);
  W.disco = mesh(new THREE.IcosahedronGeometry(.42, 2), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: .55, roughness: .2, flatShading: true, emissive: 0x7777aa, emissiveIntensity: .7 }), x, 4.3, z, scene); mesh(new THREE.CylinderGeometry(.015, .015, 3), dark, x, 6, z, scene);
  for (const s2 of [-1, 1]) box(.8, 1.7, .7, lam(0x241326), x + s2 * 3.9, .85, z - 2.7); W.danceL = lamp(x, 3.4, z + 1, 0xff70b0, 14, 9); }

// ---- ferris wheel
W.wheel = new THREE.Group(); W.cabins = []; { const x = 15, z = -20, y = 7, R = 5.4; W.wheel.position.set(x, y, z); scene.add(W.wheel); const w1 = lam(0xdcd0ff);
  for (const s of [-1, 1]) { const t = mesh(new THREE.TorusGeometry(R, .08, 8, 72), glow(0xbfa8ff), 0, 0, s * .8, W.wheel); t.castShadow = false; for (let i = 0; i < 5; i++) { const b = mesh(new THREE.BoxGeometry(R * 2, .06, .06), w1, 0, 0, s * .8, W.wheel); b.rotation.z = i * Math.PI / 5; } for (const q of [-1, 1]) { const l = mesh(new THREE.CylinderGeometry(.13, .16, 7.6, 10), w1, x + q * 1.5, 3.5, z + s * 1.15, scene); l.rotation.z = q * .4; } }
  const hub = mesh(new THREE.CylinderGeometry(.4, .4, 2.5, 20), glow(0xff9fbe), 0, 0, 0, W.wheel); hub.rotation.x = 1.57;
  const wb = new THREE.InstancedMesh(SPH, glow(0xffd58a), 80); for (let i = 0; i < 80; i++) { const a = i / 80 * 6.283; D2.position.set(Math.cos(a) * R, Math.sin(a) * R, .9); D2.rotation.set(0, 0, 0); D2.scale.setScalar(.065); D2.updateMatrix(); wb.setMatrixAt(i, D2.matrix); } W.wheel.add(wb);
  for (let i = 0; i < 10; i++) { const c = new THREE.Group(), m = lam([0xff8fb0, 0x7fd6c6, 0xffc56e, 0x9d8bff, 0xff9d7a][i % 5]); scene.add(c); box(1.75, .1, 1.1, m, 0, -1.6, 0, c); box(1.75, .55, .08, m, 0, -1.33, .52, c); box(1.75, .85, .08, m, 0, -1.2, -.52, c); box(1.5, .1, .5, wood, 0, -1.22, -.2, c); for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.03, .03, 1.7), w1, s * .82, -.78, -.48, c); mesh(new THREE.CylinderGeometry(.03, .03, 1.7), w1, s * .82, -.78, .48, c); } const r = mesh(new THREE.ConeGeometry(1.25, .4, 4), m, 0, .22, 0, c); r.rotation.y = .785; r.scale.z = .72; W.cabins.push(c); }
  W.wheelA = 0; W.wheelV = .12; W.R = R; box(3, .25, 1.6, wood, x, .12, z + 1.8); }

// ---- 2027
W.y27 = []; { const z = -33, y0 = 1.1, S = 4.6; const g2 = [V(-1.25, 3.25, 0), V(-.85, 4.2, 0), V(.05, 4.6, 0), V(1.05, 4.15, 0), V(1.3, 3.2, 0), V(.75, 2.1, 0), V(-.35, 1, 0), V(-1.3, 0, 0)], zero = []; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; zero.push(V(Math.cos(a) * 1.32, 2.3 + Math.sin(a) * 2.3, 0)); }
  const mat = new THREE.MeshStandardMaterial({ color: 0xfff2dc, emissive: 0xffa75c, emissiveIntensity: .75, roughness: .4 }); W.yMat = mat;
  const tube = (c, x, closed) => { mesh(new THREE.TubeGeometry(c, 80, .4, 16, !!closed), mat, x, y0, z, scene); if (!closed) for (const e of [0, 1]) { const p = c.getPointAt(e); ball(.4, mat, x + p.x, y0 + p.y, z, scene); } const n = Math.round(c.getLength() / .36); for (let i = 0; i <= n; i++) { const p = c.getPointAt(Math.min(1, i / n)); bulb(x + p.x, y0 + p.y, z + .42, 0xffffff); } };
  const line = (...p) => new THREE.CatmullRomCurve3(p, false, 'catmullrom', 0);
  for (const x of [-6, 2]) { tube(new THREE.CatmullRomCurve3(g2), x); tube(line(V(-1.3, 0, 0), V(1.35, 0, 0)), x); } tube(new THREE.CatmullRomCurve3(zero, true), -2, true); tube(line(V(-1.3, 4.6, 0), V(1.35, 4.6, 0)), 6); tube(line(V(1.35, 4.6, 0), V(-.35, 0, 0)), 6);
  box(17, .7, 2.2, lam(0x4a2a6a), 0, .35, z); for (let i = 0; i < 60; i++) bulb(-8.4 + i * .285, .62, z + 1.13, [0xffc56e, 0xff9fc0][i % 2]); lamp(0, 3.6, z + 4.5, 0xffb070, 42, 16); }
// petals circle for the proposal
{ const l = []; for (let i = 0; i < 200; i++) { const a = sr(0, 6.283), r = 1.7 + sr(-.35, .5); l.push([Math.cos(a) * r, .035, -24.6 + Math.sin(a) * r, 0, sr(0, 6), 0, sr(.05, .1), .02, sr(.06, .12)]); } many(SPH, lam(0xd43a55), l, false); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; mesh(new THREE.CylinderGeometry(.06, .06, .22, 10), lam(0xfff3df), Math.cos(a) * 2.35, .11, -24.6 + Math.sin(a) * 2.35, scene); bulb(Math.cos(a) * 2.35, .3, -24.6 + Math.sin(a) * 2.35, 0xffb050); } }
// letter
W.letter = new THREE.Group(); { W.letter.position.set(3.4, 1.5, -26.5); scene.add(W.letter); box(1.1, .74, .05, lam(0xfff3df, { emissive: 0x6a5540 }), 0, 0, 0, W.letter); const f = mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-.55, .37), new THREE.Vector2(.55, .37), new THREE.Vector2(0, -.08)])), lam(0xf0d2b8, { side: 2, emissive: 0x50382a }), 0, 0, .031, W.letter); const s = mesh(new THREE.ShapeGeometry(W.heartShape), glow(0xd6284b), 0, -.02, .04, W.letter); s.scale.setScalar(.17); mesh(new THREE.CylinderGeometry(.3, .4, .7, 20), wood, 3.4, .35, -26.5, scene); }
// the flower Jiya proposes with
W.flower = new THREE.Group(); { const F = W.flower, green = lam(0x3f9a5a), st = mesh(new THREE.CylinderGeometry(.013, .016, .42, 8), green, 0, 0, 0, F); for (const s of [-1, 1]) { const l = ball(.075, green, s * .06, -.03 + s * .04, 0, F, 1.1, .16, .5); l.rotation.z = s * .7; }
  [[8, .1, .075, 0xf2527a, .02], [6, .062, .066, 0xff7f9f, .055], [4, .03, .05, 0xffb3c4, .085]].forEach(([n, r, k, c, y]) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + y * 9, q = ball(k, lam(c, { emissive: c, emissiveIntensity: .25 }), Math.cos(a) * r, .23 + y, Math.sin(a) * r, F, 1, .8, .62); q.rotation.y = -a + 1.57; } }); ball(.03, glow(0xffd84d), 0, .345, 0, F);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffb0c8, opacity: .5, transparent: true, blending: 2, depthWrite: false })); s.scale.setScalar(.8); s.position.y = .28; F.add(s); F.visible = false; scene.add(F); }

// ---- photo booth
W.booth = { x: -9, z: -24 }; { const { x, z } = W.booth, red = lam(0xc23a52); box(4.6, .12, 3.4, wood, x, .06, z - .4); box(4.6, 3.6, .15, dark, x, 1.9, z - 2);
  const folds = []; for (let i = 0; i < 23; i++) folds.push([x - 2.09 + i * .19, 1.85, z - 1.82, 0, 0, 0, 1, 1, 1]); many(new THREE.CylinderGeometry(.12, .12, 3.3, 10), lam(0x355f9e), folds); for (const s of [-1, 1]) { box(.15, 3.6, 2.6, red, x + s * 2.3, 1.9, z - .8); const c = []; for (let i = 0; i < 4; i++) c.push([x + s * (2.1 - i * .13), 1.85, z + .5, 0, 0, 0, 1]); many(new THREE.CylinderGeometry(.08, .1, 3.3, 10), lam(0xe8b04e), c); }
  box(4.8, .75, 2.9, red, x, 4, z - .7); const s = sign('PHOTO BOOTH', 4.2, .62, { font: '800 100px "Baloo 2"', color: '#fff4d8', halo: '#ffae42' }); s.position.set(x, 4, z + .77); for (let i = 0; i < 25; i++) { bulb(x - 2.35 + i * .196, 4.4, z + .78); bulb(x - 2.35 + i * .196, 3.62, z + .78); } lamp(x, 3.1, z + 1, 0xffe6c8, 16, 7);
  const C = W.cam = new THREE.Group(); C.position.set(x + 2.9, 0, z + 2.6); C.rotation.y = Math.atan2(-2.9, -2.6); scene.add(C); for (let i = 0; i < 3; i++) { const l = mesh(new THREE.CylinderGeometry(.035, .035, 1.5, 8), dark, Math.cos(i * 2.09) * .28, .68, Math.sin(i * 2.09) * .28, C); l.rotation.set(-Math.sin(i * 2.09) * .36, 0, Math.cos(i * 2.09) * .36); }
  box(.86, .6, .42, lam(0xf6ead8), 0, 1.6, 0, C); box(.86, .12, .43, lam(0xff7f8f), 0, 1.42, 0, C); const l1 = mesh(new THREE.CylinderGeometry(.19, .22, .2, 24), lam(0x2a2030), 0, 1.65, .28, C); l1.rotation.x = 1.57; const l2 = mesh(new THREE.CylinderGeometry(.12, .12, .02, 24), glow(0x6fb4ff), 0, 1.65, .39, C); l2.rotation.x = 1.57; box(.2, .13, .03, glow(0xfff1c0), .27, 1.82, .22, C); box(.6, .03, .02, lam(0x111111), 0, 1.36, .22, C); }
W.pola = new THREE.Group(); { box(.62, .74, .012, lam(0xffffff, { emissive: 0x555555 }), 0, 0, 0, W.pola); W.polaPic = new THREE.Mesh(new THREE.PlaneGeometry(.54, .54), new THREE.MeshBasicMaterial({ color: 0x222222, toneMapped: false })); W.polaPic.position.set(0, .055, .008); W.pola.add(W.polaPic); W.pola.visible = false; scene.add(W.pola); }

{ const b = many(SPH, new THREE.MeshBasicMaterial(), bulbs, false); bulbC.forEach((c, i) => b.setColorAt(i, c)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(bulbs.flatMap(a => a.slice(0, 3)), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(bulbC.flatMap(c => [c.r, c.g, c.b]), 3)); W.halo = new THREE.Points(g, new THREE.PointsMaterial({ size: .55, map: glowTex, vertexColors: true, transparent: true, opacity: .5, blending: 2, depthWrite: false })); scene.add(W.halo); }
{ const p = []; for (let i = 0; i < 70; i++) p.push(rnd(-20, 20), rnd(.4, 3), rnd(-34, 26)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); W.flies = new THREE.Points(g, new THREE.PointsMaterial({ size: .28, map: glowTex, color: 0xffe98a, transparent: true, blending: 2, depthWrite: false })); scene.add(W.flies); }

// ---- little floating things: hearts, stars, steam
const shapeTex = f => canvasTex(96, 96, g => { g.translate(48, 48); f(g); });
const FXT = { heart: shapeTex(g => { g.fillStyle = '#ff5f8c'; g.beginPath(); g.moveTo(0, 36); g.bezierCurveTo(-62, -6, -32, -46, 0, -16); g.bezierCurveTo(32, -46, 62, -6, 0, 36); g.fill(); }), star: shapeTex(g => { g.fillStyle = '#ffd84d'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 17 : 42, a = i * Math.PI / 5 - 1.57; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); }), steam: glowTex, petal: shapeTex(g => { g.fillStyle = '#e8405e'; g.beginPath(); g.ellipse(0, 0, 16, 34, .5, 0, 7); g.fill(); }) };
const fx = []; for (let i = 0; i < 70; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, fog: false })); s.visible = false; scene.add(s); fx.push({ s, life: 0, v: V() }); }
function puff(kind, p, n = 8, sp = .6, up = 1, size = .3) { for (const f of fx) { if (n <= 0) break; if (f.life > 0) continue; n--; f.s.material.map = FXT[kind]; f.s.material.needsUpdate = true; f.life = f.max = rnd(1.1, 2.2); f.size = size * rnd(.7, 1.3); f.g = kind === 'petal' ? -1.2 : 0; f.s.position.copy(p).add(V(rnd(-.3, .3), rnd(-.1, .3), rnd(-.3, .3))); f.v.set(rnd(-sp, sp), rnd(.5, 1.2) * up, rnd(-sp, sp)); f.s.visible = true; } }
// ---- fireworks
const rockets = []; for (let i = 0; i < 16; i++) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(330), 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.5, map: glowTex, transparent: true, blending: 2, depthWrite: false, fog: false })); m.frustumCulled = false; m.visible = false; scene.add(m); rockets.push({ m, life: 0, v: new Float32Array(330) }); }
function firework(x = rnd(-26, 26), y = rnd(13, 27), z = rnd(-66, -48), heart = Math.random() < .3) { const r = rockets.find(r => r.life <= 0); if (!r) return; r.life = 2.6; r.m.visible = true; r.m.material.color.setHSL([.96, .12, .55, .78, .45][Math.random() * 5 | 0], 1, .68); const p = r.m.geometry.attributes.position.array, S = rnd(6, 9.5);
  for (let i = 0; i < 110; i++) { p.set([x, y, z], i * 3); if (heart) { const a = i / 110 * 6.283; r.v.set([S * .055 * 16 * Math.sin(a) ** 3, S * .055 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)), 0], i * 3); } else { const u = rnd(-1, 1), a = rnd(0, 6.283), q = Math.sqrt(1 - u * u), s = S * rnd(.75, 1); r.v.set([q * Math.cos(a) * s, u * s, q * Math.sin(a) * s], i * 3); } } Sound.boom(); }

function worldTick(dt, t) {
  W.sea.material.uniforms.t.value = t; W.halo.material.opacity = .42 + Math.sin(t * 2.4) * .1;
  const fp = W.flies.geometry.attributes.position; for (let i = 0; i < fp.count; i++) { fp.setX(i, fp.getX(i) + Math.sin(t * .7 + i) * dt * .35); fp.setY(i, 1.4 + Math.sin(t * .5 + i * 1.7)); } fp.needsUpdate = true; W.flies.material.opacity = .5 + Math.sin(t * 3) * .3;
  W.wheelA += W.wheelV * dt; W.wheel.rotation.z = W.wheelA; W.cabins.forEach((c, i) => { const a = W.wheelA + i * Math.PI / 5 - Math.PI / 2; c.position.set(15 + Math.cos(a) * W.R, 7 + Math.sin(a) * W.R + .3, -20); c.rotation.z = Math.sin(t * 1.3 + i) * .03; });
  const beat = Math.floor(t * (W.party ? 2.1 : .7)); if (beat !== W.beat) { W.beat = beat; W.tiles.forEach((m, i) => { const h = ((beat * 7 + i * 5 + (i / 6 | 0) * 3) % 9) / 9; m.material.emissive.setHSL(h, .85, W.party ? .42 : .2); }); W.danceL.color.setHSL(beat * .17 % 1, .8, .65); }
  W.disco.rotation.y = t * .8; W.letter.position.y = 1.5 + Math.sin(t * 1.8) * .09; W.letter.rotation.y = Math.sin(t * .9) * .25;
  for (const f of fx) if (f.life > 0) { f.life -= dt; const k = f.life / f.max; f.v.y += f.g * dt; f.s.position.addScaledVector(f.v, dt); f.s.position.x += Math.sin(t * 4 + f.max * 9) * dt * .25; f.s.scale.setScalar(f.size * Math.min(1, (1 - k) * 6)); f.s.material.opacity = Math.min(1, k * 2); if (f.life <= 0) f.s.visible = false; }
  for (const r of rockets) if (r.life > 0) { r.life -= dt; const p = r.m.geometry.attributes.position, a = p.array, d = Math.exp(-dt * 1.35); for (let i = 0; i < 330; i++) { r.v[i] *= d; if (i % 3 === 1) r.v[i] -= dt * 1.5; a[i] += r.v[i] * dt; } p.needsUpdate = true; r.m.material.opacity = Math.min(1, r.life * .8); if (r.life <= 0) r.m.visible = false; }
}
