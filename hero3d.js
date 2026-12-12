// Homyx hero: a 3D version of the app icon (house embraced by green and terracotta arcs) with floating feature tiles.
import * as THREE from "./vendor/three.module.min.js";

const host = document.querySelector("[data-hero3d]");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

function supported() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
}

if (host && supported()) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  host.prepend(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden", "true");
  document.documentElement.classList.add("has-3d");

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x07120e, 14, 30);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 1.4, 11);

  // ---------------------------------------------------------------- lights
  scene.add(new THREE.HemisphereLight(0xcfeadd, 0x1a120c, 0.9));
  const key = new THREE.DirectionalLight(0xffe7c4, 2.2); key.position.set(-4, 6, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x8fd0b5, 1.4); rim.position.set(5, 3, -5); scene.add(rim);
  const warm = new THREE.PointLight(0xffc27a, 9, 6, 1.6); warm.position.set(0, 0.2, 1.6); scene.add(warm);

  const world = new THREE.Group(); scene.add(world);
  const house = new THREE.Group(); world.add(house);

  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.08, ...o });
  const green = mat(0x2a7558), greenDark = mat(0x14473a, { roughness: 0.55 }), terra = mat(0xe07a4c, { roughness: 0.35 });

  // body: pentagon (walls + gable) extruded with a soft bevel
  const W = 1.1, H = 0.95, R = 0.82;
  const body = new THREE.Shape();
  body.moveTo(-W, -H); body.lineTo(W, -H); body.lineTo(W, 0.25); body.lineTo(0, 0.25 + R); body.lineTo(-W, 0.25); body.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(body, { depth: 1.5, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 6, curveSegments: 4 });
  bodyGeo.translate(0, 0, -0.75);
  house.add(new THREE.Mesh(bodyGeo, green));

  // roof slabs
  const slope = Math.atan2(R, W);
  const len = Math.hypot(W, R) + 0.32;
  for (const s of [-1, 1]) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(len, 0.16, 1.95, 1, 1, 1), greenDark);
    slab.position.set(s * (W / 2 + 0.02), 0.25 + R / 2 + 0.12, 0);
    slab.rotation.z = -s * slope;
    house.add(slab);
  }
  // chimney
  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.6, 0.26), greenDark);
  chim.position.set(0.55, 0.95, -0.3); house.add(chim);

  // glowing 4-pane window
  const paneMat = new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffb456, emissiveIntensity: 1.6, roughness: 0.3 });
  const pane = new THREE.BoxGeometry(0.3, 0.27, 0.06);
  for (const [x, y] of [[-0.18, -0.12], [0.18, -0.12], [-0.18, -0.46], [0.18, -0.46]]) {
    const p = new THREE.Mesh(pane, paneMat); p.position.set(x, y, 0.84); house.add(p);
  }
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.76, 0.04), greenDark);
  winFrame.position.set(0, -0.29, 0.81); house.add(winFrame);

  // heart on the gable
  const heart = new THREE.Shape();
  heart.moveTo(0, -0.14);
  heart.bezierCurveTo(-0.02, -0.12, -0.2, -0.02, -0.2, 0.08);
  heart.bezierCurveTo(-0.2, 0.18, -0.07, 0.22, 0, 0.12);
  heart.bezierCurveTo(0.07, 0.22, 0.2, 0.18, 0.2, 0.08);
  heart.bezierCurveTo(0.2, -0.02, 0.02, -0.12, 0, -0.14);
  const heartMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(heart, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4 }),
    new THREE.MeshStandardMaterial({ color: 0xf08a57, emissive: 0xe07a4c, emissiveIntensity: 0.35, roughness: 0.3 }));
  heartMesh.position.set(0, 0.55, 0.78); house.add(heartMesh);

  // soft glow on the ground
  const glowTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const g = c.getContext("2d"), r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, "rgba(255,190,110,0.55)"); r.addColorStop(0.45, "rgba(79,154,126,0.18)"); r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -1.1; world.add(ground);

  // ---------------------------------------------------------------- embracing arcs (tapered tori)
  function taperedArc(radius, thick, arc, color) {
    const geo = new THREE.TorusGeometry(radius, thick, 28, 220, arc);
    const pos = geo.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const a = Math.atan2(v.y, v.x); const t = THREE.MathUtils.clamp((a < 0 ? a + Math.PI * 2 : a) / arc, 0, 1);
      const k = Math.pow(Math.sin(Math.PI * t), 0.7) * 0.92 + 0.08; // pointed ends
      c.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
      v.sub(c).multiplyScalar(k).add(c); pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, metalness: 0.05, clearcoat: 0.6, clearcoatRoughness: 0.25 }));
  }
  const arcs = new THREE.Group(); world.add(arcs);
  const arcG = taperedArc(2.55, 0.26, Math.PI * 1.12, 0x2f8a66); arcG.rotation.z = Math.PI * 0.42;
  const arcT = taperedArc(2.3, 0.24, Math.PI * 1.05, 0xe9864f); arcT.rotation.z = -Math.PI * 0.58;
  arcs.add(arcG, arcT);
  arcs.rotation.x = -0.18;

  // ---------------------------------------------------------------- floating feature tiles
  const tileTex = (emoji, bg) => {
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
    g.fillStyle = bg; g.beginPath(); g.roundRect(8, 8, 240, 240, 64); g.fill();
    g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.roundRect(8, 8, 240, 110, [64, 64, 20, 20]); g.fill();
    g.font = "140px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(emoji, 128, 140);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  const tiles = [
    ["🛒", "#1f6a50", [-2.9, 1.7, 0.4]], ["✅", "#f2c86b", [2.7, 2.0, -0.6]], ["🍝", "#e07a4c", [3.0, -0.4, 0.9]],
    ["💶", "#2f5f8a", [-3.0, -1.2, -0.4]], ["📁", "#5e4a9a", [-1.9, 2.7, -1.4]], ["🔔", "#a2445e", [1.6, -1.9, 1.6]],
  ].map(([e, bg, p], i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.78), new THREE.MeshBasicMaterial({ map: tileTex(e, bg), transparent: true }));
    m.position.set(...p); m.userData = { base: new THREE.Vector3(...p), phase: i * 1.3 };
    world.add(m); return m;
  });

  // fireflies
  const N = 260, pts = new Float32Array(N * 3), speeds = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pts[i * 3] = (Math.random() - 0.5) * 14; pts[i * 3 + 1] = (Math.random() - 0.3) * 8; pts[i * 3 + 2] = (Math.random() - 0.6) * 10;
    speeds[i] = 0.1 + Math.random() * 0.3;
  }
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute("position", new THREE.BufferAttribute(pts, 3));
  const dot = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,226,170,1)"); r.addColorStop(1, "rgba(255,226,170,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const fireflies = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.09, map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.85 }));
  scene.add(fireflies);

  // ---------------------------------------------------------------- layout + interaction
  let mobile = false;
  function resize() {
    const c = renderer.domElement, w = c.clientWidth || host.clientWidth, h = c.clientHeight || host.clientHeight;
    mobile = host.clientWidth < 900;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    world.position.set(mobile ? 0 : 3.2, mobile ? 0.2 : 0.1, 0);
    world.scale.setScalar(mobile ? 0.82 : 0.8);
  }
  const ro = new ResizeObserver(resize); ro.observe(host); ro.observe(renderer.domElement); resize();

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener("pointermove", (e) => { pointer.tx = (e.clientX / innerWidth - 0.5) * 2; pointer.ty = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });
  let scrollK = 0;
  addEventListener("scroll", () => { scrollK = Math.min(1, scrollY / innerHeight); }, { passive: true });

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(host);

  const clock = new THREE.Clock();
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    pointer.x += (pointer.tx - pointer.x) * 0.05; pointer.y += (pointer.ty - pointer.y) * 0.05;
    world.rotation.y = -0.35 + Math.sin(t * 0.25) * 0.25 + pointer.x * 0.35;
    world.rotation.x = 0.06 + pointer.y * 0.12;
    house.position.y = Math.sin(t * 1.1) * 0.06;
    arcG.rotation.z = Math.PI * 0.42 + t * 0.18; arcT.rotation.z = -Math.PI * 0.58 + t * 0.18;
    arcs.rotation.y = Math.sin(t * 0.4) * 0.15;
    paneMat.emissiveIntensity = 1.5 + Math.sin(t * 2.2) * 0.15;
    heartMesh.scale.setScalar(1 + Math.max(0, Math.sin(t * 2.6)) * 0.08);
    for (const m of tiles) {
      const { base, phase } = m.userData;
      m.position.set(base.x + Math.sin(t * 0.5 + phase) * 0.12, base.y + Math.sin(t * 0.9 + phase) * 0.18, base.z);
      m.quaternion.copy(camera.quaternion); m.rotateZ(Math.sin(t * 0.6 + phase) * 0.12);
    }
    const p = pGeo.attributes.position;
    for (let i = 0; i < N; i++) { let y = p.getY(i) + speeds[i] * dt; if (y > 5) y = -3; p.setY(i, y); }
    p.needsUpdate = true;
    camera.position.z = 11 + scrollK * 3; camera.position.y = 1.4 - scrollK * 1.2;
    camera.lookAt(mobile ? 0 : 1.0, mobile ? 0.3 : 0.2, 0);
    renderer.render(scene, camera);
  }
  if (reduce) { frame(); new ResizeObserver(() => frame()).observe(host); }
  else renderer.setAnimationLoop(() => { if (visible && !document.hidden) frame(); });
}
