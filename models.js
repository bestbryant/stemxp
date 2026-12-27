// The 3D models. Each function returns { object, update(time), view }.
// To recolor everything, change the values in COLORS.
import * as THREE from './vendor/three.min.js';

export const COLORS = {
  blue: '#2440e6', deep: '#12236e', sky: '#63bdff', ice: '#d5efff',
  jade: '#0fae7e', forest: '#0a6b50', mint: '#a9f0c8', white: '#ffffff', sun: '#ffd65c',
};
const C = COLORS;
const TAU = Math.PI * 2;

const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.42, ...extra });
const mesh = (geometry, material, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
};
const ball = (r, material, x, y, z) => mesh(new THREE.SphereGeometry(r, 32, 20), material, x, y, z);
const box = (w, h, d, material, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), material, x, y, z);
function beam(a, b, r, material) {
  const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b), dir = to.clone().sub(from);
  const m = mesh(new THREE.CylinderGeometry(r, r, dir.length(), 12), material);
  m.position.copy(from).add(to).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return m;
}
const lathe = (points, material) => mesh(new THREE.LatheGeometry(points.map((p) => new THREE.Vector2(...p)), 56), material);

// Biology: new leaves on many plants grow about 137.5 degrees from the last one.
function plant() {
  const object = new THREE.Group();
  object.add(lathe([[0, -1.25], [0.4, -1.25], [0.43, -1.22], [0.55, -0.68], [0.61, -0.68], [0.61, -0.52], [0.52, -0.52], [0.5, -0.6], [0, -0.6]], mat(C.white)));
  object.add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 40), mat(C.deep), 0, -0.6, 0));
  object.add(mesh(new THREE.CylinderGeometry(0.03, 0.055, 1.35, 12), mat(C.jade), 0, 0.02, 0));
  const leaf = new THREE.PlaneGeometry(1, 1, 10, 18), p = leaf.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const across = p.getX(i) * 2, along = p.getY(i) + 0.5;
    const width = 0.3 * Math.pow(Math.sin(Math.PI * Math.pow(along, 0.75)), 0.85);
    p.setXYZ(i, across * width, 0.42 * along - 0.62 * along * along + 0.12 * Math.abs(across) * width * 3, along);
  }
  leaf.computeVertexNormals();
  const tones = [C.jade, '#35cf96', C.mint].map((c) => mat(c, { side: THREE.DoubleSide }));
  const leaves = [];
  for (let i = 0; i < 9; i++) {
    const pivot = new THREE.Group(), blade = mesh(leaf, tones[i % 3]);
    pivot.position.y = -0.38 + i * 0.125;
    pivot.rotation.y = i * 137.5 * Math.PI / 180;
    blade.scale.setScalar(1.12 - i * 0.06);
    pivot.add(blade);
    object.add(pivot);
    leaves.push(blade);
  }
  return { object, base: -1.25, view: { tilt: 0.3, distance: 5.9, y: -0.08 }, update(t) {
    object.rotation.y = 0.5 + t * 0.22;
    leaves.forEach((l, i) => { l.rotation.x = -0.12 - i * 0.085 + Math.sin(t * 1.3 + i * 0.9) * 0.06; });
  } };
}

// Chemistry: a flask with rising bubbles.
function flask() {
  const object = new THREE.Group();
  const radius = (y) => (y > 0.3 ? 0.27 : 1.0 - 0.73 * (y + 0.95) / 1.25);
  const liquidTop = -0.22, bubbles = [];
  const wall = [[0, -1.15], [0.86, -1.15], [0.97, -1.09], [1.0, -0.95], [0.29, 0.28], [0.27, 0.4], [0.27, 1.0], [0.35, 1.05], [0.35, 1.13], [0.25, 1.13]];
  object.add(lathe([[0, -1.09], [0.82, -1.09], [0.92, -1.03], [0.94, -0.94], [radius(liquidTop) * 0.94, liquidTop], [0, liquidTop]],
    mat('#1b35d6', { transparent: true, opacity: 0.78, roughness: 0.3, depthWrite: false })));
  const glass = lathe(wall, new THREE.MeshPhysicalMaterial({ color: C.ice, roughness: 0.04, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1 }));
  glass.castShadow = false;
  glass.renderOrder = 2;
  const tones = [C.mint, C.white, C.jade].map((c) => mat(c, { roughness: 0.2 }));
  for (let i = 0; i < 16; i++) {
    const b = ball(0.05 + (i * 7 % 5) * 0.017, tones[i % 3]);
    bubbles.push(b);
    object.add(b);
  }
  object.add(glass);
  return { object, base: -1.15, view: { tilt: 0.2 }, update(t) {
    object.rotation.y = t * 0.3;
    object.rotation.z = Math.sin(t * 0.8) * 0.05;
    bubbles.forEach((b, i) => {
      const k = (t * (0.1 + (i % 4) * 0.022) + i * 0.618) % 1, y = -0.98 + k * 2.4;
      const r = radius(y) * (0.25 + 0.5 * ((i * 0.618) % 1)), a = i * 2.4 + t * 0.4;
      b.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      b.scale.setScalar(Math.max(0.001, Math.min(1, k * 8, (1 - k) * 8)));
    });
  } };
}

