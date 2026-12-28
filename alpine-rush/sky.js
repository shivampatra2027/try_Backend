// Skyfall Ridge. A continuous 61-second tracking shot, measured in trail metres.
export function skyfall({T,scene,camera,renderer,lead,mesh,ball,box,pipe,road,slope}){
  const {sin,cos,PI}=Math
  let seed=813
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const jumps=[114,292,442,600,816]
  const hill=d=>-d*.16+2.7*cos(d/18)+.65*sin(d/6)+1.1*cos(d/32)
  // Grade the takeoffs into the trail so wheels leave the lip along its tangent.
  function height(d){
    for(const edge of jumps){
      const u=d-edge
      if(u>=-5&&u<0)return hill(d)+.92*((5+u)/5)**2
      if(u>=0&&u<6)return hill(d)+.92*(1-u/6)**2
    }
    return hill(d)
  }
  const bridge=d=>d>=320&&d<388||d>=711&&d<754
  const end=915
  scene.background=new T.Color(0x75b8e9)
  scene.fog=new T.FogExp2(0xbad8ed,.006)
  scene.add(new T.HemisphereLight(0xfff8ee,0x88776b,1.08))
  const light=new T.DirectionalLight(0xffedce,2.9)
  light.position.set(-35,48,19)
  scene.add(light,camera)
  // A moving near-field shadow map keeps thin bicycle parts legible.
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  light.castShadow=true
  scene.add(light.target)
  Object.assign(light.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:.5,far:95})
  light.shadow.mapSize.set(1024,1024)
  light.shadow.normalBias=.022
  light.shadow.bias=-.00022
  lead.g.traverse(o=>{if(o.isMesh)o.castShadow=true})
  lead.g.children[0].visible=false
  camera.far=385
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.35))
  const stone=new T.DodecahedronGeometry(1,0), pine=new T.ConeGeometry(1,1,9)
  const groups=new Map(),temp=new T.Object3D()
  function place(geo,color,x,y,z,w,h,l,roll=0,yaw=0,pitch=0){
    const key=geo.id+"/"+Math.floor(-z/64)
    if(!groups.has(key))groups.set(key,{geo,items:[]})
    temp.position.set(x,y,z);temp.scale.set(w,h,l);temp.rotation.set(pitch,yaw,roll,"YXZ")
    temp.updateMatrix()
    groups.get(key).items.push([temp.matrix.clone(),new T.Color(color)])
  }
  function pattern(bg,paint){
    const c=document.createElement('canvas');c.width=c.height=256
    const ctx=c.getContext('2d')
    ctx.fillStyle=bg;ctx.fillRect(0,0,256,256);paint(ctx)
    const map=new T.CanvasTexture(c)
    map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    return map
  }
  const sky=pattern('#78b9f0',ctx=>{
    const grad=ctx.createLinearGradient(0,0,0,256)
    grad.addColorStop(0,'#14528a');grad.addColorStop(.53,'#68b3ef');grad.addColorStop(.85,'#f6e6cf');grad.addColorStop(1,'#aab8bf')
    ctx.fillStyle=grad;ctx.fillRect(0,0,256,256)
    for(let i=0;i<45;i++){
      const x=random()*256,y=85+random()*100
      for(let j=0;j<32;j++){
        ctx.fillStyle='rgba(255,250,237,.055)'
        ctx.beginPath();ctx.ellipse(x+random()*36,y+random()*6,random()*14,random()*5,0,0,PI*2);ctx.fill()
      }
    }
  })
  sky.wrapT=T.ClampToEdgeWrapping
  scene.background=sky
  const facade=new T.BoxGeometry()
  const windows=pattern('#ddd6c9',ctx=>{
    for(let i=0;i<6;i++)for(let j=0;j<10;j++){
      ctx.fillStyle=random()<.13?'#ffdfa2':'#486074'
      ctx.fillRect(i*43+7,j*26+4,26,15)
      ctx.fillStyle='#97abc0';ctx.fillRect(i*43+7,j*26+4,26,3)
    }
  })
  // Orbital districts spiral around the descent.
  for(let k=0;k<12;k++){
    const d=58+k*92,r=55+random()*30
    for(let i=0;i<64;i++){
      const a=i*PI/32+k*.34,x=sin(a),y=-cos(a),z=-d+39*x+18*y*sin(k)
      place(box,0x485360,x*r,height(d)+y*r,z,r*.105,2.8,16,a)
      for(let b=-1;b<=1;b++){
        const h=4+random()**2*21,R=r-h/2-1
        place(facade,[0xb5c5cf,0xe9a685,0xb5a297,0xe1d5bf,0x95bbbd][Math.floor(random()*5)],
          x*R,height(d)+y*R,z+b*5,3.7,h,4.5,a)
      }
    }
  }
  for(let d=0;d<1300;d+=6){
    for(const s of [-1,1]){
      const x=s*(22+random()*104),h=12+random()*54
      place(facade,0x9aadb9,x,height(d)-84+h/2,-d,9,h,8)
      if(d%30===0)place(stone,0x567285,x*2+s*90,height(d)-68,-d,65,52+random()*48,58,.25)
    }
  }
  const ground=[],soil=[],uv=[],pathUV=[]
  function strip(list,tex,d,a,b,c,e,ya,yb,yc,ye){
    list.push(a,ya,-d,b,yb,-d,c,yc,-d-1,c,yc,-d-1,b,yb,-d,e,ye,-d-1)
    const u=(b-a)/4,v=d/4
    tex.push(0,v,u,v,0,v+.25,0,v+.25,u,v,u,v+.25)
  }
  for(let d=-8;d<1080;d++){
    const x=road(d),y=height(d),n=road(d+1),v=height(d+1)
    if(bridge(d)){
      for(let j=0;j<4;j++){
        const t=d+j/4
        place(box,j%2?0x9a5d34:0xb97848,road(t),height(t)-.09,-t,5,.17,.237)
      }
      for(const s of [-1,1]){
        if(d%2===0)place(box,0x583c32,x+s*2.36,y+.46,-d,.13,1.3,.13)
        place(box,0xf1a43f,(x+n)/2+s*2.36,(y+v)/2+.93,-d-.5,.1,.16,1.06*Math.hypot(1,n-x,v-y),0,-Math.atan(n-x),Math.atan2(v-y,Math.hypot(1,n-x)))
      }
      continue
    }
    const w=4.8+1.2*sin(d/9),nw=4.8+1.2*sin((d+1)/9)
    strip(ground,uv,d,x-w,x+w,n-nw,n+nw,y,y,v,v)
    const a=.75+.09*sin(d*.75)+.035*sin(d*2),b=.75+.09*sin((d+1)*.75)+.035*sin((d+1)*2)
    strip(soil,pathUV,d,x-a,x+a,n-b,n+b,y+.025,y+.025,v+.025,v+.025)
    for(const s of [-1,1]){
      const edge=x+w*s
      if(d%2===0)place(stone,0x847965,edge-s*1.8,y-5.6,-d,2.8,5.65,3,0,random())
      if(random()<.14){
        const h=2+random()*5
        place(pipe,0x69422a,edge,y+h*.25,-d,.14,h*.55,.14)
        for(let i=0;i<16;i++){
          const u=random(),a=i*2.4,b=h*(.23-.13*u)
          place(stone,[0x163921,0x305b25,0x54812c,0x85a83d][Math.floor(u*4)],
            edge+b*cos(a)*.78,y+h*(.29+.56*u),-d+b*sin(a),b,b*1.2,b,.4*a,a)
        }
      }else if(random()<.3)place(stone,0xb4a38a,edge-s*.65,y,-d,1,random()*1.7,1.1,random())
      for(let j=0;j<11;j++){
        const pz=-d-random(),px=road(-pz)+s*(.79+random()*2.85)
        place(pine,j%2?0x93ac41:0x426024,px,height(-pz)+.06,pz,.023,.12+random()*.15,.015,random()-.5)
        if(j===0)place(stone,d%3?0xffe18c:0xfffada,px,height(-pz)+.15,pz,.047,.026,.045)
      }
    }
  }
  function terrain(coords,tex,base){
    const map=pattern(base,c=>{
      for(let i=0;i<25000;i++){
        c.fillStyle=random()<.5?'#251e0e36':'#fff7b32e'
        c.fillRect(random()*256,random()*256,random()*3,random()*4)
      }
    })
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));geo.computeVertexNormals()
    const stripMesh=new T.Mesh(geo,new T.MeshLambertMaterial({map}))
    stripMesh.receiveShadow=true
    scene.add(stripMesh)
  }
  terrain(ground,uv,'#638039');terrain(soil,pathUV,'#b88e66')
  for(const s of [-1,1])place(box,0xff5a1a,road(end)+s*2.5,height(end)+2,-end,.32,4,.32)
  for(let i=0;i<16;i++)place(box,i%2?0xffffff:0x172033,road(end)+(i-7.5)*.33,height(end)+4,-end,.33,.5,.4)
  const chunks=[]
  for(const {geo,items} of groups.values()){
    const batch=new T.InstancedMesh(geo,new T.MeshLambertMaterial({map:geo===facade?windows:null}),items.length)
    items.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,c)})
    batch.receiveShadow=geo!==facade
    batch.castShadow=geo===stone||geo===box
    scene.add(batch)
    chunks.push([batch,-items[0][0].elements[14],batch.castShadow])
  }
  const bars=new T.Group()
  camera.add(bars)
  const black=0x151c23
  mesh(bars,pipe,black,0,0,0,.016,.81,.016).rotation.z=PI/2
  mesh(bars,box,black,0,-.04,.03,.064,.08,.11)
  mesh(bars,box,0x9cc5d3,0,.008,.036,.045,.018,.065)
  mesh(bars,pipe,0xff581a,0,-.15,-.02,.035,.24,.035)
  for(const s of [-1,1]){
    mesh(bars,pipe,0x313538,s*.32,0,0,.026,.18,.026).rotation.z=PI/2
    mesh(bars,box,black,s*.265,.018,-.05,.15,.013,.023).rotation.y=s*.26
    mesh(bars,ball,0x1a212c,s*.332,.012,.01,.062,.045,.069)
    for(let j=0;j<4;j++)mesh(bars,ball,0x313943,s*(.289+j*.024),.025,-.024,.015,.027,.04)
    mesh(bars,pipe,black,s*.407,-.072,.115,.061,.27,.052).rotation.set(-.95,0,s*.53)
    mesh(bars,pipe,0xff6725,s*.38,-.04,.075,.063,.052,.062).rotation.set(-.95,0,s*.53)
    mesh(bars,box,0xff7026,s*.33,.05,.022,.055,.009,.029).rotation.x=.32
    for(let i=0;i<3;i++)mesh(bars,pipe,0xcfd4d9,s*(.204+i*.008),0,0,.019,.003,.019).rotation.z=PI/2
    const cable=new T.CatmullRomCurve3([new T.Vector3(s*.213,0,0),new T.Vector3(s*.14,-.03,-.16),new T.Vector3(0,-.16,-.07)])
    mesh(bars,new T.TubeGeometry(cable,14,.004,6,false),black,0,0,0)
  }
  const ui=document.createElement('div')
  ui.innerHTML=`<style>
  #ride{position:fixed;inset:0;padding:16px;background:linear-gradient(#07152baa,transparent 26%,transparent 75%,#07152b55);text-shadow:0 2px 6px #0009}
  #ride strong{font:italic 900 32px Arial}#ride button{border-radius:30px;width:auto;margin:0;padding:7px 12px;background:#101c29b0}
  #ride nav{float:right;display:flex;gap:6px}#ride input{appearance:none;height:3px;border:0;padding:0;margin:10px 0;background:linear-gradient(90deg,#ff8328 var(--done),#ffffff60 var(--done))}
  #ride input::-webkit-slider-thumb{appearance:none;background:white;width:10px;height:10px;border-radius:50%}
  #ride footer{display:flex;justify-content:space-between;font-size:13px}
  #cue{margin:8vh auto;width:fit-content;background:#ff8429;color:#171d21;text-shadow:none;border-radius:30px;padding:9px 18px}
  @media(min-aspect-ratio:1/1){#cue{position:absolute;bottom:24%;left:4%;margin:0;font-size:13px}}#cue:empty{display:none}
  </style><nav><button id="pause">Pause</button><button id="exit">Exit</button></nav>
  <strong id="speed"></strong> km/h<br><small>SKYFALL RIDGE</small>
  <input aria-label="Ride time" type="range" min="0" max="61" step=".01" value="0">
  <footer><span id="time"></span><span id="dist"></span></footer><div id="cue"></div>`
  ui.id='ride';document.body.append(ui)
  const seek=ui.querySelector('input'),get=id=>document.getElementById(id)
  let t=0,paused=false,last=performance.now()
  function toggle(){
    if(t>=61){t=0;paused=false}else paused=!paused
    get('pause').textContent=paused?'Play':'Pause'
  }
  get('pause').onclick=toggle
  get('exit').onclick=()=>location.href=location.pathname
  window.onkeydown=e=>{
    if(e.code==='Escape')get('exit').click()
    if(e.code==='Space'){e.preventDefault();toggle()}
  }
  seek.oninput=()=>{t=Number(seek.value);get('pause').textContent=paused?'Play':'Pause'}
  document.onvisibilitychange=()=>{last=performance.now()}
  // Sample the flight separately from the spring response after touchdown.
  function motion(d){
    for(const edge of jumps){
      const u=d-edge,q=u/16
      if(q>=0&&q<=1){
        const start=height(edge),finish=height(edge+16)
        const y=start+(finish-start)*q+5.8*q*(1-q)
        return {y,lift:y-height(d),load:-.35*sin(PI*q),whip:sin(PI*q)**2}
      }
      if(u>16&&u<26){
        const v=u-16
        return {y:height(d),lift:0,load:1.6*sin(v*1.17)*Math.exp(-v*.5),whip:0}
      }
    }
    return {y:height(d),lift:0,load:0,whip:0}
  }
  const line=d=>road(d)+.34*sin(d*.125)+.18*sin(.21*d)
  const heading=d=>Math.atan((line(d+1)-line(d-1))*.5)
  const turn=d=>Math.tanh(2.45*(heading(d+4)-heading(d-4)))
  const smoothY=d=>(motion(d-2).y+2*motion(d).y+motion(d+2).y)/4
  // A short-lived translucent trail of dust behind the rear tyre.
  const dust=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    new T.MeshBasicMaterial({color:0xe3c498,transparent:true,opacity:.105,depthWrite:false}),26)
  dust.frustumCulled=false
  scene.add(dust)
  // Reduce fill cost when the browser struggles with the course.
  let slowFrames=0
  let rendered=""
  function frame(now){
    if(!paused&&!document.hidden){
      const dt=Math.max(0,(now-last)/1000)
      slowFrames=dt>.04?slowFrames+1:Math.max(0,slowFrames-1)
      if(slowFrames===15&&renderer.getPixelRatio()>.8)renderer.setPixelRatio(.8)
      t=Math.min(61,t+Math.min(.125,dt))
    }
    last=now
    const stamp=[t,innerWidth,innerHeight].join("/")
    if(rendered===stamp){requestAnimationFrame(frame);return}
    rendered=stamp
    const d=15*t-6*sin(t*.5)+6*sin(30.5)*t/61
    const r=d+8.6+1.75*sin(t*.54)+.7*cos(t*1.24)
    const bike=motion(r),pov=motion(d),lean=turn(d+1),bank=-.61*turn(r)
    for(const [batch,z,casts] of chunks){
      batch.visible=z>d-75&&z<d+300
      batch.castShadow=casts&&Math.abs(z-d)<88
    }
    light.target.position.set(road(d+9),height(d+9),-d-9)
    light.position.copy(light.target.position).add(new T.Vector3(-22,26,-13))
    lead.pose({d:r,x:line(r)-road(r),bank,load:bike.load,crank:8.3*t+.55*sin(3*t)})
    lead.g.position.y=bike.y+(bridge(r)?0:.025)
    lead.g.rotation.order='YXZ'
    lead.g.rotation.y=-heading(r)+.24*bike.whip
    lead.g.rotation.x=Math.atan((motion(r+.54).y-motion(r-.54).y)/1.08)-.065*bike.load
    lead.g.rotation.z=bank+.22*bike.whip
    for(let i=0;i<dust.count;i++){
      const age=(t*2.9+i/26)%1,z=r-.6-age*2.35
      temp.position.set(line(z)+sin(i*34)*age*.39,height(z)+.085+age*.22,-z)
      temp.scale.setScalar(bridge(z)||motion(z).lift>.1?0:sin(age*PI)*.108)
      temp.updateMatrix();dust.setMatrixAt(i,temp.matrix)
    }
    dust.instanceMatrix.needsUpdate=true
    camera.aspect=innerWidth/innerHeight
    camera.fov=(camera.aspect<.8?78:66)-2*cos(t*.5)+pov.whip*2
    camera.updateProjectionMatrix()
    const bounce=.012*sin(d*.97)+.006*sin(2.2*d)-.093*pov.load
    camera.position.set(road(d)+.23*sin(.13*d)+lean*.34,smoothY(d)+1.69+bounce,-d)
    const focus=d+10
    camera.lookAt(.54*road(focus)+.46*(line(r)-.8*(r-focus)*slope(r)),
      .64*hill(focus)+.36*(bike.y-(focus-r)*.16)+1.37,-focus)
    camera.rotateZ(-.22*lean+.012*sin(t*4))
    const half=.65*Math.tan(camera.fov*PI/360)
    const scale=Math.min(1.12,half*camera.aspect*2.22)
    bars.scale.setScalar(scale)
    const pitch=Math.atan((motion(d+.8).y-motion(d-.8).y)/1.6)
    bars.position.set(.008*sin(d*.7)+.023*lean,-half*.845+.035*(pitch+.16)+bounce*.45,-.65+.019*pov.load)
    bars.rotation.set(pitch*.31,-.14*lean+.025*sin(.32*d),-.14*lean+.03*sin(t*8.3))
    const lift=pov.lift
    seek.style.setProperty('--done',100*t/61+'%')
    seek.value=t
    get('time').textContent='0'+Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
    get('speed').textContent=Math.round((15-3*cos(t*.5)+6*sin(30.5)/61)*3.6)
    get('dist').textContent=Math.max(0,Math.ceil(end-d))+' m'
    get('cue').textContent=t>=61?'Finish':lift>.1?'Airborne':bridge(d)?'Sky crossing':Math.abs(lean)>.46?(lean>0?'Right ↗':'↖ Left'):''
    if(t>=61){paused=true;get('pause').textContent='Replay'}
    renderer.render(scene,camera)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
