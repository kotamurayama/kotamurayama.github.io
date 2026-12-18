// A twisted ribbon of connected points. Draw once at rest, and tilt only
// while the pointer moves over the figure. The text never moves.
(() => {
  const canvas = document.querySelector('.art canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const {sin, cos, PI, hypot} = Math;
  const TAU = 2 * PI;
  const lanes = 54;
  const steps = 216;
  const points = [];
  const angle = -0.56;
  // Sweep an elliptical cross section around a gently undulating loop.
  for (let j = 0; j < lanes; j++) {
    const v = TAU * j / lanes;
    for (let i = 0; i < steps; i++) {
      const u = TAU * i / steps;
      const pitch = u - 0.5;
      const cross = v + u;
      const a = 0.54 * cos(cross), b = 0.23 * sin(cross);
      const r = 1 + 0.08 * sin(3 * u + .2) + a*cos(pitch) - b*sin(pitch);
      const x = r * cos(u);
      const y = r * sin(u);
      const z = 0.35 * sin(2 * u + 2.45) + a*sin(pitch) + b*cos(pitch);
      points.push([x,y,z]);
    }
  }
  let tx=0, ty=0, rx=0, ry=0, frame=0;
  function draw() {
    const light = document.documentElement.hasAttribute('data-light');
    ctx.setTransform(canvas.width / 540, 0, 0, canvas.height / 440, 0, 0);
    ctx.clearRect(0,0,540,440);
    const tilt = 1.05 + ry, turn = 0.14 + rx;
    const ca = cos(angle), sa = sin(angle), ct = cos(tilt), st = sin(tilt);
    const cr = cos(turn), sr = sin(turn);
    const grid = points.map(([x,y,z]) => {
      const h = cr*x + sr*z, k = cr*z - sr*x;
      const q = y*ct + k*st, depth = y*st - k*ct;
      const s = 150 / (1 - .082 * depth);
      return [269+s*(ca*h - sa*q), 200+s*(sa*h + ca*q), depth];
    });
    ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
    const color = ctx.createLinearGradient(95,65,428,353);
    color.addColorStop(0, light ? '#214697' : '#83d7ff');
    color.addColorStop(.43, light ? '#3455bc' : '#659cff');
    color.addColorStop(.75, light ? '#4533a6' : '#8e83ff');
    color.addColorStop(1, light ? '#603790' : '#cfafff');
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = .58;
    // Bucket paths by depth so foreground and background separate.
    const bins = Array.from({length:10},()=>[new Path2D(), new Path2D(), new Path2D()]);
    for (let j=0; j<lanes; j++) {
      for (let i=0; i<steps; i++) {
        const [x,y,z] = grid[j*steps + i];
        const [a,b] = grid[j*steps + (i+1)%steps];
        const [c,d] = grid[(j+1)%lanes * steps + i];
        const level = Math.min(9,Math.max(0, Math.floor(4.6 + 3.9*z)));
        const [wire,mesh,dots] = bins[level];
        wire.moveTo(x,y); wire.lineTo(a,b);
        if (i%2 === 0) { mesh.moveTo(x,y); mesh.lineTo(c,d); }
        const rad = (.48 + level*.055) * (j%9===0 && i%9===0 ? 1.85 : 1);
        dots.moveTo(x+rad,y); dots.arc(x,y,rad,0,TAU);
      }
    }
    bins.forEach(([wire,mesh,dots],i) => {
      const k = .2 + .8*(i/9)**1.55;
      ctx.globalAlpha = k * (light ? .87 : .6); ctx.stroke(wire);
      ctx.globalAlpha = k * .34; ctx.stroke(mesh);
      ctx.globalAlpha = k * (light ? 1 : .96); ctx.fill(dots);
    });
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  function resize() {
    const width = Math.min(1600, Math.round(canvas.clientWidth * Math.max(2,devicePixelRatio)));
    canvas.width = width;
    canvas.height = Math.round(width * 44 / 54);
    draw();
  }
  function tilt() {
    rx += (tx-rx)*.18;
    ry += (ty-ry)*.18;
    const done = reduced.matches || hypot(tx-rx,ty-ry)<.0015;
    if (done) { rx=tx; ry=ty; }
    draw();
    frame = done ? 0 : requestAnimationFrame(tilt);
  }
  function point(x,y) {
    tx=x; ty=y;
    if (!frame) frame=requestAnimationFrame(tilt);
  }
  canvas.addEventListener('pointermove', e => {
    if (reduced.matches || !hover.matches || e.pointerType === 'touch') return;
    point((e.offsetX / canvas.clientWidth - .5)*.42,(e.offsetY / canvas.clientHeight-.5)*.35);
  });
  canvas.addEventListener('pointerleave',()=>point(0,0));
  reduced.addEventListener('change',()=>point(0,0));
  document.addEventListener('palettechange',draw);
  new ResizeObserver(resize).observe(canvas);
  resize();
})();