// Physics: a Newton's cradle.
function cradle() {
  const object = new THREE.Group(), frame = mat(C.white), top = 0.95, length = 1.28, r = 0.215;
  object.add(box(2.35, 0.16, 1.3, mat(C.deep), 0, -1.05, 0));
  for (const z of [-0.5, 0.5]) {
    object.add(beam([-1, -1, z], [-1, top, z], 0.045, frame), beam([1, -1, z], [1, top, z], 0.045, frame), beam([-1, top, z], [1, top, z], 0.045, frame));
    for (const x of [-1, 1]) object.add(ball(0.045, frame, x, top, z));
  }
  const steel = mat(C.blue, { metalness: 0.55, roughness: 0.16 }), line = mat(C.white), balls = [];
  for (let i = 0; i < 5; i++) {
    const pivot = new THREE.Group();
    pivot.position.set((i - 2) * r * 2, top, 0);
    pivot.add(ball(r, steel, 0, -length, 0), beam([0, 0, -0.5], [0, -length + r * 0.9, 0], 0.008, line), beam([0, 0, 0.5], [0, -length + r * 0.9, 0], 0.008, line));
    object.add(pivot);
    balls.push(pivot);
  }
  return { object, base: -1.13, view: { tilt: 0.2, distance: 7.9 }, update(t) {
    object.rotation.y = -0.5 + Math.sin(t * 0.25) * 0.35;
    const swing = Math.cos(t * 3.1) * 0.55;
    balls[4].rotation.z = Math.max(0, swing);
    balls[0].rotation.z = Math.min(0, swing);
  } };
}

// Earth science: rock layers that slowly fold.
function strata() {
  const object = new THREE.Group(), layers = [], trees = [];
  let y = -0.95;
  [[C.deep, 0.34], [C.blue, 0.26], [C.sky, 0.3], [C.ice, 0.18], [C.forest, 0.28], [C.jade, 0.2], [C.mint, 0.12]].forEach(([color, h]) => {
    const m = box(2.2, h, 1.35, mat(color, { roughness: 0.8 }), 0, 0, 0);
    m.geometry = new THREE.BoxGeometry(2.2, h, 1.35, 36, 1, 8);
    m.geometry.translate(0, y + h / 2, 0);
    m.userData.start = m.geometry.attributes.position.array.slice();
    y += h;
    layers.push(m);
    object.add(m);
  });
  for (const [x, z, s] of [[-0.8, 0.25, 1], [-0.55, -0.3, 0.8], [0.72, 0.1, 0.9], [0.95, -0.35, 0.7]]) {
    const tree = pine(s * 0.36);
    tree.userData.at = [x, z];
    trees.push(tree);
    object.add(tree);
  }
  const fold = (x, z, a) => a * Math.sin(x * 2.3 + 2.2 + z * 0.35);
  return { object, base: -1, view: { tilt: 0.32, distance: 7.5, y: -0.05 }, update(t) {
    const a = 0.2 - 0.17 * Math.cos(t * 0.55 + 2), squeeze = 1 - a * 0.42;
    object.rotation.y = -0.55 + Math.sin(t * 0.3) * 0.3;
    for (const m of layers) {
      const p = m.geometry.attributes.position, s = m.userData.start;
      for (let i = 0; i < p.count; i++) p.setXYZ(i, s[i * 3] * squeeze, s[i * 3 + 1] + fold(s[i * 3], s[i * 3 + 2], a) - 0.05, s[i * 3 + 2]);
      p.needsUpdate = true;
      m.geometry.computeVertexNormals();
    }
    for (const tree of trees) { const [x, z] = tree.userData.at; tree.position.set(x * squeeze, y + fold(x, z, a) - 0.06, z); }
  } };
}
function pine(size) {
  const tree = new THREE.Group(), green = mat(C.forest, { flatShading: true });
  tree.add(mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.4, 6), mat(C.deep), 0, 0.15, 0));
  tree.add(mesh(new THREE.ConeGeometry(0.42, 0.7, 7), green, 0, 0.6, 0), mesh(new THREE.ConeGeometry(0.3, 0.6, 7), green, 0, 0.98, 0));
  tree.scale.setScalar(size);
  return tree;
}

