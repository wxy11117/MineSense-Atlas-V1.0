/* Presents project progress and the ecosystem; never connects to or controls a vehicle. */
(() => {
  'use strict';
  const section=document.querySelector('#ecosystem');if(!section)return;
  const $=selector=>section.querySelector(selector);
  const tabs=[...section.querySelectorAll('[data-eco-node]')];
  const nodes={
    vehicle:{kicker:'VEHICLE / PHYSICAL FOUNDATION',title:'车端与执行系统',description:'以铲运车为物理载体，用车体坐标表达车身、铲斗与传感器的安装关系。树莓派已接入，下一步完善车体反馈与数字模型的对应关系。',status:'已有车体预设 · 状态映射待验证',input:'车体原点、结构尺寸、传感器安装位置。',output:'车速、转向角、工作装置和设备状态的映射规划。',dependency:'底盘协议、单位、采样频率及实车反馈需确认；展示站不下发控制指令。',focus:'对照铲斗、铰接点和车顶雷达在两侧模型中的位置。',domain:'physical',link:'查看车辆空间预设',href:'#workspace',demo:'vehicle'},
    sensing:{kicker:'SENSING / MULTISENSOR OBSERVATION',title:'感知与安装布局',description:'激光雷达提供空间回波，毫米波保留独立观测，相机记录画面。围绕安装方位、视场和遮挡组织传感器，让每种观测保持可识别的来源。',status:'已有点云与视频 · 联合标定待验证',input:'激光 XYZ 点云、毫米波回波、电脑内置或 USB 摄像头。',output:'空间观测、视频画面与后续算法使用的原始记录。',dependency:'核对外参和时间依据；二自由度云台、粉尘传感器仍为后续接入方向。',focus:'两侧标出同一车顶雷达的位置，安装外参仍需实测核对。',domain:'physical',link:'探索雷达与视觉架构',href:'#architecture'},
    edge:{kicker:'EDGE / DATA TRANSPORT',title:'边缘计算与通信',description:'树莓派已接入，成为连接车端与本机平台的边缘节点。电脑侧承担观察、推理与复核，后续围绕数据格式、时间对应和状态映射完善协同。',status:'树莓派已接入',input:'树莓派边缘节点；车端观测、反馈与心跳的字段需逐项核对。',output:'拟统一的消息字段：来源、时间戳、序号、坐标系、单位与质量标记。',dependency:'接入状态已更新；通信延迟、断连恢复、时间同步及车体反馈映射仍需实测验证。',focus:'树莓派已接入 · 继续完善车端数据与平台的状态映射。',domain:'both',link:'了解设备与标定模块',href:'#capabilities',module:'4'},
    intelligence:{kicker:'PERCEPTION / SPATIAL INTELLIGENCE',title:'空间感知与智能',description:'将 YOLO 人员候选与雷达观测放在同一研究路径中。先验证时间和坐标的对应，再开展三维定位、跨帧跟踪与移动建图研究。',status:'已有 YOLOv8m · 融合定位待验证',input:'点云、图像、内外参、同步依据与实验参数。',output:'当前支持候选查看与测距；后续研究人员位置、轨迹和巷道地图。',dependency:'候选框不是三维位置；SLAM、多人跟踪与动作识别需独立数据与验证。',focus:'先核对时间与坐标的对应关系，再评估定位和建图结果。',domain:'digital',link:'体验视觉候选查看',href:'#workspace',demo:'vision'},
    twin:{kicker:'TWIN / DIGITAL REPRESENTATION',title:'数字孪生与场景',description:'把车辆结构、矿道、人员与作业阶段组织成可观察的数字空间。当前用预设轨迹演示作业；后续以真实地图、定位与反馈驱动状态映射。',status:'已有循环演示 · 实测映射待接入',input:'当前为概念矿道、三维简模与预设作业周期。',output:'全景、跟车、俯视及作业阶段展示，支持扫描、路线、人员图层。',dependency:'真实地图配准、状态同步和映射误差需验证；演示不等于车辆动力学模型。',focus:'切换视角，可以对照同一车体在实体模型和数字场景中的几何轮廓。',domain:'digital',link:'进入地下作业孪生',href:'#twin-viewer'},
    validation:{kicker:'EVIDENCE / RESEARCH VALIDATION',title:'数据与实验验证',description:'把源帧、模型候选与人工判断分开留存，用回放追溯每一次观察。再结合环境条件与标定依据，为不同方案建立可比较的实验过程。',status:'已有回放复核 · 系统验证持续完善',input:'原始片段、候选输出、人工复核、标定与环境条件。',output:'来源清楚的复核记录，以及定位、同步、建图方案的验证路径。',dependency:'真值、评价指标和适用工况需明确；Mie 仿真条件不能替代粉尘实测。',focus:'依据源帧、标定和实验条件，复核数字映射与原始观测的对应关系。',domain:'both',link:'查看证据记录流程',href:'#evidence-journey'}
  };
  const refreshStudies=setupStudies();
  function select(key,focus=false){
    const data=nodes[key];if(!data)return;
    tabs.forEach(tab=>{const active=tab.dataset.ecoNode===key;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;if(active&&focus)tab.focus();});
    $('#eco-panel').setAttribute('aria-labelledby',`eco-tab-${key}`);
    const previous=section.dataset.selectedNode;
    section.dataset.selectedNode=key;
    $('#eco-status').dataset.stage=({vehicle:'demo',twin:'demo'})[key]||'ready';
    for(const field of ['kicker','title','description','status','input','output','dependency','focus'])$('#eco-'+field).textContent=data[field];
    $('#eco-focus-label').textContent=tabs.find(tab=>tab.dataset.ecoNode===key).querySelector('strong').textContent;
    section.querySelectorAll('[data-eco-domain]').forEach(domain=>domain.classList.toggle('dimmed',data.domain!=='both'&&domain.dataset.ecoDomain!==data.domain));
    const link=$('#eco-link');link.href=data.href;link.querySelector('span').textContent=data.link;
    link.dataset.demo=data.demo||'';link.dataset.module=data.module||'';
    if(key==='sensing'||previous==='sensing')refreshStudies();
  }
  tabs.forEach((tab,index)=>{
    tab.addEventListener('click',()=>select(tab.dataset.ecoNode));
    tab.addEventListener('keydown',event=>{
      let next=index;
      if(event.key==='ArrowRight')next=(index+1)%tabs.length;
      else if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;
      else if(event.key==='Home')next=0;
      else if(event.key==='End')next=tabs.length-1;
      else return;
      event.preventDefault();select(tabs[next].dataset.ecoNode,true);
    });
  });
  $('#eco-link').addEventListener('click',event=>{
    const {demo,module}=event.currentTarget.dataset;
    if(demo)document.querySelector(`[data-view="${demo}"]`)?.click();
    if(module){const button=document.querySelector(`#module-button-${module}`);if(button?.getAttribute('aria-expanded')==='false')button.click();}
  });
  select('vehicle');

  function setupStudies(){
    const map=$('#ecosystem-map');
    const plots=[...map.querySelectorAll('[data-eco-model]')].map(canvas=>({
      canvas, ctx:canvas.getContext('2d'), digital:canvas.dataset.ecoModel==='digital'
    }));
    const controls=map.querySelector('.eco-view-switch');
    const buttons=[...controls.querySelectorAll('button')];
    const liftControl=map.querySelector('#eco-lift');
    const liftSetting=map.querySelector('.eco-lift-setting');
    const presets={oblique:0,top:1,bucket:-1};
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    const motion=()=>!media.matches&&!document.documentElement.classList.contains('reduce-motion');
    let visible=false,frame=null,angle=0,target=0,from=0,started=null,lastPaint=0;

    // Both illustrations use one orthographic camera and the same model-space bounds.
    function camera(width,height,blend){
      const top=Math.max(0,blend),close=Math.max(0,-blend);
      const yaw=.58*(1-top)-.25*close,pitch=.42*(1-top)+Math.PI/2*top-.07*close;
      const co=Math.cos(yaw),si=Math.sin(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
      function view([x,y,z]){
        const near=x*si-y*co;
        return {x:x*co+y*si,y:near*sp-z*cp,depth:-(near*cp+z*sp)};
      }
      const corners=[];
      for(const x of [-2.22+2.76*close,3.7])for(const y of [-1.28,1.28])for(const z of [0,2.15])corners.push(view([x,y,z]));
      const xs=corners.map(p=>p.x),ys=corners.map(p=>p.y);
      const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
      const scale=Math.min(width*.94/(maxX-minX),height*.89/(maxY-minY));
      const cx=width/2-(minX+maxX)*scale/2,cy=height*(.44+.06*top)-(minY+maxY)*scale/2;
      return world=>{const p=view(world);return {x:cx+p.x*scale,y:cy+p.y*scale,depth:p.depth};};
    }
    function ground(ctx,project,digital){
      function line(a,b){
        const p=project(a),q=project(b);
        ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
      }
      ctx.lineWidth=.65;ctx.strokeStyle=digital?'#819db542':'#7d9b9335';
      for(let x=-3;x<=4;x++)line([x,-1.75,0],[x,1.75,0]);
      for(let y=-1.5;y<=1.5;y+=.75)line([-2.9,y,0],[4.05,y,0]);
      const center=project([.35,0,.015]),end=project([3.83,0,.015]),side=project([.35,1.58,.015]);
      ctx.save();
      ctx.transform(end.x-center.x,end.y-center.y,side.x-center.x,side.y-center.y,center.x,center.y);
      const shade=ctx.createRadialGradient(0,0,.08,0,0,1);
      shade.addColorStop(0,digital?'#54728c38':'#263d4654');shade.addColorStop(.63,digital?'#6c8ba826':'#40565034');shade.addColorStop(1,'#63858600');
      ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore();
    }
    function sensorLabel(ctx,project,width,digital){
      const roof=project([-.36,0,2.12]);
      const label=digital?'雷达映射位置':'车顶激光雷达';
      ctx.font='600 11px "Segoe UI","Microsoft YaHei",sans-serif';
      const tw=ctx.measureText(label).width;
      const x=Math.min(width-tw-11,roof.x+Math.max(16,width*.08)),y=Math.max(15,roof.y-20);
      ctx.lineWidth=1;ctx.strokeStyle=digital?'#4774a2':'#3f8377';
      ctx.beginPath();ctx.moveTo(roof.x,roof.y);ctx.lineTo(x-6,y+2);ctx.lineTo(x+1,y+2);ctx.stroke();
      ctx.beginPath();ctx.arc(roof.x,roof.y,3,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();ctx.stroke();
      ctx.fillStyle='#f8fbfbea';ctx.fillRect(x+2,y-10,tw+6,16);
      ctx.fillStyle=digital?'#345d85':'#2c695a';ctx.fillText(label,x+4,y+2);
    }
    function draw(plot){
      const {canvas,ctx,digital}=plot;
      const {width,height}=canvas.getBoundingClientRect();
      if(!width||!height)return;
      const dpr=Math.min(devicePixelRatio||1,2);
      const w=Math.round(width*dpr),h=Math.round(height*dpr);
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      ctx.setTransform(w/width,0,0,h/height,0,0);
      ctx.clearRect(0,0,width,height);
      const project=camera(width,height,angle);
      ground(ctx,project,digital);
      const travel=Math.max(0,-angle)*liftControl.valueAsNumber/100;
      AtlasModels.render(ctx,project,[{kind:'loader',lift:1.12*travel,bucketTilt:.2*travel}],digital?'mapping':'solid');
      if(section.dataset.selectedNode==='sensing'&&angle>=0)sensorLabel(ctx,project,width,digital);
      canvas.parentElement.classList.add('is-drawn');
    }
    function schedule(){
      if(frame===null&&visible&&!document.hidden)frame=requestAnimationFrame(paint);
    }
    function paint(now){
      frame=null;
      if(!visible||document.hidden)return;
      if(started!==null){
        const t=Math.max(0,Math.min(1,(now-started)/340));
        if(t<1&&now-lastPaint<32){schedule();return;}
        angle=from+(target-from)*(t*t*(3-2*t));
        if(t===1)started=null;
      }
      lastPaint=now;plots.forEach(draw);
      if(started!==null)schedule();
    }
    function settle(){
      if(frame!==null)cancelAnimationFrame(frame);
      frame=null;started=null;angle=target;
      schedule();
    }
    if(plots.some(plot=>!plot.ctx)||!window.AtlasModels||!window.AtlasPointColor)return ()=>{};
    controls.hidden=false;
    for(const button of buttons)button.addEventListener('click',()=>{
      const key=button.dataset.ecoView;
      if(target===presets[key])return;
      target=presets[key];from=angle;
      liftSetting.hidden=key!=='bucket';
      for(const other of buttons)other.setAttribute('aria-pressed',String(other===button));
      for(const plot of plots)plot.canvas.setAttribute('aria-label',
        (plot.digital?'铲运车数字轮廓与按高度着色的表面采样点，':'铲运车与车顶雷达结构示意，')+button.textContent.trim()+'。');
      if(visible&&motion())started=performance.now();
      else {started=null;angle=target;}
      schedule();
    });
    liftControl.addEventListener('input',()=>{
      map.querySelector('#eco-lift-value').value=liftControl.value+'%';
      liftControl.setAttribute('aria-valuetext',liftControl.value+'% 示意行程');
      schedule();
    });
    if(new URLSearchParams(location.search).get('detail')==='bucket')controls.querySelector('[data-eco-view="bucket"]').click();
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;section.classList.toggle('eco-visible',visible);settle();
    }).observe(map);
    const resize=new ResizeObserver(schedule);
    plots.forEach(plot=>resize.observe(plot.canvas));
    document.addEventListener('visibilitychange',settle);
    document.addEventListener('atlas:motion',settle);
    media.addEventListener('change',settle);
    return schedule;
  }
})();
