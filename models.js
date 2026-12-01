/* Shared illustrative meshes. Dimensions describe the display model, not a CAD measurement. */
(() => {
  'use strict';
  const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const mul=(a,s)=>a.map(v=>v*s), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit=a=>mul(a,1/(Math.hypot(...a)||1));
  const light=unit([-.4,-.6,1]);
  function face(mesh,pts,color,emissive=false){
    const n=unit(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])));
    const luminance=emissive?1:.61+.39*Math.max(0,n.reduce((sum,v,i)=>sum+v*light[i],0));
    const rgb=color.match(/\w\w/g).map(c=>Math.round(parseInt(c,16)*luminance));
    mesh.push({pts,color:`rgb(${rgb.join(',')})`,edge:emissive?'#d2fff222':'#a7d1d01b'});
  }
  function box(mesh,x,y,z,l,w,h,color){
    const p=[[x,y,z],[x+l,y,z],[x+l,y+w,z],[x,y+w,z],[x,y,z+h],[x+l,y,z+h],[x+l,y+w,z+h],[x,y+w,z+h]];
    [[0,3,2,1],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]].forEach(ids=>face(mesh,ids.map(i=>p[i]),color));
  }
  function tube(mesh,a,b,r,color,sides=12,rEnd=r){
    const axis=unit(sub(b,a)),u=unit(cross(axis,Math.abs(axis[2])>.9?[1,0,0]:[0,0,1])),v=cross(axis,u);
    const ring=(p,radius)=>Array.from({length:sides},(_,i)=>add(p,add(mul(u,Math.cos(i/sides*2*Math.PI)*radius),mul(v,Math.sin(i/sides*2*Math.PI)*radius))));
    const p=ring(a,r),q=ring(b,rEnd);face(mesh,[...p].reverse(),color);face(mesh,q,color);
    for(let i=0;i<sides;i++){const j=(i+1)%sides;face(mesh,[p[i],p[j],q[j],q[i]],color);}
  }
  // Extrude an X/Z section between two sides of the chassis.
  function sidePlate(mesh,outline,left,right,color,edgeColor=color){
    const low=outline.map(([x,z])=>[x,left,z]),high=outline.map(([x,z])=>[x,right,z]);
    face(mesh,low,color);face(mesh,[...high].reverse(),color);
    for(let i=0;i<low.length;i++){
      const j=(i+1)%low.length;
      face(mesh,[low[i],high[i],high[j],low[j]],edgeColor);
    }
  }
  function ellipsoid(mesh,c,r,color,rows=6,sides=12){
    const at=(i,j)=>[c[0]+r[0]*Math.cos(i/rows*Math.PI-Math.PI/2)*Math.cos(j/sides*2*Math.PI),c[1]+r[1]*Math.cos(i/rows*Math.PI-Math.PI/2)*Math.sin(j/sides*2*Math.PI),c[2]+r[2]*Math.sin(i/rows*Math.PI-Math.PI/2)];
    for(let i=0;i<rows;i++)for(let j=0;j<sides;j++)face(mesh,[at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j)],color);
  }
  function wheel(mesh,x,y){
    tube(mesh,[x,y-.21,.59],[x,y+.21,.59],.565,'#2c3b43',24);
    for(let i=0;i<20;i++){
      const a=i/20*Math.PI*2,b=a+.16;
      const p=(angle,side,r)=>[x+Math.cos(angle)*r,y+side,.59+Math.sin(angle)*r];
      for(const side of [-1,1]){
        face(mesh,[p(a,side*.226,.563),p(b,side*.226,.563),p(b+.13,0,.585),p(a+.13,0,.585)],i%2?'#435158':'#3a484f');
      }
    }
    const side=Math.sign(y);
    tube(mesh,[x,y+side*.212,.59],[x,y+side*.23,.59],.438,'#394a50',24,.411);
    tube(mesh,[x,y+side*.23,.59],[x,y+side*.25,.59],.318,'#acbdbb',20);
    tube(mesh,[x,y+side*.25,.59],[x,y+side*.276,.59],.258,'#607d83',16);
    tube(mesh,[x,y+side*.278,.59],[x,y+side*.3,.59],.107,'#b2b9a6',12);
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2;tube(mesh,[x+Math.cos(a)*.193,y+side*.276,.59+Math.sin(a)*.193],[x+Math.cos(a)*.193,y+side*.288,.59+Math.sin(a)*.193],.034,'#cbd1cb',6);}
  }
  function loader(){
    const m=[],body='#83a9ad',steel='#537b86',dark='#294651',gold='#d5b76d';
    sidePlate(m,[[-2.08,.64],[-1.89,.48],[-.3,.48],[-.13,.62],[-.18,1.04],[-1.94,1.09],[-2.08,.96]],-.8,.8,body);
    sidePlate(m,[[.31,.57],[.5,.46],[1.47,.46],[1.65,.62],[1.57,.96],[.73,1.04],[.34,.85]],-.68,.68,body);
    // The drawbar, kingpin and fork leave daylight between the front and rear frames.
    box(m,-.23,-.32,.62,.7,.64,.13,steel);box(m,-.23,-.32,.86,.67,.64,.115,steel);
    tube(m,[.065,0,.54],[.065,0,1.0],.143,'#657d81',14);tube(m,[.065,0,.988],[.065,0,1.04],.165,'#b9ad82',14);
    for(const sign of [-1,1])tube(m,[-.28,sign*.62,.73],[.47,sign*.49,.72],.043,'#879d9e',8);
    sidePlate(m,[[-2.16,.58],[-2.04,.49],[-1.88,.5],[-1.89,.83],[-2.15,.80]],-.84,.84,dark);
    sidePlate(m,[[-1.98,1.04],[-.91,1.04],[-.93,1.38],[-1.07,1.48],[-1.87,1.48],[-1.98,1.34]],-.69,.69,body);
    box(m,-1.86,-.51,1.481,.78,1.02,.013,'#486069');
    for(let i=0;i<7;i++)box(m,-1.84+i*.109,-.52,1.496,.047,1.04,.019,'#a3bab9');
    for(const side of [-1,1]){
      const y=side<0?-.702:.693;
      box(m,-1.85,y,1.13,.7,.012,.17,'#405862');
      for(let i=0;i<5;i++)box(m,-1.79+i*.131,y-.008,1.145,.042,.03,.146,'#acc0bc');
    }
    box(m,-.87,-.65,1.04,1.04,1.3,.09,steel);
    // Tapered glazed cabin with separate frame, roof, sill and entry step.
    sidePlate(m,[[-.79,1.13],[.11,1.13],[.15,1.28],[.027,1.72],[-.68,1.73],[-.77,1.58]],-.57,.57,'#334e59');
    face(m,[[.151,-.48,1.285],[.151,.48,1.285],[.042,.46,1.68],[.042,-.46,1.68]],'#93c4ca');
    face(m,[[-.791,.45,1.22],[-.791,-.45,1.22],[-.776,-.44,1.56],[-.776,.44,1.56]],'#75a5b0');
    for(const side of [-1,1]){
      const sy=side*.578;
      face(m,[[-.705,sy,1.28],[-.38,sy,1.28],[-.38,sy,1.675],[-.65,sy,1.675]],'#6b99a5');
      face(m,[[-.337,sy,1.28],[.059,sy,1.28],[-.03,sy,1.675],[-.337,sy,1.675]],'#8bb2ba');
      face(m,[[-.335,side*.58,1.63],[-.025,side*.58,1.59],[-.03,side*.58,1.674],[-.335,side*.58,1.674]],'#aac6ca');
      tube(m,[-.74,side*.59,1.11],[-.7,side*.59,1.78],.035,body,6);
      tube(m,[.06,side*.59,1.11],[.02,side*.59,1.78],.035,body,6);
      box(m,-.68,side<0?-.86:.64,.89,.59,.22,.075,steel);
      box(m,-.59,side<0?-.90:.74,.72,.42,.16,.05,dark);
      tube(m,[-.52,side*.63,1.22],[-.37,side*.63,1.22],.024,'#d0dcd5',6);
      tube(m,[-.68,side*.67,1.0],[-.68,side*.67,1.36],.022,'#c3aa67',8);
      tube(m,[-.68,side*.67,1.36],[-.68,side*.58,1.36],.022,'#c3aa67',8);
      tube(m,[.03,side*.56,1.53],[.19,side*.87,1.56],.018,steel,6);box(m,.12,side<0?-.96:.85,1.49,.12,.11,.2,dark);
    }
    sidePlate(m,[[-.88,1.75],[.24,1.75],[.27,1.8],[.18,1.87],[-.81,1.87],[-.89,1.82]],-.69,.69,'#8caaab','#b7cbca');
    // Both boom plates rotate around the chassis pins. The bucket has its own hinge.
    const armStart=m.length;
    for(const y of [-.59,.59]){
      sidePlate(m,[[.67,.91],[.77,.79],[1.54,.74],[2.18,.34],[2.33,.41],[2.30,.55],[1.63,.99],[.85,1.07]],y-.078,y+.078,'#708f94',steel);
      for(const [px,pz] of [[.78,.94],[1.63,.87],[2.23,.46]]){
        tube(m,[px,y-.111,pz],[px,y+.111,pz],.099,'#314852',12);
        tube(m,[px,y-.121,pz],[px,y+.121,pz],.063,'#c1b590',10);
      }
    }
    tube(m,[1.61,-.56,.82],[1.61,.56,.82],.072,steel,8);
    tube(m,[1.18,-.55,1.01],[1.18,.55,1.01],.085,steel,10);
    for(const y of [-.135,.135])sidePlate(m,[[1.06,.98],[1.27,.98],[1.25,1.14],[1.12,1.17]],y-.032,y+.032,steel);
    m.slice(armStart).forEach(f=>f.part='arm');
    for(const y of [-.72,.72]){
      const housing=m.length;
      tube(m,[.55,y,.68],[1.19,y,.793],.073,'#c29f57',12);
      tube(m,[1.14,y,.784],[1.22,y,.798],.084,dark,10);
      m.slice(housing).forEach(f=>f.part='cylinder');
      const rod=m.length;
      tube(m,[.99,y,.757],[1.63,y,.87],.041,'#dbe5e3',10);
      m.slice(rod).forEach(f=>f.part='rod');
    }
    // Central tilt ram follows the boom at one eye and the bucket back at the other.
    const tiltBarrel=m.length;
    tube(m,[1.18,0,1.10],[1.89,0,.875],.081,'#bf9e60',12);
    tube(m,[1.84,0,.891],[1.91,0,.869],.09,dark,10);
    m.slice(tiltBarrel).forEach(f=>f.part='tiltBarrel');
    const tiltRod=m.length;
    tube(m,[1.40,0,1.030],[2.19,0,.78],.046,'#d5dfdd',10);
    m.slice(tiltRod).forEach(f=>f.part='tiltRod');
    const bucketStart=m.length;
    const cheek=[[2.15,.29],[2.39,.13],[3.40,.061],[3.44,.147],[3.01,.34],[2.48,.82],[2.27,.95],[2.12,.86]];
    for(const y of [-1.095,1.095])sidePlate(m,cheek,y-.04,y+.04,gold,'#cfb77c');
    const shell=[[2.16,.88],[2.17,.61],[2.24,.40],[2.38,.27],[2.56,.19],[3.31,.115]];
    const bands=['#ac8f55','#b5985b','#c8aa69','#d0b778','#cfb987'];
    for(let i=0;i<shell.length-1;i++){
      const [x,z]=shell[i],[nx,nz]=shell[i+1];
      face(m,[[x,-1.07,z],[nx,-1.07,nz],[nx,1.07,nz],[x,1.07,z]],bands[i]);
    }
    tube(m,[2.16,-1.1,.875],[2.16,1.1,.875],.04,'#c6ad76',8);
    for(const y of [-.115,.115])sidePlate(m,[[2.10,.66],[2.27,.61],[2.29,.82],[2.15,.86]],y-.028,y+.028,'#ae935f');
    tube(m,[2.19,-.16,.78],[2.19,.16,.78],.055,'#45595e',10);
    sidePlate(m,[[3.21,.066],[3.44,.061],[3.45,.099],[3.29,.157]],-1.14,1.14,'#a7afab','#d8c9a2');
    for(const y of [-.92,-.46,0,.46,.92]){
      sidePlate(m,[[3.29,.073],[3.61,.043],[3.62,.075],[3.45,.144],[3.29,.139]],y-.079,y+.079,'#88969a','#b9c1bc');
    }
    m.slice(bucketStart).forEach(f=>f.part='bucket');
    for(const x of [-1.36,1.08])for(const y of [-.94,.94]){const start=m.length;wheel(m,x,y);m.slice(start).forEach(f=>{f.part='wheel';f.pivot=[x,y,.59];});}
    for(const x of [-1.36,1.08])for(const side of [-1,1]){
      const a=side<0?-1.19:.726,b=side<0?-.726:1.19;
      sidePlate(m,[[x-.65,1.05],[x-.36,1.20],[x+.36,1.20],[x+.64,1.05],[x+.64,1.15],[x+.37,1.305],[x-.38,1.305],[x-.65,1.15]],a,b,steel,'#839da0');
      box(m,x-.19,side<0?-.91:.62,.89,.38,.29,.32,dark);
      for(const start of [-.25,.01])face(m,[[x+start,side*1.192,1.222],[x+start+.16,side*1.192,1.222],[x+start+.21,side*1.192,1.278],[x+start+.05,side*1.192,1.278]],'#cfb77b');
    }
    for(const y of [-.57,.57]){
      box(m,1.63,y-.1,.77,.03,.2,.13,dark);face(m,[[1.666,y-.08,.79],[1.666,y+.08,.79],[1.666,y+.08,.88],[1.666,y-.08,.88]],'#d3fff1',true);
      box(m,-2.166,y-.08,.84,.02,.16,.1,'#dc846d');
    }
    tube(m,[-1.16,.43,1.4],[-1.16,.43,1.93],.045,dark,8);tube(m,[-1.16,.43,1.93],[-1.31,.43,1.93],.046,dark,8);
    // LiDAR, camera pod and beacon remain geometrical design cues.
    tube(m,[-.36,0,1.87],[-.36,0,1.98],.16,dark,16);tube(m,[-.36,0,1.98],[-.36,0,2.06],.18,'#69e2cf',16);tube(m,[-.36,0,2.06],[-.36,0,2.1],.17,'#d3e4dd',16);
    box(m,.27,-.12,1.42,.12,.24,.18,dark);tube(m,[.39,0,1.51],[.42,0,1.51],.065,'#7be5dd',12);
    tube(m,[-.72,.48,1.88],[-.72,.48,2.04],.065,'#edbf66',10);
    return m;
  }
  function worker(){
    const m=[],navy='#3d6478',vest='#d3b96a',skin='#bcaa91',boot='#263f4c',stripe='#dbe8c7';
    // Slightly offset stance, articulated limbs and dimensional protective clothing.
    box(m,-.11,-.21,.04,.38,.18,.15,boot);box(m,-.13,.05,.04,.36,.18,.15,boot);
    tube(m,[0,-.13,.2],[-.035,-.14,.59],.09,navy,8);tube(m,[-.035,-.14,.59],[0,-.13,.94],.104,navy,8);
    tube(m,[-.02,.14,.2],[.07,.14,.57],.09,navy,8);tube(m,[.07,.14,.57],[0,.13,.94],.104,navy,8);
    box(m,-.13,-.23,.86,.29,.46,.17,navy);
    const bottom=[[-.14,-.21,1],[.15,-.21,1],[.15,.21,1],[-.14,.21,1]],top=[[-.13,-.25,1.4],[.17,-.25,1.4],[.17,.25,1.4],[-.13,.25,1.4]];
    for(let i=0;i<4;i++){const j=(i+1)%4;face(m,[bottom[i],bottom[j],top[j],top[i]],vest);}face(m,top,vest);
    box(m,-.146,-.225,1.08,.305,.45,.045,stripe);
    for(const y of [-.15,.12])box(m,.17,y,1.16,.012,.035,.23,stripe);
    for(const s of [-1,1]){
      const shoulder=[0,s*.28,1.36],elbow=[.035,s*.35,1.1],wrist=[.12,s*.35,.91];
      ellipsoid(m,shoulder,[.11,.105,.12],navy,4,8);tube(m,shoulder,elbow,.078,navy,8);tube(m,elbow,wrist,.067,navy,8);ellipsoid(m,wrist,[.074,.068,.084],skin,4,8);
    }
    tube(m,[0,0,1.39],[0,0,1.52],.066,skin,8);ellipsoid(m,[.015,0,1.61],[.116,.13,.15],skin,6,12);
    ellipsoid(m,[0,0,1.74],[.145,.154,.115],'#e4c376',4,12);tube(m,[0,0,1.705],[0,0,1.735],.178,'#f0d395',16);
    box(m,.152,-.043,1.735,.035,.086,.05,'#c4f6e8');box(m,.124,-.09,1.61,.012,.18,.048,'#254753');
    return m;
  }
  const meshes={loader:loader(),worker:worker()};
  const mappingFinishes=new WeakMap();

  function turnXZ(p,x,z,c,s,dx=0,dz=0){
    return [x+(p[0]-x)*c-(p[2]-z)*s+dx,p[1],z+(p[0]-x)*s+(p[2]-z)*c+dz];
  }
  function actuator(base,eye,movingBase,movingEye){
    const angle=Math.atan2(movingEye[2]-movingBase[2],movingEye[0]-movingBase[0])-Math.atan2(eye[2]-base[2],eye[0]-base[0]);
    const c=Math.cos(angle),s=Math.sin(angle);
    return {
      barrel:p=>turnXZ(p,base[0],base[2],c,s,movingBase[0]-base[0],movingBase[2]-base[2]),
      rod:p=>turnXZ(p,eye[0],eye[2],c,s,movingEye[0]-eye[0],movingEye[2]-eye[2])
    };
  }
  function loaderPose(lift,tilt){
    const boomLength=Math.hypot(2.23-.78,.46-.94);
    const angle=Math.asin(Math.max(-1,Math.min(1,(.46+lift-.94)/boomLength)))-Math.atan2(.46-.94,2.23-.78);
    const c=Math.cos(angle),s=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt);
    const arm=p=>turnXZ(p,.78,.94,c,s);
    const hinge=arm([2.23,0,.46]);
    const bucket=p=>turnXZ(p,2.23,.46,ct,st,hinge[0]-2.23,hinge[2]-.46);
    const base=[.55,0,.68],eye=[1.63,0,.87],tiltBase=[1.18,0,1.10],tiltEye=[2.19,0,.78];
    const lower=actuator(base,eye,base,arm(eye)),upper=actuator(tiltBase,tiltEye,arm(tiltBase),bucket(tiltEye));
    return {arm,bucket,cylinder:lower.barrel,rod:lower.rod,tiltBarrel:upper.barrel,tiltRod:upper.rod};
  }

  // Sample the public display mesh, once. The same surface point keeps its height
  // colour when the observer changes view. No sensor records are used here.
  function mappingFinish(item){
    if(mappingFinishes.has(item))return mappingFinishes.get(item);
    const [r,g,b]=item.color.match(/\d+/g).map(Number);
    const luminance=(.21*r+.72*g+.07*b)/255;
    const tint=[156+90*luminance,181+66*luminance,203+48*luminance].map(Math.round);
    const finish={color:'rgb('+tint.join(',')+')',edge:'rgba(54,94,130,.47)',samples:[]};
    const a=item.pts[0];
    for(let i=1;i<item.pts.length-1;i++){
      const b=item.pts[i],c=item.pts[i+1];
      const area=Math.hypot(...cross(sub(b,a),sub(c,a)))/2;
      const count=Math.floor(area*32);
      const phase=Math.abs(a[0]*.37+b[1]*.29+c[2]*.61);
      for(let j=0;j<count;j++){
        const u=Math.sqrt((j+.5)/count),v=(j*.61803399+phase)%1;
        const wa=1-u,wb=u*(1-v),wc=u*v;
        const z=a[2]*wa+b[2]*wb+c[2]*wc;
        finish.samples.push({i,wa,wb,wc,color:AtlasPointColor(z/2.1)});
      }
    }
    mappingFinishes.set(item,finish);
    return finish;
  }
  function render(ctx,project,instances,appearance='solid'){
    const faces=[];
    for(const {kind,position=[0,0,0],scale=1,heading=0,wheelAngle=0,lift=0,bucketTilt=0} of instances){
      const c=Math.cos(heading),s=Math.sin(heading),cw=Math.cos(wheelAngle),sw=-Math.sin(wheelAngle);
      const pose=(lift||bucketTilt)?loaderPose(lift,bucketTilt):null;
      for(const item of meshes[kind]){
        const move=pose?.[item.part];
        const pts=item.pts.map(original=>{
          let p=move?move(original):original;
          if(item.part==='wheel'&&wheelAngle)p=turnXZ(p,item.pivot[0],item.pivot[2],cw,sw);
          return project([(p[0]*c-p[1]*s)*scale+position[0],(p[0]*s+p[1]*c)*scale+position[1],p[2]*scale+position[2]]);
        });
        const finish=appearance==='mapping'?mappingFinish(item):item;
        faces.push({pts,finish,depth:pts.reduce((sum,p)=>sum+p.depth,0)/pts.length});
      }
    }
    faces.sort((a,b)=>b.depth-a.depth);
    const pointSize=appearance==='mapping'?Math.min(2.1,Math.max(1.2,ctx.canvas.clientWidth/220)):0;
    for(const f of faces){
      ctx.beginPath();f.pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();
      ctx.fillStyle=f.finish.color;ctx.fill();ctx.strokeStyle=f.finish.edge;ctx.lineWidth=.45;ctx.stroke();
      if(!f.finish.samples)continue;
      const a=f.pts[0];
      for(const s of f.finish.samples){
        const b=f.pts[s.i],c=f.pts[s.i+1];
        const x=a.x*s.wa+b.x*s.wb+c.x*s.wc,y=a.y*s.wa+b.y*s.wb+c.y*s.wc;
        ctx.fillStyle=s.color;ctx.fillRect(x-pointSize/2,y-pointSize/2,pointSize,pointSize);
      }
    }
  }
  window.AtlasModels=Object.freeze({render,loaderPose});
})();
