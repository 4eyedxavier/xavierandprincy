// Red spider lily (Lycoris radiata) opening, drawn on canvas
(() => {
  const box = $('intro'), cv = $('lily'), c = cv.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let W, H, start = performance.now() - (calm ? 12000 : 0), left = 0;
  const clamp = v => Math.max(0, Math.min(1, v)), ease = v => 1 - (1 - clamp(v)) ** 3;
  const dust = Array.from({ length: 70 }, () => [Math.random(), Math.random(), Math.random()]);
  const size = () => { const r = Math.min(devicePixelRatio, 2); W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; c.setTransform(r, 0, 0, r, 0, 0); };
  addEventListener('resize', size); size();

  function lily(cx, cy, s, bloom, spin, alpha) {
    c.save(); c.globalAlpha = alpha; c.lineCap = 'round';
    c.strokeStyle = '#4a241f'; c.lineWidth = 7 * s; c.beginPath(); c.moveTo(cx - 25 * s, H + 40); c.quadraticCurveTo(cx + 22 * s, (cy + H) / 2, cx, cy); c.stroke();
    const P = v => { const f = 700 / (700 + v[2] * s); return [cx + v[0] * s * f, cy - (v[1] - v[2] * .22) * s * f]; };
    const heads = [...Array(7)].map((_, i) => i * Math.PI * 2 / 7 + spin).sort((a, b) => Math.sin(b) - Math.sin(a));
    for (const a of heads) {
      const D = [Math.cos(a), .25, Math.sin(a)], S = [-Math.sin(a), 0, Math.cos(a)];
      const C = [D[0] * 38, 18, D[2] * 38];
      const at = (ax, rad, phi, lift = 0) => C.map((v, k) => v + D[k] * ax + S[k] * Math.cos(phi) * rad + (k === 1 ? Math.sin(phi) * rad + lift : 0));
      c.strokeStyle = '#8b0a1c'; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(cx, cy); c.lineTo(...P(C)); c.stroke();
      for (let j = 0; j < 6; j++) { // narrow, wavy, curled-back tepals
        const phi = j * Math.PI / 3 + .3, curl = .25 + 3.6 * bloom, L = 70 + 55 * bloom, pts = [];
        for (let n = 0; n <= 20; n++) { const t = n / 20; pts.push(P(at(L * Math.sin(t * curl) / curl, L * (1 - Math.cos(t * curl)) / curl + Math.sin(t * 24 + j) * 2.2 * bloom, phi))); }
        const L1 = [], R = [];
        pts.forEach((p, n) => {
          const q = pts[Math.min(n + 1, 20)], o = pts[Math.max(n - 1, 0)], dx = q[0] - o[0], dy = q[1] - o[1], len = Math.hypot(dx, dy) || 1;
          const w = (Math.sin(Math.PI * (n / 20) ** .8) * 5 + .5) * s;
          L1.push([p[0] - dy / len * w, p[1] + dx / len * w]); R.unshift([p[0] + dy / len * w, p[1] - dx / len * w]);
        });
        const g = c.createLinearGradient(...pts[0], ...pts[10]); g.addColorStop(0, '#5c000d'); g.addColorStop(1, Math.sin(a) > 0 ? '#a30b20' : '#e3172f');
        c.fillStyle = g; c.beginPath(); [...L1, ...R].forEach(p => c.lineTo(...p)); c.fill();
      }
      const reach = ease((bloom - .3) / .7);
      if (!reach) continue;
      c.strokeStyle = '#d4142c'; c.fillStyle = '#ffd6c2'; c.lineWidth = 1.2 * s;
      for (let j = 0; j < 7; j++) { // long upward-curving stamens
        let p; c.beginPath();
        for (let n = 0; n <= 16; n++) { const t = n / 16 * reach; p = P(at(t * (175 + j * 6), t * 34, j * .9, t ** 2.4 * 130)); c.lineTo(...p); }
        c.stroke(); c.beginPath(); c.ellipse(p[0], p[1], 3 * s, 1.8 * s, j, 0, 7); c.fill();
      }
    }
    c.restore();
  }

  function draw(now) {
    const t = (now - start) / 1000, move = calm ? 0 : t;
    const s = Math.min(W / 620, H / 850) * (.88 + .12 * ease(t / 9)), cx = W / 2, cy = H * .36;
    const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0b0104'); sky.addColorStop(.42, '#2b040d'); sky.addColorStop(.72, '#4a0815'); sky.addColorStop(1, '#120206'); c.fillStyle = sky; c.fillRect(0, 0, W, H); c.fillStyle = `rgba(8,0,3,${.95 * (1 - ease(t / 5.5))})`; c.fillRect(0, 0, W, H);
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * .65);
    g.addColorStop(0, `rgba(190,16,42,${.5 * ease(t / 3.5)})`); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const far = ease((t - 4) / 4), sway = Math.sin(move * .25);
    lily(W * .12 + sway * 9, H * .5, s * .45, far, 1, .28 * far);
    lily(W * .88 + sway * 14, H * .4, s * .36, far, 2.4, .22 * far);
    const bloom = ease((t - 1.5) / 5.5);
    lily(cx, cy, s, bloom, .5 + sway * .12, ease((t - 1) / 2));
    c.save(); c.translate(0, H * 1.16); c.scale(1, -1); lily(cx, cy, s, bloom, .5 + sway * .12, .035 * bloom); c.restore();
    dust.forEach(([x, y, z], i) => {
      const petal = i < 18, px = x * W + Math.sin(move * .4 + i) * 18, py = ((y + move * (petal ? .025 : -.012) * (z + .3)) % 1 + 1) % 1 * H;
      c.globalAlpha = ease(t / 3) * (petal ? .25 + z * .5 : .2 + z * .4); c.fillStyle = petal ? '#c9142f' : '#ffb4a6';
      c.beginPath(); c.ellipse(px, py, petal ? 3 + z * 9 : .6 + z, petal ? 1 + z * 2.5 : .6 + z, i + move * (petal ? .6 : 0), 0, 7); c.fill();
    });
    c.globalAlpha = 1;
    box.classList.toggle('s3', t > 5.5); box.classList.toggle('s4', t > 7.5);
    if (!left || now - left < 1700) requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  box.addEventListener('click', e => { if (e.target !== $('enter') && !box.classList.contains('s4')) start = performance.now() - 9000; });
  $('enter').addEventListener('click', () => { left = performance.now(); });
})();
