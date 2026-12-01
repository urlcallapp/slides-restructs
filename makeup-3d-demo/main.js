import * as THREE from './vendor/three.module.min.js';
const canvas = document.getElementById('scene');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
camera.position.set(0, 0, 14);

// Soft studio light via a generated environment (no external files).
const env = new THREE.Scene(); env.background = new THREE.Color(0xe6dcd0);
const pan = (w, h, i, x, y, z, c = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
pan(4, 16, 5, -8, 0, 4); pan(14, 3, 3, 0, 9, 3); pan(3, 16, 1.2, 9, 0, -3, 0xffe6d6);
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(env, 0.06).texture;
scene.add(new THREE.AmbientLight(0xffffff, 0.35));

const black = new THREE.MeshPhysicalMaterial({ color: 0x15110f, metalness: 0.1, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12 });
const gold = new THREE.MeshStandardMaterial({ color: 0xc8a97a, metalness: 1, roughness: 0.3 });
const lip = new THREE.MeshPhysicalMaterial({ color: 0x6e2433, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3 });
const lathe = (pts, m) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 96), m);

const L = new THREE.Group();
// Base (gold), sleeve (black) with a thin gap ring, then a gold cup that holds the bullet.
L.add(lathe([[0, 0], [.5, 0], [.51, .03], [.51, .72], [.49, .75], [0, .75]], gold));
L.add(lathe([[.49, .75], [.5, .77], [.5, .8], [.47, .8], [.47, .75]], black));
L.add(lathe([[0, .8], [.5, .8], [.52, .83], [.52, 2.0], [.5, 2.03], [.47, 2.03], [0, 2.03]], black));
L.add(lathe([[.44, 2.0], [.47, 2.0], [.47, 2.55], [.455, 2.58], [.44, 2.58]], gold));
// Bullet: round stick with a planar slanted cut and a softly rounded edge.
function bulletGeometry(R, H, slope, fillet) {
  const NT = 128, NS = 14, NF = 10, NC = 14, rows = NS + NF + NC + 1;
  const pos = new Float32Array((NT + 1) * rows * 3), idx = [];
  const plane = x => H + slope * x;                 // top plane height at x (tip is the high side, +x)
  for (let i = 0; i <= NT; i++) {
    const th = i / NT * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th);
    const pts = [];
    const yt = plane(R * c) - fillet * (1 + Math.abs(slope) * .6);
    for (let j = 0; j < NS; j++) pts.push([R, yt * (j / NS) ]);
    for (let j = 0; j <= NF; j++) { const f = j / NF * Math.PI / 2, rr = R - fillet + fillet * Math.cos(f); pts.push([rr, plane(rr * c) - fillet * (1 + Math.abs(slope) * .6) * (1 - Math.sin(f)) ]); }
    for (let j = 1; j <= NC; j++) { const rr = (R - fillet) * (1 - j / NC); pts.push([rr, plane(rr * c)]); }
    pts.forEach((p, j) => { const o = (i * rows + j) * 3; pos[o] = p[0] * c; pos[o + 1] = p[1]; pos[o + 2] = p[0] * sn; });
  }
  for (let i = 0; i < NT; i++) for (let j = 0; j < rows - 1; j++) { const a = i * rows + j, b = (i + 1) * rows + j; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal;
  for (let j = 0; j < rows; j++) { const a = j, b = NT * rows + j; const x = (n.getX(a) + n.getX(b)) / 2, y = (n.getY(a) + n.getY(b)) / 2, z = (n.getZ(a) + n.getZ(b)) / 2, l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
  const last = rows - 1, pl = new THREE.Vector3(-slope, 1, 0).normalize();
  for (let i = 0; i <= NT; i++) n.setXYZ(i * rows + last, pl.x, pl.y, pl.z);
  return g;
}
const bullet = new THREE.Mesh(bulletGeometry(.37, 1.05, .62, .09), lip);
bullet.position.y = 2.5; L.add(bullet);
L.position.y = -1.9;
const holder = new THREE.Group(); holder.add(L); scene.add(holder);

// One pearl, nothing else.
const pearl = new THREE.Mesh(new THREE.SphereGeometry(.55, 64, 64), new THREE.MeshPhysicalMaterial({ color: 0xf4ece4, roughness: .22, clearcoat: 1, iridescence: .35, sheen: .6, sheenColor: new THREE.Color(0xffe6e0) }));
scene.add(pearl);

let mobile = false;
const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; mobile = camera.aspect < .9; camera.updateProjectionMatrix(); };
addEventListener('resize', resize); resize();

const m = { x: 0, y: 0, sx: 0, sy: 0 };
addEventListener('pointermove', e => { m.x = e.clientX / innerWidth * 2 - 1; m.y = e.clientY / innerHeight * 2 - 1; });
const target = new THREE.Color(0x6e2433);
document.querySelectorAll('.sws button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.sws button').forEach(x => x.setAttribute('aria-checked', 'false'));
  b.setAttribute('aria-checked', 'true'); target.set(b.dataset.c); document.getElementById('swname').textContent = b.dataset.n;
}));
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: .12 });
document.querySelectorAll('.kicker,.big,.body,.services li,figure,blockquote,form,.lead,h1').forEach(el => { el.classList.add('rv'); io.observe(el); });

const clock = new THREE.Clock(); let p = 0;
function frame() {
  const t = clock.getElapsedTime();
  const sp = Math.min(scrollY / innerHeight, 4);
  p += (sp - p) * 0.035;                       // very slow follow
  m.sx += (m.x - m.sx) * 0.015; m.sy += (m.y - m.sy) * 0.015;
  lip.color.lerp(target, 0.025);
  const k = reduce ? 0 : 1;
  // Placed on the left (text sits on the right in RTL); centered and above the text on mobile.
  const x = mobile ? -.6 : -3.4, y = mobile ? 1.55 : 0, s = mobile ? .5 : 1;
  holder.position.set(x + p * .35 + m.sx * .12, y + Math.sin(t * .35) * .08 * k + p * .5, 0);
  holder.scale.setScalar(s);
  holder.rotation.set(.04 + m.sy * .05, (-.55 + t * .05 * k) + p * .35 + m.sx * .1, -.08);
  pearl.position.set(mobile ? .7 : -1.5 , (mobile ? .35 : -2.2) + Math.sin(t * .3 + 1) * .1 * k + p * .7, 1.2);
  pearl.scale.setScalar(s);
  canvas.style.opacity = String(Math.max(0.16, 1 - p * .6));
  renderer.render(scene, camera); requestAnimationFrame(frame);
}
frame();
