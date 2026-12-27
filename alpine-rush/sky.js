// Skyfall Ridge. A continuous 61-second tracking shot, measured in trail metres.
export function skyfall({T,scene,camera,renderer,lead,mesh,ball,box,pipe,road,slope}){
  const {sin,cos,PI}=Math
  let seed=813
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const height=d=>-d*.125+1.6*sin(d/17)+.54*sin(d/6)
  const bridge=d=>d>=320&&d<388||d>=711&&d<754
  const end=915
  scene.background=new T.Color(0x75b8e9)
  scene.fog=new T.FogExp2(0xbad8ed,.006)
  scene.add(new T.HemisphereLight(0xfff8ee,0x9bb0bb,1.42))
  const light=new T.DirectionalLight(0xffebba,2.45)
  light.position.set(-35,48,19)
  scene.add(light,camera)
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
    const d=62+k*92,r=48+random()*24
    for(let i=0;i<64;i++){
      const a=i*PI/32+k*.34,x=sin(a),y=-cos(a),z=-d+19*x
      place(box,0x485360,x*r,height(d)+y*r,z,r*.105,2.8,16,a)
      for(let b=-1;b<=1;b++){
        const h=5+random()*19,R=r-h/2-1
        place(facade,[0xb5c5cf,0xe9a685,0xb5a297,0xe1d5bf,0x95bbbd][Math.floor(random()*5)],
          x*R,height(d)+y*R,z+b*5,3.7,h,4.5,a)
      }
    }
  }
  for(let d=0;d<1300;d+=6){
    for(const s of [-1,1]){
      const x=s*(22+random()*104),h=12+random()*54
      place(facade,0x9aadb9,x,height(d)-84+h/2,-d,9,h,8)
      if(d%30===0)place(pine,0x7598ae,x*2,height(d)-40,-d,76,120+random()*75,65)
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
    const a=.92+.13*sin(d*3),b=.92+.13*sin((d+1)*3)
    strip(soil,pathUV,d,x-a,x+a,n-b,n+b,y+.025,y+.025,v+.025,v+.025)
    for(const s of [-1,1]){
      const edge=x+w*s
      if(d%2===0)place(stone,0x847965,edge-s*1.8,y-5.6,-d,2.8,5.65,3,0,random())
      if(random()<.14){
        const h=2+random()*5
        place(pipe,0x69422a,edge,y+h*.25,-d,.14,h*.55,.14)
        for(let i=0;i<3;i++)place(pine,[0x174331,0x245832,0x3f723c][i],edge,y+h*(.43+i*.19),-d,h*(.27-i*.05),h*.61,h*(.27-i*.05))
      }else if(random()<.3)place(stone,0xb4a38a,edge-s*.65,y,-d,1,random()*1.7,1.1,random())
      for(let j=0;j<6;j++)place(pine,j%2?0x8eac3a:0x497326,x+s*(1.2+random()*2.4),y+.06,-d-random(),.05,.12+random()*.22,.06,random()-.5)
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
    scene.add(new T.Mesh(geo,new T.MeshLambertMaterial({map})))
  }
  terrain(ground,uv,'#60832d');terrain(soil,pathUV,'#ad7542')
  for(const s of [-1,1])place(box,0xff5a1a,road(end)+s*2.5,height(end)+2,-end,.32,4,.32)
  for(let i=0;i<16;i++)place(box,i%2?0xffffff:0x172033,road(end)+(i-7.5)*.33,height(end)+4,-end,.33,.5,.4)
  const chunks=[]
  for(const {geo,items} of groups.values()){
    const batch=new T.InstancedMesh(geo,new T.MeshLambertMaterial({map:geo===facade?windows:null}),items.length)
    items.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,c)})
    scene.add(batch)
    chunks.push([batch,-items[0][0].elements[14]])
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
    mesh(bars,ball,0xaf653f,s*.332,.012,.01,.062,.045,.069)
    for(let j=0;j<4;j++)mesh(bars,ball,0xcb8057,s*(.289+j*.024),.025,-.024,.015,.027,.04)
    mesh(bars,pipe,black,s*.407,-.072,.115,.061,.27,.052).rotation.set(-.95,0,s*.53)
    mesh(bars,pipe,0xff6725,s*.38,-.04,.075,.063,.052,.062).rotation.set(-.95,0,s*.53)
    const cable=new T.CatmullRomCurve3([new T.Vector3(s*.213,0,0),new T.Vector3(s*.14,-.03,-.16),new T.Vector3(0,-.16,-.07)])
    mesh(bars,new T.TubeGeometry(cable,14,.004,6,false),black,0,0,0)
  }
  const ui=document.createElement('div')
  ui.innerHTML=`<style>
  #ride{position:fixed;inset:0;padding:24px;background:linear-gradient(#07152baa,transparent 26%,transparent 75%,#07152b55);text-shadow:0 2px 6px #0009}
  #ride strong{font:italic 900 42px Arial}#ride button{border-radius:30px;width:auto;margin:0;padding:10px 15px;background:#101c29b0}
  #ride nav{float:right;display:flex;gap:6px}#ride input{accent-color:#ff852e;padding:0;margin:10px 0}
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
  const jumps=[114,292,442,600,816]
  function air(d){
    for(const ramp of jumps){
      const f=(d-ramp)/16
      if(f>=0&&f<=1)return 5.6*f*(1-f)
    }
    return 0
  }
  let rendered=""
  function frame(now){
    if(!paused&&!document.hidden)t=Math.min(61,t+(now-last)/1000)
    last=now
    const stamp=[t,innerWidth,innerHeight].join("/")
    if(rendered===stamp){requestAnimationFrame(frame);return}
    rendered=stamp
    const d=15*t-6*sin(t*.5)+6*sin(30.5)*t/61,gap=7.3+1.5*sin(t*.7),r=d+gap
    const lean=(slope(d+9)-slope(d-4))*.45
    const lift=air(d),wobble=.018*sin(d*1.96)+.01*sin(d*4)
    for(const [batch,z] of chunks)batch.visible=z>d-75&&z<d+300
    lead.pose({d:r,x:.31*sin(r*.4)})
    lead.g.position.y=height(r)+air(r)
    lead.g.rotation.order='YXZ'
    lead.g.rotation.x=Math.atan((height(r+1)-height(r-1)+air(r+1)-air(r-1))/2)
    lead.g.rotation.z=-(slope(r+5)-slope(r-5))*.94
    camera.aspect=innerWidth/innerHeight
    camera.fov=(camera.aspect<.8?82:68)-2*cos(t*.5)+lift*2
    camera.updateProjectionMatrix()
    camera.position.set(road(d)+.12*sin(t*2),height(d)+1.52+lift+wobble,-d)
    camera.lookAt(road(d+9),height(d+9)+.62+lift*.48,-d-9)
    camera.rotateZ(lean)
    const half=.65*Math.tan(camera.fov*PI/360)
    const scale=Math.min(1.15,half*camera.aspect*2.28)
    bars.scale.setScalar(scale)
    bars.position.set(.009*sin(d*.7),-half*.82+wobble*.32,-.65)
    bars.rotation.set(lift*.09,.09*sin(d*.24)+lean,-lean*.62)
    seek.value=t
    get('time').textContent='0'+Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
    get('speed').textContent=Math.round((15-3*cos(t*.5)+6*sin(30.5)/61)*3.6)
    get('dist').textContent=Math.max(0,Math.ceil(end-d))+' m'
    get('cue').textContent=t>=61?'Finish':lift>.1?'Airborne':bridge(d)?'Sky crossing':Math.abs(lean)>.108?(lean>0?'Right ↗':'↖ Left'):''
    if(t>=61){paused=true;get('pause').textContent='Replay'}
    renderer.render(scene,camera)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
