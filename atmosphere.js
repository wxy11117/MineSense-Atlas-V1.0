/* A decorative particle ribbon at the edge of the home page. */
(() => {
  'use strict';
  const canvas = document.querySelector('.ambient-ribbon');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0, height = 0, visible = false, frame = null, previous = 0, elapsed = 0;
  const allowed = () => !document.hidden && !media.matches && !document.documentElement.classList.contains('reduce-motion');
  const points = Array.from({length:315}, (_,index) => {
    const band = index % 5, along = Math.floor(index / 5) / 62;
    return {band, along, radius: .65 + .58 * (.5 + .5 * Math.sin(index * 2.3)),
      color: AtlasPointColor((along + band * .11) % 1)};
  });
  function paint() {
    ctx.clearRect(0,0,width,height);
    const narrow = width < 761;
    for (const point of points) {
      const {band,along,radius,color} = point;
      const x = width * (narrow ? .46 + along * .64 : .08 + along * .98);
      const wave = Math.sin(along * 5 + band * .14 + elapsed * .075);
      const bend = Math.cos(along * 9 - band * .22 + elapsed * .05);
      const y = narrow ? 16 + along * 30 + wave * 9 + band * 3 :
        height * (.075 + along * .13 + wave * .063) + bend * 8 + band * 5;
      ctx.fillStyle = color;
      ctx.globalAlpha = (.22 + .19 * Math.sin(Math.PI * along)) * (narrow ? .82 : 1);
      ctx.beginPath(); ctx.arc(x,y,radius,0,Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function loop(now) {
    frame = null;
    if (!visible || !allowed()) return;
    if (!previous || now - previous >= 64) {
      if (previous) elapsed += Math.min(now-previous,100)/1000;
      previous = now; paint();
    }
    frame = requestAnimationFrame(loop);
  }
  function sync() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null; previous = 0;
    if (visible && !document.hidden) {
      paint();
      if (allowed()) frame = requestAnimationFrame(loop);
    }
  }
  new ResizeObserver(([entry]) => {
    width = entry.contentRect.width; height = entry.contentRect.height;
    const dpr = Math.min(devicePixelRatio || 1,1.5);
    canvas.width = Math.round(width*dpr); canvas.height = Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0); sync();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => { visible=entry.isIntersecting; sync(); }).observe(canvas);
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('atlas:motion',sync);
  media.addEventListener('change',sync);
})();