// Astronomy: orbit times follow Kepler's third law, so outer planets really do lag behind.
function solar() {
  const object = new THREE.Group(), tilt = new THREE.Group(), planets = [];
  object.add(tilt);
  tilt.rotation.set(0.32, 0, -0.18);
  tilt.add(ball(0.36, mat(C.sun, { emissive: C.sun, emissiveIntensity: 0.45 })));
  const track = mat(C.sky, { transparent: true, opacity: 0.55 });
  [[0.62, 0.075, C.ice, 1.1], [0.88, 0.12, C.jade, 4.2], [1.18, 0.17, C.mint, 5.9], [1.52, 0.13, C.sky, 2.6]].forEach(([r, size, color, start], i) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 8, 120), track);
    ring.rotation.x = Math.PI / 2;
    const planet = new THREE.Group();
    planet.add(ball(size, mat(color)));
    if (i === 2) {
      const halo = new THREE.Mesh(new THREE.RingGeometry(size * 1.35, size * 2.05, 64), mat(C.white, { side: THREE.DoubleSide }));
      halo.rotation.set(Math.PI / 2 - 0.45, 0.2, 0);
      planet.add(halo);
    }
    tilt.add(ring, planet);
    planets.push({ planet, r, start, speed: TAU / (6 * Math.pow(r / 0.62, 1.5)) });
  });
  return { object, base: -0.5, view: { tilt: 0.28, distance: 7 }, update(t) {
    for (const { planet, r, start, speed } of planets) {
      const a = start - t * speed;
      planet.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    }
  } };
}

// Engineering: a truss bridge with traffic.
function bridge() {
  const object = new THREE.Group(), white = mat(C.white), top = 0.62;
  object.add(box(2.7, 0.09, 0.9, mat(C.deep), 0, 0, 0));
  for (const x of [-1.12, 1.12]) object.add(box(0.36, 0.95, 1.0, mat(C.mint), x, -0.52, 0));
  object.add(box(2.7, 0.24, 1.5, mat(C.sky, { roughness: 0.12 }), 0, -1.0, 0));
  const low = [-1.2, -0.6, 0, 0.6, 1.2], high = [-0.9, -0.3, 0.3, 0.9];
  for (const z of [-0.42, 0.42]) {
    object.add(beam([-1.2, 0.05, z], [1.2, 0.05, z], 0.035, white), beam([-0.9, top, z], [0.9, top, z], 0.035, white));
    high.forEach((x, i) => { object.add(beam([low[i], 0.05, z], [x, top, z], 0.032, white), beam([x, top, z], [low[i + 1], 0.05, z], 0.032, white), ball(0.05, white, x, top, z)); });
  }
  for (const x of high) object.add(beam([x, top, -0.42], [x, top, 0.42], 0.022, white));
  const cars = [[C.sun, 0.17, 1, 0], [C.blue, -0.17, -1, 0.45]].map(([color, z, way, offset]) => {
    const car = new THREE.Group();
    car.add(box(0.34, 0.09, 0.18, mat(color), 0, 0.1, 0), box(0.18, 0.09, 0.16, mat(C.ice), -0.02 * way, 0.18, 0));
    for (const x of [-0.1, 0.1]) for (const s of [-0.09, 0.09]) {
      const wheel = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 16), mat(C.deep), x, 0.05, s);
      wheel.rotation.x = Math.PI / 2;
      car.add(wheel);
    }
    car.position.set(0, 0.04, z);
    object.add(car);
    return { car, way, offset };
  });
  return { object, base: -1.12, view: { tilt: 0.3, distance: 6.9, y: -0.2 }, update(t) {
    object.rotation.y = 0.55 + Math.sin(t * 0.25) * 0.3;
    for (const { car, way, offset } of cars) {
      const k = (t * 0.13 + offset + 0.3) % 1;
      car.position.x = way * (-1.15 + k * 2.3);
      car.scale.setScalar(Math.max(0.001, Math.min(1, k * 12, (1 - k) * 12)));
    }
  } };
}

