(function(root){
'use strict'
const families='暴龍 三角龍 劍龍 長頸龍 翼龍 甲龍 棘龍 冠龍 迅猛龍 厚頭龍 帆背龍 鴨嘴龍'.split(' ')
const forms='森野 月牙 珊瑚 雪羽 雷霆 水晶'.split(' ')
const motifs=['●','▲','◆','❀','✦','⬢','◐','♥','✿','★','◒','✧']
const season=Number(root.DINO_TERM)===2||/mandarin-[2-6]b(\/|$)/i.test(location.pathname)?2:1
function info(id,slot,term=season){
 let n=parseInt(String(id).slice(1),10)
 if(n<1||n>24||!Number.isInteger(n)||![0,1,2].includes(slot))throw Error('課次或位置超出範圍')
 const index=(n-1)*3+slot+(term===2&&n<=12?36:0)
 const f=index%12,v=Math.floor(index/12)
 const hue=([135,197,269,38,340,173,14,225,78,309,45,160][f]+v*53)%360
 return {index,f,v,hue,name:forms[v]+families[f],file:'d'+index,palKey:'d'+index,species:f}
}
function palette(d,sp,fed=0){
 if(fed>=40){
 const h=(d.hue+(sp?152:0)+(d.f%2?14:346))%360
 return [`hsl(${h},76%,${sp?33:39}%)`,`hsl(${(h+26)%360},72%,19%)`,sp?'#ffda52':`hsl(${(h+125)%360},95%,62%)`]
 }
 const h=(d.hue+(sp?152:0))%360
 return [`hsl(${h},62%,${sp?45:56}%)`,`hsl(${(h+19)%360},68%,29%)`,sp?'#ffce49':`hsl(${(h+133)%360},81%,69%)`]
}
function egg(d,fed,sp,half=false){
 const [base,dark,accent]=palette(d,sp),v=d.v,f=d.f
 let spots=''
 for(let j=0;j<5;j++){
 let [x,y]=[[60,29],[44,49],[76,49],[50,72],[70,72]][j]
 spots+=`<text x="${x}" y="${y+5}" font-family="system-ui,sans-serif" font-size="${12+v}" text-anchor="middle" fill="${j%2?dark:accent}" stroke="none">${motifs[f]}</text>`
 }
 const bands=['','M29 58Q60 85 91 58','M31 54L45 62 60 54 75 62 89 54','M39 30Q60 49 81 30M32 60Q60 81 88 60','M34 40L52 55 48 59 78 76','M35 74L60 20 85 74Z']
 return `<svg class="pet-svg" viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg"><ellipse cx="60" cy="93" rx="29" ry="4" opacity=".09"/><g transform="translate(60 50) scale(${.88+v*.046} 1) translate(-60 -50)" stroke="#27322d" stroke-linejoin="round" stroke-width="2.1">
 <path fill="${base}" d="${half?'M28 60L39 53 51 63 63 54 76 64 92 57':'M28 60C28 38 43 7 60 7S92 38 92 60'}C92 105 28 105 28 60Z"/>
 ${half?'':`<path d="${bands[v]}" stroke="${accent}" fill="none" stroke-width="4"/>${spots}<path d="M40 34Q44 23 53 18" fill="none" stroke="#fff" opacity=".57" stroke-width="5" stroke-linecap="round"/>`}
 <path d="M32 74Q72 102 89 50Q95 81 70 91Q43 98 32 74" fill="#162133" opacity=".14" stroke="none"/>
 ${sp?'<path d="M31 68L48 76 60 64 72 76 89 68 80 83 40 83Z" fill="#ffce49"/><path fill="#fff" d="M60 69l6 9-6 9-6-9Z"/><path fill="#ffe480" d="M81 5l3 10 9 3-9 3-3 10-3-10-9-3 9-3Z"/>':''}
 ${!half&&fed>=4?'<path fill="none" d="M29 53l12 -7 10 8 10 -10'+(fed>=7?' 11 9 9 -8 10 7M61 44l-6 -9 6 -6 -3 -8':'')+'"/>':''}</g></svg>`
}
let renderer
const visible=new Set(),entries=new Map()
/* 恐龍的動作（老師要求）：彈跳、旋轉、走路、跳舞，各要多久（毫秒） */
const TRICK_MS={jump:1150,spin:1400,walk:3400,dance:3200}
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
/* 剛破殼（還坐在蛋殼裡）只會跳和轉 */
const can=(fed,type)=>fed>=20||type==='jump'||type==='spin'
function perform(a,type){
 a.trick={type,start:performance.now()}
 a.until=a.trick.start+TRICK_MS[type]
 a.dirty=true;start()
}
/* 給首頁走來走去的恐龍用：讓 box 裡那一隻做一個動作；做不了就回傳 false */
function act(box,type){
 const a=entries.get(box.querySelector('canvas'))
 if(!a||still())return false
 perform(a,can(a.fed,type)?type:'jump')
 return true
}
const observer=new IntersectionObserver(rows=>rows.forEach(r=>{
 const a=entries.get(r.target)
 if(!a)return
 if(r.isIntersecting){visible.add(a);start()}else release(a)
}))
function release(a){
 visible.delete(a)
 if(a.model){a.model.dispose();a.model=null}
}
new MutationObserver(()=>{
 for(const [node,a] of entries)if(!node.isConnected){release(a);observer.unobserve(node);entries.delete(node)}
}).observe(document.documentElement,{childList:true,subtree:true})
let running=false,previous=0
function start(){if(!running){running=true;requestAnimationFrame(frame)}}
function frame(ms){
 running=false
 if(!visible.size)return
 if(ms-previous<42){start();return}
 previous=ms
 let live=false
 for(const a of visible){
 if(a.until&&ms>=a.until){a.until=0;a.trick=null;a.dirty=true}
 if(!a.until&&!a.dirty&&(a.static||matchMedia('(prefers-reduced-motion: reduce)').matches))continue
 if(!a.model)a.model=make(a)
 a.model.draw(ms)
 a.dirty=false
 if(a.static){a.model.dispose();a.model=null}else live=true
 }
 if(live)start()
}
// Share a single voice across cards so repeated taps cannot stack sounds.
const voiceBase=new URL('.',document.currentScript?.src || new URL('assets/',document.baseURI))
let voice
function callDragon(fed){
 const stage=fed>=40?'adult':fed>=30?'teen':'baby'
 if(!voice)voice=new Audio()
 voice.pause()
 voice.src=new URL('dino-'+stage+'.mp3',voiceBase).href
 voice.play().catch(()=>{})
}
function mount(box,d,fed,sp=false){
 if(fed<10){box.innerHTML=egg(d,fed,sp);return}
 const canvas=document.createElement('canvas')
 canvas.className='pet-svg'
 canvas.width=360;canvas.height=300
 canvas.style.cssText='display:block;width:100%;height:100%;object-fit:contain'
 const adult=fed>=40
 if(adult&&box.classList.contains('pet-pic'))box.style.maxWidth='232px'
 if(box.classList.contains('sz-teen'))canvas.style.width=canvas.style.height='89%'
 const tiny=box.classList.contains('home-dino')
 if(renderer===undefined)try{
 renderer=new THREE.WebGLRenderer({alpha:true,antialias:true})
 renderer.setSize(360,300,false)
 }catch(e){renderer=false}
 if(!renderer){
 box.innerHTML=flat(d,sp,fed)
 if(box.matches('.pet-pic,.viewer')){
 const icon=box.firstElementChild
 icon.setAttribute('role','button');icon.setAttribute('tabindex','0')
 icon.setAttribute('aria-label',d.name+'，聽叫聲')
 icon.onclick=()=>callDragon(fed)
 icon.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)callDragon(fed)}}
 }
 return
 }
 const a={canvas,d,fed,sp,static:tiny,dirty:true,yaw:.62,pitch:0}
 box.replaceChildren(canvas)
 if(box.classList.contains('pet-pic')||box.classList.contains('viewer')){
 canvas.tabIndex=0;canvas.title=d.name+'　拖曳旋轉，連按兩下回正'
 canvas.setAttribute('aria-label',d.name+'，左右鍵旋轉')
 canvas.style.touchAction='none';canvas.style.cursor='grab'
 let last,origin
 function respond(){
 if(performance.now()<a.until)return
 const order=['call','jump','spin','walk','dance'].filter(x=>x==='call'||(!still()&&can(fed,x)))
 const next=order[(a.taps=a.taps||0)%order.length];a.taps++
 if(next==='call'){a.trick=null;a.until=performance.now()+(adult?1550:fed<30?820:1070);a.dirty=true;start()}
 else perform(a,next)
 callDragon(fed)
 }
 const action=adult?'聽叫聲、看動作（噴火、跳舞…）':'聽叫聲、看動作（彈跳、跳舞…）'
 canvas.title+='，點一下'+action
 canvas.setAttribute('aria-label',d.name+'，左右鍵旋轉，按空白鍵或 Enter '+action)
 canvas.onpointerup=e=>{
 if(origin&&last&&Math.hypot(e.clientX-origin[0],e.clientY-origin[1])<6)respond()
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);origin=last=[e.clientX,e.clientY]}
 canvas.onpointermove=e=>{if(last){
 if(origin&&Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>=6)origin=null
 a.yaw+=(e.clientX-last[0])*Math.PI*2/canvas.getBoundingClientRect().width
 a.pitch=Math.max(-.24,Math.min(.45,a.pitch+(e.clientY-last[1])*.007))
 last=[e.clientX,e.clientY];a.dirty=true;start()
 }}
 canvas.onlostpointercapture=()=>last=null
 canvas.onkeydown=e=>{
 if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)respond()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){a.yaw+=e.key==='ArrowLeft'?-.25:.25;a.dirty=true;start()}}
 canvas.ondblclick=()=>{a.yaw=.62;a.pitch=0;a.dirty=true;start()}
 }
 entries.set(canvas,a);observer.observe(canvas)
}
function flat(d,sp,fed){
 const [b,c,w]=palette(d,sp,fed)
 return `<svg class="pet-svg" viewBox="0 0 120 100"><g fill="${b}" stroke="#24352c" stroke-width="2"><path d="M62 47Q97 66 112 32Q111 82 72 77L73 91H59V78H46V91H33L38 52Z"/><circle cx="39" cy="37" r="26"/><ellipse cx="22" cy="46" rx="17" ry="11"/><circle cx="37" cy="31" r="8" fill="white"/><circle cx="35" cy="31" r="5" fill="${c}"/><path d="M35 14L45 ${sp?0:7} 55 16" fill="${w}"/></g><text x="58" y="69" font-size="20" fill="${c}">${motifs[d.f]}</text></svg>`
}
root.DinoBook={info,egg,mount,season,flat,act}
function flame(ctx,x,y,dir,len,time,sp){
 ctx.save()
 ctx.translate(x,y);ctx.scale(-dir*len/110,len/110)
 ctx.rotate(-.18)
 const colors=sp?['#673cff','#20dfff','#f4ffff']:['#f64417','#ffb20b','#fff8a0']
 ctx.shadowColor=colors[1];ctx.shadowBlur=10
 colors.forEach((color,i)=>{
 const w=6*Math.sin(time+i)
 ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,0)
 ctx.bezierCurveTo(30,-5,39,-36,85,-27+w)
 ctx.quadraticCurveTo(72,-19,68,-11)
 ctx.quadraticCurveTo(87,-14,106,w)
 ctx.quadraticCurveTo(86,3,73,12)
 ctx.lineTo(86,20-w)
 ctx.bezierCurveTo(44,29,33,5,0,0);ctx.fill()
 ctx.scale(.8,.65)
 })
 ctx.restore()
}
function make(a){
const {d,sp,canvas,fed}=a,{f,v}=d
const [green,forest,accent]=palette(d,sp,fed)
const T=THREE,scene=new T.Scene(),cam=new T.OrthographicCamera(-3.84,3.84,3.2,-3.2,.1,60)
cam.position.set(0,4,16);cam.lookAt(0,1.93,0)
scene.add(new T.HemisphereLight(0xfffbee,0xc6deff,1.7))
const sun=new T.DirectionalLight(0xfff4dc,2.05);sun.position.set(-4,7,4);scene.add(sun)
const ink=0x102118,cream=0xffe7ac,white=0xfffdf4
function group(parent,x=0,y=0,z=0){
 const g=new T.Group;parent.add(g);g.position.set(x,y,z);return g
}
const pivot=group(scene),body=group(pivot),head=group(body),eyes=[],arms=[],legs=[],fore=[]
pivot.rotation.order='ZYX'
const sphere=new T.SphereGeometry(1,18,12),border=new T.MeshBasicMaterial({color:ink,side:T.BackSide})
function ball(p,c,x,y,z,a,b,d,w=.035,geo=sphere){
 let m=new T.Mesh(geo,c===white||c===ink?new T.MeshBasicMaterial({color:c}):new T.MeshToonMaterial({color:c}))
 p.add(m);m.position.set(x,y,z);m.scale.set(a,b,d)
 if(w){let edge=new T.Mesh(geo,border);edge.scale.set(1+w/a,1+w/b,1+w/d);m.add(edge)}
 return m
}
const belly=ball(body,green,0,1.52,0,1.06,1.04,.83)
ball(body,cream,-.44,1.46,0,.71,.86,.68,0)
ball(body,green,-.46,2.2,0,.73,.85,.67,0)
ball(head,green,0,0,0,1.06,1.04,1.02,.044)
const muzzle=group(head)
const jaw=ball(muzzle,green,-.73,-.54,0,.94,.35,.77,.041)
ball(muzzle,0x40182a,-.83,-.405,0,.86,.244,.743,.018)
ball(muzzle,0xf57586,-1.2,-.532,0,.49,.104,.57,0)
ball(muzzle,green,-.86,-.115,0,.94,.545,.8,.041)
for(let side of [-1,1]){
 const s=side
 const eye=group(head,-.49,.25,.839*s);eyes.push(eye);eye.rotation.y=-.51*s
 ball(eye,white,0,0,0,.353,.409,.126,.044)
 ball(eye,forest,-.033,0,.058*s,.304,.356,.125,.012)
 ball(eye,ink,-.051,0,.105*s,.252,.3,.112,0)
 ball(eye,white,-.145,.129,.207*s,.085,.085,.032,0)
 ball(eye,white,.045,-.108,.21*s,.037,.037,.018,0)
 ball(head,0xffab94,-.347,-.244,.91*s,.155,.071,.051,0)
 ball(muzzle,ink,-1.606,.102,.315*s,.052,.089,.058,0)
 for(let i=0;i<5;i++){
 const x=-1.57+i*.205,z=s*.75*Math.sqrt(1-((x+.84)/.88)**2)
 ball(muzzle,white,x,-.443,z,.069,.175,.065,.008,new T.ConeGeometry(1,1,14)).rotation.z=Math.PI
 }
 const arm=group(body,-.76,1.98,.59*s);arms.push(arm)
 ball(arm,green,0,-.165,0,.157,.314,.16,.02).rotation.z=-.32
 ball(arm,green,-.195,-.32,0,.26,.146,.15,.018)
 for(let i of [-1,1]) ball(arm,cream,-.392,-.4,.072*i,.065,.125,.06,.013).rotation.z=-.37
 let leg=group(body,.31,0,.648*s);legs.push(leg)
 ball(leg,green,0,1.17,0,.602,.772,.443).rotation.z=-.31
 ball(leg,green,.08,.546,0,.353,.515,.317,.014).rotation.z=.22
 ball(leg,green,-.134,.231,0,.577,.238,.405)
 for(let i=-1;i<=1;i++)ball(leg,cream,-.607+.09*Math.abs(i),.157,.219*i,.165,.14,.122,.015)
 for(let [x,y,r] of [[.13,1.43,.117],[-.13,1.52,.07],[.018,1.24,.061]])ball(leg,forest,x,y,s*.406,r,r,.04,0)
 for(let i=0;i<3;i++)ball(head,forest,.15+i*.21,.68-i*.103,s*(.72-i*.013),.101,.105,.046,0)
}
const cone=new T.ConeGeometry(1,2,16)
function spike(p,x,y,z,r,h,angle=0,col=accent,tilt=0){
 const m=ball(p,col,x,y,z,r,h,r,.02,cone);m.rotation.z=angle;m.rotation.x=tilt;return m
}
const quad=[1,2,3,5,10].includes(f)
const fins=[]
const tip=group(body)
if(quad){
 arms.forEach(a=>a.visible=false)
 for(const s of [-1,1]){
 const front=group(body);fore.push(front)
 ball(front,green,-.72,.86,s*.51,.35,.81,.32)
 ball(front,green,-.84,.23,s*.51,.47,.23,.33)
 for(let j=-1;j<=1;j++)ball(front,cream,-1.18,.15,s*.51+j*.16,.13,.11,.094,.012)
 }
}
if(f===1){
 ball(head,forest,.53,.23,0,.37,1.27,1.32)
 for(let i=-4;i<=4;i++){
 let u=i*.37;ball(head,accent,.54,.22+1.23*Math.cos(u),1.28*Math.sin(u),.2,.2,.2)
 }
 for(const s of [-1,1])spike(head,-.67,.99,.56*s,.18,.63,.59,cream,s*.15)
 spike(muzzle,-1.5,.52,0,.165,.37,.35,cream)
}
if(f===2||f===10||f===6){
 for(let j=0;j<6;j++){
 const r=.31+Math.sin(j*.63)*.34
 const m=ball(body,j%2?accent:forest,-.38+j*.31,2.35-.19*(j-2)**2*.51,0,f===2?.215:.275,r*(f===2?1:1.42),f===2?.135:.082)
 m.rotation.z=.29-.16*j
 }
}
if(f===3){
 ball(body,green,-.79,2.49,0,.48,1.24,.49).rotation.z=.39
 ball(body,cream,-1.06,2.44,0,.3,1.06,.355,0).rotation.z=.39
 for(const s of [-1,1])ball(head,accent,.13,.91,.39*s,.16,.23,.16)
}
if(f===4||f===8){
 for(let s of [-1,1]){
 const wing=group(body,.19,1.97,.58*s);fins.push(wing)
 for(let j=0;j<4;j++){
 const m=ball(wing,j%2?accent:green,j*.23,0,s*(.77-j*.11),.23,.098,(f===4?1.32:.69)-j*.115)
 m.rotation.y=.41*s
 }
 }
 if(f===4)spike(head,.98,.75,0,.36,1.05,-1.04)
}
if(f===5){
 ball(body,forest,.24,1.88,0,1.16,.86,.98)
 for(let j=0;j<4;j++)for(let s of [-1,1])spike(body,-.41+.4*j,2.42,.6*s,.22,.43,-.27,accent,s*.48)
 ball(tip,forest,0,0,0,.37,.3,.41)
}
if(f===7)ball(head,0xff985a,.76,1.09,0,1.17,.22,.25).rotation.z=.36
if(f===9)ball(head,accent,.02,.69,0,.84,.59,.77)
if(f===11)ball(muzzle,accent,-1.46,-.22,0,.76,.245,.935)
if(f===0||f===8||f===6)for(let s of [-1,1])ball(head,forest,-.46,.69,.62*s,.38,.092,.13).rotation.z=-.17
// Six inherited traits change anatomy as well as colour.
if(v===1)for(let s of [-1,1])spike(head,.09,1.1,.48*s,.195,.53,-.45,cream,.32*s)
if(v===2)for(let s of [-1,1])for(let j=0;j<3;j++)spike(head,.53,.25-j*.35,.93*s,.19,.49,-1.02-j*.4,accent,.57*s)
if(v===3)for(let j=-2;j<=2;j++)ball(head,accent,j*.24,1.04+.26*Math.cos(j),0,.168,.44,.16).rotation.z=-.26*j
if(v===4)for(let s of [-1,1]){
 spike(muzzle,-1.15,-.66,.62*s,.107,.39,Math.PI-.18,cream)
 spike(tip,0,0,.27*s,.15,.46,0,accent,1.22*s)
}
if(v===5)for(let s of [-1,1])for(let j=0;j<3;j++){
 ball(head,accent,.33+j*.17,.69-j*.14,s*.8,.2,.49,.17,.02,new T.OctahedronGeometry()).rotation.z=-.81
}
if(sp){
 const halo=new T.Mesh(new T.TorusGeometry(.69,.067,10,36),new T.MeshBasicMaterial({color:0xffc734}))
 head.add(halo);halo.position.y=1.64;halo.rotation.x=Math.PI/2
 for(let i=-1;i<=1;i++)ball(head,i?accent:0xff6689,-.64,.88+i*i*-.08,i*.27,.145,.265,.14,.018,new T.OctahedronGeometry())
 for(let s of [-1,1])for(let i=0;i<3;i++)ball(body,accent,.48+i*.2,1.85-i*.15,s*.86,.22,.68,.13).rotation.z=-.84
}

const tailGeo=new T.BufferGeometry(),verts=new Float32Array(29*16*3),idx=[]
for(let i=0;i<28;i++)for(let j=0;j<16;j++){
 let a=i*16+j,b=i*16+(j+1)%16;idx.push(a,b,a+16,b,b+16,a+16)
}
tailGeo.setIndex(idx);tailGeo.setAttribute('position',new T.BufferAttribute(verts,3))
const tail=new T.Mesh(tailGeo,new T.MeshToonMaterial({color:green}));body.add(tail)
const outer=tailGeo.clone();body.add(new T.Mesh(outer,border))
const stripes=Array.from({length:7},()=>ball(body,forest,0,0,0,.1,.1,.1,0))
function wag(t,k){
 for(let i=0;i<=28;i++){
 let u=i/28,r=.64*(1-u)**1.1+.009,x=.39+(1.89+.77*k)*u,y=1.5-.56*u+1.69*u**3,z=.83*u*u*Math.sin(2.6*t-2*u),angle=Math.atan2(-.56+5.07*u*u,1.89+.77*k)
 if(i===28)tip.position.set(x,y,z)
 for(let j=0;j<16;j++){
 let h=r*Math.cos(j*Math.PI/8),a=3*(i*16+j)
 verts[a]=x-h*Math.sin(angle);verts[a+1]=y+h*Math.cos(angle);verts[a+2]=z+r*Math.sin(j*Math.PI/8)
 }
 if(i>=5&&i<=23&&(i-5)%3===0){
 let m=stripes[(i-5)/3];m.position.set(x-r*.83*Math.sin(angle),y+r*.83*Math.cos(angle),z);m.rotation.z=angle;m.scale.set(.118-u*.069,r*.23,r*.68)
 }
 }
 tailGeo.attributes.position.needsUpdate=true;tailGeo.computeVertexNormals()
 const out=outer.attributes.position;for(let i=0;i<verts.length;i++)out.array[i]=verts[i]+.026*tailGeo.attributes.normal.array[i];out.needsUpdate=true
}
const ctx=canvas.getContext('2d')
/* 彈跳、旋轉：套在原本的模型上，外型不變。回傳給 2D 特效用的資訊 */
function trick(type,p,t){
 const fx={type,p,air:0,land:0}
 if(!type||p<=0||p>=1)return fx
 const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2
 const room=Math.min(1,p*6,(1-p)*6)
 let sx=1,sy=1,lift=0,up=0
 if(type==='walk'){
 /* 往左走、轉身、往右走、轉回來 */
 const turn=p<.38?0:p<.5?ease((p-.38)/.12):p<.86?1:p<.98?1-ease((p-.86)/.12):0
 const x=p<.38?-.55*p/.38:p<.5?-.55:p<.86?-.55+1.1*(p-.5)/.36:p<.98?.55*(1-(p-.86)/.12):0
 const g=p*TRICK_MS.walk/1000*Math.PI*2*1.7
 pivot.rotation.y+=(Math.PI-2*a.yaw)*turn
 pivot.rotation.z=.04*Math.sin(g)*room
 const step=(m,f,base)=>{m.position.x=base+.34*Math.cos(f)*room;m.position.y=.34*Math.max(0,Math.sin(f))*room}
 legs.forEach((m,i)=>step(m,g+i*Math.PI,.31))
 fore.forEach((m,i)=>step(m,g+(i+1)*Math.PI,0))
 arms.forEach((m,i)=>m.rotation.z=.55*Math.sin(g+i*Math.PI)*room)
 head.position.y+=.08*Math.sin(2*g)*room
 const fit=1-.17*room
 pivot.scale.multiplyScalar(fit)
 pivot.position.x+=x
 pivot.position.y+=.1*Math.abs(Math.sin(g))*room-.05*room
 return fx
 }
 if(type==='dance'){
 const g=p*TRICK_MS.dance/1000*Math.PI*2*1.25,w=Math.sin(g),hop=Math.abs(w)
 pivot.rotation.z=.13*w*room
 pivot.rotation.y+=.38*Math.sin(g/2)*room
 const fit=1-.22*room,st=1+.09*(hop-.5)*room
 pivot.scale.x*=fit/Math.sqrt(st);pivot.scale.z*=fit/Math.sqrt(st);pivot.scale.y*=fit*st
 pivot.position.x-=.1*w*room
 pivot.position.y+=(.22*hop-.04)*room
 legs.forEach((m,i)=>m.position.y=.3*Math.max(0,i?-w:w)*room)
 fore.forEach((m,i)=>m.position.y=.3*Math.max(0,i?w:-w)*room)
 arms.forEach((m,i)=>m.rotation.z=(-1.4*Math.max(0,i?-w:w)+.2*Math.sin(2*g))*room)
 fins.forEach((m,i)=>m.rotation.x=(i?-1:1)*(.45+.55*Math.sin(g*3)))
 head.rotation.z-=.24*w*room
 jaw.position.y-=.12*hop*room
 if(hop>.7&&room>.8)eyes.forEach(m=>m.scale.y=.16)
 fx.notes=room
 return fx
 }
 if(type==='jump'){
 if(p<.18){const q=Math.sin(Math.PI/2*p/.18);sy=1-.2*q;sx=1+.12*q}
 else if(p<.76){const q=(p-.18)/.58,h=4*q*(1-q);lift=1.05*h;up=h;sy=1+.12*(1-h);sx=1-.06*(1-h)}
 else{const q=(p-.76)/.24,b=Math.sin(Math.PI*Math.min(1,q*1.6))*(1-q*.5);sy=1-.2*b;sx=1+.13*b;fx.land=q}
 }else{
 const q=Math.min(1,p/.86),h=Math.sin(Math.PI*q);lift=.55*h;up=h
 pivot.rotation.y+=Math.PI*4*ease(q)
 if(p>.86){const b=Math.sin(Math.PI*(p-.86)/.14);sy=1-.14*b;sx=1+.09*b;fx.land=(p-.86)/.14}
 }
 fx.air=up
 const fit=1-.15*room
 pivot.scale.x*=sx*fit;pivot.scale.z*=sx*fit;pivot.scale.y*=sy*fit
 pivot.position.y+=lift-.05
 legs.forEach(m=>m.position.y=.3*up)
 arms.forEach((m,i)=>m.rotation.z-=1.25*up)
 fins.forEach((m,i)=>m.rotation.x=(i?-1:1)*(.45+.6*Math.sin(t*20)))
 jaw.position.y-=.17*up
 head.rotation.z-=.16*up
 if(up>.25)eyes.forEach(m=>m.scale.y=.16)
 return fx
}
function stride(t){
 const g=t*Math.PI*2*1.7
 const step=(m,f,base)=>{m.position.x=base+.3*Math.cos(f);m.position.y=.3*Math.max(0,Math.sin(f))}
 legs.forEach((m,i)=>step(m,g+i*Math.PI,.31))
 fore.forEach((m,i)=>step(m,g+(i+1)*Math.PI,0))
 arms.forEach((m,i)=>m.rotation.z=.45*Math.sin(g+i*Math.PI))
 pivot.position.y+=.08*Math.abs(Math.sin(g))
}
function sparkle(c,fx,color){
 if(!fx.type)return
 c.save()
 if(fx.land>0&&fx.land<1){
 c.fillStyle='rgba(176,160,135,'+(.55*(1-fx.land))+')'
 for(const s of [-1,1])for(let i=0;i<3;i++){c.beginPath();c.arc(180+s*(62+i*24+46*fx.land),250-i*7-12*fx.land,11-i*2.5+6*fx.land,0,7);c.fill()}
 }
 if(fx.air>.3){
 c.fillStyle='#ffc93c';c.strokeStyle='#c98a12';c.lineWidth=1.5
 const pts=[[44,70],[318,58],[60,180],[306,170],[180,24]]
 pts.forEach(([x,y],i)=>{
 const r=(8+4*Math.sin(fx.p*22+i*2))*Math.min(1,(fx.air-.3)*2.5)
 c.beginPath();for(let j=0;j<8;j++){const g=j*Math.PI/4+fx.p*3,d=j%2?r*.38:r;c.lineTo(x+Math.cos(g)*d,y+Math.sin(g)*d)}c.closePath();c.fill();c.stroke()
 })
 }
 if(fx.notes>0){
 c.globalAlpha=fx.notes;c.lineWidth=3;c.lineCap='round'
 const cols=['#e5533d','#2f7fd1','#8a4fd0','#e59a1f']
 ;[[34,150,0],[326,120,1],[62,74,2],[298,82,3]].forEach(([x,y,i])=>{
 const q=(fx.p*3+i*.27)%1,nx=x+9*Math.sin(q*6+i),ny=y-34*q
 c.strokeStyle=c.fillStyle=cols[i];c.globalAlpha=fx.notes*(1-q*.7)
 c.beginPath();c.ellipse(nx,ny,8,6,-.35,0,7);c.fill()
 c.beginPath();c.moveTo(nx+7,ny-1);c.lineTo(nx+7,ny-26);c.quadraticCurveTo(nx+19,ny-22,nx+17,ny-11);c.stroke()
 })
 }
 c.restore()
}
const k=Math.min(1,Math.max(0,(fed-10)/30))
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function draw(ms){
 const {pitch,yaw}=a,t=reduced?0:ms*.001+d.index*.34
 // Turn the snout toward the viewer and leave room for the flame.
 const calling=fed<40&&a.until&&!a.trick&&!reduced
 const elapsed=calling?(fed<30?820:1070)+ms-a.until:0
 const split=fed<30?320:230
 const open=calling?Math.sin(Math.PI*(elapsed<split?elapsed/split:(elapsed-split)/(fed<30?500:840))):0
 const u=fed>=40&&a.until&&!a.trick?1-(a.until-ms)/1550:0
 const pose=reduced?0:Math.max(0,Math.min(1,u*5,(1-u)*5))
 const side=Math.cos(yaw)<0?-1:1,target=side>0?.68:Math.PI-.68
 pivot.rotation.y=yaw+pose*Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw))
 pivot.position.x=.74*pose*side
 jaw.position.y=-.54-.24*pose-.19*open
 cam.position.set(0,1.93+16*Math.sin(.13+pitch),16*Math.cos(.13+pitch));cam.lookAt(0,1.93,0)
 body.position.x=-.17*k
 head.position.set(-.78-.39*k,3.06-.24*k+.052*Math.sin(t*2),0)
 head.scale.setScalar(1.13-.295*k)
 muzzle.scale.x=1+.225*k
 head.rotation.set(.054*Math.sin(1.9*t),.19*Math.sin(1.6*t),.085*Math.sin(2.3*t))
 eyes.forEach(m=>m.scale.y=1-.94*Math.pow(Math.max(0,Math.cos(1.81*t+2)),180))
 arms.forEach((m,i)=>m.rotation.z=.12*Math.sin(2*t+i))
 const tr=a.trick,tp=tr&&!reduced?Math.min(1,Math.max(0,(ms-tr.start)/TRICK_MS[tr.type])):0
 wag(tr?t*2.6:t,k)
 legs.forEach(m=>{m.position.x=.31;m.position.y=0});fore.forEach(m=>m.position.set(0,0,0));pivot.rotation.z=0

 const long=f===3
 if(quad){head.position.x=-1.29-.19*k;head.position.y+=(long?.64:-.63)}
 head.scale.multiplyScalar(quad?.84:1)
 muzzle.scale.x*=[1,.72,.7,.73,1.24,.75,1.19,.81,.92,.68,.79,.89][f]
 muzzle.scale.y=f===4?.57:1
 fins.forEach((m,i)=>m.rotation.x=(i?-1:1)*(.4+.25*Math.sin(t*3)))
 pivot.scale.setScalar((long?.86:1)*(sp?.91:1)*(fed<20?.79:fed<30?.84:fed<40?.92:1)*(1-.11*pose))
 pivot.position.y=1.35*(1-pivot.scale.x);cam.position.y+=.25;cam.lookAt(0,2.18,0)
 const fx=trick(tr&&tr.type,tp,t)
 if(!tr&&!reduced&&canvas.closest('.roam-dino.walking'))stride(t)
 renderer.render(scene,cam)
 ctx.clearRect(0,0,360,300)
 ctx.fillStyle='#24302522';ctx.beginPath();ctx.ellipse(180+47*pivot.position.x,253-7*pose,(88-12*pose)*(1-.38*fx.air),8*(1-.3*fx.air),0,0,7);ctx.fill()
 ctx.drawImage(renderer.domElement,0,0)
 sparkle(ctx,fx,accent)
 if(u>.2&&u<.8){
 const lip=new T.Vector3(f===11?-2.05:-1.62,-.49,0)
 muzzle.localToWorld(lip).project(cam)
 const x=180*(1+lip.x),y=150*(1-lip.y)
 const dir=reduced?(Math.cos(yaw)>0?1:-1):side
 const reach=Math.min(113,(dir>0?x:360-x)-6)
 const size=reduced?.65:Math.min(1,(u-.2)*8,(.8-u)*8)
 flame(ctx,x,y,dir,Math.max(0,reach)*size,reduced?0:u*38,sp)
 }
 if(fed<20){
 ctx.save();ctx.translate(180,260);ctx.scale(1.55,1.55)
 ctx.beginPath();ctx.moveTo(-54,-38)
 for(let i=1;i<=8;i++)ctx.lineTo(-54+i*13.5,-38-(i%2)*12)
 ctx.bezierCurveTo(52,15,-52,15,-54,-38);ctx.fillStyle=green;ctx.fill();ctx.strokeStyle='#27322d';ctx.lineWidth=2;ctx.stroke()
 ctx.textAlign='center';ctx.font='19px sans-serif';ctx.fillStyle=sp?accent:forest;ctx.fillText(sp?'✦ ✦ ✦':motifs[f].repeat(3),0,-16);ctx.restore()
 }
}
function dispose(){
 const materials=new Set(),geometries=new Set()
 scene.traverse(o=>{if(o.isMesh){materials.add(o.material);geometries.add(o.geometry)}})
 materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose())
}
return {draw,dispose}
}
})(window)
