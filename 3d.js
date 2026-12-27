// Draws the 3D models into every <canvas data-scene="name"> on the page.
// People who prefer reduced motion, or whose browser can't do 3D, see a still picture instead.
const canvases = [...document.querySelectorAll('canvas[data-scene]')];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
let paused = localStorage.getItem('paused') === 'yes';
if (document.querySelector('.sheets') && !calm) pauseButton();
if (canvases.length && !calm) start(canvases).catch((error) => console.warn('3D is off:', error.message));

// The button in the footer stops and starts everything that moves.
function pauseButton() {
  const button = document.getElementById('motion');
  if (!button || !button.hidden) return;
  const update = () => {
    button.textContent = paused ? 'Play animations' : 'Pause animations';
    document.documentElement.classList.toggle('paused', paused);
  };
  button.hidden = false;
  update();
  button.addEventListener('click', () => { paused = !paused; localStorage.setItem('paused', paused ? 'yes' : 'no'); update(); });
}

async function setup() {
  const [THREE, { MODELS }] = await Promise.all([import('./vendor/three.min.js'), import('./models.js')]);
  // One WebGL renderer is shared by all the canvases on the page.
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.localClippingEnabled = true;
  renderer.setScissorTest(true);
  const pmrem = new THREE.PMREMGenerator(renderer), room = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
  let bufferW = 0, bufferH = 0;

  function make(name) {
    const model = MODELS[name](), { tilt = 0.2, distance = 6.5, y = 0 } = model.view;
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50), turn = new THREE.Group();
    scene.environment = room;
    scene.environmentIntensity = 0.62;
    const size = name === 'world' ? 3.4 : 1.9, key = new THREE.DirectionalLight('#ffffff', 2.3);
    key.position.set(-3, 5, 5).multiplyScalar(size / 1.9);
    key.castShadow = true;
    key.shadow.mapSize.setScalar(name === 'world' ? 2048 : 1024);
    Object.assign(key.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.5, far: 22 });
    key.shadow.normalBias = 0.03;
    turn.add(model.object);
    scene.add(turn, key);
    camera.position.set(0, y + Math.sin(tilt) * distance, Math.cos(tilt) * distance);
    camera.lookAt(0, y, 0);
    return { model, scene, camera, turn, distance };
  }
  function draw(view, canvas, w, h, time) {
    if (w > bufferW || h > bufferH) renderer.setSize(bufferW = Math.max(w, bufferW), bufferH = Math.max(h, bufferH), false);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    view.camera.aspect = w / h;
    // Keep the whole model in view when the canvas is taller than it is wide.
    view.camera.zoom = Math.min(1, w / h);
    view.camera.updateProjectionMatrix();
    view.model.update(time);
    renderer.setViewport(0, 0, w, h);
    renderer.setScissor(0, 0, w, h);
    renderer.render(view.scene, view.camera);
    const paper = canvas.getContext('2d');
    paper.clearRect(0, 0, w, h);
    paper.drawImage(renderer.domElement, 0, bufferH - h, w, h, 0, 0, w, h);
  }
  return { make, draw };
}

async function start(list) {
  const { make, draw } = await setup();
  let time = 0, last = 0, slow = 0, detail = Math.min(devicePixelRatio, 2);
  const items = list.map((canvas) => ({ canvas, view: null, visible: false, dirty: true, x: 0, y: 0, tx: 0, ty: 0 }));

  const watcher = new IntersectionObserver((entries) => {
    for (const e of entries) { const item = items.find((i) => i.canvas === e.target); item.visible = e.isIntersecting; item.dirty = true; }
  }, { rootMargin: '120px' });
  for (const item of items) {
    const { canvas } = item, area = canvas.closest('a, .art'), drag = canvas.hasAttribute('data-drag');
    watcher.observe(canvas);
    let held = null;
    if (drag) {
      canvas.addEventListener('pointerdown', (e) => { held = [e.clientX, e.clientY, item.tx, item.ty]; canvas.setPointerCapture(e.pointerId); });
      canvas.addEventListener('pointermove', (e) => {
        if (!held) return;
        item.tx = held[2] + (e.clientX - held[0]) * 0.008;
        item.ty = Math.max(-0.6, Math.min(0.6, held[3] + (e.clientY - held[1]) * 0.005));
        item.dirty = true;
      });
      for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { held = null; });
    } else {
      area.addEventListener('pointermove', (e) => {
        const box = area.getBoundingClientRect();
        item.tx = ((e.clientX - box.left) / box.width - 0.5) * 0.9;
        item.ty = ((e.clientY - box.top) / box.height - 0.5) * 0.5;
        item.dirty = true;
      });
      area.addEventListener('pointerleave', () => { item.tx = item.ty = 0; item.dirty = true; });
    }
  }
  addEventListener('resize', () => items.forEach((i) => { i.dirty = true; }));

  pauseButton();

  requestAnimationFrame(function frame(now) {
    const step = last ? now - last : 16;
    last = now;
    if (!paused) time += Math.min(step, 100) / 1000;
    // On slower computers, draw fewer pixels so it stays smooth.
    slow = step < 500 ? slow * 0.95 + step * 0.05 : slow;
    if (slow > 30 && detail > 1) { detail = Math.max(1, detail - 0.5); slow = 16; }
    for (const item of items) {
      if (!item.visible) continue;
      const moving = Math.abs(item.tx - item.x) + Math.abs(item.ty - item.y) > 0.001;
      if (paused && !item.dirty && !moving && !item.view?.model.live) continue;
      item.view ??= make(item.canvas.dataset.scene);
      item.x += (item.tx - item.x) * 0.1;
      item.y += (item.ty - item.y) * 0.1;
      item.view.turn.rotation.set(item.y, item.x, 0);
      const w = Math.round(item.canvas.clientWidth * detail), h = Math.round(item.canvas.clientHeight * detail);
      if (!w || !h) continue;
      draw(item.view, item.canvas, w, h, time);
      item.dirty = false;
      item.canvas.parentElement.classList.add('ready');
    }
    requestAnimationFrame(frame);
  });
}

// Makes the still pictures in images/. Run this in the browser console: (await import('./3d.js')).still('flask', 640, 640)
export async function still(name, w, h) {
  const { make, draw } = await setup(), canvas = document.createElement('canvas');
  draw(make(name), canvas, w, h, 0);
  return canvas.toDataURL('image/webp', 0.9);
}