// About page: a DNA double helix, with ten and a half base pairs per turn.
function dna() {
  const object = new THREE.Group(), spin = new THREE.Group(), pairs = 20;
  const a = mat(C.blue), b = mat(C.white), rungs = [C.mint, C.sky, C.jade, C.ice].map((c) => mat(c));
  object.add(spin);
  object.rotation.z = -0.42;
  for (let i = 0; i < pairs; i++) {
    const angle = i * TAU / 10.5, y = (i - (pairs - 1) / 2) * 0.135, x = Math.cos(angle) * 0.6, z = Math.sin(angle) * 0.6;
    spin.add(ball(0.105, a, x, y, z), ball(0.105, b, -x, y, -z));
    spin.add(beam([x, y, z], [0, y, 0], 0.038, rungs[i % 4]), beam([0, y, 0], [-x, y, -z], 0.038, rungs[(i + 2) % 4]));
  }
  return { object, view: { tilt: 0.05, distance: 7 }, update(t) { spin.rotation.y = t * 0.55; } };
}

// Home page: a small planet with a slice cut out, showing the layers inside.
function world() {
  const object = new THREE.Group(), globe = new THREE.Group(), R = 2;
  object.add(globe);
  object.rotation.set(0.12, 0, -0.22);
  const height = (d) => Math.sin(3.1 * d.x + 1.7 * d.y + 0.5) + Math.sin(2.7 * d.y - 2.2 * d.z + 1.3) + Math.sin(3.3 * d.z + 1.9 * d.x + 2.1) + 0.45 * Math.sin(6.3 * d.x + 5.1 * d.z);
  const inSlice = (d, edge = 0) => d.x > -edge && d.z > -edge;

  // Land and sea. The two clipping planes cut out the slice.
  const cuts = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)];
  const moving = cuts.map((p) => p.clone());
  const surface = new THREE.IcosahedronGeometry(R, 34), p = surface.attributes.position, colors = [];
  const sea = new THREE.Color(C.sky), low = new THREE.Color(C.jade), hill = new THREE.Color(C.mint), shade = new THREE.Color(), d = new THREE.Vector3(), mid = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    mid.set(0, 0, 0);
    for (let j = 0; j < 3; j++) mid.add(d.fromBufferAttribute(p, i + j));
    const m = height(mid.normalize());
    shade.copy(m > 0.35 ? low : sea);
    if (m > 1.3) shade.lerp(hill, Math.min(1, (m - 1.3) * 1.1));
    for (let j = 0; j < 3; j++) {
      d.fromBufferAttribute(p, i + j).normalize();
      const h = height(d);
      d.multiplyScalar(R + (h > 0.35 ? Math.min(0.1, 0.03 + (h - 0.35) * 0.05) : 0));
      p.setXYZ(i + j, d.x, d.y, d.z);
      colors.push(shade.r, shade.g, shade.b);
    }
  }
  surface.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  surface.computeVertexNormals();
  globe.add(mesh(surface, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, clippingPlanes: moving, clipIntersection: true })));

  // Layers on the two cut faces, and the core.
  [[0, 0.62, C.sun], [0.62, 1.12, C.mint], [1.12, 1.6, C.jade], [1.6, 1.86, C.forest], [1.86, R + 0.035, C.ice]].forEach(([inner, outer, color]) => {
    const m = mat(color, { roughness: 0.7 });
    globe.add(mesh(new THREE.RingGeometry(inner, outer, 72, 1, -Math.PI / 2, Math.PI), m));
    const side = mesh(new THREE.RingGeometry(inner, outer, 72, 1, Math.PI / 2, Math.PI), m);
    side.rotation.y = Math.PI / 2;
    globe.add(side);
  });
  globe.add(ball(0.6, mat(C.sun, { emissive: C.sun, emissiveIntensity: 0.4 })));

  // Big models standing on the surface.
  const up = new THREE.Vector3(0, 1, 0), spots = [];
  const stand = (item, dir, sink) => { item.position.copy(dir).multiplyScalar(R + sink); item.quaternion.setFromUnitVectors(up, dir); globe.add(item); };
  const props = [[plant, [-0.12, 1, -0.12], 0.62], [bridge, [-0.8, 0.5, 0.75], 0.5], [flask, [0.9, 0.5, -0.62], 0.5], [cradle, [-0.5, 0.2, -1], 0.5], [flask, [-0.7, -0.75, -0.2], 0.24]].map(([make, dir, size]) => {
    const model = make(), holder = new THREE.Group(), v = new THREE.Vector3(...dir).normalize();
    model.object.position.y = -model.base;
    holder.scale.setScalar(size);
    holder.add(model.object);
    stand(holder, v, 0.03);
    spots.push(v);
    return model;
  });
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0, tries = 0; n < 46 && tries < 900; tries++) {
    const v = new THREE.Vector3(random() * 2 - 1, random() * 2 - 1, random() * 2 - 1);
    if (v.lengthSq() > 1 || v.lengthSq() < 0.05) continue;
    v.normalize();
    if (height(v) < 0.6 || inSlice(v, 0.09) || spots.some((s) => s.distanceTo(v) < 0.42)) continue;
    stand(pine(0.16 + random() * 0.1), v, 0.05);
    n++;
  }

  // Clouds, a moon and a ringed neighbor.
  const sky = new THREE.Group(), puff = mat(C.white, { roughness: 0.9 });
  for (const [a, lift, s] of [[5.0, 0.75, 1], [1.9, -0.55, 1.15], [3.3, 0.35, 0.9], [4.7, -0.2, 1], [5.6, 1.1, 0.8]]) {
    const cloud = new THREE.Group();
    [[0, 0, 0.17], [0.2, -0.02, 0.13], [-0.2, -0.02, 0.12], [0.07, 0.09, 0.12]].forEach(([x, y, r]) => cloud.add(ball(r, puff, x, y, 0)));
    cloud.position.set(Math.sin(a) * 2.6 * Math.cos(lift * 0.5), lift * 1.4, Math.cos(a) * 2.6 * Math.cos(lift * 0.5));
    cloud.rotation.y = a;
    cloud.scale.setScalar(s);
    sky.add(cloud);
  }
  object.add(sky);
  const orbit = new THREE.Group(), moon = ball(0.24, mat(C.ice)), neighbor = new THREE.Group();
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.27, 0.42, 64), mat(C.white, { side: THREE.DoubleSide }));
  halo.rotation.x = 1.2;
  neighbor.add(ball(0.19, mat(C.mint)), halo);
  orbit.rotation.set(0.35, 0, 0.3);
  orbit.add(moon, neighbor);
  object.add(orbit);

  return { object, view: { tilt: 0.16, distance: 14.6, y: 0.2 }, update(t) {
    // Rocks back and forth so the slice stays in view. Dragging turns it all the way around.
    globe.rotation.y = -0.45 + 0.55 * Math.cos(t * 0.24);
    sky.rotation.y = t * 0.2;
    moon.position.set(Math.cos(2.7 - t * 0.35) * 2.85, 0, Math.sin(2.7 - t * 0.35) * 2.85);
    neighbor.position.set(Math.cos(0.1 - t * 0.2) * 3, 0.2, Math.sin(0.1 - t * 0.2) * 3);
    props.forEach((m) => m.update(t));
    globe.updateWorldMatrix(true, false);
    moving.forEach((plane, i) => plane.copy(cuts[i]).applyMatrix4(globe.matrixWorld));
  } };
}

