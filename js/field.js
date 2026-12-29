// The 3D block of field. PBField(canvas) returns { set, resize, visible }.
window.PBField = function (canvas) {
  const T = THREE, small = innerWidth < 760;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.75 : 2));
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;

  let seed = 23;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t);

  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 1, 200), block = new T.Group();
  scene.add(block);
  const hemi = new T.HemisphereLight('#f3f8f6', '#8d7a66', 2.1), sun = new T.DirectionalLight('#fff1d2', 2.7);
  sun.position.set(-7, 15, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 10, bottom: -9, near: 1, far: 40 });
  scene.add(hemi, sun);

  // Soil: canvas textures for the cut faces and the top
  const HALF = 5, DEEP = 4.4;
  function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
  const speck = (c, w, h, n, cols, a, b) => { for (let i = 0; i < n; i++) { c.fillStyle = cols[rnd() * cols.length | 0]; c.beginPath(); c.ellipse(rr(0, w), rr(0, h), rr(a, b), rr(a, b) * .5, rr(-.5, .5), 0, 7); c.fill(); } };
  const cut = () => tex(1400, 616, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    [[0, '#5b4a3c'], [.16, '#7a6654'], [.36, '#8a7765'], [.62, '#75685d'], [1, '#5a5049']].forEach(s => g.addColorStop(...s));
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let j = 0; j < 7; j++) { c.strokeStyle = j % 2 ? '#4b3f3630' : '#c9b49a24'; c.lineWidth = rr(5, 20); c.beginPath(); let y = h * (.12 + j * .13); c.moveTo(0, y); for (let x = 0; x <= w; x += 60) { y += rr(-7, 7); c.lineTo(x, y); } c.stroke(); }
    speck(c, w, h, 5200, ['#3a302838', '#d8c5ab30', '#2c242030', '#a08a7340'], 1, 6);
    speck(c, w, h, 60, ['#a89a8a', '#6b5f55', '#94877a'], 4, 11);
    for (let i = 0; i < 70; i++) { let x = rr(0, w), y = 0, a = 1.57; c.strokeStyle = '#e0cda8' + ['66', '88', '55'][i % 3]; c.lineWidth = rr(1, 3); c.beginPath(); c.moveTo(x, y); for (let k = 0, n = rr(6, 20); k < n; k++) { a = clamp(a + rr(-.5, .5), .6, 2.5); x += Math.cos(a) * 13; y += Math.sin(a) * 13; c.lineTo(x, y); } c.stroke(); }
  });
  const mud = tex(1024, 1024, (c, w, h) => { c.fillStyle = '#7d674f'; c.fillRect(0, 0, w, h); speck(c, w, h, 9000, ['#5d4b3940', '#a48b6a45', '#46382c33', '#8f775a50'], 2, 13); });
  const side = () => new T.MeshStandardMaterial({ map: cut(), roughness: 1 }), topM = new T.MeshStandardMaterial({ map: mud, roughness: 1 });
  const a = side(), b = side();
  const soil = new T.Mesh(new T.BoxGeometry(HALF * 2, DEEP, HALF * 2), [a, a, topM, topM, b, b]);
  soil.position.y = -DEEP / 2; soil.receiveShadow = true; block.add(soil);
  const lump = new T.PlaneGeometry(HALF * 2, HALF * 2, 70, 70); lump.rotateX(-Math.PI / 2);
  { const p = lump.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), e = Math.min(1, (HALF - Math.max(Math.abs(x), Math.abs(z))) * 1.6); p.setY(i, .005 + e * (.06 + .05 * Math.sin(x * 2.3 + z) + .05 * Math.sin(z * 3.1 - x * 1.4) + rnd() * .05)); } lump.computeVertexNormals(); }
  const ground = new T.Mesh(lump, topM); ground.receiveShadow = true; block.add(ground);

  // Soft shadow under the block
  const under = new T.Mesh(new T.PlaneGeometry(24, 24), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex(256, 256, (c, w) => { const g = c.createRadialGradient(128, 128, 30, 128, 128, 126); g.addColorStop(0, '#1d2f33b0'); g.addColorStop(.5, '#1d2f3352'); g.addColorStop(1, '#1d2f3300'); c.fillStyle = g; c.fillRect(0, 0, w, w); }) }));
  under.rotation.x = -Math.PI / 2; under.position.y = -DEEP - .05; block.add(under);

  const M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), E = new T.Euler(), C = new T.Color(), Y2 = new T.Vector3();

  // Stubble left standing in rows
  const rows = small ? 17 : 23, per = 6, stub = new T.InstancedMesh(new T.CylinderGeometry(.018, .03, 1, 4), new T.MeshStandardMaterial({ roughness: .85 }), rows * rows * per);
  for (let i = 0, n = 0; i < rows; i++) for (let j = 0; j < rows; j++) { const x = (i + .5) / rows * 9.6 - 4.8 + rr(-.05, .05), z = (j + .5) / rows * 9.6 - 4.8 + rr(-.05, .05); for (let k = 0; k < per; k++) { const h = rr(.45, .85); E.set(rr(-.28, .28), 0, rr(-.28, .28)); stub.setMatrixAt(n, M.compose(P.set(x + rr(-.07, .07), h / 2, z + rr(-.07, .07)), Q.setFromEuler(E), S.set(1, h, 1))); stub.setColorAt(n++, C.setHSL(rr(.105, .15), rr(.3, .5), rr(.42, .62))); } }
  stub.castShadow = stub.receiveShadow = true; block.add(stub);

  // Straw: every stalk knows its place on the field and its place in a sheaf
  const N = small ? 2100 : 3800, geo = new T.CylinderGeometry(.026, .036, 1, 5); geo.rotateZ(Math.PI / 2);
  const strawM = new T.MeshStandardMaterial({ roughness: .62 }), straw = new T.InstancedMesh(geo, strawM, N);
  const sheaves = [[-3.1, -2.4], [.1, -2.9], [3.3, -2.3], [-3.0, 2.0], [.1, 1.5], [3.3, 2.2]].map(([x, z], i) => ({ x, z, yaw: .5 + rr(-.25, .25), y: 1.95 + (i % 3) * .12 }));
  const st = [...Array(N)].map((_, i) => {
    const len = rr(1, 2.5), keep = HALF - len * .3, w = rr(.8, 1.5), g = sheaves[i % 6];
    const u = rr(0, 6.283), rad = Math.sqrt(rnd()) * .66, wv = rr(-.34, .34), L = rr(2.2, 2.75);
    const flare = 1 + Math.abs(wv) * .5, oy = Math.sin(u) * rad * flare, oz = Math.cos(u) * rad * flare;
    E.set(0, rr(0, 6.283), rr(-.13, .13)); const q0 = new T.Quaternion().setFromEuler(E);
    E.set(0, g.yaw + rr(-.07, .07), rr(-.06, .06)); const q1 = new T.Quaternion().setFromEuler(E);
    straw.setColorAt(i, C.setHSL(rr(.1, .137), rr(.42, .66), rr(.42, .7)));
    return { p0: new T.Vector3(rr(-keep, keep), .1 + Math.pow(rnd(), .8) * .72, rr(-keep, keep)), q0, l0: len, w, q1, l1: L,
      p1: new T.Vector3(g.x + Math.cos(g.yaw) * wv + Math.sin(g.yaw) * oz, g.y + oy, g.z - Math.sin(g.yaw) * wv + Math.cos(g.yaw) * oz), d: rr(0, .4) };
  });
  straw.castShadow = straw.receiveShadow = true; straw.frustumCulled = false; block.add(straw);
  const tieM = new T.MeshStandardMaterial({ color: '#8b5a2b', roughness: .9 }), ties = [];
  sheaves.forEach(g => [-.55, .55].forEach(o => { const t = new T.Mesh(new T.TorusGeometry(.72, .045, 6, 28), tieM); t.position.set(g.x + Math.cos(g.yaw) * o, g.y, g.z - Math.sin(g.yaw) * o); t.rotation.y = g.yaw + Math.PI / 2; t.castShadow = true; block.add(t); ties.push(t); }));
  function layStraw(g) {
    for (let i = 0; i < N; i++) { const s = st[i], t = ease(clamp((g - s.d) / .6)); P.lerpVectors(s.p0, s.p1, t); P.y += Math.sin(t * Math.PI) * .5; Q.slerpQuaternions(s.q0, s.q1, t); const l = s.l0 + (s.l1 - s.l0) * t; straw.setMatrixAt(i, M.compose(P, Q, S.set(l, s.w, s.w))); }
    straw.instanceMatrix.needsUpdate = true; const k = ease(clamp((g - .8) / .2)); ties.forEach(t => { t.visible = k > .01; t.scale.setScalar(Math.max(.01, k)); });
  }

  // Potash crystals: most travel down the cut faces, some sink out of sight inside
  const K = small ? 170 : 250, kg = new T.IcosahedronGeometry(.115, 0), crys = new T.InstancedMesh(kg, new T.MeshStandardMaterial({ color: '#ffffff', roughness: .3, flatShading: true, emissive: '#a82a40', emissiveIntensity: .22 }), K);
  const ks = [...Array(K)].map((_, i) => {
    const u = rr(-4.75, 4.75), out = 5.03, f = [0, 4, 1, 4, 2, 0, 3, 1, 4, 2, 4, 3][i % 12], inside = f === 4, y = rr(.14, .78);
    const at = o => f === 0 ? [o, u] : f === 1 ? [u, o] : f === 2 ? [-o, u] : f === 3 ? [u, -o] : [u, rr(-4.6, 4.6)], [x, z] = at(out);
    crys.setColorAt(i, C.setHSL(rr(.955, .99), rr(.55, .72), rr(.4, .6)));
    return { x, z, y0: inside ? rr(.6, .88) : y, y1: inside ? -.5 : -.35 - Math.pow(rnd(), .85) * 3.75, r: rnd(), s: rr(.7, 1.4), a: rr(0, 6), p: 0, g: sheaves[i % 6], gu: rr(0, 6.283), gv: rr(-1, 1) };
  });
  [...ks].sort((m, n) => m.r - n.r).forEach((k, i) => k.r = (i + .5) / K);
  crys.castShadow = true; crys.frustumCulled = false; block.add(crys);
  // Crystals still in the straw leave with the sheaves
  function moveCrystals(rel, big, gather) { const take = ease(clamp((gather - .2) / .7)); let mv = false; ks.forEach((k, i) => { const t = k.r <= rel ? 1 : 0, d = t - k.p; if (Math.abs(d) > .001) { k.p = still ? t : k.p + Math.sign(d) * Math.min(Math.abs(d), .012 + Math.abs(d) * .035); mv = true; } const e = ease(k.p); E.set(k.a + e * 3, k.a * 2, e * 2); crys.setMatrixAt(i, M.compose(P.set(k.x, k.y0 + (k.y1 - k.y0) * e, k.z).lerp(Y2.set(k.g.x + Math.cos(k.g.yaw) * k.gv + Math.sin(k.g.yaw) * Math.cos(k.gu) * .7, k.g.y + Math.sin(k.gu) * .7, k.g.z - Math.sin(k.g.yaw) * k.gv + Math.cos(k.g.yaw) * Math.cos(k.gu) * .7), take * (1 - e)), Q.setFromEuler(E), S.setScalar(k.s * (1 + big * .3)))); }); crys.instanceMatrix.needsUpdate = true; return mv; }

  // Water and rain
  const water = new T.Mesh(new T.BoxGeometry(HALF * 2 + .06, 1, HALF * 2 + .06), new T.MeshStandardMaterial({ color: '#3f97ab', transparent: true, opacity: .46, roughness: .12, metalness: .1, depthWrite: false })); water.renderOrder = 2; block.add(water);
  const RN = small ? 260 : 520, rg = new T.BufferGeometry(), rp = new Float32Array(RN * 6), dr = [...Array(RN)].map(() => ({ x: rr(-5.2, 5.2), y: rr(.4, small ? 5.5 : 9), z: rr(-5.2, 5.2), v: rr(.2, .32), l: rr(.35, .8) }));
  rg.setAttribute('position', new T.BufferAttribute(rp, 3)); const rain = new T.LineSegments(rg, new T.LineBasicMaterial({ color: '#2b6b7d', transparent: true, opacity: 0 })); rain.frustumCulled = false; rain.renderOrder = 3; block.add(rain);
  function fall() { dr.forEach((d, i) => { if (!still) { d.y -= d.v; if (d.y < .4) d.y = small ? 5.5 : 9; } rp.set([d.x, d.y, d.z, d.x, d.y + d.l, d.z], i * 6); }); rg.attributes.position.needsUpdate = true; }

  // State: targets are eased towards each frame
  const now = { rain: 0, mm: 0, sun: 0, gather: 0, near: 0, high: 0, wet: 0, yaw: 0 }, to = { ...now, rel: 0 };
  let W = 1, H = 1, raf = 0, vis = true, spin = 0, lastG = -1, first = true;
  const dryC = new T.Color('#ffffff'), wetC = new T.Color('#8f9b8c'), pale = new T.Color('#fff6dc');
  function frame() {
    raf = 0; let mv = false;
    for (const k in now) { const d = to[k] - now[k]; if (Math.abs(d) > .0008) { now[k] += still || first ? d : d * .085; mv = true; } else now[k] = to[k]; }
    if (Math.abs(now.gather - lastG) > .0005) { layStraw(now.gather); lastG = now.gather; r.shadowMap.needsUpdate = true; }
    if (moveCrystals(to.rel, now.near, now.gather)) { mv = true; r.shadowMap.needsUpdate = true; }
    strawM.color.copy(dryC).lerp(wetC, now.wet).lerp(pale, now.sun * .6); topM.color.set('#ffffff').lerp(wetC, now.wet * .7);
    const h = now.mm / 30 * .95; water.visible = h > .01; water.scale.y = Math.max(.01, h); water.position.y = h / 2 + .02;
    rain.visible = now.rain > .02; rain.material.opacity = now.rain * .55; if (rain.visible) fall();
    sun.intensity = 2.7 - now.rain * 1.5 + now.sun * 1.3; hemi.intensity = 2.1 - now.rain * .35;
    block.rotation.y = now.yaw + spin;
    // Frame the block to the right on wide screens, low on phones
    const asp = W / H, wide = W >= 760, vh = wide ? Math.max(14.6 / (.54 * asp), 15.2) : Math.max(14.4 / (.94 * asp), 21), zoom = 1 - now.near * .24 + now.high * .06, d = vh * zoom / .4617;
    P.set(1, .66, 1).normalize().multiplyScalar(d); const ty = -1.2 + now.near * .9 + now.high * 1.1; cam.aspect = asp; cam.position.set(P.x, P.y + ty, P.z); cam.lookAt(0, ty, 0);
    cam.setViewOffset(W, H, wide ? -W * (.205 + now.near * .055) : 0, wide ? -H * .015 : -H * .2, W, H);
    r.render(scene, cam); first = false;
    if (vis && (mv || (now.rain > .02 && !still))) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && vis) raf = requestAnimationFrame(frame); };
  // Drag sideways, or use the arrow keys, to turn the block
  let px = null;
  canvas.addEventListener('pointerdown', e => { px = e.clientX; canvas.setPointerCapture(e.pointerId); canvas.classList.add('held'); });
  canvas.addEventListener('pointermove', e => { if (px === null) return; spin += (e.clientX - px) * .008; px = e.clientX; kick(); });
  ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, () => { px = null; canvas.classList.remove('held'); }));
  return {
    set(o) { Object.assign(to, o); kick(); },
    turn(v) { spin += v; kick(); },
    resize() { W = canvas.clientWidth; H = canvas.clientHeight; r.setSize(W, H, false); kick(); },
    visible(v) { vis = v; kick(); }
  };
};
