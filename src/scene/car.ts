import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface Shot { pos: [number, number, number]; look: [number, number, number]; fov?: number }
export interface CarOptions { interactive?: boolean; floor?: boolean; onProgress?: (p: number) => void }

const PAINT_MATS = /paint/i;
const HIDE = /license|emblem/i;

export async function createCar(canvas: HTMLCanvasElement, opts: CarOptions = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: innerWidth > 760, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 760 ? 1.25 : 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .9;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), .02).texture;
  scene.environment = env;
  scene.environmentIntensity = .55;
  scene.background = new THREE.Color(0x0b0d10);
  scene.fog = new THREE.Fog(0x0b0d10, 12, 26);

  const camera = new THREE.PerspectiveCamera(30, 1, .1, 200);
  const look = new THREE.Vector3();

  const top = new THREE.SpotLight(0xffffff, 40, 30, Math.PI / 5, .7, 1.4); top.position.set(0, 9, 0); scene.add(top, top.target);
  const isMobile = innerWidth < 760;
  const sweep = new THREE.PointLight(0x9ed8e6, 0, 10, 1.6);
  const clock0 = 0; void clock0; sweep.position.set(-6, 1.6, 3); scene.add(sweep);
  const warm = new THREE.PointLight(0xc8743a, 6, 12, 1.6); warm.position.set(5, 1.2, -4); scene.add(warm);

  const stripMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const strips = new THREE.Group();
  [-1, 1].forEach((s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.04, 9), stripMat); m.position.set(s * 9, 3, -9); strips.add(m); });
  strips.visible = false; scene.add(strips);

  if (opts.floor !== false) {
    const floorTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d')!; const gr = g.createRadialGradient(256, 256, 10, 256, 256, 256); gr.addColorStop(0, '#15181c'); gr.addColorStop(.45, '#0d0f12'); gr.addColorStop(1, '#0b0d10'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const floor = new THREE.Mesh(new THREE.CircleGeometry(16, 64), new THREE.MeshBasicMaterial({ map: floorTex }));
    floor.rotation.x = -Math.PI / 2; scene.add(floor);
  }
  const shadowTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d')!; const gr = g.createRadialGradient(128, 64, 4, 128, 64, 128); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); return new THREE.CanvasTexture(c); })();
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  contact.rotation.x = -Math.PI / 2; contact.position.y = .01; scene.add(contact);

  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await new Promise<any>((res, rej) => loader.load('/models/car.glb', res, (e) => e.total && opts.onProgress?.(e.loaded / e.total), rej));
  const car: THREE.Group = gltf.scene;
  const box = new THREE.Box3().setFromObject(car), size = box.getSize(new THREE.Vector3());
  const k = 4.6 / Math.max(size.x, size.z); car.scale.setScalar(k);
  box.setFromObject(car); const c = box.getCenter(new THREE.Vector3());
  car.position.x -= c.x; car.position.z -= c.z; car.position.y -= box.min.y;
  const holder = new THREE.Group(); holder.add(car); scene.add(holder);
  if (size.z > size.x) holder.rotation.y = Math.PI / 2;

  const paintMats: THREE.MeshPhysicalMaterial[] = [];
  const lightMats: { mat: THREE.MeshStandardMaterial; base: THREE.Color; kind: 'head' | 'tail' }[] = [];
  const body: THREE.Mesh[] = [];
  const interior: THREE.Mesh[] = [];
  const wheels: THREE.Object3D[] = [];
  car.traverse((o: any) => {
    if (o.name && /^Wheel(Front|Rear)[LR]$/.test(o.name)) wheels.push(o);
    if (!o.isMesh) return;
    if (HIDE.test(o.name) || HIDE.test(o.material?.name ?? '')) { o.visible = false; return; }
    const m = o.material as THREE.MeshPhysicalMaterial;
    if (PAINT_MATS.test(m.name) && !paintMats.includes(m)) { m.map = null; paintMats.push(m); }
    if (/headlight|signal/i.test(m.name)) lightMats.push({ mat: m, base: m.emissive.clone(), kind: 'head' });
    if (/brakelight|taillight/i.test(m.name)) lightMats.push({ mat: m, base: m.emissive.clone(), kind: 'tail' });
    let w: any = o, isWheel = false; while (w) { if (/^Wheel/.test(w.name || '')) isWheel = true; w = w.parent; }
    if (!isWheel && !/^Interior/.test(o.name)) body.push(o);
    if (/^Interior/.test(o.name)) interior.push(o);
  });

  const battery = new THREE.Group();
  const cellGeo = new THREE.BoxGeometry(.34, .1, .2);
  const cellMat = new THREE.MeshStandardMaterial({ color: 0x0b0d10, emissive: 0x9ed8e6, emissiveIntensity: 0, metalness: .6, roughness: .4 });
  const cells: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) {
    const m = new THREE.Mesh(cellGeo, cellMat.clone());
    m.position.set(-1.45 + i * .36, .34, -.56 + j * .225); battery.add(m); cells.push(m);
  }
  const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.35, .16, 1.42)), new THREE.LineBasicMaterial({ color: 0x9ed8e6, transparent: true, opacity: 0 }));
  frame.position.y = .34; battery.add(frame);
  battery.visible = false; scene.add(battery);
  const bodyOpacity = new Map<THREE.Material, number>();

  const state = { lights: 0, xray: 0, sweep: 0, spin: 0, wheelSpin: 0 };
  let shotA: Shot = { pos: [7, 2.2, 7], look: [0, .6, 0], fov: 30 };
  const curPos = new THREE.Vector3(...shotA.pos), curLook = new THREE.Vector3(...shotA.look), tgtPos = curPos.clone(), tgtLook = curLook.clone();
  let fov = 30, tgtFov = 30;

  const setShot = (s: Shot, instant = false) => {
    tgtPos.set(...s.pos); tgtLook.set(...s.look); tgtFov = s.fov ?? 30;
    if (instant) { curPos.copy(tgtPos); curLook.copy(tgtLook); fov = tgtFov; }
  };
  setShot(shotA, true);

  const paintTarget = new THREE.Color(), paintFrom = new THREE.Color(); let paintT = 1;
  const setPaint = (hex: string, metal: number, rough: number, cc: number) => {
    paintFrom.copy(paintMats[0]?.color ?? new THREE.Color(hex)); paintTarget.set(hex); paintT = 0;
    paintMats.forEach((m) => { m.metalness = metal; m.roughness = rough; m.clearcoat = cc; m.clearcoatRoughness = .08; });
  };

  let drag = false, px = 0, orbit = 0, orbitVel = 0;
  if (opts.interactive) {
    canvas.style.cursor = 'grab'; canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', (e) => { drag = true; px = e.clientX; canvas.style.cursor = 'grabbing'; });
    addEventListener('pointerup', () => { drag = false; canvas.style.cursor = 'grab'; });
    addEventListener('pointermove', (e) => { if (!drag) return; orbitVel = (e.clientX - px) * .006; px = e.clientX; }, { passive: true });
  }
  let mx = 0, my = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });

  let lastW = 0, lastH = 0;
  const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    if (w === lastW && Math.abs(h - lastH) < 160 && lastH) return; lastW = w; lastH = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();
  let visible = true; const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(canvas);

  const clock = new THREE.Clock(); const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setAnimationLoop(() => {
    if (!visible || document.hidden) { clock.getDelta(); return; }
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime, e = 1 - Math.pow(.004, dt);

    {
      const az0 = Math.atan2(curPos.x, curPos.z), az1 = Math.atan2(tgtPos.x, tgtPos.z);
      let d = az1 - az0; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
      const r0 = Math.hypot(curPos.x, curPos.z), r1 = Math.hypot(tgtPos.x, tgtPos.z);
      const az = az0 + d * e, r = Math.max(Math.min(r0, r1, 4.2), r0 + (r1 - r0) * e), h = curPos.y + (tgtPos.y - curPos.y) * e;
      curPos.set(Math.sin(az) * r, h, Math.cos(az) * r);
    }
    curLook.lerp(tgtLook, e); fov += (tgtFov - fov) * e;
    if (!drag) orbitVel *= .93; orbit += orbitVel;
    const p = curPos.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), orbit + state.spin + (reduced ? 0 : mx * .12));
    p.y += reduced ? 0 : -my * .3;
    camera.position.copy(p); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(curLook);

    if (paintT < 1) { paintT = Math.min(1, paintT + dt * 1.6); const c2 = paintFrom.clone().lerp(paintTarget, paintT * paintT * (3 - 2 * paintT)); paintMats.forEach((m) => m.color.copy(c2)); }

    lightMats.forEach(({ mat, kind }) => { mat.emissive.set(kind === 'head' ? 0xeaf6ff : 0xff2a1a); mat.emissiveIntensity = state.lights * (kind === 'head' ? 6 : 1.2); });
    stripMat.color.setScalar(.25 + state.lights * .75);

    sweep.intensity = state.sweep * 30; sweep.position.x = -6 + ((t * .35) % 1) * 12;

    battery.visible = state.xray > .01;
    body.forEach((m) => {
      const mat = m.material as THREE.Material; if (!bodyOpacity.has(mat)) bodyOpacity.set(mat, (mat as any).opacity ?? 1);
      mat.transparent = state.xray > .01; (mat as any).opacity = bodyOpacity.get(mat)! * (1 - state.xray * .88); mat.depthWrite = state.xray < .5;
    });
    cells.forEach((cl, i) => { const w = Math.max(0, Math.sin(t * 3 - i * .12)) * .6 + .4; (cl.material as THREE.MeshStandardMaterial).emissiveIntensity = state.xray * w * 1.8; });
    (frame.material as THREE.LineBasicMaterial).opacity = state.xray;
    interior.forEach((m) => { m.visible = state.xray < .45; });
    battery.rotation.y = holder.rotation.y - Math.PI / 2;


    renderer.render(scene, camera);
  });

  return {
    state, setShot, setPaint,
    paintCount: paintMats.length,
    setInterior(hex: string) { car.traverse((o: any) => { if (o.isMesh && /Interior 3/.test(o.material?.name ?? '')) o.material.color.set(hex); }); },
    debug() { const bb = new THREE.Box3().setFromObject(holder); return { min: bb.min.toArray(), max: bb.max.toArray() }; },
    dispose() { renderer.setAnimationLoop(null); ro.disconnect(); io.disconnect(); renderer.dispose(); pmrem.dispose(); },
  };
}

export type Car = Awaited<ReturnType<typeof createCar>>;
