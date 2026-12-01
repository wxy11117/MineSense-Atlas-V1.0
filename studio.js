/* Interactions on the public product illustration. */
(() => {
  'use strict';
  // Mirror the typeset heading so line breaks and accent colours stay in register.
  for (const face of document.querySelectorAll('.section-title > .heading-face')) {
    const mirror = face.cloneNode(true);
    mirror.className = 'heading-reflection';
    mirror.setAttribute('aria-hidden', 'true');
    mirror.inert = true;
    face.after(mirror);
  }
  const studio = document.querySelector('.product-studio');
  const tabs = [...studio.querySelectorAll('[data-studio-mode]')];
  const pins = [...studio.querySelectorAll('.part-pin')];
  const exterior = document.getElementById('studio-exterior');
  const caption = document.getElementById('studio-caption');
  const kind = document.getElementById('studio-kind');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  for (const link of document.querySelectorAll('[data-architecture-target]')) {
    link.addEventListener('click', () => {
      document.querySelector('.graph-node[data-node="' + link.dataset.architectureTarget + '"]')?.click();
    });
  }
  let scheduled = 0;
  let offsetX = 0;
  let offsetY = 0;
  let sweep = null;

  function resetPosition() {
    cancelAnimationFrame(scheduled);
    scheduled = 0;
    exterior.style.removeProperty('--shift-x');
    exterior.style.removeProperty('--shift-y');
  }
  function selectPin(selected) {
    for (const pin of pins) {
      const open = pin === selected;
      pin.setAttribute('aria-expanded', String(open));
      document.getElementById(pin.getAttribute('aria-controls')).hidden = !open;
    }
    caption.textContent = selected?.classList.contains('roof-pin') ? '激光雷达 · 观察巷道的空间轮廓'
      : selected ? '前置铲斗 · 铲装与卸载作业' : '点击车身标记查看部件';
  }
  function showView(selected, focus = false) {
    if (selected.getAttribute('aria-selected') === 'true') {
      if (focus) selected.focus();
      return;
    }
    selectPin(null);
    resetPosition();
    for (const tab of tabs) {
      const current = tab === selected;
      tab.setAttribute('aria-selected', String(current));
      tab.tabIndex = current ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !current;
    }
    const scanning = selected.dataset.studioMode === 'scan';
    if (scanning) caption.textContent = '拖动旋转 · 双击复位';
    kind.textContent = scanning ? '点云与目标均为示意' : '车辆概念示意';
    if (focus) selected.focus();
    document.dispatchEvent(new Event('atlas:studio-change'));
    sweep?.cancel();
    if (!reducedMotion.matches && !document.documentElement.classList.contains('reduce-motion')) {
      sweep = studio.querySelector('.studio-sweep').animate([
        {transform:'translateX(0)',opacity:0},
        {opacity:1,offset:.2},
        {transform:'translateX(600%)',opacity:0}
      ],{duration:620,easing:'cubic-bezier(.25,.68,.36,1)',direction:scanning?'normal':'reverse'});
    }
  }
  studio.querySelector('.studio-tabs').hidden = false;
  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => showView(tab));
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
        : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      showView(tabs[next], true);
    });
  }
  for (const pin of pins) {
    pin.hidden = false;
    pin.addEventListener('click', () => selectPin(pin.getAttribute('aria-expanded') === 'true' ? null : pin));
    pin.addEventListener('keydown', event => { if (event.key === 'Escape') selectPin(null); });
  }
  if (!exterior.hidden) selectPin(null);
  exterior.addEventListener('pointermove', event => {
    if (!finePointer.matches || reducedMotion.matches || document.documentElement.classList.contains('reduce-motion') ||
        event.pointerType !== 'mouse' || event.target.closest('button')) return;
    const rect = exterior.getBoundingClientRect();
    offsetX = (Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)) - .5) * 9;
    offsetY = (Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)) - .5) * 6;
    if (!scheduled) scheduled = requestAnimationFrame(() => {
      scheduled = 0;
      exterior.style.setProperty('--shift-x', offsetX.toFixed(2) + 'px');
      exterior.style.setProperty('--shift-y', offsetY.toFixed(2) + 'px');
    });
  }, {passive:true});
  exterior.addEventListener('pointerleave', resetPosition);
  document.addEventListener('visibilitychange', resetPosition);
  document.addEventListener('atlas:motion', resetPosition);
  document.addEventListener('atlas:motion', () => sweep?.cancel());
})();

