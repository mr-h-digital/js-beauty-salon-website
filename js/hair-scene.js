// 3D flowing hair in the logo's colours: plum-brown, rose, blush and gold.
// Every strand is a tapered tube; one shader bends them all. `curl` runs from
// 1 (soft waves) to ~0 (sleek and straight) as the visitor scrolls to the
// price list, so scrolling works like a flat iron.
import * as THREE from './vendor/three.module.min.js';

const PALETTE = [
  ['#3a2228', 18], ['#4b2b32', 16], ['#5e363d', 12], ['#7a4a4f', 6],
  ['#c9688a', 8], ['#e8a2b6', 7], ['#f3c6d2', 4],
  ['#c99a3e', 6], ['#e6c27a', 5],
];

function pickColour(rand) {
  const total = PALETTE.reduce((s, [, w]) => s + w, 0);
  let r = rand * total;
  for (const [hex, w] of PALETTE) { r -= w; if (r <= 0) return new THREE.Color(hex); }
  return new THREE.Color(PALETTE[0][0]);
}

// Seeded random so the hair looks the same on every visit.
function seeded(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

function buildHair(count) {
  const rand = seeded(7);
  const tubular = 90;
  const radial = 4;
  const positions = []; const normals = []; const colours = []; const ts = []; const centres = []; const phases = []; const indices = [];
  let base = 0;
  for (let s = 0; s < count; s += 1) {
    const spread = (rand() - 0.5) * 2;
    const x0 = spread * 1.25 + (rand() - 0.5) * 0.25;
    const z0 = (rand() - 0.5) * 1.1;
    const top = 5.2 + rand() * 0.8 - Math.abs(spread) * 0.6;
    const length = 9 + rand() * 2.5;
    const radius = 0.014 + rand() * 0.022;
    const colour = pickColour(rand());
    const phase = rand() * 0.18 + spread * 0.08; // small, so strands move together like real hair
    const curve = new THREE.LineCurve3(new THREE.Vector3(x0, top, z0), new THREE.Vector3(x0, top - length, z0));
    const tube = new THREE.TubeGeometry(curve, tubular, radius, radial, false);
    const p = tube.attributes.position.array;
    const n = tube.attributes.normal.array;
    for (let i = 0; i < p.length / 3; i += 1) {
      positions.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
      normals.push(n[i * 3], n[i * 3 + 1], n[i * 3 + 2]);
      colours.push(colour.r, colour.g, colour.b);
      ts.push(Math.floor(i / (radial + 1)) / tubular);
      centres.push(x0, z0);
      phases.push(phase);
    }
    tube.index.array.forEach((v) => indices.push(v + base));
    base += p.length / 3;
    tube.dispose();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  geo.setAttribute('aT', new THREE.Float32BufferAttribute(ts, 1));
  geo.setAttribute('aCentre', new THREE.Float32BufferAttribute(centres, 2));
  geo.setAttribute('aPhase', new THREE.Float32BufferAttribute(phases, 1));
  geo.setIndex(indices);
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 20);
  return geo;
}

export function createHairScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 12);

  scene.add(new THREE.HemisphereLight(0xfff3f0, 0xd48aa0, 1.6));
  const key = new THREE.DirectionalLight(0xfff1e0, 3);
  key.position.set(4, 6, 8);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffc4d6, 2.2);
  rim.position.set(-6, 2, -6);
  scene.add(rim);

  const uniforms = { uTime: { value: 0 }, uCurl: { value: 1 }, uSweep: { value: 1.4 } };
  const material = new THREE.MeshPhysicalMaterial({
    vertexColors: true, roughness: 0.36, metalness: 0.12,
    sheen: 1, sheenRoughness: 0.3, sheenColor: new THREE.Color('#ffd8e2'),
    clearcoat: 0.55, clearcoatRoughness: 0.25,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        uniform float uTime; uniform float uCurl; uniform float uSweep;
        attribute float aT; attribute vec2 aCentre; attribute float aPhase;`)
      .replace('#include <begin_vertex>', `
        vec3 transformed = position;
        float t = aT;
        vec2 off = (transformed.xz - aCentre) * mix(1.0, 0.2, t * t);
        float settle = smoothstep(0.0, 0.3, t);
        float wave = (sin(t * 6.5 + aPhase * 6.2831 - uTime * 0.8) * 0.42 + sin(t * 13.0 + aPhase * 20.0 - uTime * 1.1) * 0.06) * uCurl * settle;
        float depth = cos(t * 6.5 + aPhase * 6.2831 - uTime * 0.8) * 0.3 * uCurl * settle;
        float sway = sin(uTime * 0.7 + aPhase * 6.2831 + t * 2.5) * 0.12 * t * (0.35 + 0.65 * uCurl);
        float sweep = (pow(t, 1.7) - sin(t * 3.14159) * 0.35) * uSweep;
        transformed.x = aCentre.x + wave + sway + sweep + off.x;
        transformed.z = aCentre.y + depth + off.y;`);
  };
  const hairGroup = new THREE.Group();
  scene.add(hairGroup);
  let hair = null;

  // Gold sparkles drifting around the hair
  const sparkleCount = 220;
  const sp = new Float32Array(sparkleCount * 3);
  const rand = seeded(42);
  for (let i = 0; i < sparkleCount; i += 1) sp.set([(rand() - 0.5) * 16, (rand() - 0.5) * 10, (rand() - 0.5) * 6], i * 3);
  const sparkleGeo = new THREE.BufferGeometry();
  sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const sparkles = new THREE.Points(sparkleGeo, new THREE.PointsMaterial({ color: 0xd9a84e, size: 0.06, transparent: true, opacity: 0.85, depthWrite: false }));
  scene.add(sparkles);

  let width = 1; let height = 1; let mobile = false;
  let straighten = 0; let page = 0;
  let pointerX = 0; let pointerY = 0;
  let running = false; let raf = 0; let last = 0; let elapsed = 0;
  let layout = { heroX: 3, scale: 1 };

  function resize() {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    const nowMobile = width < 900;
    if (!hair || nowMobile !== mobile) {
      mobile = nowMobile;
      if (hair) { hairGroup.remove(hair); hair.geometry.dispose(); }
      hair = new THREE.Mesh(buildHair(mobile ? 160 : 320), material);
      hairGroup.add(hair);
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const halfW = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z * camera.aspect;
    layout = mobile ? { heroX: 0.2, scale: 0.8 } : { heroX: halfW * 0.42, scale: 1 };
  }

  function draw() {
    const time = elapsed / 1000;
    const s = straighten;
    const eased = s * s * (3 - 2 * s);
    uniforms.uTime.value = time;
    uniforms.uCurl.value = 1 - eased * 0.94;
    uniforms.uSweep.value = 1.4 * (1 - eased * 0.85);
    // Hero: off to the right. Flat iron: centred and upright. Later: drift left.
    const later = Math.max(0, page - 0.4);
    hairGroup.position.x = layout.heroX * (1 - eased) - later * 6 * (mobile ? 0.3 : 1) + pointerX * 0.4;
    hairGroup.position.y = pointerY * -0.2 + eased * 0.4;
    hairGroup.rotation.z = -0.22 * (1 - eased) + later * 0.3;
    hairGroup.rotation.y = pointerX * 0.25 + Math.sin(time * 0.2) * 0.08;
    hairGroup.scale.setScalar(layout.scale);
    sparkles.rotation.y = time * 0.03;
    sparkles.position.y = ((time * 0.15) % 2) - 1;
    sparkles.material.size = 0.05 + Math.sin(time * 2) * 0.012;
    renderer.render(scene, camera);
  }

  function loop(now) {
    if (!running) return;
    elapsed += Math.min(now - last, 50);
    last = now;
    draw();
    raf = requestAnimationFrame(loop);
  }

  resize();
  return {
    start() { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); },
    stop() { running = false; cancelAnimationFrame(raf); },
    renderStill: draw,
    resize,
    setScroll(value, pageValue) { straighten = Math.min(1, Math.max(0, value)); page = pageValue; if (!running) draw(); },
    setPointer(x, y) { pointerX = x; pointerY = y; },
  };
}
