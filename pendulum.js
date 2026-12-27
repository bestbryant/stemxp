// The pendulum experiment on the home page.
// One full swing takes 2 * pi * sqrt(length / gravity) seconds. Weight isn't in that formula.
(() => {
  const el = (id) => document.getElementById(id);
  const arm = el('arm'), string = el('string'), bob = el('bob');
  const lengthInput = el('length'), weightInput = el('weight'), button = el('play');
  const GRAVITY = 9.8, MAX_ANGLE = 18, PIXELS_PER_METER = 150, TOP = 20;
  let phase = 0, last = null, period = 2;
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;

  function update() {
    const meters = Number(lengthInput.value), kilos = Number(weightInput.value);
    const y = TOP + meters * PIXELS_PER_METER;
    period = 2 * Math.PI * Math.sqrt(meters / GRAVITY);
    string.setAttribute('y2', y);
    bob.setAttribute('cy', y);
    bob.setAttribute('r', 13 * Math.cbrt(kilos));
    el('length-value').textContent = meters.toFixed(1) + ' m';
    el('weight-value').textContent = kilos + ' kg';
    el('period').textContent = period.toFixed(1) + ' seconds';
    draw();
  }
  function draw() {
    // models.js reads this to draw the 3D version.
    window.pendulum = { meters: Number(lengthInput.value), kilos: Number(weightInput.value), angle: MAX_ANGLE * Math.PI / 180 * Math.cos(phase) };
    arm.setAttribute('transform', `rotate(${(MAX_ANGLE * Math.cos(phase)).toFixed(3)} 200 ${TOP})`);
  }
  function frame(now) {
    if (!playing) { last = null; return; }
    if (last !== null) phase += 2 * Math.PI * Math.min((now - last) / 1000, 0.1) / period;
    last = now;
    draw();
    requestAnimationFrame(frame);
  }
  function label() { button.textContent = playing ? 'Pause' : 'Play'; }

  lengthInput.addEventListener('input', update);
  weightInput.addEventListener('input', update);
  button.addEventListener('click', () => {
    playing = !playing;
    label();
    if (playing) requestAnimationFrame(frame);
  });
  update(); label();
  requestAnimationFrame(frame);
})();