/* Three small diagrams illustrate principles using fixed, dimensionless geometry. */
(() => {
  'use strict';
  const figures = [...document.querySelectorAll('.channel-figure canvas')].map(canvas => ({
    canvas, ctx: canvas.getContext('2d'), width: 0, height: 0, visible: false
  })).filter(figure => figure.ctx);
  if (!figures.length) return;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = null, previous = 0, time = 0;
  const still = () => media.matches || document.documentElement.classList.contains('reduce-motion');
  const backgrounds = {lidar:'#eef4fa',radar:'#faf2eb',vision:'#edf5f2'};
  function line(ctx, points, stroke, width = 1) {
    ctx.beginPath();
    points.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke();
  }
  function disc(ctx,x,y,r,fill) {
    ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
  }
  function lidar(ctx,t) {
    const active = (t * .72 + 4) % 13;
    for (let ring=12;ring>=0;ring--) {
      const s=1-ring*.055, cx=121+ring*7, cy=110-ring*3.8;
      for(let i=0;i<=68;i++) {
        const a=i/68*Math.PI, rough=Math.sin(i*1.8+ring*.9)*1.2;
        const x=cx+(85+rough)*s*Math.cos(a),y=cy-(71+rough)*s*Math.sin(a);
        ctx.globalAlpha=Math.abs(ring-active)<1.1?1:.7;
        disc(ctx,x,y,Math.abs(ring-active)<1.1?1.7:1.02,AtlasPointColor(Math.sin(a)));
      }
      ctx.globalAlpha=1;
      line(ctx,[[cx-85*s,cy],[cx-85*s,cy+13*s]],'#8eaac1');
      line(ctx,[[cx+85*s,cy],[cx+85*s,cy+13*s]],'#8eaac1');
    }
    line(ctx,[[33,126],[150,75]],'#9db3c7');line(ctx,[[209,126],[233,75]],'#9db3c7');
  }
  function radar(ctx,t) {
    const ox=152, oy=136, outer=109, angle=-Math.PI*.5+Math.sin(t*.56)*.82;
    for(const r of [29,55,82,outer]) {
      ctx.beginPath();ctx.arc(ox,oy,r,Math.PI*1.14,Math.PI*1.86);ctx.strokeStyle='#d2ae90';ctx.lineWidth=1;ctx.stroke();
    }
    for(let i=0;i<5;i++){
      const a=(1.14+i*.18)*Math.PI;
      line(ctx,[[ox,oy],[ox+outer*Math.cos(a),oy+outer*Math.sin(a)]],'#dec9b6');
    }
    ctx.beginPath();ctx.moveTo(ox,oy);ctx.arc(ox,oy,outer,angle-.22,angle);ctx.closePath();ctx.fillStyle='#c7834033';ctx.fill();
    line(ctx,[[ox,oy],[ox+outer*Math.cos(angle),oy+outer*Math.sin(angle)]],'#a95e2d',1.5);
    for(const [a,r] of [[-2.05,73],[-2,78],[-1.53,91],[-1.44,96],[-1.04,64],[-1,60]]) {
      disc(ctx,ox+r*Math.cos(a),oy+r*Math.sin(a),Math.abs(a-angle)<.2?3.8:2.6,'#9b532e');
    }
    disc(ctx,ox,oy,4,'#854322');
  }
  function vision(ctx,t) {
    const x=152+Math.sin(t*.49)*14, y=75;
    for(const [x1,y1,x2,y2] of [[28,31,95,66],[274,31,207,66],[28,132,95,99],[274,132,207,99],[95,66,207,66],[95,99,207,99],[95,66,95,99],[207,66,207,99]])line(ctx,[[x1,y1],[x2,y2]],'#b5ccc4');
    ctx.save();ctx.translate(x,y);
    disc(ctx,0,-23,7,'#325d56');
    ctx.fillStyle='#548277';ctx.beginPath();ctx.roundRect(-9,-13,18,31,6);ctx.fill();
    ctx.lineCap='round';
    for(const [a,b] of [[[-7,-8],[-12,8]],[[7,-8],[13,7]],[[-4,15],[-7,32]],[[4,15],[9,32]]])line(ctx,[a,b],'#426d63',5);
    ctx.restore();
    for(const [dx,dy,sx,sy] of [[-22,-34,1,1],[22,-34,-1,1],[-22,39,1,-1],[22,39,-1,-1]])line(ctx,[[x+dx+sx*9,y+dy],[x+dx,y+dy],[x+dx,y+dy+sy*9]],'#257660',2);
  }
  const painters={lidar,radar,vision};
  function draw(item,t) {
    const {ctx,width,height,canvas}=item;
    if(!width||!height)return;
    const kind=canvas.dataset.channel;
    ctx.save();ctx.fillStyle=backgrounds[kind];ctx.fillRect(0,0,width,height);
    ctx.fillStyle='#75879c3d';
    for(let x=14;x<width;x+=20)for(let y=14;y<height;y+=20)ctx.fillRect(x,y,1,1);
    const scale=Math.min(width/300,height/153);
    ctx.translate((width-300*scale)/2,(height-153*scale)/2);ctx.scale(scale,scale);
    painters[kind](ctx,t);
    ctx.restore();
  }
  function animate(now) {
    frame=null;
    if(document.hidden || still() || !figures.some(item=>item.visible))return;
    if(!previous || now-previous>=48) {
      if(previous)time+=Math.min(now-previous,100)/1000;
      previous=now;figures.filter(item=>item.visible).forEach(item=>draw(item,time));
    }
    frame=requestAnimationFrame(animate);
  }
  function sync() {
    if(frame!==null)cancelAnimationFrame(frame);
    frame=null;previous=0;
    if(document.hidden)return;
    for(const item of figures)if(item.visible)draw(item,still()?0:time);
    if(!still()&&figures.some(item=>item.visible))frame=requestAnimationFrame(animate);
  }
  const byCanvas=new Map(figures.map(item=>[item.canvas,item]));
  const sizing=new ResizeObserver(entries=>{
    for(const entry of entries) {
      const item=byCanvas.get(entry.target), ratio=Math.min(devicePixelRatio || 1,2);
      item.width=entry.contentRect.width;item.height=entry.contentRect.height;
      item.canvas.width=Math.round(item.width*ratio);item.canvas.height=Math.round(item.height*ratio);
      item.ctx.setTransform(ratio,0,0,ratio,0,0);draw(item,still()?0:time);
    }
  });
  const visibility=new IntersectionObserver(entries=>{
    for(const entry of entries)byCanvas.get(entry.target).visible=entry.isIntersecting;
    sync();
  });
  for(const item of figures){sizing.observe(item.canvas);visibility.observe(item.canvas);}
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('atlas:motion',sync);
  media.addEventListener('change',sync);
})();
