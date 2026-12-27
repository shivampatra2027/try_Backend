import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js'
const $=id=>document.getElementById(id), menu=document.querySelector('main')
const scene=new T.Scene(), camera=new T.PerspectiveCamera(56,1,.05,500)
const renderer=new T.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
renderer.setPixelRatio(Math.min(1.6,devicePixelRatio))
function resize(){renderer.setSize(innerWidth,innerHeight)}
resize()
window.addEventListener('resize',resize)
scene.background=new T.Color(0x97ccef)
scene.fog=new T.FogExp2(0xc2dfed,.008)
scene.add(new T.HemisphereLight(0xfff6ea,0xb5c7ca,1.65))
const sun=new T.DirectionalLight(0xffe1ae,2.35)
sun.position.set(-40,55,-20)
scene.add(sun)
const PI=Math.PI, sin=Math.sin, cos=Math.cos
const road=d=>8*sin(d/41)+4*sin(d/19)
const slope=d=>8/41*cos(d/41)+4/19*cos(d/19)
const box=new T.BoxGeometry(), ball=new T.SphereGeometry(1,16,12), pipe=new T.CylinderGeometry(1,1,1,9)
const mats=new Map()
function mesh(parent,geo,color,x,y,z,w=1,h=1,l=1){
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.75}))
  const m=new T.Mesh(geo,mats.get(color))
  m.position.set(x,y,z);m.scale.set(w,h,l);parent.add(m)
  return m
}
function ribbon(offset,width,y,color,step=1,gap=0){
  const coords=[]
  for(let d=-30;d<1380;d+=step){
    const e=d+step-gap,a=road(d)+offset-width/2,b=road(e)+offset-width/2
    coords.push(a,y,-d,a+width,y,-d,b,y,-e,b,y,-e,a+width,y,-d,b+width,y,-e)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  geo.computeVertexNormals()
  mesh(scene,geo,color,0,0,0)
}
ribbon(0,9,0,0x444b54)
ribbon(0,.1,.012,0xffedbc,6,3)
for(const s of [-1,1])ribbon(s*4,.13,.015,0xffffff)
mesh(scene,box,0x82a361,0,-.55,-650,52,1,1500)
mesh(scene,box,0x369cae,0,-1.7,-650,700,1,1700)
let seed=313
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const cone=new T.ConeGeometry(1,1,8)
for(let d=-20;d<1500;d+=27){
  for(const side of [-1,1]){
    const x=side*(65+rand()*72),h=30+rand()*80
    mesh(scene,cone,0x65798a,x,h/2-4,-d,56,h,58)
    mesh(scene,cone,0xe4edf2,x,h*.88-3.9,-d,13.6,h*.24,14)
  }
}
for(let d=-15;d<1350;d+=5){
  const s=rand()<.72?-1:1,x=road(d)+s*(6+rand()*7),h=3+rand()*6
  mesh(scene,pipe,0x573e2a,x,1,-d,.16,2,.16)
  for(let i=0;i<2;i++)mesh(scene,cone,i?0x23614b:0x184b40,x,h*(.4+.3*i),-d,h*(.23-.05*i),h*.68,h*(.23-.05*i))
  mesh(scene,box,0xf8f3dc,road(d)-s*4.85,.42,-d,.14,.9,.16)
}
for(let d=100;d<1200;d+=100){
  for(let j=0;j<3;j++)mesh(scene,box,0xf45622,road(d+j*.6)+2.25*(d%300/100-1),.02,-d-j*.6,1.45,.023,.28)
}
for(const x of [-4.6,4.6])mesh(scene,box,0xff5722,road(1200)+x,2,-1200,.35,4,.35)
mesh(scene,box,0x172433,road(1200),4,-1200,9.6,.65,.35)
for(let i=0;i<36;i++)mesh(scene,box,i%2?0xffffff:0x172433,road(1200)-4.375+i*.25,.02,-1200,.25,.03,.4)

// Batch repeated scenery so the forest costs only a few draw calls per camera.
const batches=new Map()
for(const obj of scene.children){
  if(!obj.isMesh)continue
  const key=obj.geometry.uuid+obj.material.uuid
  if(!batches.has(key))batches.set(key,[])
  batches.get(key).push(obj)
}
for(const group of batches.values()){
  if(group.length<3)continue
  const batch=new T.InstancedMesh(group[0].geometry,group[0].material,group.length)
  group.forEach((obj,i)=>{
    obj.updateMatrix()
    batch.setMatrixAt(i,obj.matrix)
    scene.remove(obj)
  })
  scene.add(batch)
}
function rider(female,jersey){
  const g=new T.Group(),black=0x141c29,skin=0xb97650,white=0xf6f4e9
  scene.add(g)
  function oval(...args){return mesh(g,ball,...args)}
  function rod(radius,color,a,b){
    const m=mesh(g,pipe,color,0,0,0)
    function move(start,end){
      const u=new T.Vector3(...start),v=new T.Vector3(...end)
      m.position.lerpVectors(u,v,.5)
      m.scale.set(radius,u.distanceTo(v),radius)
      m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize())
    }
    if(a)move(a,b)
    return move
  }
  oval(0x292f35,0,.006,0,.31,.004,1.02)
  const wheels=[]
  for(const z of [-.53,.53]){
    const wheel=mesh(g,new T.TorusGeometry(.33,.025,8,40),black,0,.355,z)
    wheel.rotation.y=PI/2
    for(let i=0;i<9;i++)mesh(wheel,box,0x99aabb,0,0,0,.007,.65,.007).rotation.z=i*PI/9
    wheels.push(wheel)
  }
  const rear=[0,.355,.53],seat=[0,.99,.18],hub=[0,.34,.06],bar=[0,.97,-.44]
  for(const [a,b] of [[rear,seat],[seat,hub],[hub,rear],[hub,bar],[bar,[0,.355,-.53]],[bar,[0,.85,.15]]])rod(.025,jersey,a,b)
  rod(.022,black,[-.24,.97,-.44],[.24,.97,-.44])
  oval(black,0,1,.18,.115,.04,.18)
  const firstBody=g.children.length
  oval(black,0,1.09,.17,.17,.13,.16)
  oval(jersey,0,1.315,-.045,female?.164:.195,.36,.14).rotation.x=-.8
  oval(skin,0,1.625,-.365,.112,.145,.125)
  oval(black,0,1.64,-.416,.119,.05,.103)
  oval(white,0,1.733,-.347,.15,.104,.19)
  for(const x of [-.055,0,.055])oval(black,x,1.794,-.34,.014,.042,.135)
  if(female)for(let i=0;i<7;i++)oval(0x35221d,0,1.66-i*.026,-.22+i*.037,.041,.05,.05)
  const body=new T.Group()
  for(const part of g.children.slice(firstBody)){
    part.position.sub(new T.Vector3(0,1.08,.16))
    body.add(part)
  }
  g.add(body)
  const legs=[]
  for(const s of [-1,1]){
    const elbow=[s*.22,1.21,-.32]
    const sleeve=rod(.062,jersey),arm=rod(.041,skin)
    const shoulder=new T.Vector3(s*(female?.115:.15),.38,-.37)
    const grip=[s*.21,.97,-.44]
    const thigh=rod(.079,black),calf=rod(.051,skin),crank=rod(.015,black)
    const shoe=oval(white,0,0,0,.056,.048,.125)
    legs.push(angle=>{
      const joint=shoulder.clone().applyEuler(body.rotation).add(body.position)
      elbow[1]=joint.y*.6+.33
      elbow[0]=s*.24+joint.x*.12
      sleeve(joint.toArray(),elbow);arm(elbow,grip)
      const hip=[s*.095+body.position.x,body.position.y,body.position.z],foot=[s*.095,.37+s*.166*sin(angle),.06+s*.166*cos(angle)]
      const dy=hip[1]-foot[1],dz=hip[2]-foot[2],len=Math.hypot(dy,dz)
      const bend=Math.sqrt(Math.max(0,.46**2-len**2/4))/len
      const knee=[hip[0],(hip[1]+foot[1])/2+dz*bend,(hip[2]+foot[2])/2-dy*bend]
      thigh(hip,knee);calf(knee,foot);crank(hub,foot)
      shoe.position.set(...foot);shoe.position.z-=.05
    })
  }
  return {g,pose(p){
    g.position.set(road(p.d)+p.x,0,-p.d)
    g.rotation.y=-Math.atan(slope(p.d))
    const crank=p.crank??p.d*.85,bank=p.bank||0,load=p.load||0
    body.position.set(.013*sin(crank)-bank*.08,1.08+.009*cos(2*crank)-.075*load,.16+.052*load)
    body.rotation.set(-.15*load,.055*sin(crank),.035*sin(crank)-.43*bank)
    legs.forEach(fn=>fn(crank))
    wheels.forEach(w=>w.rotation.z=-p.d/.35)
  }}
}
function initial(){return [-1,1].map(x=>({x,v:0,d:0,energy:100}))}
function step(players,inputs,dt){
  const times=players.map((p,i)=>{
    const [left,right,pedal,brake,sprint]=inputs[i]
    const boost=sprint&&pedal&&p.energy>0
    p.energy=Math.max(0,Math.min(100,p.energy+dt*(boost?-23:sprint?0:9)))
    p.x=Math.max(-4.1,Math.min(4.1,p.x+dt*((+right-left)*3.4-slope(p.d)*p.v*.37)))
    const mark=Math.round(p.d/100)*100
    const pad=mark>0&&mark<1200&&Math.abs(p.d-mark-.6)<.9&&Math.abs(p.x-2.25*(mark%300/100-1))<.83
    const force=(pedal?4.35:0)+(boost?4:0)+(pad?24:0)-(brake?10:0)-(Math.abs(p.x)>3.7?7:0)
    p.v=Math.max(0,Math.min(23,p.v+dt*(force-.4-.019*p.v*p.v)))
    const remaining=1200-p.d
    p.d+=dt*p.v
    return p.d>=1200?remaining/p.v:Infinity
  })
  if(Math.min(...times)===Infinity)return -1
  return times[0]===times[1]?2:times[0]<times[1]?0:1
}
const mode=$('mode'),one=$('one'),two=$('two'),go=$('go'),status=$('status')
const colors=[0xff561b,0x03d6d0],models=colors.map(c=>[rider(true,c),rider(false,c)])
let players=initial(),choices=[0,1],phase='menu',me=0,start=0,conn,peer,remote=[],lastSend=0
const keys=new Set(),mapping=['KeyA','KeyD','KeyW','KeyS','ShiftLeft','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter']
function input(i){return mapping.slice(i*5,i*5+5).map(k=>keys.has(k))}
window.onkeydown=e=>{
  if(e.code==='Escape')location.reload()
  if(phase==='race'&&mapping.includes(e.code)){keys.add(e.code);e.preventDefault()}
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>keys.clear()
Array.from($('controls').children).forEach((b,i)=>{
  if(i===5){b.onclick=()=>location.reload();return}
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(mapping[i])}
  b.onlostpointercapture=()=>keys.delete(mapping[i])
  b.oncontextmenu=e=>e.preventDefault()
})
$('back').onclick=()=>location.reload()
function setup(){
  const split=mode.value==='split'
  $('other').hidden=!split
  $('code').hidden=mode.value!=='join'
  choices=[one.selectedIndex,split?two.selectedIndex:1-one.selectedIndex]
  $('help').textContent='W pedal · A/D steer · S brake · Left Shift sprint. Ride over orange stripes for a boost.'+(split?' Player 2 uses arrow keys and Enter.':'')
  go.textContent=({host:'Create room',join:'Join room',solo:'Race now →',split:'Start duel →'})[mode.value]
}
mode.onchange=one.onchange=two.onchange=setup
setup()
go.disabled=false
function begin(){
  phase='race';menu.hidden=true
  start=performance.now()+3000
  $('controls').hidden=false
  $('hud').innerHTML='<aside></aside><aside></aside>'
}
function end(message){
  if(phase==='done')return
  phase='done'
  menu.hidden=false
  $('setup').hidden=true;$('back').hidden=false
  $('controls').hidden=true;$('signal').textContent='';$('hud').replaceChildren()
  status.textContent=message
  peer?.destroy()
}
let raceTime=0
function finish(winner){
  const result=winner===2?'Dead heat':mode.value==='split'?'Player '+(winner+1)+' wins!':winner===me?'You win!':'Rival wins'
  end(result+' · '+raceTime.toFixed(2)+' s')
}
function connect(channel){
  conn=channel
  channel.on('open',()=>{
    if(me)channel.send({choice:one.selectedIndex})
  })
  channel.on('data',m=>{
    if(!m||phase==='done')return
    if(phase==='waiting'){
      if(!me&&[0,1].includes(m.choice)){
        choices=[one.selectedIndex,m.choice]
        channel.send({start:choices});begin()
      }else if(me&&Array.isArray(m.start)&&m.start.length===2&&m.start.every(i=>i===0||i===1)){
        choices=m.start;begin()
      }
      return
    }
    if(!me&&Array.isArray(m.keys)&&m.keys.length===5&&m.keys.every(k=>typeof k==='boolean'))remote=m.keys
    if(me&&Array.isArray(m.state)&&m.state.length===2&&m.state.every(p=>p&&[p.x,p.v,p.d,p.energy].every(Number.isFinite))){
      players=m.state
      if(Number.isFinite(m.time))raceTime=m.time
      if([0,1,2].includes(m.winner)){channel.send({ack:true});finish(m.winner)}
    }
    if(!me&&phase==='finished'&&m.ack)finish(resultIndex)
  })
  channel.on('close',disconnect);channel.on('error',disconnect)
}
let resultIndex=-1
function disconnect(){
  if(phase==='finished')finish(resultIndex)
  else if(phase!=='done')end('Connection lost. Try another room or play split screen.')
}
go.onclick=async()=>{
  if(['solo','split'].includes(mode.value)){begin();return}
  me=Number(mode.value==='join')
  const code=me?$('code').value.trim():String(Math.floor(100000+Math.random()*900000))
  if(!/^[0-9]{6}$/.test(code)){status.textContent='Enter a six-digit room code.';return}
  phase='waiting'
  $('setup').hidden=true;$('back').hidden=false;status.textContent='Connecting…'
  try{
    const {Peer}=await import('https://cdn.jsdelivr.net/npm/peerjs@1.5.5/+esm')
    const id='alpine-rush-v1-'+code
    peer=me?new Peer():new Peer(id)
    peer.on('error',disconnect)
    peer.on('open',()=>{
      if(me)connect(peer.connect(id,{reliable:true}))
      else status.textContent='Room '+code+'\nShare this code with player two. Waiting for rider…'
    })
    peer.on('connection',c=>{if(!me&&!conn)connect(c);else c.close()})
    setTimeout(()=>{if(phase==='waiting')end('Room timed out. Try again.')},me?20000:180000)
  }catch{disconnect()}
}
function tick(now,dt){
  const elapsed=(now-start)/1000
  $('signal').textContent=elapsed<0?Math.ceil(-elapsed):elapsed<.7?'GO!':''
  if(me){
    if(now-lastSend>=33){conn.send({keys:input(0)});lastSend=now}
  }else if(elapsed>=0){
    const p=players[1]
    const second=mode.value==='split'?input(1):conn?(remote.length?remote:input(1)):[p.x>1.1,p.x<.9,true,false,elapsed%12<2]
    raceTime+=dt
    const winner=step(players,[input(0),second],dt)
    if(conn&&(now-lastSend>=33||winner!==-1)){conn.send({state:players,winner,time:raceTime});lastSend=now}
    if(winner!==-1){
      if(!conn){finish(winner);return}
      phase='finished';resultIndex=winner
      setTimeout(()=>{if(phase==='finished')finish(winner)},600)
    }
  }
  players.forEach((p,i)=>{
    const label=mode.value==='split'?'P'+(i+1):i===me?'YOU':'RIVAL'
    $('hud').children[i].innerHTML=label+' · '+Math.round(p.v*3.6)+' km/h<br>'+Math.min(1200,Math.floor(p.d))+' / 1200 m<meter max="100" value="'+p.energy+'"></meter>'
  })
}
let prev=performance.now()
function render(now){
  const dt=Math.min(.06,(now-prev)/1000);prev=now
  if(phase==='race')tick(now,dt)
  const preview=!menu.hidden
  models.forEach((pair,i)=>pair.forEach((model,j)=>{
    model.g.visible=choices[i]===j&&(!preview||!i)
    if(model.g.visible)model.pose(preview?{x:0,d:0}:players[i])
  }))
  const split=!preview&&mode.value==='split',width=innerWidth/(split?2:1)
  renderer.setScissorTest(true)
  camera.aspect=width/innerHeight;camera.updateProjectionMatrix()
  for(let i=0;i<(split?2:1);i++){
    renderer.setViewport(i*width,0,width,innerHeight)
    renderer.setScissor(i*width,0,width,innerHeight)
    if(preview){
      camera.position.set(2.3+.22*sin(now*.0005),1.23,1.85)
      camera.lookAt(width<720?-.15:-.8,.93,width<720?.1:.62)
    }else{
      const {d,x}=players[split?i:me]
      camera.position.set(road(d-4)+x,2.2,4-d)
      camera.lookAt(road(d+4)+x*.65,.89,-d-4)
    }
    renderer.render(scene,camera)
  }
  requestAnimationFrame(render)
}
$('sky').onclick=()=>location.search='?ride=sky&avatar='+one.selectedIndex
const params=new URLSearchParams(location.search)
if(params.get('ride')==='sky'){
  menu.hidden=true
  scene.clear()
  const lead=rider(params.get('avatar')!=='1',0xff4e15)
  const {skyfall}=await import('./sky.js')
  skyfall({T,scene,camera,renderer,lead,mesh,ball,box,pipe,road,slope})
}else requestAnimationFrame(render)
