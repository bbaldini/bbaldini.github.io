// Guided-wave background: a damped 2D wave field excited by the cursor.
// Moving the cursor excites the plate; a click is a pencil-lead break (a strong
// point source). Sensors flash when the wavefront reaches them, as in an
// acoustic-emission array.
(() => {
  const canvas = document.getElementById('waves');
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const CELL = 7;            // px per grid cell
  const C2 = 0.32;           // (c*dt/dx)^2, stable below 0.5
  const DAMP = 0.995;        // energy loss per step
  let DENIM = [58, 95, 143];
  const readColor = () => { DENIM = getComputedStyle(document.documentElement).getPropertyValue('--wave').split(',').map(Number); };
  new MutationObserver(readColor).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  let W, H, cols, rows, u, uPrev, uNext, img, off, offCtx, sensors, glow;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / CELL) + 2; rows = Math.ceil(H / CELL) + 2;
    u = new Float32Array(cols * rows);
    uPrev = new Float32Array(cols * rows);
    uNext = new Float32Array(cols * rows);
    off = document.createElement('canvas');
    off.width = cols; off.height = rows;
    offCtx = off.getContext('2d');
    img = offCtx.createImageData(cols, rows);
    // a small sensor array on the right of the viewport, like transducers on a plate
    const pts = [[0.66, 0.28], [0.86, 0.5], [0.68, 0.74]];
    sensors = pts.map(([x, y]) => ({ x: x * W, y: y * H }));
    glow = sensors.map(() => 0);
  }

  function excite(px, py, amp, radius) {
    const cx = px / CELL, cy = py / CELL;
    const r = Math.ceil(radius);
    for (let j = -r; j <= r; j++) {
      for (let i = -r; i <= r; i++) {
        const x = Math.round(cx) + i, y = Math.round(cy) + j;
        if (x < 1 || y < 1 || x >= cols - 1 || y >= rows - 1) continue;
        const d2 = (i * i + j * j) / (radius * radius);
        u[y * cols + x] += amp * Math.exp(-3 * d2);
      }
    }
  }

  function step() {
    for (let y = 1; y < rows - 1; y++) {
      const row = y * cols;
      for (let x = 1; x < cols - 1; x++) {
        const k = row + x;
        const lap = u[k - 1] + u[k + 1] + u[k - cols] + u[k + cols] - 4 * u[k];
        uNext[k] = (2 * u[k] - uPrev[k] + C2 * lap) * DAMP;
      }
    }
    const t = uPrev; uPrev = u; u = uNext; uNext = t;
  }

  function draw() {
    const data = img.data;
    for (let k = 0, p = 0; k < u.length; k++, p += 4) {
      const v = u[k];
      const a = Math.min(Math.abs(v) * 260, 110);
      data[p] = DENIM[0]; data[p + 1] = DENIM[1]; data[p + 2] = DENIM[2];
      data[p + 3] = v > 0 ? a : a * 0.45;
    }
    offCtx.putImageData(img, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(off, 0, 0, cols * CELL, rows * CELL);

    // sensors
    sensors.forEach((s, i) => {
      const x = Math.round(s.x / CELL), y = Math.round(s.y / CELL);
      const v = Math.abs(u[y * cols + x] || 0);
      if (v > 0.06) glow[i] = 1;
      glow[i] *= 0.95;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${DENIM.join(',')}, ${0.25 + 0.75 * glow[i]})`;
      ctx.fill();
      if (glow[i] > 0.05) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, 5 + 16 * (1 - glow[i]), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${DENIM.join(',')}, ${0.6 * glow[i]})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    });
  }

  let last = null;
  window.addEventListener('pointermove', (e) => {
    if (last) {
      const dx = e.clientX - last.x, dy = e.clientY - last.y;
      const speed = Math.min(Math.hypot(dx, dy), 60);
      excite(e.clientX, e.clientY, 0.012 * speed, 2.2);
    }
    last = { x: e.clientX, y: e.clientY };
  }, { passive: true });

  window.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button')) return;
    excite(e.clientX, e.clientY, 2.2, 3);
  });

  let running = true;
  document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) loop(); });

  function loop() {
    if (!running) return;
    step();
    draw();
    requestAnimationFrame(loop);
  }

  readColor();
  resize();
  window.addEventListener('resize', resize);
  if (reduce) { draw(); return; }
  // a first pencil-lead break so the page greets you with a wave
  setTimeout(() => excite(W * 0.72, H * 0.45, 2.2, 3), 400);
  loop();
})();