// Home page experiment. pendulum.js works out the motion and this draws it.
function lab() {
  const object = new THREE.Group(), white = mat(C.white), top = 1.32, unit = 1.22;
  object.add(box(2.5, 0.12, 1.1, mat(C.deep), 0, -1.42, 0));
  for (const x of [-1.1, 1.1]) object.add(beam([x, -1.4, 0], [x, top, 0], 0.05, white), ball(0.05, white, x, top, 0));
  object.add(beam([-1.1, top, 0], [1.1, top, 0], 0.05, white), ball(0.075, mat(C.deep), 0, top, 0));
  const arm = new THREE.Group(), string = mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 8), mat(C.white)), bob = ball(1, mat(C.jade, { roughness: 0.18, metalness: 0.25 }));
  arm.position.y = top;
  arm.add(string, bob);
  object.add(arm);
  return { object, live: true, view: { tilt: 0.12, distance: 7.2, y: -0.03 }, update(t) {
    const { meters = 1, kilos = 2, angle = 0.3 } = window.pendulum ?? {}, length = meters * unit;
    object.rotation.y = -0.38;
    arm.rotation.z = -angle;
    string.scale.y = length;
    string.position.y = -length / 2;
    bob.position.y = -length;
    bob.scale.setScalar(0.1 * Math.cbrt(kilos));
  } };
}

export const MODELS = { world, plant, flask, cradle, strata, solar, bridge, dna, lab };
