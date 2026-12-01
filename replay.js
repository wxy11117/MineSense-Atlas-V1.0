/* Both views are projections of one authored trajectory. No capture files are loaded. */
(() => {
  'use strict';
  const study = document.getElementById('replay-study');
  const el = id => document.getElementById('replay-' + id);
  const slider = el('frame'), play = el('play'), mark = el('mark'), choices = el('marks');
  const fps = 12, last = Number(slider.max), marks = new Set();
  let frame = slider.valueAsNumber, playing = false, clock = 0, animation = 0;
  const plots = ['map','camera'].map(kind => {
    const canvas = el(kind);
    return {kind,canvas,ctx:canvas.getContext('2d'),back:document.createElement('canvas')};
  });
  const position = index => {
    const t = index / last;
    return [5.1 + .85 * Math.sin(t * Math.PI), -2.1 + 4.2 * t*t*(3-2*t), 0];
  };
  function camera(kind,w,h) {
    if (kind === 'map') {
      const s = Math.min(w / 10.8, h / 10.7);
      return ([x,y,z]) => ({x:w*.50-y*s, y:h*.76-x*s, depth:-z});
    }
    const f = Math.min(w*.67,h*1.65);
    return ([x,y,z]) => {
      const depth = Math.max(.2,x-.25);
      return {x:w*.5-f*y/depth, y:h*.37+f*(1.6-z)/depth, depth};
    };
  }
  function path(ctx,points,stroke,weight=1,fill=null) {
    ctx.beginPath();
    points.forEach(({x,y},i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=weight;ctx.stroke();}
  }
  function circle(ctx,p,r,fill,stroke) {
    ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.lineWidth=1.2;ctx.strokeStyle=stroke;ctx.stroke();}
  }
  function background(plot,w,h) {
    const {kind,back,canvas,project} = plot;
    back.width=canvas.width;back.height=canvas.height;
    const c=back.getContext('2d');
    c.setTransform(back.width/w,0,0,back.height/h,0,0);
    const line=(points,color,width=1,fill=null)=>path(c,points.map(project),color,width,fill);
    const tint=c.createLinearGradient(0,0,w,h);
    tint.addColorStop(0,kind==='map'?'#edf4f2':'#d8e4e9');
    tint.addColorStop(1,kind==='map'?'#f9fbf9':'#eef3f4');c.fillStyle=tint;c.fillRect(0,0,w,h);
    if(kind==='map'){
      for(let x=-4;x<=10;x++)line([[x,-9,0],[x,9,0]],'#c7d9d885',.65);
      for(let y=-9;y<=9;y++)line([[-4,y,0],[10,y,0]],'#c7d9d885',.65);
      for(const side of [-1,1]){
        line([[-4,side*3.56,0],[10,side*3.56,0],[10,side*3.88,0],[-4,side*3.88,0]],'#7f9fa16b',.8,'#bdcece75');
        for(let i=0;i<76;i++){
          const x=-3.3+i*.174,y=side*(3.55+.064*Math.sin(i*2.39));
          circle(c,project([x,y,0]),i%5===0?1.5:.9,AtlasPointColor((i%19)/18));
        }
      }
      line([[.3,0,0],[8.0,-3.15,0],[8,3.15,0]],'#82aba58a',.85,'#81b7b017');
      c.setLineDash([5,4]);line([[3.66,0,0],[7.66,0,0]],'#648c8c',1);c.setLineDash([]);
      line([[7.44,-.10,0],[7.66,0,0],[7.44,.10,0]],'#648c8c',1);
      c.setLineDash([3,5]);line(Array.from({length:33},(_,i)=>position(i*3)),'#578a86',1.1);c.setLineDash([]);
      AtlasModels.render(c,project,[{kind:'loader'}]);
      const a=project([4.2,0,0]);c.fillStyle='#476e6c';c.font='600 11px Consolas,monospace';c.fillText('+X',a.x+5,a.y+4);
    }else{
      const far=23,near=1.35,wall=3.55;
      line([[near,-wall,0],[far,-wall,0],[far,wall,0],[near,wall,0]],null,0,'#e4ebeb');
      for(const side of [-1,1]){
        const y=side*wall;
        line([[near,y,0],[far,y,0],[far,y,3.3],[near,y,3.3]],null,0,side>0?'#bacdd4':'#c9d9dd');
        line([[near,y,1.45],[far,y,1.45]],'#889fa9',1.35);
        line([[near,y,1.52],[far,y,1.52]],'#e4e7d3',1);
      }
      for(const x of [22,18,14,10,7,4.8,3.3,2.15]){
        const arch=[[x,-wall,0],[x,-wall,2.15]];
        for(let i=0;i<=24;i++){const a=i*Math.PI/24;arch.push([x,-wall*Math.cos(a),2.15+1.15*Math.sin(a)]);}
        arch.push([x,wall,0]);line(arch,'#819ca9',Math.max(.75,5.4/x));
        line([[x,wall-.04,2.05],[x+.52,wall-.04,2.05]],'#fff0ba',Math.max(1.3,10/x));
        line([[x,-wall,0],[x,wall,0]],'#abbec143',.75);
      }
      line([[near,0,.006],[far,0,.006]],'#afbec077',.8);
      for(const y of [7,h-15])path(c,[{x:w/2,y},{x:w/2,y:y+8}],'#5f8089',1);
    }
  }
  function fit(plot) {
    if(!plot.ctx)return;
    const {width:w,height:h}=plot.canvas.getBoundingClientRect();
    if(!w||!h)return;
    const dpr=Math.min(devicePixelRatio||1,2);
    const W=Math.round(w*dpr),H=Math.round(h*dpr);
    if(plot.project&&plot.canvas.width===W&&plot.canvas.height===H&&plot.w===w&&plot.h===h)return;
    plot.canvas.width=W;plot.canvas.height=H;plot.w=w;plot.h=h;plot.project=camera(plot.kind,w,h);
    plot.ctx.setTransform(W/w,0,0,H/h,0,0);background(plot,w,h);
  }
  function drawPlot(plot,world) {
    const {ctx:c,project,kind,w,h}=plot;
    if(!c||!project)return;
    c.drawImage(plot.back,0,0,w,h);
    const [x,y]=world,p=project(world);
    if(kind==='map'){
      circle(c,p,10,'#3e8a801b','#5e9991');
      for(let i=0;i<19;i++){
        const a=i*2.39996,r=.08+.24*(i%7)/6;
        circle(c,project([x+r*Math.sin(a),y+r*Math.cos(a),0]),1.25,AtlasPointColor((i%11)/10));
      }
      circle(c,p,3.4,'#2e796c');
      c.fillStyle='#275e56';c.font='600 12px Consolas,monospace';c.fillText('A',p.x+13,p.y+3);
    }else{
      const head=project([x,y,1.88]),height=p.y-head.y,half=height*.26;
      c.beginPath();c.ellipse(p.x,p.y,half*.82,Math.max(2,height*.048),0,0,Math.PI*2);c.fillStyle='#526d7433';c.fill();
      AtlasModels.render(c,project,[{kind:'worker',position:world,heading:2.20}]);
      const left=p.x-half,top=head.y-3;
      c.strokeStyle='#276d63';c.lineWidth=1.5;c.strokeRect(left,top,half*2,height+6);
      c.fillStyle='#286c63';c.fillRect(left,top-16,20,16);c.fillStyle='#fff';c.font='600 11px Consolas,monospace';c.fillText('A',left+6,top-4);
    }
  }
  function render() {
    if(study.hidden)return;
    const point=position(frame);
    const side=frame===last/2?'正前方':point[1]>0?'左前方':'右前方';
    el('bearing').textContent=side;
    for(const plot of plots){
      const desc=(plot.kind==='map'?'车体俯视':'前向相机投影')+'，第 '+(frame+1)+' 帧，人员预设在车体'+side+'。';
      plot.canvas.setAttribute('aria-label',desc);
      if(plot.alternative)plot.alternative.textContent=desc;
      fit(plot);drawPlot(plot,point);
    }
  }
  const number = frame => String(frame+1).padStart(3,'0');
  function update() {
    slider.value=frame;
    const time=(frame/fps).toFixed(2)+' s';
    el('time').value=time;el('counter').textContent='第 '+number(frame)+' / '+number(last)+' 帧';
    slider.setAttribute('aria-valuetext','第 '+(frame+1)+' 帧，'+time);
    play.textContent=playing?'暂停':frame===last?'重播':'播放';
    el('prev').disabled=frame===0;el('next').disabled=frame===last;
    const marked=marks.has(frame);
    mark.textContent=marked?'移除标记':'标记此帧';mark.setAttribute('aria-pressed',String(marked));
    choices.value=marked?String(frame):'';
    render();
  }
  function pause() {
    if(!playing)return;
    playing=false;cancelAnimationFrame(animation);animation=0;update();
  }
  function seek(index) {
    pause();frame=Math.max(0,Math.min(last,index));update();
  }
  function tick(now) {
    if(!playing)return;
    const next=Math.max(frame,Math.min(last,Math.floor((now-clock)*fps/1000)));
    if(next!==frame){frame=next;update();}
    if(frame===last)pause();
    else animation=requestAnimationFrame(tick);
  }
  play.addEventListener('click',()=>{
    if(playing){pause();return;}
    if(frame===last)frame=0;
    clock=performance.now()-frame*1000/fps;playing=true;update();animation=requestAnimationFrame(tick);
  });
  el('prev').addEventListener('click',()=>seek(frame-1));
  el('next').addEventListener('click',()=>seek(frame+1));
  slider.addEventListener('input',()=>seek(slider.valueAsNumber));
  mark.addEventListener('click',()=>{
    pause();
    if(marks.has(frame))marks.delete(frame);else marks.add(frame);
    const prompt=new Option(marks.size?'跳到标记（'+marks.size+'）':'暂无标记','');
    choices.replaceChildren(prompt,...[...marks].sort((a,b)=>a-b).map(i=>new Option('第 '+number(i)+' 帧 · '+(i/fps).toFixed(2)+' s',String(i))));
    choices.disabled=!marks.size;
    el('message').textContent='第 '+number(frame)+' 帧'+(marks.has(frame)?'已标记':'的标记已移除')+'。';
    update();
  });
  choices.addEventListener('change',()=>{if(choices.value!=='')seek(Number(choices.value));});
  for(const plot of plots){
    if(!plot.ctx){
      plot.alternative=document.createElement('p');plot.alternative.className='replay-alternative';
      plot.canvas.hidden=true;plot.canvas.after(plot.alternative);
    }
  }
  const resize=new ResizeObserver(render);for(const plot of plots)resize.observe(plot.canvas);
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)pause();}).observe(study);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  document.addEventListener('atlas:motion',e=>{if(!e.detail.enabled)pause();});
  document.addEventListener('atlas:view',e=>{if(e.detail==='review')update();else pause();});
})();
