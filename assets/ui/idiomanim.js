/* 成語情境動畫，沿用各課的演員座標、動作和分段朗讀。 */
(function (root) {
  var H3A = root.H3A; var h = H3A.ui.h;
  var STEP = 1800; /* 一段最少演多久（毫秒）；有語音時等念完 */
  /* 人物：表情符號的臉在每台裝置長得不一樣、只有頭很可怕（老師要求），改成自己畫的小人：
     圓臉、頭髮、脖子、衣服、手腳。哪一種人看表情符號決定，換表情的符號（🤐😠😢…）用 'as:' 那個人的樣子 */
  var KIND = { '🧒': 'kid', '👦': 'boy', '👧': 'girl', '👩': 'woman', '👨': 'man', '🧑': 'teen', '👶': 'baby', '👴': 'grandpa', '👵': 'grandma', '🧓': 'grandpa', '👱': 'man', '👲': 'boy', '🧔': 'man' };
  var FACE = { '🤐': 'zip', '😠': 'angry', '😡': 'angry', '😢': 'cry', '😭': 'cry', '😊': 'happy', '😄': 'happy', '🙂': 'happy', '🥰': 'happy', '😎': 'happy',
    '😮': 'wow', '😳': 'wow', '😨': 'wow', '😴': 'sleep', '🤔': 'think', '😋': 'happy', '🥵': 'tired', '😵': 'tired', '😟': 'sad' };
  
  var SHIRTS = ['#E0603A', '#3A86C8', '#F2B233', '#5BAA5B', '#9A6BC4', '#E07AA8', '#2E9E9A'];
  var PANTS = ['#3B4A6B', '#6B4E3B', '#4A4A4A', '#2F5D8A'];
  var SKIN = '#FBD9B9', HAIR = '#4A3222', GREY = '#C9C9C9', INK = '#3A2A22';
  function hash(k) { var n = 0; for (var i = 0; i < k.length; i++) n = (n * 31 + k.charCodeAt(i)) % 997; return n; }
  Object.assign(KIND,{'🧑‍🏫':'woman','🧑‍⚕️':'man','👮':'man','👸':'girl','🤴':'boy','🦹':'teen','🦸':'boy','🧑‍⚖️':'woman','🏃':'boy','🏃‍♀️':'girl','🙋':'girl','🙅':'boy','🏋️':'man','👤':'teen'})
  Object.assign(FACE,{'🙉':'ears','😤':'angry','😰':'sad','😱':'wow','😣':'tired','🤨':'think','😲':'wow','😅':'happy','🤫':'zip','🤧':'tired','🤒':'tired','😍':'happy','😞':'sad','😏':'smirk','😝':'happy','😕':'think','😆':'happy','🥶':'tired','🥺':'sad'})
  const style=document.createElement('style')
  style.textContent=`
  .ia-stage .ia-set{position:absolute;inset:0;width:100%;height:100%}
  .ia-stage .ia-person{filter:drop-shadow(0 2px 1px #3521321a)}
  .ia-stage .ia-person svg,.ia-stage .ia-art svg{width:100%;height:100%;display:block;overflow:visible}
  @keyframes iaFlutter{to{transform:rotate(-25deg) scaleY(.45)}} .ia-stage .flutter{animation:iaFlutter .34s alternate infinite ease-in-out} @keyframes trailWalk{from{transform:rotate(-21deg)}to{transform:rotate(21deg)}}
  .ia-stage .stepping .trail-leg{animation:trailWalk .19s linear infinite alternate}
  .ia-stage .stepping .trail-leg.offbeat{animation-direction:alternate-reverse}
  .ia-stage .stepping .pony-neck{transform-origin:73px 39px;animation:iaNodHorse .38s ease-in-out infinite alternate}
  @keyframes iaNodHorse{to{transform:rotate(6deg)}}
  .ia-stage .ia-art{width:1em;height:1em;isolation:isolate}
  .ia-stage .ia-actor:not(.ia-person):not(.ia-art){font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;filter:drop-shadow(0 2px 1px #382c3738)}
  .ia-stage .ia-floor::before{content:"";position:absolute;left:10%;right:10%;top:89%;height:8%;background:#553b2640;border-radius:50%;filter:blur(.021em);z-index:-1}
  .ia-stage .ia-person::before{content:"";position:absolute;left:4%;right:4%;bottom:0;height:7%;border-radius:50%;background:#62563731;filter:blur(.035em);z-index:-1}
  .ia-stage .ia-set .drift{animation:iaDrift 12s ease-in-out alternate infinite}
  .ia-stage .sway{transform-origin:50px 95px;animation:iaLean 3.6s ease-in-out infinite alternate}
  .ia-stage .wing{transform-origin:50px 50px;animation:iaFly .31s ease-in-out alternate infinite}
  .ia-stage .p-head{transform-origin:50px 89px;animation:iaLook 3.1s ease-in-out infinite}
  .ia-stage .p-eyes{transform-origin:50px 57px;animation:iaBlink 3.7s infinite}
  .ia-stage .p-body{transform-origin:50px 144px;animation:iaBreathe 2.1s ease-in-out infinite alternate}
  .ia-stage .p-arm,.ia-stage .p-leg{transform-origin:0 0}
  .ia-stage .p-arm{animation:iaWave 2.7s ease-in-out alternate infinite}
  .ia-stage .stepping .p-leg,.ia-stage .stepping .p-arm{animation:iaStep .27s ease-in-out alternate infinite}
  .ia-stage .p-right .p-leg,.ia-stage .p-left .p-arm{animation-direction:alternate-reverse}
  .ia-stage .ia-actor:nth-child(odd) :is(.p-head,.p-eyes,.sway,.p-body){animation-delay:-1.24s}
  .ia-stage .ia-actor[style*="opacity: 0;"] svg *{animation-play-state:paused}
  @keyframes iaDrift{to{transform:translateX(38px)}}
  @keyframes iaLean{from{transform:rotate(-4deg)}to{transform:rotate(6deg)}}
  @keyframes iaFly{to{transform:scaleX(.32)}}
  @keyframes iaLook{0%,100%{transform:rotate(-2deg)}45%{transform:rotate(4deg) translateY(-2px)}70%{transform:rotate(1deg)}}
  @keyframes iaBlink{0%,89%,95%,100%{transform:scaleY(1)}92%{transform:scaleY(.04)}}
  @keyframes iaBreathe{to{transform:scaleY(1.032)}}
  @keyframes iaWave{from{transform:rotate(-7deg)}to{transform:rotate(9deg)}}
  @keyframes iaStep{from{transform:rotate(-23deg)}to{transform:rotate(23deg)}}
  @media(prefers-reduced-motion:reduce){.ia-stage *{animation:none!important}}
  `
  document.head.appendChild(style)
  function person(kind,mood,shirt,pants){
    const long=/girl|woman|grandma/.test(kind),older=kind.startsWith('grand'),hair=older?'#a79ca9':long?'#583535':'#49312d'
    const worried=/sad|cry|tired|ears/.test(mood),sad=worried||mood==='angry',closed=/sleep|ears|tired/.test(mood)
    const both=fn=>[0,1].map(i=>`<g transform="${i?'translate(100 0) scale(-1 1)':''}">${fn(i)}</g>`).join('')
    let eyes=both(()=>closed?'<path d="M20 56q10 9 20 0" fill="none"/>':`<ellipse cx="30" cy="56" rx="11.7" ry="14.2" fill="#fff"/><ellipse cx="31" cy="57" rx="9" ry="11.7" fill="#92552e"/><ellipse cx="31" cy="55" rx="8" ry="10" fill="#2a1c25" stroke="none"/>${mood==='cry'?'<path d="M24 67q-9 16 1 14q7 -2 -1 -14" fill="#60ccff" stroke-width="1.6"/>':''}`)
    const mouth=mood==='smirk'?'<path d="M39 78Q55 82 63 71" fill="none"/>':mood==='zip'?'<path d="M39 77H61M45 74v6m5 -6v6m5 -6v6"/>':mood==='wow'||mood==='sleep'?'<ellipse cx="50" cy="78" rx="5" ry="6" fill="#73373a"/>':sad||mood==='think'?'<path d="M42 80Q49 72 58 79" fill="none"/>':mood==='happy'?'<path d="M36 73Q50 76 64 73Q52 99 36 73" fill="#823b46"/><path d="M43 80Q50 77 57 80Q50 87 43 80" fill="#ff8c95" stroke="none"/>':'<path d="M40 75Q50 84 61 74" fill="none"/>'
    return `<svg viewBox="0 0 100 190" preserveAspectRatio="none" stroke="#30212a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="50" cy="182" rx="48" ry="7" fill="#293030" opacity=".19" stroke="none"/>
    ${both(i=>`<g class="p-${i?'right':'left'}" transform="translate(34 136)"><g class="p-leg"><rect x="-11" width="22" height="39" rx="9" fill="${pants}"/><path d="M-10 27Q-29 30 -20 45H11V28Z" fill="#fffcdf"/><path d="M-20 39H10" stroke="${shirt}"/></g></g>`)}
    <g class="p-body">
    ${long?'<path d="M7 44Q-6 102 10 113Q50 132 90 113Q106 102 93 44" fill="'+hair+'"/>':''}
    ${both(i=>`<g class="p-${i?'right':'left'}" transform="translate(27 105)"><g transform="rotate(${mood==='ears'?146:mood==='happy'?54:18})"><g class="${mood==='ears'?'':'p-arm'}"><rect x="-9" y="4" width="18" height="37" rx="9" fill="#ffca9b"/><circle cy="39" r="10" fill="#ffca9b"/><rect x="-11" y="-6" width="22" height="25" rx="8" fill="${shirt}"/></g></g></g>`)}
    <path d="M20 111Q22 92 50 91Q78 92 80 111L82 141Q50 151 18 141Z" fill="${shirt}"/>
    <path d="M21 132Q63 148 73 105L80 140Q49 149 20 140" fill="#431c45" opacity=".19" stroke="none"/>
    <path d="M36 95Q49 118 64 95" fill="#fff8dd"/><path d="M50 111l4 7 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z" stroke="none" fill="#fff5ad"/>
    <g class="p-head">
    ${long?both(()=>`<circle cx="5" cy="32" r="17" fill="${hair}"/><circle cx="12" cy="29" r="8" fill="${shirt}"/>`):''}
    ${both(()=>'<circle cx="6" cy="62" r="10" fill="#f3a37e"/>')}
    <path d="M4 53Q3 9 50 9Q97 9 96 53C103 109 -3 109 4 53" fill="#ffd3a5"/>
    <path d="M7 66Q47 105 93 63Q85 92 50 92Q17 92 7 66" fill="#f7a87c" stroke="none"/>
    <path d="M5 56Q-9 27 12 15Q7 7 24 10Q44 -8 74 7Q107 14 96 58L86 35Q61 35 47 20Q42 30 25 34L28 24Q12 33 5 56" fill="${hair}"/>
    ${kind==='boy'?'<path d="M24 11Q34 -5 64 1L59 -6Q80 -3 85 15" fill="#49312d"/>':''}
    <path d="M22 17Q45 1 68 14Q46 10 32 20" fill="#fff4dc" stroke="none" opacity=".23"/>
    ${both(()=>`<ellipse cx="18" cy="71" rx="9" ry="4.5" fill="#fa897e" stroke="none"/><path d="${mood==='angry'?'M19 36L39 42':worried?'M20 41L38 36':'M22 39Q30 33 37 38'}" fill="none"/>`)}
    <g class="p-eyes">${eyes}${closed?'':[26,64].map(x=>`<circle cx="${x}" cy="50" r="4" fill="white" stroke="none"/><circle cx="${x+8}" cy="60" r="1.8" fill="white" stroke="none"/>`).join('')}</g>
    ${mood==='think'?'<path d="M38 79Q45 74 54 78" fill="none"/>':mouth}
    ${mood==='tired'?'<path d="M86 33Q67 59 87 54Q96 53 86 33" fill="#7cdff8" stroke-width="2"/>':''}
    ${kind==='man'||kind==='grandpa'?'<path d="M40 70Q50 63 60 70L65 73Q55 75 50 70Q45 75 35 73Z" fill="'+hair+'" stroke-width="1.5"/>':''}
    ${older?'<path d="M15 53a15 15 0 1 0 30 0a15 15 0 1 0 -30 0M45 53H55M55 53a15 15 0 1 0 30 0a15 15 0 1 0 -30 0" fill="none" stroke-width="2"/>':''}
    ${mood==='ears'?both(()=>'<path d="M6 85Q-4 83 -6 65Q-5 51 5 54Q14 59 12 73Z" fill="#ffce9b"/>'):''}
    </g></g></svg>`
  }
  let sceneId=0
  function landscape(bg){
    const id='iaVista'+(++sceneId), night=bg==='night',ice=bg==='snow',sea=bg==='sea',farm=bg==='farm'
    const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
    const path=(d,c,o=1)=>`<path d="${d}" fill="${c}" opacity="${o}"/>`
    const group=(x,y,s,art)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`
    const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
    const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
    const paint=k=>'url(#'+id+k+')'
    const defs=Object.entries({sky:night?['#1e2659','#a97ca5']:ice?['#89b9e6','#fffdf5']:['#78cbef','#fffad5'],lawn:ice?['#fff','#c1e0f7']:night?['#556792','#27365f']:farm?['#ffe49b','#c3994c']:['#d7ee92','#87cb70'],wall:bg==='school'?['#98cfc9','#eff8d6']:['#ffd4ad','#fff3d9'],wood:['#dea071','#ffdaa2'],water:['#48b4d3','#95ecdf'],leaf:['#a8d851','#348e60']}).map(([k,v])=>`<linearGradient id="${id+k}" x2="0" y2="100%"><stop stop-color="${v[0]}"/><stop offset="1" stop-color="${v[1]}"/></linearGradient>`).join('')
    const cloud=path('M0 29Q-4 15 16 14Q18 -2 39 4Q58 -13 73 13Q96 9 97 25Q117 24 117 31Q65 39 0 29','#fff',.85)
    const tuft=path('M-9 2Q-18 -18 -5 -6Q-8 -28 1 -8Q16 -24 6 0','#459861',.68)
    function blossom(x,y,s,c){
      return group(x,y,s,repeat(5,i=>dot(5*Math.sin(i*1.257),5*Math.cos(i*1.257),4.5,c))+dot(0,0,3.7,'#ffac32'))
    }
    const shrub=(x,y,s)=>group(x,y,s,path('M-80 0Q-88 -36 -52 -32Q-44 -66 -18 -50Q6 -98 34 -47Q63 -58 66 -30Q92 -32 86 0Z','#338969')+path('M-80 -6Q-88 -39 -52 -32Q-44 -68 -18 -50Q6 -98 34 -47Q68 -60 66 -30Q37 -44 24 -26Q-2 -38 -18 -14Q-53 -25 -80 -6',paint('leaf'))+repeat(13,i=>dot(-54+i*9,-13-i*19%27,i%3+1,'#d7ed81')))
    const tree=path('M-32 0Q-9 -8 -14 -82L-63 -143L-15 -112L-4 -206L12 -109L51 -133L12 -78Q8 -20 30 0Z','#975a46')+path('M-19 -4Q-4 -15 -6 -99L0 -93L3 -44L-6 -9','#cf8656')+repeat(9,i=>group(-94+i*23,-165+Math.cos(i*1.5)*14,.95,dot(0,0,42,'#23795e')+dot(-4,-10,39,paint('leaf'))+dot(-13,-1,5,'#b9e069')+dot(0,7,2,'#fff8b3')))
    const border=repeat(36,i=>{
      const x=i%2?i*5:640-i*5,y=310+i*47%56
      return group(x,y,.6+(i%4)*.26,tuft)+(i%3?blossom(x+6,y-9,.5+i%3*.27,['white','#ffe478','#ff9286'][i%3]):'')
    })
    let view=box(0,0,640,360,paint('sky'))
    if(night)view+=repeat(53,i=>dot(i*211%640,i*103%170,1+i%3*.47,'#ffefd2'))+dot(530,57,31,'#fff3ba')+dot(542,47,28,'#4d4472')
    else view+='<g class="drift">'+group(-36,39,1.34,cloud)+group(193,14,.63,cloud)+group(410,54,1.12,cloud)+group(560,5,.67,cloud)+'</g>'
    if(bg==='sky')view+=group(-60,271,2.4,cloud)+group(380,302,2.8,cloud)
    else if(sea){
      view+=path('M0 174Q37 93 84 145Q120 142 164 177M430 177Q491 161 516 138Q591 92 640 137V180','#679ca6')
      view+=box(0,172,640,188,paint('water'))+repeat(57,i=>box(i*163%640,176+i*59%172,9+i%5*7,2,'#c5f7ed',2))
      view+=path('M0 305Q130 339 266 325T640 300V360H0','#eaffee')+path('M0 316Q130 350 266 335T640 310V360H0','#ffe3a8')
    }else if(['park','farm','night','snow'].includes(bg)){
      view+=path('M0 157Q69 97 133 142Q184 79 280 154Q364 189 432 127Q520 56 640 160V260H0',night?'#414271':ice?'#93b5d2':'#85c8b1')
      view+=path('M0 139Q140 198 298 172T640 155V261H0',night?'#303659':ice?'#daeffb':'#61ae85')
      if(!night&&!ice)view+=repeat(16,i=>shrub(i*45,207,.43+i%4*.11))
      view+=path('M0 199Q157 176 360 201T640 181V360H0',paint('lawn'))
      if(farm){
        view+=group(473,101,.86,box(0,28,124,80,'#cd5946')+path('M-10 33L25 0H95L133 33Z','#684949')+box(40,55,42,53,'#fff7ce')+box(45,60,32,48,'#974b39')+box(12,44,16,17,'#fff7ce')+box(95,44,16,17,'#fff7ce'))
        view+=repeat(11,i=>path('M'+(159+i*28)+' 193l'+(i-5)*65+' 167h38Z','#b3783e',.4))
        view+=repeat(30,i=>group(i*24,207,.69,tuft))
      }else if(ice||night){
        view+=repeat(12,i=>group(i*61,193+i%4*9,.6+i%3*.23,path('M0 -95L-22 -49H-13L-35 -14H34L14 -49H23Z',night?'#232c52':'#679aa2')+box(-4,-14,8,15,'#705457')+(ice?path('M0 -95L-22 -49L-6 -59L4 -51L11 -64L22 -49Z','#fff'):'')))
        view+=repeat(32,i=>dot(i*193%640,231+i*17%118,1+i%3,ice?'white':'#ffe591'))
      }else{
        view+=path('M309 192C183 202 466 213 317 246Q73 290 133 360H470C278 283 459 249 407 222Q393 210 309 192','#f1c486')+path('M309 192Q240 204 363 216Q442 233 310 254Q114 288 150 360H452Q334 315 396 253Q452 204 309 192','#ffe5ab')
        view+=repeat(21,i=>box(i*83%630,211+i*73%125,7+i%4*3,3,'#fdf7c1',3))
        view+=group(15,234,1.21,tree)+group(633,215,1.02,tree)+shrub(17,260,.86)+shrub(625,255,.76)
        view+=repeat(18,i=>blossom(i%2?i*5:640-i*5,208+i*19%44,.58,['#ffb9ca','#fff6bd','#fff'][i%3]))+border
      }
    }else{
      const school=bg==='school',desk=bg==='desk',home=bg==='home',floor=desk?196:239
      view=box(0,0,640,360,paint('wall'))+repeat(22,i=>box(i*31,0,3,floor,'#ffffff27'))
      const windowArt=box(-10,-10,186,155,'#b7805d',10)+box(-7,-7,180,147,'#fff6df',9)+box(0,0,166,130,paint('sky'),5)+group(15,22,.75,cloud)+path('M0 104Q32 74 90 109Q135 61 166 99V130H0','#89c99b')+box(79,0,8,135,'#fffdf2')+box(0,63,166,7,'#fffdf2')+box(-19,135,204,12,'#c78859',5)+box(-19,134,204,5,'#fff3cb',3)
      view+=group(39,27,desk?.84:1,windowArt)
      view+=box(0,floor-18,640,18,'#bc825c')+box(0,floor-19,640,6,'#fff3ce')+box(0,floor,640,360-floor,paint('wood'))
      view+=repeat(6,i=>box(0,floor+6+i*22+i*i*3,640,2,'#9959353b')+repeat(4,j=>box(j*213+i%2*100,floor+6+i*22+i*i*3,2,26+i*5,'#99593530')))
      view+=path('M40 167L204 167L404 360H100','#fffada',.24)
      if(!desk)view+=box(0,0,640,8,'#ffffff81')
      if(school)view+=box(256,20,352,155,'#ab6d46',9)+box(261,24,342,144,'#eab472',8)+box(266,29,332,134,'#337e72',4)+path('M270 33H592L411 54L270 122','#64a99b',.37)+box(250,166,362,10,'#b9794c',4)+box(512,161,26,5,'white',2)+box(551,154,35,12,'#ffc364',4)
      else{
        view+=box(449,26,139,102,'#b16b47',6)+box(454,31,129,92,'#fff6d7')+box(461,38,115,78,'#ffd69d')+dot(540,61,14,'#ff9263')+path('M461 96Q487 60 520 93Q550 71 576 91V116H461','#70bba4')+path('M461 95L522 116H461','#368a80')
        const plant=repeat(7,i=>`<ellipse cx="0" cy="-45" rx="11" ry="36" fill="${['#428969','#5ca972','#97bb4b'][i%3]}" transform="rotate(${i*21-63})"/>`)+path('M-28 -12H28L19 32H-18Z','#dc7952')+box(-32,-16,64,12,'#ffb57d',5)
        view+=group(590,floor-26,.84,plant)
        if(home)view+=path('M13 6H237Q223 89 200 96L230 193H172L191 92Q200 62 201 25H52Q50 64 71 92L89 193H18L47 94Q15 65 13 6','#ec896e')
        if(desk){
          view+=box(0,190,640,170,'#ebae75')+repeat(7,i=>box(0,196+i*25,640,2,'#cf8e57'))+box(0,189,640,8,'#ffde9f')
          view+=group(554,115,1,repeat(5,i=>`<rect x="${i*9}" y="${-i%3*9}" width="7" height="72" rx="3" fill="${['#569ebc','#ec7963','#ebbb43','#759c77','#9678bf'][i]}" transform="rotate(${(i-2)*8} 20 68)"/>`)+path('M-4 29H48L40 87H4','#629ac1')+box(-6,27,56,9,'#435e80',4))
          view+=group(-22,276,.9,box(0,0,120,25,'#b45749',8)+box(0,4,114,15,'#fff3d8',4)+box(0,-26,105,25,'#358e87',8)+box(0,-21,98,15,'#fff3d8',4))
        }
        if(home)view+='<ellipse cx="321" cy="309" rx="223" ry="35" fill="#ee937e"/><ellipse cx="321" cy="309" rx="196" ry="27" fill="none" stroke="#ffc296" stroke-width="5"/>'
        if(bg==='room')view+=group(16,175,1,box(0,0,95,74,'#bd825b',6)+repeat(2,i=>box(5,5+34*i,85,30,'#f4c17b',4)+dot(47,20+34*i,4,'#875748'))+box(15,-9,50,9,'#588997',3)+box(21,-17,43,8,'#df8564',2))
      }
    }
    return '<svg class="ia-set" viewBox="0 0 640 360" preserveAspectRatio="none" aria-hidden="true"><defs>'+defs+'</defs>'+view+'</svg>'
  }
  // All props are drawn in a 100-unit square. Emoji in the source are lookup keys only.
  const props=(()=>{
    const out=Object.create(null),K='#342536',W='#fff9e9',R='#ff6359',P='#ff94b1',Y='#ffd34f',O='#f69738',G='#63be75',T='#258775',B='#5dc6ed',D='#416596',V='#a78add',N='#b76f48',A='#cedaea',S='#ffc497'
    const put=(keys,art)=>keys.split(' ').forEach(k=>out[k]=art)
    const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
    const p=(c,d)=>'<path fill="'+c+'" d="M'+d+'"/>'
    const l=(d,c=K,w=4)=>'<path fill="none" d="M'+d+'" stroke="'+c+'" stroke-width="'+w+'"/>'
    const e=(x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`
    const c=(x,y,r,f)=>e(x,y,r,r,f)
    const b=(x,y,w,h,f,r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${r}"/>`
    const g=(x,y,s,a)=>`<g transform="translate(${x} ${y}) scale(${s})">${a}</g>`
    const rot=(n,a)=>`<g transform="rotate(${n} 50 50)">${a}</g>`
    const bare=a=>'<g stroke="none">'+a+'</g>'
    const label=(txt,size=50,color=K,x=50,y=66)=>`<text x="${x}" y="${y}" fill="${color}" stroke="none" font-family="Arial,sans-serif" font-size="${size}" font-weight="900" text-anchor="middle">${txt}</text>`
    const shine=(x=28,y=27)=>bare(e(x,y,6,4,'#ffffffbd'))
    const eye=(x,y)=>c(x,y,5,K)+bare(c(x-2,y-2,2,W))
    const smile=l('40 63Q50 73 60 63')
    const star=(f=Y,n=5,k=23)=>p(f,rep(n*2,i=>[50+Math.sin(i*Math.PI/n)*(i%2?k:45),50-Math.cos(i*Math.PI/n)*(i%2?k:45)].join(' ')+(i===2*n-1?'Z':'L')))
    const spark=star(Y,4,13)
    put('✨',g(0,19,.76,spark)+g(57,1,.42,spark)+g(65,59,.31,spark))
    put('⭐',star()+shine(44,34))
    put('🌟',star()+eye(39,46)+eye(61,46)+smile)
    put('💫',rot(-25,e(49,56,47,17,'none'))+g(38,0,.67,star()))
    put('💥',star(R,9,27)+g(19,19,.62,star(Y,7,22)))
    put('💢',rep(4,i=>rot(i*90,p(R,'12 41Q40 41 37 11L48 10Q50 49 12 49Z'))))
    put('🌀',l('52 50C70 35 74 67 50 70C12 75 10 20 50 18C105 15 110 93 43 92Q15 90 7 69',D,10))
    put('〰️',l('5 55Q26 18 50 50T95 45',D,10))
    put('❌',l('18 18L82 82M82 18L18 82',R,17))
    put('✅',b(7,7,86,86,G,18)+l('23 48L43 69 77 30',W,11))
    put('🔢',b(5,5,90,90,D,14)+label('12',39,W,50,43)+label('34',39,W,50,82))
    put('🔤',b(5,17,90,66,B,13)+label('ABC',36))
    ;['1️⃣','2️⃣','3️⃣'].forEach((key,i)=>put(key,b(8,8,84,84,[B,V,G][i],15)+label(i+1,72,W,50,76)))
    put('❓',l('27 27C28 2 78 1 74 31Q74 44 51 52V60',R,13)+c(51,83,7,R))
    put('❗',p(R,'39 13Q50 2 61 13L55 62H45Z')+c(50,83,8,R))
    put('⚠️',p(Y,'50 7L96 88H4Z')+g(25,32,.5,out['❗']))
    put('💯',rot(-11,label('100',50,R)+l('12 73H88M24 83H72',R,5)))
    put('🛑',p(R,'32 6H68L94 32V68L68 94H32L6 68V32Z')+b(20,43,60,14,W))
    put('🚫',c(50,50,42,'none')+l('19 19L81 81',R,10)+c(50,50,37,'none').replace('ellipse','ellipse stroke="'+R+'" stroke-width="8"'))
    put('⭕',out['🚫'].replace(l('19 19L81 81',R,10),''))
    put('➖',b(8,42,84,16,D))
    put('🟰',b(8,29,84,14,D)+b(8,57,84,14,D))
    put('➡️',p(B,'6 37H54V13L96 50 54 87V63H6Z'))
    put('↕️',p(T,'50 5L76 30H60V70H76L50 95 24 70H40V30H24Z'))
    put('↩️',p(B,'4 37L40 8V25Q95 19 91 87Q79 44 40 50V68Z'))
    put('🔁',p(G,'7 43Q7 19 30 19H65V6L92 28 65 48V35H26V43Z')+rot(180,p(G,'7 43Q7 19 30 19H65V6L92 28 65 48V35H26V43Z')))
    ;['🟥','🟦','🟨','🟩','⬛'].forEach((key,i)=>put(key,b(4,4,92,92,[R,B,Y,G,K][i],9)+l('14 35V15H39','#ffffff88',5)))
    put('⚫',c(50,50,42,K)+shine());put('⚪',c(50,50,42,W))
    const heart=f=>p(f,'50 91C-39 33 23 -12 50 29C77 -12 139 33 50 91Z')+shine(27,30)
    put('❤️',heart(R));put('💛',heart(Y));put('💗',heart(P)+bare(g(22,23,.56,heart(R))))
    put('💖',heart(R)+g(49,0,.5,spark));put('💔',heart(R)+l('50 29L38 47 60 54 47 76 50 89',W,6))
    put('💕',g(0,25,.71,heart(P))+g(52,1,.49,heart(R)))
    put('💞',out['💕']+l('10 41Q10 12 46 16M92 51Q95 81 70 85',R,5))
    put('💬',p(W,'27 75C-15 57 4 12 48 12C106 10 113 79 51 79L20 93Z')+rep(3,i=>c(29+21*i,46,3,D)))
    put('💭',p(W,'19 60C-4 51 3 25 22 24Q27 -4 54 12Q77 2 84 29C112 46 84 75 67 65Q44 86 19 60')+c(21,79,7,W)+c(9,91,3,W))
    put('🗯️',star(W,10,32)+g(31,22,.52,out['❗']))
    put('💤',label('Z',48,D,69,44)+label('Z',35,B,28,64)+label('Z',26,D,61,88))
    const drop=p(B,'50 6Q63 33 77 49A31 31 0 1 1 23 49Z')+l('32 58Q28 69 40 75',W,5)
    put('💧',drop);put('💦',rot(27,g(2,5,.63,drop)+g(56,28,.43,drop)+g(35,66,.36,drop)))
    const cloud=p(W,'22 68C-4 68 1 33 22 36C25 3 67 3 70 34C99 24 108 68 82 68Z')+bare(p(A,'10 57Q37 66 92 52Q87 66 79 66H22Z'))
    put('☁️',cloud);put('🌧️',cloud+rep(4,i=>l((24+i*18)+' 76l-6 14',D,6)))
    put('⚡',p(Y,'48 5H80L57 39H84L27 95 41 57H15Z'))
    put('⛈️',out['🌧️']+g(18,36,.66,out['⚡']))
    put('❄️',rep(6,i=>rot(i*60,l('50 50V6M38 15L50 27 62 15',B,5))))
    put('🌨️',cloud+rep(3,i=>g(8+29*i,68,.27,out['❄️'])))
    put('🌫️',rep(4,i=>b(7+i%2*14,16+i*19,73,10,A)))
    put('☀️',rep(12,i=>rot(30*i,l('50 4V13',O,6)))+c(50,50,29,Y)+shine(38,37))
    put('🌙',p(Y,'62 6C-15 4 -5 116 74 89Q89 82 94 62C40 80 20 27 62 6')+g(52,13,.37,spark))
    put('🌑',c(50,50,44,D)+bare(c(29,40,13,K)+c(66,66,17,K)+c(55,23,7,K)))
    put('🌏',c(50,50,44,B)+p(G,'10 36Q24 3 54 7L62 25 45 28 42 45 28 49 21 33ZM47 59L79 45 89 65 64 84 52 78Z'))
    put('🌈',rep(6,i=>l((6+6*i)+' 72a'+(44-i*6)+' '+(44-i*6)+' 0 0 1 '+(88-12*i)+' 0',[R,O,Y,G,B,V][i],7))+g(0,57,.35,cloud)+g(65,57,.35,cloud))
    put('💨',l('9 32H62C91 32 69 2 58 16M16 52H80Q95 51 90 39M5 70H57Q80 81 56 91',D,7))
    put('🌬️',g(0,3,.67,cloud)+g(39,36,.61,out['💨'])+eye(37,26))
    put('🌊',p(B,'4 88Q25 78 33 42C43 1 94 7 96 49C75 26 60 58 93 88Z')+p(W,'30 54C41 0 92 5 96 49Q59 19 59 48Q38 34 30 54')+l('14 86Q51 83 51 57',W))
    put('🧊',p('#b7ebff','7 23L63 8 93 29V80L35 94 7 72Z')+l('7 23L35 45 93 29M35 45V94')+l('49 55L66 50',W,7))
    put('⛰️',p(T,'4 85L34 29 46 45 63 13 97 85Z')+p(G,'63 13L63 85H27Z'))
    put('🏔️',out['⛰️']+p(W,'44 50L63 13 84 56 70 48 61 55 56 44Z'))
    put('🪨',p('#96a3bb','6 70L24 30 61 15 83 33 95 76 67 88 20 86Z')+l('24 30L48 43 83 33M48 43L36 84'))
    const leaf=p(G,'15 83Q5 17 89 8Q95 96 15 83')+l('6 94L71 29M40 61V37M31 71L60 68',T)
    put('🍃',leaf);put('🍂',rot(34,g(0,4,.65,leaf.replace(G,O)))+g(46,44,.53,leaf.replace(G,Y)))
    put('🌱',l('49 93V47',T,6)+g(39,6,.61,leaf)+rot(-90,g(34,0,.58,leaf)))
    put('🌿',l('19 90L65 18',T,6)+rep(3,i=>g(13+17*i,57-25*i,.39,leaf))+rot(-75,g(24,5,.41,leaf)))
    put('🌾',l('13 90Q39 17 84 16',N)+rep(5,i=>rot(28,e(27+i*9,72-i*15,8,13,Y))))
    put('🌲',b(41,64,18,31,N)+p(T,'50 4L17 42H29L9 64H23L7 81H93L77 64H91L71 42H83Z'))
    put('🌳',b(41,49,18,46,N)+p(G,'18 69Q-8 47 18 32Q11 9 40 13Q60 -5 76 18Q97 20 88 43Q107 73 65 70Q49 86 18 69')+l('50 90V45M50 61L32 48M50 68L67 51',N,6))
    put('🪴',g(8,0,.84,out['🌿'])+p(O,'22 57H78L70 94H30Z')+b(16,50,68,14,R))
    put('🍀',rep(4,i=>rot(90*i,g(29,3,.42,heart(G))))+c(50,50,6,Y))
    put('🥀',l('28 94Q24 6 61 28',T,7)+p(R,'59 22Q90 19 87 65L72 60 60 69 50 55 38 58Q36 30 59 22'))
    put('🪷',rep(5,i=>rot(i*32-64,e(50,37,14,32,P)))+p(G,'6 73Q50 65 94 73Q50 104 6 73'))
    // Classroom supplies, tools and toys
    const page=p(W,'17 6H63L84 27V94H17Z')+p(A,'63 6V27H84Z')+rep(4,i=>l('29 '+(39+12*i)+'h39',D,3))
    put('📄',page);put('📜',b(16,12,66,77,'#ffdc9c')+b(9,6,78,13,S)+b(9,81,78,13,S)+rep(4,i=>l('31 '+(33+12*i)+'h37',N,3)))
    put('📰',b(6,12,88,78,W)+b(14,22,70,9,D)+b(14,40,29,27,B)+rep(4,i=>l('52 '+(41+9*i)+'h32'))+l('14 78H84'))
    const pencil=rot(38,b(39,5,22,65,Y)+b(39,4,22,16,P)+p(S,'39 69H61L50 95Z')+p(K,'46 85H54L50 95Z'))
    put('✏️',pencil);put('📝',g(0,6,.88,page)+g(36,10,.67,pencil))
    put('🖍️',rot(44,b(37,21,26,72,R)+p(R,'37 21L50 4 63 21Z')+b(37,37,26,38,P)))
    put('🖌️',rot(35,b(44,5,12,63,R)+p(K,'44 62Q24 77 35 97Q65 83 56 62Z')+b(40,52,20,14,Y)))
    put('🎨',p(S,'67 92C9 104 -12 34 27 13C63 -7 112 34 87 64C77 74 64 56 56 67Q53 77 67 92Z')+[R,Y,G,B,V].map((f,i)=>rot(i*49-98,c(50,22,8,f))).join(''))
    put('✂️',p(A,'22 5L69 70 78 5 34 70Z')+l('23 6L74 72M78 6L27 73',D,6)+c(50,43,5,Y)+c(25,79,14,R)+c(75,79,14,R)+c(25,79,6,W)+c(75,79,6,W))
    const book=f=>b(15,7,70,87,f,9)+b(19,74,67,17,W)+l('29 10V71')+b(39,23,34,18,W)
    ;['📓','📒','📗','📘','📕'].forEach((k,i)=>put(k,book([D,Y,G,B,R][i])))
    put('📚',rep(3,i=>g(9+i%2*8,11+i*26,1,b(0,0,73,24,[R,B,G][i])+b(11,5,63,14,W))))
    put('📖',p(W,'5 17Q27 10 50 24Q75 10 95 17V83Q67 78 50 90Q21 76 5 83Z')+l('50 24V89')+rep(4,i=>l('14 '+(32+i*11)+'l26 5m20 0l26 -5',D,3)))
    put('📅',b(10,14,80,78,W)+b(10,14,80,22,R)+l('27 6V23M73 6V23')+label('15',43,K,50,79))
    put('🎒',b(33,6,34,21,Y)+b(11,19,78,75,B,20)+b(22,53,56,34,Y,10)+b(38,29,24,13,W)+l('24 64H77'))
    put('📌',rot(42,l('50 60V95',D,6)+p(R,'32 18H68V46L82 59H18L32 46Z')+b(24,7,52,14,R)))
    put('🔍',l('61 61L90 90',K,15)+l('61 61L90 90',N,8)+c(40,40,34,B)+c(40,40,27,'#d8f5ff')+shine())
    put('🪄',rot(41,b(44,23,12,71,D)+g(23,-1,.54,star())+g(64,39,.27,spark)))
    put('🎲',rot(-14,b(12,12,76,76,W,13)+c(50,50,7,R)+rep(4,i=>rot(90*i,c(28,28,6,D)))))
    put('🃏',rot(13,b(20,7,60,86,W)+g(22,21,.56,heart(R))+c(30,17,3,R)+c(70,83,3,R)))
    put('🖼️',b(4,11,92,78,N)+b(11,18,78,64,B)+c(66,36,10,Y)+p(G,'11 82V67L33 41 54 64 68 51 89 73V82Z'))
    put('🎁',b(12,37,76,56,R)+b(6,27,88,19,R)+p(Y,'50 29C-3 30 27 -17 50 24C73 -17 103 30 50 29')+b(41,27,18,66,Y))
    put('🎀',p(P,'51 43L13 92 33 85 43 94 52 54 62 94 74 85 91 92Z')+p(R,'50 40Q2 -20 6 47Q7 86 50 44Q96 84 94 44Q94 -18 50 40')+b(39,29,22,24,P))
    put('🎈',l('50 65Q68 76 42 96')+e(50,37,30,33,R)+shine(37,22)+p(P,'50 69L44 77H56Z'))
    put('🎉',p(O,'6 94L25 30 70 76Z')+l('17 58L43 81M48 43Q42 19 63 12M65 59Q80 39 94 63',V,6)+g(55,5,.43,star())+c(22,12,6,B)+c(88,83,6,R))
    put('🏆',l('25 23Q-16 17 30 56M75 23Q116 17 70 56',N,7)+b(43,54,14,27,Y)+p(Y,'19 12H81Q81 69 50 69Q19 69 19 12')+b(21,79,58,14,N)+g(33,20,.34,star(W)))
    put('🥇 🏅',p(B,'12 6H34L50 30 66 6H88L57 54H42Z')+c(50,63,31,Y)+g(26,39,.48,star(W)))
    put('👑',p(Y,'8 24L33 44 50 10 68 44 93 24 83 82H17Z')+b(16,70,68,14,O)+c(50,52,9,R))
    put('💎',p(B,'5 34L23 12H77L95 34 50 91Z')+l('5 34H95M26 34L50 91 74 34 50 12 26 34',D,3)+shine())
    put('🔔',c(50,14,9,O)+c(50,79,13,O)+p(Y,'9 78Q22 65 22 45C22 5 78 5 78 45Q78 65 91 78Z')+l('34 46Q34 34 43 32',W,5))
    put('💡',p(Y,'34 75C36 62 15 60 17 34C20 -6 81 -4 83 35Q84 53 66 73Z')+l('41 68L36 43 50 51 64 43 59 68')+b(34,69,32,21,A)+l('36 80H64')+shine(34,27))
    const clock=c(50,53,38,W)+l('50 29V54L68 64',D,6)+c(50,54,4,R)
    put('⏰',l('31 81L22 94M69 81L78 94',K,7)+c(20,23,14,R)+c(80,23,14,R)+clock)
    put('⏱️',b(39,4,22,15,A)+clock+l('50 54L36 68',R))
    put('⏳',p('#c5f1ff','22 13H78Q77 41 55 50Q79 62 78 87H22Q22 62 45 50Q22 41 22 13')+bare(p(O,'30 30H70L50 50 70 83H30L50 50Z'))+b(13,5,74,11,N)+b(13,84,74,11,N))
    put('🔒',b(24,8,52,70,A,24)+b(36,19,28,44,W,12)+b(12,42,76,52,Y,9)+c(50,63,7,K)+l('50 66V79',K,7))
    put('🔑',rot(43,b(44,39,13,54,Y)+c(50,27,22,Y)+c(50,27,9,W)+l('57 85H72M57 72H66',O,8)))
    put('🔨',rot(36,b(43,30,14,65,N)+p(A,'13 11H63L91 31H65V41H13Z')))
    put('⛏️',rot(38,b(43,20,14,75,N)+p(A,'4 38Q50 -14 96 38Q50 19 4 38')))
    put('🛠️',rot(-82,out['⛏️'])+out['🔨'])
    put('🔪',rot(40,p(A,'32 64Q29 9 60 4V64Z')+b(46,62,16,33,N)))
    put('🏹',rot(39,l('17 5Q86 50 17 95Z',N,6)+g(21,10,.8,out['➡️'])))
    put('🛡️',p(D,'50 6L90 19Q95 72 50 95Q5 72 10 19Z')+p(B,'50 15L81 25Q84 66 50 83Z')+g(26,21,.48,star()))
    put('⚖️',l('50 9V87M12 26H88M22 27L6 63H38L22 27M78 27L62 63H94L78 27',N,5)+p(Y,'5 61H39Q23 90 5 61M61 61H95Q77 90 61 61')+b(29,85,42,9,Y))
    put('🪶',rot(34,p(A,'50 5Q17 38 46 83Q84 58 50 5')+l('50 27V95M51 57L63 44M49 66L37 56',D)))
    put('🎵',p(D,'36 19L89 6V70H80V26L45 35V80H36Z')+e(28,79,16,12,D)+e(72,68,16,12,D))
    put('🎶',g(0,2,.69,out['🎵'])+g(36,40,.61,out['🎵'].replaceAll(D,V)))
    put('🎤',rot(37,p(D,'32 40H68L58 94H42Z')+c(50,30,26,A)+l('28 30H72M50 8V50',D)))
    put('🥁',b(10,28,80,60,R,13)+l('12 44L27 82 43 44 59 82 75 44 88 77',Y,6)+e(50,30,40,15,W)+l('8 6L35 29M91 5L66 28',N,7))
    put('🎹',b(4,16,92,69,K)+rep(6,i=>b(7+i*15,25,14,56,W,2))+rep(5,i=>i===2?'':b(16+i*15,22,10,33,K,2)))
    put('🎸 🪕',rot(42,e(50,69,27,25,O)+e(50,47,21,14,O)+b(44,7,12,53,N)+b(40,4,20,17,S)+c(50,61,9,K)+l('37 80H63')))
    put('⚽',c(50,50,44,W)+star(K,5,14).replace('fill="'+K+'"','fill="'+K+'" transform="translate(25 25) scale(.5)"')+rep(5,i=>rot(i*72,l('50 31V12')+p(K,'34 10Q50 3 66 10L50 21Z'))))
    put('🏀',c(50,50,44,O)+l('50 6V94M6 50H94M22 17Q53 50 22 83M78 17Q47 50 78 83'))
    put('🥅',b(9,20,82,63,W)+rep(6,i=>l((14+i*14)+' 23V80M12 '+(25+i*10)+'H88',D,2))+l('8 85V19H92V85',R,7))
    put('🏁 🚩',l('16 7V94',N,7)+b(17,9,75,48,R,1))
    put('🏁',out['🏁']+bare(rep(15,i=>b(18+i%5*14.6,10+Math.floor(i/5)*15.4,15,16,i%2?W:K,0))))
    put('🎬',b(12,32,78,59,D)+rot(-15,b(14,14,78,18,K)+rep(4,i=>l((21+i*19)+' 28l8 -10',W,6)))+p(W,'40 45L68 61 40 78Z'))
    // Streets, vehicles and furniture
    const window=b(0,0,15,17,B,2)+l('3 10L9 4',W,2)
    const house=b(14,40,72,52,S)+p(R,'4 44L50 5 96 44Z')+b(40,57,21,35,N)+g(20,54,1,window)+g(66,54,1,window)
    put('🏠',house);put('🏡',g(0,10,.88,house)+g(57,51,.44,out['🌳']))
    put('🏪',b(10,27,80,64,W)+b(19,51,36,27,B)+b(61,49,21,42,T)+rep(5,i=>b(5+i*18,14,18,28,i%2?W:R,7)))
    const block=b(18,6,64,87,A)+rep(6,i=>g(26+i%2*29,15+Math.floor(i/2)*24,1.2,window))
    put('🏢',block);put('🏥',block+b(28,11,44,43,W)+l('50 19V46M36 33H64',R,9))
    put('🏫',g(0,17,.81,block)+g(40,17,.81,block)+g(14,4,.73,house)+g(35,15,.3,clock)+b(43,66,15,26,N))
    put('🏰',b(9,32,82,60,A)+b(35,16,30,69,W)+p(R,'5 34L19 7 32 34ZM33 25L50 3 67 25ZM68 34L81 7 95 34Z')+p(N,'37 92V73Q50 50 63 73V92Z')+g(43,35,1,window))
    put('🚪',b(16,5,68,90,N)+b(25,12,50,76,S)+c(63,56,5,O))
    put('🚧',l('22 41V93M78 41V93',K,8)+b(5,30,90,35,Y)+rep(4,i=>l((12+21*i)+' 60l11 -25',K,8))+c(20,20,8,R)+c(80,20,8,R))
    put('🏗️',l('21 93V13H38V93M5 25H93L38 6 15 24',O,8)+l('78 25V57M24 27L36 45 24 63 36 81')+b(62,57,31,22,N))
    put('🛣️',p('#726e82','7 93L39 7H61L93 93Z')+l('50 15V28M50 44V76',W,6))
    put('🕳️',e(50,58,46,24,N)+e(50,60,40,19,K))
    put('🧱',rep(6,i=>b(6+i%2*44,15+Math.floor(i/2)*24,44,24,i%3?R:O,2)))
    put('🪵',p(N,'25 87L84 50Q98 17 68 10L13 44Z')+e(24,65,20,23,S)+e(24,65,11,13,N)+l('44 43L75 23M51 58L87 36',S,3))
    put('🚦',b(29,4,42,92,K,12)+[R,Y,G].map((f,i)=>c(50,22+i*28,12,f)).join(''))
    put('🚨',p(R,'18 80V48Q20 10 50 12Q81 10 82 49V80Z')+b(9,77,82,14,D)+l('31 50Q31 35 43 30',W,7))
    const wheel=(x,y)=>c(x,y,11,K)+c(x,y,5,A)
    const ride=(f,bus=false)=>b(9,24,70,48,B,12)+l('42 25V52')+b(4,48,92,29,f,8)+b(79,55,15,9,Y)+wheel(24,78)+wheel(76,78)+(bus?l('23 25V51M62 25V51'):'')
    put('🚗',ride(R));put('🚙',ride(B));put('🚌',ride(Y,true))
    put('🚓',ride(W)+g(34,-2,.31,out['🚨'])+b(37,54,26,15,D))
    put('🚚',ride(G)+b(4,11,50,54,O))
    put('🚒',ride(R)+l('5 15H91M5 26H91',D,5)+rep(7,i=>l((8+i*13)+' 16V26',D,3)))
    put('🚆',b(16,5,68,80,A,17)+b(23,16,54,35,B)+c(33,67,7,Y)+c(67,67,7,Y)+l('30 85L19 95M70 85L81 95'))
    put('🚲',c(23,68,19,'none')+c(77,68,19,'none')+l('23 68L36 41H66L48 68H23M48 68L31 30M77 68L62 20H79M22 29H42',R,5))
    put('✈️',rot(43,p(W,'44 15Q50 -3 56 15L60 38 94 56V66L59 57 56 78 70 88V94L50 90 30 94V88L44 78 41 57 6 66V56L40 38Z')+l('46 23H54',B,6)))
    put('🚁',l('50 36V13M14 13H87M36 87H90M57 76V86')+p(Y,'42 49L5 27 12 56 49 66Z')+e(64,55,30,24,R)+b(62,37,26,21,B,8))
    put('🛶',p(O,'5 55Q51 69 95 55Q72 96 27 86Z')+rot(52,b(47,7,7,60,N)+b(40,63,20,32,Y)))
    put('⛵',p(N,'5 70H95L77 91H23Z')+p(W,'46 6V65H7Z')+p(R,'54 18V65H88Z'))
    put('⛺',p(O,'4 88L42 9 76 88Z')+p(Y,'42 9H65L97 88H76Z')+p(K,'23 88L42 47 60 88Z'))
    put('☂️',l('50 6V81Q45 99 33 82')+p(R,'5 52Q10 11 50 11Q90 11 95 52Q79 39 65 53Q50 39 35 53Q21 39 5 52')+p(P,'35 53Q36 27 50 11Q64 28 65 53Q50 39 35 53'))
    put('🏖️',e(50,80,47,14,Y)+rot(19,g(12,3,.85,out['☂️'])))
    put('🏝️',e(50,84,46,12,Y)+l('48 82Q64 53 44 31',N,9)+rep(5,i=>rot(i*72,g(34,4,.4,leaf))))
    put('📦',p(S,'6 24L46 5 94 22V74L53 95 6 77Z')+l('6 24L53 43 94 22M53 43V95')+l('27 15L74 34V52',N,9))
    put('🪑',l('21 9V92M78 58V92',N,9)+b(15,11,48,31,O)+b(16,52,68,14,O))
    const sofa=f=>b(13,18,74,65,f,15)+b(15,54,70,26,f)+b(5,42,20,45,f,9)+b(75,42,20,45,f,9)+l('23 84V93M78 84V93',K,6)
    put('🛋️',sofa(R));put('💺',g(8,2,.85,sofa(D))+b(32,10,37,22,A)+b(33,77,34,15,K))
    put('🛏️',l('10 26V87M92 47V87',N,8)+b(8,48,84,26,B)+b(13,36,30,15,W))
    put('🗄️',b(13,5,74,90,D)+rep(3,i=>b(19,11+i*28,62,23,A)+l('43 '+(19+i*28)+'h14')))
    put('🗃️',b(14,14,72,68,A)+b(20,25,62,56,Y)+b(6,39,88,49,N)+b(28,50,44,18,W))
    put('🪞',b(43,68,14,26,N)+e(50,39,34,36,Y)+e(50,39,27,29,B)+l('33 46L53 24M44 54L59 38',W))
    put('🧹',rot(31,b(46,4,8,69,N)+p(Y,'39 57H61L81 91H19Z')+l('43 74L38 90M57 74L62 90',O)))
    put('🪮',b(12,24,76,18,V)+rep(8,i=>l((16+i*10)+' 41v31',K,5)))
    put('🧼',b(9,38,82,46,P,18)+c(30,30,13,B)+c(63,16,9,B)+shine())
    put('🧴',b(26,26,48,68,B,12)+b(37,15,26,14,W)+l('50 15V6H76',D,6)+g(33,35,.34,drop))
    put('🚰',l('15 75V43Q15 18 42 23H72V40M42 22V9M30 9H54',D,11)+g(54,43,.37,drop)+b(6,80,89,12,A))
    put('🚿',l('15 91V26Q37 4 53 29',D,9)+rot(-32,b(38,25,48,17,B))+rep(4,i=>l((41+i*10)+' 49l12 21',B)))
    put('🪣',e(50,40,34,35,'none')+p(B,'13 35H87L77 89H23Z')+e(50,35,37,9,D))
    put('🗑️',p(A,'20 25H80L73 93H27Z')+b(13,16,74,12,D)+b(39,6,22,10,D)+l('40 42V78M60 42V78',D))
    put('🛢️',b(19,9,62,82,D,11)+e(50,14,30,8,A)+l('17 35H83M17 72H83',K,6))
    put('📱',b(22,4,56,92,D,10)+b(28,12,44,65,B)+c(50,86,4,W)+l('36 41L53 24',W))
    put('💻',b(11,11,78,58,D)+b(18,18,64,44,B)+p(A,'11 69H89L97 87H3Z'))
    put('📺',l('30 8L50 26 69 6M23 84V93M77 84V93')+b(5,25,90,61,N)+b(12,31,56,48,B)+c(82,42,6,Y)+c(82,65,6,W))
    put('☎️',p(R,'26 34H74L92 88H8Z')+p(R,'7 43Q-1 7 50 8Q101 7 93 43H71V27H29V43Z')+c(50,60,18,W)+c(50,60,7,R))
    put('📸',b(33,14,36,20,K)+b(6,25,88,60,D)+c(51,55,24,W)+c(51,55,17,K)+shine(44,49)+b(78,33,9,8,Y))
    put('🎮',p(D,'30 21H70Q91 15 95 77Q93 95 67 65H33Q7 95 5 77Q9 15 30 21')+l('19 43H43M31 32V54',W,6)+c(66,46,5,Y)+c(79,36,5,R))
    put('📣 🔉',p(Y,'18 34H38L72 10V90L38 66H18Z')+b(8,30,23,40,R))
    put('📢 🔊',out['🔉']+l('82 34Q95 50 82 66',D,6))
    put('🔇',out['🔉']+l('12 12L88 88',R,9))
    const chart=b(7,9,86,83,W)+l('24 22V76H84',D)
    put('📈',chart+l('30 63L46 45 59 52 79 25',R,7));put('📉',chart+l('30 27L46 47 59 38 79 66',B,7))
    put('📊',chart+rep(3,i=>b(31+i*17,58-i*14,11,16+i*14,[Y,G,R][i],1)))
    // Food and everyday objects
    const bowl=p(B,'6 50H94Q88 91 50 91Q12 91 6 50Z')+l('20 69Q50 78 80 69',W,5)
    put('🍚',e(50,49,40,29,W)+bowl)
    put('🍲',bowl+e(50,49,44,15,O)+c(35,47,7,R)+c(62,51,6,G)+l('30 32Q38 23 29 12M53 27Q62 20 51 6',D))
    put('🍵',e(80,57,15,14,W)+bowl+e(48,48,41,11,G)+l('36 31Q46 24 35 11M60 27Q51 22 59 9',D))
    put('🍽️',c(50,52,30,W)+c(50,52,21,A)+l('10 18V86M3 19V40H17V19M91 18V86')+e(91,32,7,14,A))
    put('🍳',rot(-35,b(51,45,48,13,D)+c(38,51,36,K)+c(38,51,28,W)+c(38,51,14,Y)))
    put('🍱',b(4,12,92,77,R)+b(12,19,44,63,W)+c(34,49,10,R)+b(62,20,25,25,Y)+c(75,65,13,G))
    put('🥟',rot(-23,p(W,'6 61Q48 -29 94 61Q54 110 6 61')+rep(5,i=>l((24+i*12)+' '+(41-Math.sin(i*.8)*14)+'l6 14',N,3))))
    put('🍞',p('#ffc26b','20 89V48C-20 8 119 -18 80 48V89Z')+bare(b(28,29,44,51,'#ffecb1',9)))
    put('🍕',rot(-19,p(Y,'8 26Q49 4 92 26L50 94Z')+l('9 25Q49 3 91 25',N,10)+c(35,37,8,R)+c(66,35,7,R)+c(51,59,8,R)))
    put('🥕',rot(35,l('50 28L34 9M50 29V5M51 28L67 9',G,9)+p(O,'25 35Q50 11 75 35Q75 66 50 95Q24 62 25 35')+l('28 45H45M66 58H52',N)))
    put('🍎',l('50 31L44 6',N,6)+g(48,0,.33,leaf)+p(R,'50 30C-3 -1 -5 104 50 89C105 104 103 -1 50 30')+shine(28,41))
    put('🍑',g(44,1,.41,leaf)+p(P,'50 91Q-23 61 22 26Q37 16 53 29Q77 16 88 41Q100 67 50 91')+l('52 30Q74 44 56 72',R))
    put('🍇',rep(9,i=>c([48,32,63,18,48,78,30,63,46][i],[81,63,63,41,41,41,26,26,56][i],14,V))+g(46,-2,.38,leaf))
    put('🍈',c(50,56,38,G)+l('48 19L53 7H72M50 20Q13 51 50 94Q89 56 50 20M14 42L86 67M18 72L81 35',W,3))
    put('🍓',p(R,'49 93Q-21 27 48 22Q120 23 49 93')+p(G,'15 21L40 19 50 4 61 19 90 20 62 31 50 40 34 30Z')+bare(rep(6,i=>c([31,45,65,39,58,50][i],43+i*6,3,Y))))
    put('🥚',p(W,'50 5C87 4 112 92 50 94C-12 92 13 4 50 5')+shine(35,32))
    put('🍪',c(50,50,43,'#e9a55d')+rep(7,i=>c(50+Math.cos(i*2.4)*i*5,50+Math.sin(i*2.4)*i*5,5,N)))
    put('🍩',c(50,50,43,N)+c(50,46,39,P)+c(50,46,12,W)+rep(9,i=>rot(40*i,l('48 17l5 7',[W,B,Y][i%3],5))))
    put('🥧',p(N,'5 47H95L81 83H19Z')+e(50,45,45,23,O)+rep(3,i=>l((30+i*20)+' 53l9 -14',W,5)))
    put('🍦',p(O,'26 48H74L50 94Z')+c(50,32,26,P)+b(19,43,62,13,W))
    put('🧁',p(B,'16 45H84L74 91H26Z')+p(P,'15 53Q6 32 29 30Q27 13 49 16Q69 10 71 28Q95 34 84 53Z')+c(50,12,8,R))
    put('🍰',p(Y,'10 42L86 19V80L10 90Z')+l('13 66L83 52',R,9)+p(W,'10 42L53 8 86 19 86 36 10 56Z')+c(49,25,10,R))
    put('🎂',b(9,40,82,49,P)+l('12 69H88',W,9)+e(50,40,41,12,W)+rep(3,i=>b(26+i*20,17,8,23,B)+c(30+i*20,11,5,Y)))
    put('🍭',rot(31,b(46,39,8,56,S)+c(50,33,29,P)+g(26,7,.5,out['🌀'].replace(D,W))))
    put('🍯 🫙',b(19,21,62,71,'#d9eff2',17)+b(23,10,54,15,N)+l('31 39V57',W,6))
    put('🍯',out['🍯']+b(23,44,54,44,Y,12)+p(O,'21 25H79V36Q59 31 55 56Q45 65 40 38L21 40Z'))
    put('🥛',p('#cce6f8','18 11H82L74 91H26Z')+p(W,'22 34H78L73 90H27Z'))
    put('🥤',out['🥛'].replace(W,R)+l('48 50L60 8H79',D,6))
    put('🍶 🏺',p('#fec08c','35 9H65Q49 33 80 50Q90 68 68 92H32Q10 67 20 50Q51 33 35 9')+b(31,6,38,11,N)+l('23 58H77M22 68H79',R))
    put('🍶',out['🍶'].replace('#fec08c',W).replaceAll(R,D)+b(68,66,25,26,B))
    put('🍼',rot(30,b(28,28,44,65,W,12)+b(24,21,52,14,B)+p(S,'34 21Q40 1 50 4Q60 1 66 21Z')+l('31 47H47M31 61H43M31 73H47')))
    put('💊',rot(39,b(29,6,42,88,W,21)+p(R,'29 51V27A21 21 0 0 1 71 27V51Z')+shine(41,23)))
    put('🩹',rot(44,b(32,4,36,92,S,17)+b(34,32,32,36,W)+c(50,18,2,N)+c(50,81,2,N)))
    put('🌡️',b(39,5,22,74,W,12)+c(50,76,19,R)+l('50 74V31',R,9)+l('67 16H77M67 32H77M67 48H77'))
    put('🔥',p(R,'44 5Q72 17 64 49L83 30Q108 91 49 94Q0 90 18 39L32 51Q51 34 44 5')+p(Y,'52 48Q82 85 50 93Q20 85 52 48'))
    put('🏮',l('50 3V94',N,9)+e(50,45,33,36,R)+e(50,45,14,36,O)+b(31,6,38,10,Y)+b(31,74,38,10,Y))
    put('🧨',rot(23,l('50 29Q71 15 73 14')+b(28,25,44,69,R)+l('30 39H70M30 81H70',Y,8)+g(54,-3,.39,spark)))
    put('🪙',c(50,50,44,O)+c(50,50,35,Y)+label('$',53,N))
    put('💰',p(Y,'34 24L23 5H77L65 25C126 97 74 94 45 94Q-25 91 34 24')+b(29,20,42,12,N)+label('$',53,N,50,80))
    put('💌',b(6,20,88,62,W)+l('7 21L50 57 93 21')+g(29,31,.42,heart(R)))
    put('👜',b(31,8,38,60,'none',17)+b(10,34,80,58,N,14)+l('13 51Q50 73 87 51')+b(43,53,14,15,Y))
    put('👛',b(11,26,78,61,P,25)+l('19 39Q50 19 81 39',Y,6)+c(42,22,8,Y)+c(58,22,8,Y))
    put('🛍️',g(2,1,.77,out['👜'].replace(N,B))+g(33,28,.68,out['👜'].replace(N,R)))
    put('🧳',b(37,7,26,24,'none')+b(5,27,90,60,O,12)+l('20 29V85M80 29V85',N,8)+b(40,41,20,13,W))
    put('🧺',e(50,43,32,34,'none')+p(O,'6 41H94L80 90H20Z')+l('13 57H87M17 72H83M32 44L38 88M67 44L62 88',N))
    put('🛒',p(A,'18 24H94L81 62H30Z')+l('6 10H17L34 76H81M39 26L47 62M67 26L63 62M25 44H88')+wheel(36,84)+wheel(78,84))
    put('👕',p(B,'34 8Q50 31 66 8L96 31 81 53 72 45V91H28V45L19 53 4 31Z')+g(36,36,.28,star()))
    put('🧥',out['👕'].replace(B,O)+l('50 24V90M31 11L50 39 69 11'))
    put('👖',p(D,'23 6H77L87 94H56L50 44 43 94H13Z')+l('24 20H76',S,6))
    put('🎩',e(50,74,46,15,K)+p(D,'19 14H81L75 74H25Z')+b(23,54,54,14,R))
    put('👟 🥾',p(N,'10 22H43Q54 50 85 55Q96 59 95 79H8Z')+b(6,72,90,13,W)+l('41 40L54 34M50 50L63 44',W,5))
    put('👟',out['👟'].replace(N,B).replace('10 22H43','10 42H43'))
    put('🧦',p(R,'40 10H78V70Q71 97 21 90Q1 72 39 57Z')+b(34,7,49,19,W)+l('40 41H77',Y,6))
    put('🧵',b(22,12,56,77,R)+b(12,6,76,13,N)+b(12,81,76,13,N)+rep(5,i=>l('24 '+(30+i*11)+'l52 -8',P,3)))
    put('🪢',rot(45,e(50,50,19,45,'none')+rot(90,e(50,50,22,44,'none'))+l('5 42H95M41 7V94',O,7)))
    put('🪁',p(Y,'50 5L83 34 50 73 17 34Z')+p(R,'17 34H83L50 73Z')+l('50 5V73Q18 79 67 93'))
    // Gestures, groups and storybook animals
    put('👁️',p(W,'5 50Q50 -4 95 50Q50 104 5 50')+c(50,50,19,T)+c(50,50,10,K)+shine(45,42))
    put('👀',rep(2,i=>g(i*46,0,1,e(27,50,21,33,W)+e(23,54,13,20,K)+shine(19,43))))
    put('👂',p(S,'26 43C12 2 84 -10 79 38Q78 54 61 70Q47 105 29 86Q22 69 36 60Z')+l('39 39Q56 16 65 36Q65 44 49 50Q60 64 44 71',N,5))
    const hand=p(S,'24 86L7 50Q5 36 19 43L30 55V21Q33 8 42 21V44 12Q48 1 55 12V39 16Q62 6 68 18V46 26Q76 18 81 29V67Q76 96 49 94Z')
    put('✋ 🖐️',hand+l('32 55Q57 54 54 74',N))
    put('🧤',hand.replace(S,B)+b(27,77,52,16,V))
    put('🙌',g(-2,23,.55,hand)+g(48,23,.55,hand)+g(35,1,.29,spark))
    put('👏',rot(39,g(19,-1,.84,hand))+rot(16,g(4,14,.81,hand))+l('77 7L72 19M94 22L83 26'))
    put('👍',p(S,'27 42Q49 33 48 9Q70 0 63 37H85Q99 41 84 82Q80 94 27 83Z')+b(6,36,24,54,B))
    put('👎',rot(180,out['👍']))
    put('☝️',p(S,'31 88L11 57Q8 39 32 55V13Q40 1 48 13V41Q84 34 83 58Q81 95 58 94Z')+l('50 42V56M65 42V58'))
    put('✊',b(15,25,70,65,S,23)+rep(4,i=>b(13+18*i,16,18,39,S,9))+b(13,45,47,20,S,9))
    put('👌',hand+p(S,'28 39Q3 17 8 55Q20 84 47 64L42 40Z')+c(26,52,9,W))
    put('🤝',rot(-12,b(5,29,90,43,S,15)+b(3,25,19,48,D)+b(78,25,19,48,G)+p(S,'56 28L33 42Q33 54 51 45L74 65Q59 84 36 67')+l('42 62L55 74M52 57L64 69')))
    put('💪',p(S,'8 68L20 25 42 13 58 28 43 42 34 35 30 59Q67 28 91 59V83Q22 101 8 68')+l('29 62Q40 54 46 70',N))
    put('🦶',p(S,'37 30Q22 21 20 42Q24 56 46 77Q57 100 76 81Q91 63 68 45Z')+rep(5,i=>c(15+i*14,33-i*3,6+i*.9,S)))
    const kid=(shirt,x,y)=>g(x,y,.56,b(19,56,60,40,shirt,15)+c(50,39,34,S)+p(N,'16 42Q14 -6 62 6Q86 9 84 39L57 23 29 31Z')+eye(37,45)+eye(63,45)+l('43 56Q50 62 57 56'))
    put('👥',kid(B,2,9)+kid(Y,40,20));put('👨‍👩‍👧',kid(B,0,8)+kid(P,43,8)+kid(G,22,39))
    put('🧑‍🤝‍🧑',out['👥']+l('12 66L43 54 56 62 94 80',S,6)+l('19 66V90M38 66V90M58 76V93M77 76V93',D,8))
    put('🎭',rot(-20,g(-3,0,.73,b(7,6,86,88,B,28)+eye(32,40)+eye(68,40)+l('31 72Q50 49 69 72')))+rot(21,g(29,18,.76,b(7,6,86,88,Y,28)+eye(32,43)+eye(68,43)+smile)))
    put('♟️',p(K,'38 32H62Q56 72 78 79V93H22V79Q44 72 38 32')+c(50,23,18,K)+shine(44,17))
    put('♙',out['♟️'].replaceAll(K,W))
    const face=(f,ears,muzzle,detail='')=>ears+e(50,54,42,36,f)+detail+eye(31,50)+eye(69,50)+muzzle
    const ears=f=>c(20,24,16,f)+c(80,24,16,f)+c(20,24,8,P)+c(80,24,8,P)
    const snout=e(50,68,19,14,W)+e(50,62,8,5,K)+l('44 71Q50 77 56 71',K,3)
    put('🐻‍❄️',face(W,ears(W),snout));put('🧸',g(15,-2,.7,face(N,ears(N),snout))+e(50,76,21,18,N)+c(24,68,11,N)+c(76,68,11,N)+c(28,86,11,S)+c(72,86,11,S))
    const point=f=>p(f,'10 47L14 7 42 25H58L86 7 90 47Z')
    put('🐱',face(O,point(O),snout,l('7 62L27 64M7 72L27 69M73 64L93 62M73 69L93 72')))
    put('🐯',face(O,ears(O),snout,p(K,'27 24L39 21 38 35ZM45 19H55L50 39ZM61 21L73 24 63 35ZM9 53L23 61 9 64ZM91 53L77 61 91 64Z')))
    const nose=f=>e(50,72,26,16,f)+c(40,71,2,K)+c(60,71,2,K)
    put('🐷',face(P,point(P),nose(R)))
    put('🐄',face(W,point(N)+p(Y,'21 26L30 4 40 24H60L70 4 79 26Z'),nose(P),bare(e(27,39,14,15,D))))
    put('🐕',face(S,'',snout,e(15,42,11,27,N)+e(85,42,11,27,N)))
    put('🐴',face(N,point(N),nose(S),p(K,'24 25Q49 -1 71 20L43 39 46 26Z')))
    put('🐎',l('24 57L14 87M36 57L48 90M69 58L58 86M74 57L88 84',N,8)+p(N,'22 42Q5 28 5 78L23 58H74V18Q60 45 22 42')+e(47,54,33,16,N)+g(45,-3,.56,out['🐴']))
    const bird=f=>e(51,54,40,36,f)+p(O,'29 56H71L50 71Z')+eye(32,42)+eye(68,42)
    put('🐔',c(35,17,10,R)+c(51,13,10,R)+c(66,17,10,R)+bird(W))
    put('🐣',bird(Y)+p(W,'10 63L24 72 36 61 50 74 64 61 76 72 90 63Q82 98 50 95Q18 98 10 63'))
    put('🪺',e(37,42,14,22,B)+e(65,40,14,22,W)+p(N,'5 48Q50 61 95 48Q85 96 50 90Q15 96 5 48')+l('18 72L81 64M34 83L74 76',S))
    put('🪽',p(W,'9 89Q5 33 90 6Q93 23 75 33Q104 33 65 59Q83 65 49 78Q46 90 9 89')+l('28 73L73 33M41 72L65 59',D,3))
    put('🐦',p(O,'21 27L4 38 22 44')+p(B,'14 44Q14 4 49 20Q62 26 65 54L94 46Q78 93 36 83Q14 77 14 44')+eye(30,33)+g(34,27,.54,out['🪽']))
    put('🕊️',out['🐦'].replace(B,W)+g(4,37,.27,leaf))
    put('🐟 🐠',p(O,'64 47L95 25V78L65 56')+e(44,51,38,29,B)+eye(24,46)+l('49 25Q34 52 49 77M65 32Q53 52 65 70',W,6))
    put('🐠',out['🐟'].replace(B,O));put('🎏',l('9 4V95')+g(9,0,.87,out['🐠'])+g(12,43,.6,out['🐟']))
    put('🦀',rep(3,i=>l('8 '+(58+i*13)+'l20 -9h44l20 9',R,6))+e(50,56,31,20,R)+eye(38,39)+eye(62,39)+smile+p(R,'27 49Q-2 44 6 10L16 26 27 13Q35 32 19 40M73 49Q102 44 94 10L84 26 73 13Q65 32 81 40'))
    put('🐜',rep(3,i=>l((9+i*10)+' 80l20 -25h28l'+(9+i*9)+' 27'))+c(72,52,19,N)+c(47,52,12,N)+c(24,45,18,N)+eye(18,43)+l('16 29L8 14M30 28L39 14'))
    put('🐛',rep(4,i=>c(81-i*18,60+Math.sin(i*2)*7,14,i%2?G:Y))+c(24,41,20,G)+eye(17,39)+eye(31,39)+l('14 24L7 10M33 22L42 10'))
    put('🐍',l('11 78Q99 96 64 56Q42 34 68 25',K,23)+l('11 78Q99 96 64 56Q42 34 68 25',G,16)+e(68,28,24,18,G)+eye(59,25)+eye(77,25)+l('69 38L85 54',R,4))
    put('🐚',p(P,'37 90Q0 56 6 31Q8 19 22 21Q26 8 40 14Q50 1 60 14Q76 8 78 22Q98 17 93 40L63 90Z')+l('23 26L42 80M50 18V80M77 27L57 80',W))
    put('🕸️',rep(8,i=>rot(i*45,l('50 50V4M50 12Q51 27 77 23M50 30Q54 41 64 36',D,3))))
    const dino=f=>p(f,'26 64Q69 62 94 32Q86 90 38 82Z')+e(45,61,27,23,f)+b(32,71,15,21,f)+b(57,70,15,22,f)
    put('🦖',dino(G)+e(32,32,28,24,G)+eye(41,26)+p(W,'8 37H42Q16 56 8 37'))
    put('🦕',dino(B)+p(B,'19 28Q29 84 48 72L36 22Z')+e(24,20,19,14,B)+eye(29,18))
    return out
  })()
  // Ground planes and three-quarter views for objects handled in the stories.
  const natural=(()=>{
    const book=(color)=>`<path d="M4 53L30 36H96L72 55V67H4Z" fill="${color}"/><path d="M5 56H71V64H5Z" fill="#fff4d9"/><path d="M71 56L96 38V49L71 65Z" fill="#dbc9a7"/><path d="M8 52L30 37H95L72 52Z" fill="${color}"/><path d="M25 49L41 39H65L50 49Z" fill="#fff9dd" opacity=".72"/>`
    const crate=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 0L10 -7H47L37 0Z" fill="#f8d597"/><path d="M37 0L47 -7V18L37 26Z" fill="#a56a42"/><rect width="37" height="26" fill="#dfa15f"/><path d="M15 0V10H22V0L32 -7H25Z" fill="#ffe4a8"/><path d="M5 19H15V22H5Z" fill="#fff6dc"/></g>`
    const fruit=`<path d="M49 32Q52 17 43 7" stroke="#785534" stroke-width="5" fill="none"/><path d="M51 22Q58 2 83 8Q78 28 51 22" fill="#5c8e3f"/><path d="M50 31C10 10 1 55 24 84Q36 98 50 90Q71 99 82 74C99 32 74 16 50 31" fill="#dc4731"/><path d="M21 44Q29 19 51 34Q69 23 78 38Q61 66 34 73Q17 67 21 44" fill="#fb6942"/><path d="M21 36Q31 23 45 37L35 40 25 56Z" fill="#ffb48b" stroke="none"/>`
    const paper='<path d="M4 16H96V88H4Z" fill="#fff4d1" stroke="#bc9069" stroke-width="2"/>'
    const poster=paper+'<path fill="#368678" d="M5 17H95V25H5Z"/><g text-anchor="middle" font-family="sans-serif" fill="#27493e" stroke="none"><text x="50" y="48" font-size="19" font-weight="bold">校園書展</text><text x="50" y="64" font-size="11">週五・圖書館</text></g>'
    const a={
      fruit,bruise:fruit+'<path fill="#8b4b32" d="M44 47Q66 29 75 56Q69 84 46 74Q33 68 44 47"/>',
      table:'<path d="M7 35H15L12 74H7ZM85 35H93V74H88Z" fill="#81503a"/><path d="M18 32H24V62H18ZM76 32H82V62H76Z" fill="#8d6042"/><path d="M3 33L15 23H85L97 33V39H3Z" fill="#d99858"/><path d="M3 33L15 23H85L97 33Z" fill="#ffd99f"/><path d="M4 39H96V42H4" fill="#ad6a40"/>',
      novel:book('#357c89'),novel2:book('#c97050'),stack:['#599f91','#eab44f','#b05950'].map((f,i)=>'<g transform="translate(0 '+(12-i*12)+')">'+book(f)+'</g>').join(''),
      crates:crate(3,61)+crate(48,61)+crate(22,32),
      cart:'<path d="M1 27H15L22 53H95" fill="none" stroke="#34616a" stroke-width="5"/><path d="M21 51L31 43H97L95 51Z" fill="#7bbaba"/><path d="M19 52H96V58H19Z" fill="#306579"/>'+[31,84].map(x=>'<circle cx="'+x+'" cy="66" r="8" fill="#3a3f51"/><circle cx="'+x+'" cy="66" r="3" fill="#d1d3c6"/>').join(''),
      shelf:'<path fill="#9d613a" d="M5 7H92V99H5Z"/><path fill="#71452f" d="M11 12H86V92H11Z"/><path fill="#e7a862" d="M5 6H92V12H5ZM5 31H92V36H5ZM5 60H92V65H5ZM5 90H92V96H5Z"/><path d="M92 7L98 2V91L92 99" fill="#a9633b"/>'+Array.from({length:8},(_,i)=>'<rect x="'+(12+i*9)+'" y="'+(69+i%3*2)+'" width="8" height="'+(20-i%3*2)+'" fill="'+['#ac534c','#699699','#f2c469'][i%3]+'"/>').join(''),
      tags:'<path d="M34 30H68V37H34ZM34 59H68V66H34ZM34 89H68V96H34Z" fill="#ffffd9"/>',
      stand:'<path d="M19 14L9 90H15L26 18H74L86 90H92L81 14ZM11 57H89V63H11Z" fill="#996443"/>',
      plain:paper,poster,
      border:paper+'<path d="M10 22H90V82H10Z" fill="none" stroke="#d77754" stroke-width="5" stroke-dasharray="3 4"/>',
      mess:poster+'<path d="M4 30L96 70M4 66L96 32M13 19L82 88M18 84L82 18" stroke="#cf735d" stroke-width="5"/><path d="M5 53Q50 84 95 52" fill="none" stroke="#439f92" stroke-width="6"/>',
      pretty:poster+'<path d="M50 76Q37 64 23 70L31 73L29 77L50 82L72 77L70 74L79 68Q60 65 50 76" fill="#429b97"/>'
    }
    for(const ch of '日月明')a[ch]='<text x="50" y="79" font-family="inherit" text-anchor="middle" font-size="84" fill="#fffeec" stroke="none">'+ch+'</text>'
    a['🍎']=fruit;a['📚']=a.stack
    return a
  })()
  function tone(pic,icon){
    if(!pic)return ''
    const uid='pigment'+(++sceneId)
    let defs='',i=0
    const fills=new Map()
    const soften=hex=>{
      if(!fills.has(hex)){
        const name=uid+'c'+(++i)
        const mix=(to,amount)=>'#'+hex.slice(1).match(/../g).map((v,j)=>Math.round(parseInt(v,16)*(1-amount)+amount*to[j]).toString(16).padStart(2,'0')).join('')
        const low=mix([54,53,72],.27)
        defs+='<linearGradient id="'+name+'" x1="10%" x2="52%" y1="0%" y2="100%"><stop stop-color="'+mix([255,244,211],.32)+'"/><stop offset=".49" stop-color="'+mix([186,147,120],.10)+'"/><stop offset="1" stop-color="'+low+'"/></linearGradient>'
        fills.set(hex,'url(#'+name+')')
      }
      return fills.get(hex)
    }
    let art=pic.replace(/fill="(#[0-9a-fA-F]{6})"/g,(all,color)=>'fill="'+soften(color)+'"')
    art=art.replace(/stroke="#342536" stroke-width="3.6"/,'stroke="#503e36" stroke-opacity=".64" stroke-width="1.6"').replace('stroke="#38263a" stroke-width="3"','stroke="#6f4941" stroke-opacity=".5" stroke-width="1.2"')
    return art.replace(/<svg[^>]*>/,s=>s+'<defs>'+defs+'</defs>')
  }
  function trailHorse(){
    const leg=(x,other,back)=>`<g class="trail-leg ${other?'offbeat':''}" style="transform-origin:${x}px 65px"><path d="M${x-5} 60q-2 10 2 17l-1 15h6l2-16 2-16Z" fill="${back?'#834335':'#bb6342'}"/><path d="M${x-4} 90h7l3 5H${x-5}Z" fill="#422e35"/></g>`
    return `<svg viewBox="0 0 100 100" stroke="#482933" stroke-width="1.15" stroke-linejoin="round">
      ${leg(35,1,1)}${leg(66,0,1)}
      <path d="M26 51C7 44 14 69 1 74Q18 77 19 62L25 58" fill="#552e36"/>
      <path fill="#ba633b" d="M20 63Q15 45 35 46L58 48Q64 47 67 32L77 25 84 42 71 63Q68 77 43 70L30 74Q19 73 20 63"/>
      ${leg(25,0,0)}${leg(58,1,0)}
      <path d="M59 46Q58 35 68 26L77 26 69 36 70 42 65 40 65 49Z" fill="#4d2734"/>
      <path fill="#225b64" d="M30 46H55V60Q41 65 30 59Z"/><path d="M32 55Q41 59 54 55" stroke="#ffcf72" fill="none" stroke-width="2"/>
      <path fill="#354262" d="M35 41L50 42 54 49 48 61H42L44 51Q30 52 35 41Z"/><path fill="#60332a" d="M41 57H50L49 61 55 64 54 66H41Z"/>
      <path d="M34 42Q32 26 42 25Q50 23 52 42Z" fill="#167b80"/>
      <circle cx="43" cy="18" r="11" fill="#ffd19b"/><path d="M31 18Q30 1 45 4Q56 5 56 14L60 16 40 16 36 23Z" fill="#284457"/>
      <path d="M33 12Q44 10 55 12" fill="none" stroke="#ffb453" stroke-width="2"/><circle cx="49" cy="20" r="1.5"/><path d="M48 25h4"/>
      <g class="pony-neck"><path fill="#c7774a" d="M69 30L66 18 76 24 82 16 84 26Q91 28 91 36L98 43Q99 54 89 53L72 43Q64 39 69 30Z"/>
      <path d="M68 30Q71 19 86 25L78 32 79 27Z" fill="#552e36"/>
      <path d="M85 39Q95 38 98 45Q99 54 89 53L81 48Z" fill="#f5bb86"/><circle cx="94" cy="45" r="1.5"/><circle cx="81" cy="34" r="2.6"/><circle cx="82" cy="33" r=".9" fill="white" stroke="none"/>
      <path d="M72 28L78 43 91 40M87 41L84 49Q72 58 55 39" fill="none" stroke="#523642" stroke-width="1.9"/></g>
      <path d="M43 32L48 38 56 38" fill="none" stroke="#176471" stroke-width="6" stroke-linecap="round"/><circle cx="57" cy="38" r="3" fill="#ffc188"/>
    </svg>`
  }
  const escarpment=`<svg class="ia-set" viewBox="0 0 640 360" preserveAspectRatio="none">
    <path fill="#84babb" d="M0 149L67 93 141 180 247 124 320 170 424 70 561 216 640 122V360H0Z"/>
    <path fill="#eefbf9" d="M377 115L424 70 470 119 433 104 427 116 410 99Z"/>
    <path fill="#569597" d="M0 210L175 129 262 207 403 138 527 211 640 143V360H0Z"/>
    <path fill="#327772" d="M0 214L181 163 372 206 511 274 640 189V360H0Z"/>
    <path fill="#93cbcc" d="M509 272Q605 301 520 315T505 360H576Q500 341 555 326T509 272"/>
    <path fill="#765448" d="M0 217L446 213 462 236 438 249 443 297 419 315 415 360H0Z"/>
    <path fill="#ae714d" d="M0 237L432 229 404 273 402 315 391 347 384 278 367 258 338 360H0Z"/>
    <path fill="#d79661" d="M0 242L346 247 280 270 260 326 225 277 122 266 90 302 69 268 0 296Z"/>
    <path fill="#73ab50" d="M0 189Q171 183 420 201L459 221 438 241 306 243 251 250 209 240 0 248Z"/>
    <path fill="#edc284" d="M0 201Q194 208 421 210L457 222 424 231Q242 222 0 234Z"/>
    <path fill="#387557" d="M0 207V141L21 92 42 148 33 146 52 173 39 170 62 199 54 173 74 126 93 174 84 171 107 202Z"/>
    <path stroke="#fce0a1" stroke-linecap="round" stroke-width="4" d="M15 215h46m62 10h31m68-12h20m125 10h25"/>
    <path fill="#684c40" d="M640 231L585 248 592 267 576 299 581 360H640Z"/><path fill="#80a549" d="M640 224L577 243 583 255 640 249Z"/>
    </svg>`
  const grove=`<svg class="ia-set" viewBox="0 0 640 360" preserveAspectRatio="none">
    <ellipse cx="171" cy="297" rx="133" ry="18" fill="#234935" opacity=".25"/>
    <path fill="#277654" d="M-9 146V0H297Q364 76 261 92Q271 153 193 136Q158 212 85 184Q19 202 -9 146"/>
    <path fill="#54a94d" d="M0 0H281Q343 34 277 62Q216 103 187 76Q165 130 98 111Q51 162 0 125Z"/>
    <path fill="#8ecb51" d="M0 0H248Q245 34 184 25Q148 77 91 54Q64 106 0 87Z"/>
    <path fill="#985838" stroke="#683f2c" stroke-width="4" stroke-linejoin="round" d="M71 296Q136 274 122 182L62 93 125 141 161 49 174 144Q232 169 314 137L365 96 345 141 423 128Q379 161 317 168L259 186 190 187Q182 270 249 298L180 286 153 307 135 287Z"/>
    <path fill="#c68046" d="M110 280Q160 253 131 151L148 170 155 94Q152 188 282 159L164 181Q157 263 185 277L151 266Z"/>
    <g fill="#42944a"><path d="M357 115Q338 49 381 55Q400 82 357 115M381 140Q415 95 453 112Q442 144 381 140M123 285Q72 214 67 264L95 289Q25 266 65 299H125Z"/></g>
    <path fill="#533125" d="M208 133Q265 108 327 131L307 156H232Z"/>
  </svg>`
  function wildBird(small){
    return `<svg viewBox="0 0 100 100" stroke="#24384b" stroke-linejoin="round" stroke-width="2">
    <path fill="#274963" d="${small?'M36 60L17 51 23 69 41 77':'M60 54L98 37 86 52 99 51 70 68'}"/>
    <path fill="${small?'#889db2':'#296994'}" d="M21 54Q14 29 41 24L33 15 52 22 50 14Q81 21 77 53Q82 81 52 85Q19 83 21 54Z"/>
    <path fill="#ffdfba" stroke="none" d="M25 62Q44 40 73 51Q79 81 53 83Q32 82 25 62"/>
    <path fill="#ee9f3c" d="${small?'M68 42L96 34 77 49 93 53 68 56Z':'M28 40L3 48 27 52Z'}"/>
    <circle cx="${small?57:37}" cy="38" r="6" fill="#152336"/><circle cx="${small?59:39}" cy="36" r="2.2" fill="white" stroke="none"/>
    <g class="flutter" style="transform-origin:49px 55px"><path fill="${small?'#607b9a':'#3c85b7'}" d="${small?'M48 56Q35 38 18 47L24 54 14 55Q27 74 45 66Z':'M45 55Q57 16 94 8L86 26 95 24 80 42 91 39Q71 69 45 61Z'}"/></g>
    </svg>`
  }
  function detail(icon){
    if(icon==='jug')return '<svg viewBox="0 0 100 100" stroke="#29595a" stroke-width="4"><path d="M32 42Q0 28 5 58Q7 80 36 74" fill="none"/><path d="M19 30H65V58L92 33 99 43 65 79V85H19Z" fill="#43a790"/><path d="M21 42H61" stroke="#88d6c4"/></svg>'
    if(icon==='lily')return '<svg viewBox="0 0 100 100"><ellipse cx="45" cy="86" rx="42" ry="8" fill="#45875e"/><path d="M46 87Q57 56 48 38" stroke="#33683e" stroke-width="4" fill="none"/><path d="M48 50Q19 49 10 23Q24 22 36 28Q34 11 50 2Q63 13 63 29Q80 21 90 22Q78 49 48 50" fill="#f17a9b" stroke="#b44572" stroke-width="2"/><path d="M50 48Q31 35 50 10Q68 35 50 48" fill="#ffdfec"/></svg>'
    if(icon==='nestling'||icon==='swallow')return wildBird(icon==='nestling')
    if(icon==='nestRim')return '<svg viewBox="0 0 100 100"><path d="M1 39Q55 55 99 39L87 63Q51 76 14 63Z" fill="#834528" stroke="#643821" stroke-width="2"/><path d="M4 43L68 58M21 61L88 45M32 65L94 54M23 43L78 62" fill="none" stroke="#d8a258" stroke-width="4" stroke-linecap="round"/></svg>'
    if(icon==='hoop')return '<svg viewBox="0 0 100 100" stroke="#654336" stroke-width="4" fill="none"><path d="M78 95V18H51"/><rect x="47" y="8" width="44" height="30" fill="#f6f1df"/><path d="M30 35L36 55H56L62 35Z" stroke="#ffffed" fill="#b0d6de"/><path d="M25 35H66" stroke="#cb5423"/><path d="M63 95H94" stroke-width="8"/></svg>'
    if(icon==='net')return '<svg viewBox="0 0 100 100"><path d="M4 92V30H96V92Z" fill="#d6f1ec" fill-opacity=".65" stroke="#faf9df" stroke-width="5"/><path stroke="#658a89" fill="none" d="M20 30V92M36 30V92M52 30V92M68 30V92M84 30V92M4 46H96M4 62H96M4 78H96"/></svg>'
    if(icon==='mic')return '<svg viewBox="0 0 100 100" stroke="#3d4250" stroke-width="4"><path d="M32 97H68M50 97V25L32 18"/><rect x="25" y="14" width="31" height="11" rx="5" fill="#79808a"/><circle cx="23" cy="19" r="9" fill="#55556c"/></svg>'
    if(icon==='line')return '<svg viewBox="0 0 100 100"><path d="M5 50H95" stroke="#8c542d" stroke-width="2"/><path d="M6 50H94" stroke="#eabc7a" stroke-dasharray="1 1"/><path d="M49 49L51 49 53 57 50 55 48 58Z" fill="#c23629"/></svg>'
    if(icon==='paperwork')return '<svg viewBox="0 0 100 100"><rect x="10" y="7" width="80" height="89" fill="#fffceb" stroke="#987154" stroke-width="3"/><path stroke="#9daba7" stroke-width="4" d="M21 30H75M21 45H77M21 60H63M21 75H72"/></svg>'
    if(icon==='trail')return trailHorse()
  }
  function artwork(icon){
    const custom=detail(icon);if(custom)return custom

    if(icon==='greens')return '<svg viewBox="0 0 100 100"><g fill="#559444" stroke="#357240" stroke-width="2"><ellipse cx="31" cy="64" rx="20" ry="12"/><ellipse cx="66" cy="62" rx="23" ry="14"/><ellipse cx="48" cy="55" rx="22" ry="16" fill="#83be50"/><path d="M18 53Q45 55 52 73Q27 76 18 53" fill="#b6d96a"/></g></svg>'
    if(natural[icon])return '<svg viewBox="0 0 100 100" stroke="none">'+natural[icon]+'</svg>' 
    if(icon==='🟫')return '<svg viewBox="0 0 100 100"><rect x="0" y="0" width="100" height="100" rx="6" stroke="#865036" stroke-width="3" fill="#d4894f"/><path d="M1 8Q1 1 7 1H96V13H1Z" fill="#ffc979"/><path d="M13 23H40M80 86H95" stroke="#edac73" stroke-width="5" stroke-linecap="round"/></svg>'
    const art=props[icon]||props[icon.replace(/\uFE0F/g,'')]
    if(art)return '<svg viewBox="-3 -3 106 106" stroke="#342536" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">'+art+'</svg>'
    const petals={'🌷':'#f573a1','🌹':'#f44f57','🌼':'#fff7e9','🌻':'#ffbf27','🌸':'#ff9bc9'}
    const c=petals[icon]
    let drawing=''
    if(c)drawing=`<g class="sway"><path d="M50 95V40" stroke="#256340" stroke-width="7"/><path d="M50 90Q23 88 16 63Q46 63 50 90Q52 62 84 60Q77 84 50 90" fill="#61bc64"/>${Array.from({length:icon==='🌻'?10:6},(_,j)=>`<ellipse transform="rotate(${j*(icon==='🌻'?36:60)} 50 36)" cx="50" cy="17" rx="13" ry="18" fill="${c}"/>`).join('')}<circle cx="50" cy="36" r="15" fill="${icon==='🌻'?'#915235':'#ffcc3e'}"/><circle cx="45" cy="31" r="4" fill="white" stroke="none"/></g>`
    if(icon==='🦋')drawing=`<g class="wing">${[0,1].map(i=>`<g transform="${i?'translate(100) scale(-1 1)':''}"><path d="M50 55C-12 -43 -7 64 26 57C-4 80 36 108 50 55" fill="#a980ff"/><circle cx="23" cy="37" r="9" fill="#ffed90"/><circle cx="30" cy="70" r="6" fill="#f9aec1"/></g>`).join('')}</g><path d="M39 17L50 40L61 17" fill="none"/><ellipse cx="50" cy="55" rx="6" ry="22" fill="#51314c"/>`
    return drawing?'<svg viewBox="0 0 100 100" stroke="#38263a" stroke-width="3" stroke-linejoin="round">'+drawing+'</svg>':''
  }
  function figure(k,emoji,base){
    const pic=tone(artwork(emoji),emoji)
    if(pic){const node=h('span',{class:'ia-actor ia-art','aria-hidden':'true'});node.innerHTML=pic;return node}
    if(!KIND[emoji]&&!FACE[emoji]){
      const sign=h('span',{class:'ia-actor ia-art','aria-hidden':'true'})
      sign.innerHTML=artwork('✨')
      sign.dataset.unknown=emoji
      return sign
    }
    const n=hash(k)+(k==="boy"||k==="pal"?3:0),kind=KIND[emoji]||KIND[base]||'kid'
    const el=h('span',{class:'ia-actor ia-person'+(kind==='baby'?' ia-baby':''),'aria-hidden':'true'})
    el.innerHTML=person(kind,FACE[emoji]||'',SHIRTS[n%SHIRTS.length],PANTS[n%PANTS.length])
    return el
  }
  // Keep each lesson's definition, practice questions and original data intact.
  // Daily scenes use the original stage coordinates, with props placed on furniture.
  function daily(name){
    const show=k=>['in',k],hide=k=>['out',k],go=(k,x,y,ms=1150)=>['mv',k,[x,y,ms]]
    const swap=(k,m)=>[hide(k),show(m)]
    const kid=(icon,x=22,y=58,size=16)=>[icon,x,y,size]
    const face=(icon,x=22,y=58,size=16,id='a')=>[icon,x,y,size,'h','as:'+id]
    const obj=(icon,x,y,size,hidden=false)=>[icon,x,y,size,...(hidden?['h']:[])]
    const set=(bg,a,s)=>({bg,a,s})
    if(name==='事半功倍')return set('school',{
      a:kid('👦',13,58),load:obj('stack',24,62,12),cart:obj('cart',42,74,28,true),books:obj('crates',42,56,23,true),shelf:obj('shelf',88,63,20)
    },[
      ['小安要把圖書角的書搬到書架旁。他一次只能抱幾本。',[go('a',26,58),go('load',37,62)]],
      ['他借來推車，先把書分箱裝好。',[hide('load'),show('cart'),show('books')]],
      ['輕輕一推，三箱書一次就到了！',[go('a',54,58,1750),go('cart',70,74,1750),go('books',70,56,1750)]],
      ['換個方法，花的力氣少了，搬的書反而更多。這就叫事半功倍。',[['bow','a']]]
    ])
    if(name==='循序漸進'||name==='一知半解'||name==='循循善誘'||name==='因材施教'){
      const lines={
        '循序漸進':['小晴要學寫「明」字。她先練習左邊的「日」。','再練習右邊的「月」，看清楚撇和鉤的位置。','兩邊都練好了，再合起來寫成一個「明」字。這就是循序漸進。'],
        '一知半解':['小晴只記得「明」的左邊是「日」，就說自己會寫了。','老師問：「右邊呢？」小晴想了好久。','看見「日」和「月」合在一起，她才知道自己原先只是一知半解。'],
        '循循善誘':['老師問：「天上的太陽，可以用哪一個字表示？」小晴說：「日！」','老師又問：「那晚上會發光的是什麼？」小晴說：「月亮！」','老師一步步引導，小晴自己猜出了「明」字。'],
        '因材施教':['小晴擅長看圖，老師請她把「日」想成太陽。','小安喜歡聽故事，老師就說月亮和太陽相遇的故事。','同樣學「明」字，老師依照每個人的特點，用不同方法教。']
      }[name]
      return set('school',{a:kid('👧',20,58),b:kid(name==='因材施教'?'👦':'👩',79,60,15),sun:obj('日',51,26,10,true),moon:obj('月',66,26,10,true),word:obj('明',58,26,13,true)},[[lines[0],[show('sun')]], [lines[1],[show('moon')]], [lines[2],[hide('sun'),hide('moon'),show('word'),['bow','a']]]])
    }
    if(['以偏概全','屈指可數','一視同仁','心滿意足','捨己為人','有福同享','借花獻佛'].includes(name)){
      const a={a:kid('👧',18,58),b:kid('👦',83,58),table:obj('table',50,76,47),one:obj(name==='以偏概全'?'bruise':'fruit',35,56,9),two:obj('fruit',50,56,9),three:obj('fruit',64,56,9),smile:face('😊',83,58,16,'b')}
      let s
      if(name==='以偏概全'){
        a.two.push('h');a.three.push('h')
        s=[['小晴看到第一顆蘋果有一大塊碰傷。',[['wig','one']]],['她說：「這一袋一定全都壞了！」',[]],['弟弟又拿出兩顆，都是完好的。',[show('two'),show('three')]],['只看一顆就判斷整袋，這是以偏概全。',[['bow','a']]]]
      }else if(name==='屈指可數')s=[['果園剛採收完，攤上只剩幾顆蘋果。',[]],['小晴數一數，一、二、三。',[['bob','one'],['bob','two'],['bob','three']]],['剩下的蘋果少得用一隻手就數得完，真是屈指可數。',[]]]
      else if(name==='一視同仁'){
        a.c=kid('🧒',50,46,13)
        s=[['老師要分蘋果，前來幫忙的三個孩子都有一份。',[]],['小晴是班長，也只拿到一顆。',[go('one',28,62)]],['另外兩位同學也各拿一顆。老師對大家一視同仁。',[go('three',73,62),go('two',50,51)]]]
      }else{
        delete a.one;delete a.three
        let lines={
          '有福同享':['小晴得到兩顆蘋果。','她留下其中一顆，把另一顆遞給弟弟。','有好吃的一起分享，這叫有福同享。'],
          '借花獻佛':['鄰居送小晴一顆蘋果。','她想起弟弟今天幫她整理書桌，就把蘋果轉送給他。','小晴說：「我就借花獻佛，謝謝你幫忙！」'],
          '心滿意足':['弟弟運動回來，最想吃一顆蘋果。','姐姐把洗好的蘋果遞給他。','弟弟開心地說：「有這顆就夠了！」他已經心滿意足。'],
          '捨己為人':['小晴只帶了一顆蘋果，自己也有點餓。','她發現弟弟沒吃早餐，便把自己的蘋果讓給他。','她願意放棄自己那一份來照顧別人，這就是捨己為人。']
        }[name]
        if(name==='有福同享')a.one=obj('fruit',28,62,9)
        s=[[lines[0],[go('two',31,55)]],[lines[1],[go('two',73,62,1650)]],[lines[2],swap('b','smile')]]
      }
      return set('home',a,s)
    }
    if(['畫蛇添足','弄巧成拙','本末倒置','捨本逐末','別出心裁','耳目一新','相得益彰'].includes(name)){
      const excess=['畫蛇添足','弄巧成拙'].includes(name),wrong=['本末倒置','捨本逐末'].includes(name)
      const a={a:kid('👦',19,58),b:kid('👧',83,58),stand:obj('stand',51,61,36),first:obj(wrong?'plain':'poster',51,50,30),after:obj(wrong?'border':excess?'mess':'pretty',51,50,30,true),mood:face(excess||wrong?'😟':'😊',83,58,16,'b')}
      const lines=wrong?['班上要做一張海報，讓大家知道書展在哪裡、幾點開始。','小安把時間都花在畫邊框，卻忘了寫地點和時間。',name==='本末倒置'?'他把裝飾看得比通知大家還重要，這就是本末倒置。':'他放下最要緊的通知內容，只顧著裝飾，這就是捨本逐末。']:excess?['這張書展海報的日期和地點都很清楚。','小安想讓它更漂亮，又在字上面畫滿了彩帶。',name==='畫蛇添足'?'本來已經完成，偏要多加幾筆，反而看不清楚。真是畫蛇添足！':'本來想讓海報更好看，結果大家連日期都看不清，真是弄巧成拙。']:['書展海報寫好了，還有一片空白。','小安把打開的書畫成一隻展翅的鳥。',({'相得益彰':'文字告訴大家活動內容，圖畫吸引大家來看。兩者搭配得相得益彰。','耳目一新':'大家看慣了只有文字的海報，這次的設計讓人耳目一新。','別出心裁':'把書頁變成翅膀，這個與眾不同的設計真是別出心裁。'})[name]]
      return set('school',a,[[lines[0],[]],[lines[1],[...swap('first','after'),['bow','a']]],[lines[2],swap('b','mood')]])
    }
    if(['對牛彈琴','深入淺出','對症下藥','防微杜漸','一勞永逸','按部就班','事與願違','輕而易舉','以身作則','手忙腳亂','原封不動','反求諸己','束手無策','集思廣益','一言九鼎','七零八落'].includes(name)){
      const lesson={
        對牛彈琴:['哥哥興沖沖地跟剛上幼兒園的妹妹講分數。','哥哥說：「分母不同，要先通分。」妹妹聽得一頭霧水。','哥哥發現自己像在對牛彈琴，於是改用妹妹熟悉的圖畫書來說明。'],
        對症下藥:['小晴每天都找不到要帶的書。','她發現原因了，課本和課外書全混在一起。','把書分類放好，隔天很快就找到了。找出原因再處理，就是對症下藥。'],
        防微杜漸:['書架上開始有人隨手亂放書。','班長擔心越堆越亂，趁現在只有幾本，趕緊整理。','大家約好看完就放回原位。小問題剛出現就處理，叫做防微杜漸。'],
        一勞永逸:['每次整理圖書角，大家都得重新猜每一類書放哪裡。','小晴花了一個下午，替每一層書架貼上固定的分類標籤。','從此不用再猜位置。花一次工夫，長久省事，真是一勞永逸。'],
        按部就班:['整理圖書角有三個步驟。','先把書收齊，再依顏色分類。','最後放上書架。大家按部就班，很快就整理好了。'],
        輕而易舉:['書架最上層太高，小晴怎麼也夠不到。','她請高個子的哥哥來幫忙。','哥哥手一伸，就輕而易舉地把書放上去了。'],
        以身作則:['班長提醒大家，看完的書要放回去。','他自己讀完，立刻把書放回原位。','同學看見了也跟著做。班長用行動以身作則。'],
        反求諸己:['找不到書時，小安原本想怪同學。','他停下來想了想：「我昨天看完，有放回去嗎？」','原來是自己忘了。他先檢查自己的做法，這就是反求諸己。'],
        束手無策:['明天就要還書了，可是借來的那一本不見了。','小安翻遍書桌，又仔細找過書架。','他想不出還能去哪裡找，急得束手無策。'],
        集思廣益:['圖書角常常亂成一團，大家一起想辦法。','小晴提議按顏色分類，小安建議在書架貼上標籤。','把兩個人的主意合起來，找書方便多了。這就是集思廣益。'],
        一言九鼎:['大家爭論了很久，都拿不定主意要怎麼排書。','大家最敬重的圖書老師說：「按照書的種類排，最好找。」','大家立刻採納。老師的一句話就能影響決定，真是一言九鼎。'],
        七零八落:['剛才還疊得整整齊齊的書，被撞了一下。','書本滑到桌上，有的還掉到地上。','原來的一疊書散得七零八落。']
      }[name]
      if(lesson){
        const a={a:kid('👦',16,59,16),b:kid(name==='一言九鼎'?'👩':'👧',85,59,name==='對牛彈琴'?12:16),desk:obj('table',36,77,35),shelf:obj('shelf',64,59,24),p:obj('novel',33,59,12),q:obj('novel2',36,54,12)}
        const spill=name==='七零八落',talk=name==='對牛彈琴',stuck=name==='束手無策'
        if(talk||stuck)a.face=face(talk?'😕':'😟',talk?85:16,59,talk?12:16,talk?'b':'a')
        if(['集思廣益','一勞永逸'].includes(name))a.tags=obj('tags',64,59,24,true)
        return set('school',a,[[lesson[0],[['bow','a']]],[lesson[1],talk?swap('b','face'):[go('q',spill?50:63,spill?87:47)]],[lesson[2],stuck?swap('a','face'):[go('p',spill?22:talk?74:64,spill?83:talk?65:60),...(a.tags?[show('tags')]:[])]]])
      }
    }
    if(name==='破鏡重圓')return set('home',{a:kid('👨',15),b:kid('👩',85),c:face('😊',39),d:face('😊',61,58,16,'b')},[
      ['這對夫妻因為誤會，分開住了好幾年。',[]],['兩人終於把話說開，互相道歉。',[go('a',39,58),go('b',61,58)]],['後來他們重新生活在一起，親友都替他們破鏡重圓感到高興。',[...swap('a','c'),...swap('b','d')]]])
    return null
  }
  function script(x){
    const custom=daily(x.idiom)
    if(custom)return custom
    const A=x.anim
    const enter=k=>['in',k],move=(k,x,y,ms=1200)=>['mv',k,[x,y,ms]]
    const swap=(a,b)=>[['out',a],enter(b)]
    if(x.idiom==='賞心悅目')return {bg:'park',a:{
      girl:['👧',16,56,19],joy:['😊',23,56,19,'h','as:girl'],boy:['👦',83,58,17,'f'],happy:['😊',83,58,17,'h','f','as:boy'],
      pink:['🌷',37,72,12],white:['🌼',60,75,13],red:['🌹',47,79,13,'h'],sun:['🌻',53,57,15,'h'],rose:['🌸',69,68,11,'h'],fly:['🦋',59,23,9],glow:['✨',36,23,9,'h']},
      s:[['小晴和弟弟走進花園。',[move('girl',23,56),['wig','pink']]],
         ['紅花、黃花、粉紅花，一朵朵開了！',[enter('red'),enter('sun'),enter('rose')]],
         ['蝴蝶在花朵間飛來飛去。',[move('fly',39,46,1600),['bob','fly'],...swap('boy','happy')]],
         ['看著這麼美的花園，兩個人都笑了，心裡好舒服。',[...swap('girl','joy'),enter('glow'),move('fly',68,20,1650)]]]}
    if(x.idiom==='循序漸進')return {bg:'park',a:{a:['🟫',38,81,16],b:['🟫',54,67,16],c:['🟫',70,53,16],d:['🟫',54,95,16],e:['🟫',70,81,16],kid:['👦',15,64,11],star:['⭐',86,21,11,'h']},s:[
      ['小安從最低的一階開始。',[move('kid',38,49)]],['站穩了，再往上走一階。',[move('kid',54,35)]],['一步一步，終於到了最高的一階！',[move('kid',70,22),enter('star')]]]}
    if(x.idiom==='掩耳盜鈴')return {bg:'room',a:{man:['🧑',20,57,18],ears:['🙉',40,57,18,'h','as:man'],bell:['🔔',59,52,14],note:['🎵',67,26,10,'h'],other:['👧',84,59,15],wow:['😮',84,59,15,'h','as:other']},s:[
      ['有人走近鈴鐺，想把它偷走。',[move('man',40,57)]],['他摀住自己的耳朵，以為別人也聽不見。',swap('man','ears')],['叮噹！鈴一響，旁邊的人立刻發現了。',[['wig','bell'],enter('note'),...swap('other','wow')]]]}
    if(x.idiom==='另眼相看'||x.idiom==='汗馬功勞')return {bg:'park',a:{kid:['👧',13,62,14],team:['👦',87,60,14],flag:['🏁',72,41,12],sweat:['💦',44,37,7,'h'],cup:['🏆',56,25,13,'h'],wow:['😮',87,60,14,'h','as:team']},s:[
      [x.idiom==='另眼相看'?'以前，小晴總是跑在最後面。':'接力賽最後一棒，輪到小晴了！',[move('kid',26,62)]],
      [x.idiom==='另眼相看'?'她每天練跑，不怕流汗。':'她滿頭大汗，還是拚命往前跑。',[move('kid',49,62),enter('sweat')]],
      [x.idiom==='另眼相看'?'這次她第一個衝過終點，大家開始佩服她了！':'她替全班贏得冠軍，立下汗馬功勞。',[move('kid',71,62),['out','sweat'],...swap('team','wow'),enter('cup')]]]}
    if(x.idiom==='姍姍來遲'||x.idiom==='微乎其微'){
      const a={...A.a};delete a.snail;delete a.ant;return {...A,a,s:A.s.map(([line,acts])=>[line,acts.filter(act=>a[act[1]])])}
    }
    const scenes={
      '骨瘦如柴':['home','🍲','💗','爺爺病了很久，瘦得連衣服都鬆了。','小晴端來一碗熱湯。','她陪爺爺吃飯，希望他早日康復。','👴','👧','sad'],
      '寄人籬下':['home','🧳','🍽️','大水沖壞了小安的家，他只好搬去姑姑家。','姑姑說，家裡六點就要吃飯。','小安住在別人家，生活都得配合別人的安排。','👦','👩','sad'],
      '笑裡藏刀':['school','📒','❌','同學笑著說：「你的筆記好棒，借我看看吧！」','小晴放心地交出筆記。','他卻打算藏起筆記，讓小晴沒辦法複習。','👧','😏','sad'],
      '口蜜腹劍':['school','🎨','💔','小晴畫了一幅畫，要參加比賽。','同學說：「妳畫得真美！我幫妳送去吧。」','他嘴上說得好聽，心裡卻打算把畫弄壞。','👧','😏','sad'],
      '拾人牙慧':['school','💡','🔁','老師問大家，怎麼做才能節約用水？','小晴說：「用洗菜水澆花！」','小安一字不改地重複她的話，當成自己的主意。','👧','👦','think'],
      '橫行霸道':['park','⚽','💢','小安在公園裡踢球。','大孩子一把搶走他的球。','還不准別人靠近，真是橫行霸道。','👦','😠','sad'],
      '哀鴻遍野':['farm','🌊','⛺','大水淹沒了村莊，許多人失去了家。','大家只能帶著行李，四處尋找住處。','到處都是流離失所的災民。','👵','😢','cry'],
      '出奇制勝':['school','📦','🏆','比賽要把書搬到教室另一邊。','別人一次拿一本，小安想到了新方法。','他用箱子一次搬完，搶先完成了！','👦','😮','happy'],
      '孤陋寡聞':['school','🌏','❄️','小安從來沒有離開過炎熱的家鄉。','聽同學說冬天會下雪，他很驚訝。','他一向很少接觸外面的世界，知道的事情很少。','👦','👧','wow'],
      '死心塌地':['park','🎸','🎵','小晴決定一直跟著老師學吉他。','即使練習很辛苦，她也沒有改變心意。','她認定了這位老師，就一直跟著他學。','👧','👨','happy'],
      '搖尾乞憐':['room','🍪','🥺','小安很想再吃一塊餅乾。','他又是鞠躬，又是說好話。','他故意裝得可憐，低聲下氣地討好哥哥。','👦','🧑','sad'],
      '弱肉強食':['park','🍎','💢','小安拿著最後一顆蘋果。','一個強壯的大孩子仗著力氣大，把蘋果搶走了。','強者欺負弱者，讓弱者無法保護自己的東西。','👦','😠','sad'],
      '如影隨形':['home','📚','💕','姐姐去哪裡，弟弟就跟到哪裡。','姐姐去拿書，弟弟也跟著走。','兩人形影不離，像影子一直跟在身旁。','👧','👦','happy'],
      '天翻地覆':['home','🧸','🌀','兩個孩子在客廳玩起追逐遊戲。','玩具被拋上半空，東西全亂了！','整個客廳都像翻過來一樣。','👧','👦','wow']
    }
    const scene=scenes[x.idiom]
    if(!scene)return A
    const [bg,obj,sign,one,two,three,who,other,feel]=scene
    const face={sad:'😟',think:'🤔',happy:'😄',cry:'😢',wow:'😮'}[feel]
    const a={kid:[who,22,57,18],pal:[other,81,57,18,'f'],item:[obj,35,66,11],sign:[sign,52,23,11,'h'],reaction:[face,22,57,18,'h','as:kid']}
    const s=[[one,[['bob','item']]],[two,[move('pal',66,57),move('item',53,62)]],[three,[...swap('kid','reaction'),enter('sign'),['wig','item']]]]
    if(x.idiom==='如影隨形'){
      a.kid[1]=40;a.pal[1]=18;a.item[1]=89;a.reaction[1]=76
      s[0][1]=[move('kid',55,57),move('pal',33,57)];s[1][1]=[move('kid',76,57),move('pal',54,57)]
    }
    if(x.idiom==='天翻地覆'){s[1][1]=[move('pal',63,57),move('item',43,23),['spin','item']];s[2][1].push(move('item',83,76))}
    if(x.idiom==='出奇制勝'){a.reaction[1]=80;a.pal[1]=47;a.item[1]=34;s[1][1]=[['pop','item']];s[2][1]=[move('kid',80,57),move('item',91,65),enter('sign')]}
    if(x.idiom==='搖尾乞憐'){a.sign[0]='💧';a.item[1]=67;s[1][1]=[['bow','kid']]}
    if(x.idiom==='骨瘦如柴'){a.item[1]=68;s[1][1]=[move('pal',52,57),move('item',36,65)]}
    if(x.idiom==='哀鴻遍野'){
      a.item=['🌊',50,81,16];a.sign=['⛺',72,39,18,'h'];a.pal[1]=39
      s[1][1]=[move('kid',26,58),move('pal',46,58),enter('sign')];a.reaction[1]=26
    }
    if(['口蜜腹劍','笑裡藏刀'].includes(x.idiom)){
      a.thought=['💭',76,19,16,'h'];a.sign[1]=76;a.sign[2]=17;a.sign[3]=7
      s[2][1]=[...swap('kid','reaction'),move('item',77,61),enter('thought'),enter('sign')]
    }
    if(x.idiom==='拾人牙慧'){a.item[1]=29;a.item[2]=19;s[1][1]=[['pop','item']];a.sign[1]=70}
    if(x.idiom==='弱肉強食'||x.idiom==='橫行霸道')s[2][1].push(move('item',77,65))
    if(x.idiom==='骨瘦如柴'||x.idiom==='死心塌地')s[2][1].push(['bow','pal'])
    return {bg,a,s}
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function anim(el, frames, ms, keep) {
    if (root.matchMedia?.('(prefers-reduced-motion: reduce)').matches) ms = 1;
    if (!el.animate) return Promise.resolve();
    var a = el.animate(frames, { duration: ms, easing: 'ease-in-out', fill: keep ? 'forwards' : 'none' });
    return new Promise(function (r) { a.onfinish = r; a.oncancel = r; });
  }

  function arrange(x){
    const name=x.idiom,A=JSON.parse(JSON.stringify(script(x))),a=A.a,feet={},front=new Set()
    let decor=''
    const pin=(k,y,plate=false)=>{
      if(!a[k])return
      a[k][2]=y;feet[k]={plate}
      for(const [,acts] of A.s)for(const t of acts||[])if(t[1]===k){
        if(t[0]==='mv')t[2][1]=y
        if(['bob','jump','pop','wig','spin'].includes(t[0]))t[0]='shine'
      }
    }
    function table(left,right,y,keys){
      const w=right-left,h=93-y
      decor+='<g transform="translate('+left+' '+y+')">'+
      '<ellipse cx="'+w/2+'" cy="'+h+'" rx="'+w/2+'" ry="2" fill="#73432730"/>'+
      [2,w-4].map(u=>'<rect x="'+u+'" y="3" width="2" height="'+(h-3)+'" fill="#874932" rx=".5"/>').join('')+
      '<rect y="3" width="'+w+'" height="6" rx=".7" fill="#a35b38"/><path d="M0 4L3 -5H'+(w-3)+'L'+w+' 4Z" fill="#ffd49a" stroke="#b2774c" stroke-width=".34"/>'+
      '<rect y="4" width="'+w+'" height="2.3" fill="#d6884f" rx=".5"/></g>'
      for(const k of keys)if(a[k]){pin(k,y,/greens|🍰|🍪|🎂|🍑|🥟|🍇|🍲|🍵|🍚|🍎/.test(a[k][0]));front.add(k)}
    }
    if(name==='無與倫比'){
      A.bg='room'
      A.a={muffin:['🧁',16,57,12],ring:['🍩',36,57,12],cake:['🍰',58,57,16],pie:['🥧',81,57,13],award:['🏆',58,81,9,'h']}
      for(const k in a)delete a[k]
      Object.assign(a,A.a)
      A.s=[['甜點比賽開始了，評審一一品嘗櫃裡的甜點。',[]],['吃到這塊草莓蛋糕時，大家都停下來，細細品嘗。',[['shine','cake']]],['評審都說：「蛋糕又香又軟，草莓也好甜！」',[['in','award']]],['大家都覺得，這塊蛋糕的美味，其他甜點都比不上。真是無與倫比！',[['shine','cake']]]]
      decor='<rect y="48" width="100" height="52" fill="#91553d"/><rect x="2" y="64" width="96" height="34" rx="2" fill="#548e88"/><rect x="4" y="67" width="92" height="28" rx="1.5" fill="#366d6e" stroke="#84b9a3" stroke-width=".45"/><path d="M0 60L5 45H95L100 60Z" fill="#f5d7b3"/><path d="M0 60H100V63H0Z" fill="#ffedc9"/><rect x="5" y="13" width="90" height="46" rx="2" fill="#c8f5f5" fill-opacity=".42" stroke="#996347" stroke-width="1.6"/><path d="M6 16H94M6 19H94" stroke="#fff4c7" stroke-width="1.5"/><path d="M8 22H18L8 46ZM75 22H80L67 53H62Z" fill="#fff" opacity=".3"/><path d="M50 81H66V84H50Z" fill="#ffda93"/><path d="M51 84H65V86H51Z" fill="#b6784e"/>'
      for(const k in A.a){pin(k,k==='award'?81:55,k!=='award');front.add(k)}
    }else if(!daily(name)){
      const tables={
        出神入化:[28,94,'d1 d2 d3 d4'],壽比南山:[35,76,'cake peach'],粗茶淡飯:[43,86,'bowl tea'],養尊處優:[46,97,'cake grape'],適可而止:[24,75,'pc game'],守口如瓶:[43,91,'cake jar'],一廂情願:[39,72,'cake'],支吾其詞:[71,95,'cookie'],分身乏術:[69,96,'pot phone'],焦頭爛額:[66,91,'pot'],耳熟能詳:[36,65,'cake'],骨瘦如柴:[26,78,'item'],相敬如賓:[27,74,'tea'],良藥苦口:[10,70,'pill book'],水乳交融:[32,68,'cup'],引經據典:[42,83,'book b2'],爭先恐後:[74,98,'food'],抱殘守缺:[29,86,'old newp'],不翼而飛:[38,64,'pen'],心血來潮:[29,96,'bowl card pen'],孜孜不倦:[48,74,'book'],欲罷不能:[39,65,'book'],投其所好:[48,95,'gift book dino2'],賓至如歸:[39,61,'tea'],垂頭喪氣:[59,82,'paper'],飲水思源:[46,69,'cup'],德高望重:[53,75,'book'],笑裡藏刀:[24,88,'item'],口蜜腹劍:[24,88,'item'],弱肉強食:[24,88,'item'],搖尾乞憐:[56,79,'item'],一手遮天:[27,73,'news'],如影隨形:[80,99,'item'],上行下效:[26,86,'book book2'],目不識丁:[40,69,'book'],虛有其表:[32,68,'box'],同病相憐:[38,63,'med']
      }
      if(name==='兢兢業業'){
        a.shelf=['shelf',76,56,32]
        table(6,50,69,['b1','b2','b3'])
        for(const [,acts] of A.s)for(const t of acts)if(t[0]==='mv')t[2][1]=61
      }
      if(name==='價值連城'){table(32,68,66,['vase']);delete a.eye;delete a.gem}
      if(name==='得過且過'){front.add('sq');front.add('x');a.x[1]=44;a.x[2]=61}
      if(name==='深思熟慮'){a.p3[1]=40;a.time[2]=63}
      if(name==='粗茶淡飯'){
        delete a.smile;a.bowl[1]=51;a.tea[1]=78
        a.greens=['greens',65,62,10,'h']
        A.s[1][1].push(['in','greens']);A.s[2][1]=[['bow','old']]
        A.s[3][1]=[['shine','greens']]
        tables[name][2]+=' greens'
      }
      if(name==='出神入化'){delete a.eyes;A.s[3][1]=[['bow','gm']]}
      if(name==='適可而止'){
        a.brother=['👦',15,60,14];front.add('brother');front.add('ball');a.ball[2]=82
        A.s[2][1]=[['out','game'],['in','stop']]
        A.s[3][1].push(['mv','brother',[68,60,1250]])
      }
      if(name==='戰戰兢兢'){delete a.table;a.gp=['👴',87,60,14]}
      if(name==='後生可畏')table(36,60,70,['board'])
      if(name==='壽比南山'){delete a.mt;a.gm[2]=55;a.gm[1]=55;tables[name][1]=72}
      if(name==='耳熟能詳'){delete a.book;delete a.no}
      if(name==='養尊處優'){a.broom[1]=24;pin('broom',82);front.add('broom')}
      if(name==='如膠似漆'){a.lunch[3]=8}
      if(name==='聚沙成塔'){
        delete a.bag
        for(const k of ['coin','c2']){a[k][2]=68;front.add(k)}
      }
      if(name==='亭亭玉立'||name==='相濡以沫'||name==='比比皆是'){
        const sand=name!=='亭亭玉立'
        decor+='<path d="M0 62 Q24 54 50 62T100 59V100H0Z" fill="#5ab6c9"/><path d="M0 64Q26 58 55 65T100 62V100H0Z" fill="'+(sand?'#f3d49d':'#89d8da')+'"/><path d="M8 71h9m46 13h15m5-13h6" stroke="#fff6" stroke-width="1" stroke-linecap="round"/>'
        for(const [k,d] of Object.entries(a))if(/🪷|🐟|🐚|💧/.test(d[0])){front.add(k);if(d[0]!=='💧')pin(k,Math.max(79,d[2]+9))}
      }
      if(name==='另眼相看'||name==='汗馬功勞'){
        a.flag[1]=60;a.flag[3]=17;a.team[1]=a.wow[1]=90
        for(const [,acts] of A.s)for(const t of acts)if(t[0]==='mv'&&t[2][0]===71)t[2][0]=73
      }
      if(name==='弱肉強食')A.bg='school'
      if(name==='掩耳盜鈴')a.bell[2]=51
      if(name==='樂不可支'){delete a.ha;A.s.at(-1)[1].push(['jump','kid'])}
      if(name==='後生可畏')delete a.wow
      if(name==='恃才傲物')delete a.sad
      if(name==='不翼而飛')delete a.desk
      if(name==='分身乏術')a.phone[1]=89
      if(name==='壽比南山')a.cake[1]=44
      if(name==='養尊處優'){a.cake[1]=65;a.grape[1]=84;for(const [,acts] of A.s)for(const t of acts)if(t[0]==='mv'&&t[1]==='grape')t[2][0]=69}
      if(name==='垂頭喪氣')a.x[2]=58
      if(name==='抱殘守缺')a.no[2]=61
      if(name==='德高望重')A.bg='home'
      if(name==='如膠似漆'){delete a.glue;table(47,76,73,['lunch']);a.lunch[1]=62}
      if(name==='甜言蜜語'){delete a.honey;a.candy[1]=29;a.candy[2]=61}
      if(name==='掩耳盜鈴')decor+='<path d="M59 0V42" stroke="#815336" stroke-width=".7"/>'
      if(name==='戰戰兢兢'){a.cup[2]=64;for(const [,acts] of A.s)for(const t of acts)if(t[1]==='cup'&&t[0]==='mv')t[2][1]=64}
      if(name==='風雨無阻')for(const k of ['p1','p2','p3']){a[k][1]+=5;pin(k,71)}
      if(name==='安居樂業'){a.bread[3]=6;a.bread[2]=57}
      if(tables[name]){
        const [l,r,ids]=tables[name],keys=ids.split(' ')
        if(keys.some(k=>a[k]))table(l,r,69,keys)
      }
      if(A.bg==='desk'){
        A.bg='home'
        const keys=Object.keys(a).filter(k=>/📄|🎁|📚|✏|🐷|⏳|♟|♙/.test(a[k][0])&&a[k][2]>=40)
        table(4,96,71,keys)
        if(name==='原封不動')a.bow[2]=42
        if(name==='深思熟慮'){
          decor+='<path fill="#704a31" d="M30 76L35 55H72L78 76Z"/>'
          for(let j=0;j<6;j++)for(let i=0;i<8;i++)if((i+j)%2===0)decor+='<rect x="'+(35+i*4.6)+'" y="'+(56+j*3.15)+'" width="4.6" height="3.15" fill="#efd29c"/>'
          pin('p1',65);pin('p2',65);pin('p3',74)
        }
      }
      for(const [k,d] of Object.entries(a)){
        if(feet[k])continue
        if(/🏠|🏡|🏪|🏫|🏢/.test(d[0])&&d[2]>=45)pin(k,69)
        if(/🚗|🚙|🚒|🚓|🚚|🚌|🚲|🚆/.test(d[0])&&d[2]>=60&&name!=='潛移默化')pin(k,84)
        if(/🌷|🌻|🌹|🌼|🌸|🌱|🥀|🌾/.test(d[0])&&d[2]>=55)pin(k,Math.min(94,Math.max(76,d[2]+d[3]*.7)))
        if(/🗑|🛋|🛏|🪑|🗄|🎹|🎁|🧳|📦/.test(d[0])&&d[2]>=50&&!A.s.some(r=>r[1].some(t=>t[0]==='mv'&&t[1]===k)))pin(k,83)
        if(/🏁|🚩/.test(d[0])&&A.bg==='park')pin(k,73)
        if(d[0]==='🏆'&&d[2]<=50){
          d[1]=name==="另眼相看"||name==="汗馬功勞"?16:d[1]<50?12:88;d[3]=9
          table(d[1]-9,d[1]+9,69,[k])
        }
      }
    }
    for(const seg of A.s)seg[1]=seg[1].filter(t=>A.a[t[1]])
    A.feet=feet;A.front=front;A.decor=decor?'<svg class="ia-set" style="z-index:2;pointer-events:none" viewBox="0 0 100 100" preserveAspectRatio="none">'+decor+'</svg>':''
    return A
  }
  function review(x,A){
    const n=x.idiom,has=names=>names.split(' ').includes(n),orig=A.s.map(r=>r[0])
    const mv=(k,x,y,ms=1200)=>['mv',k,[x,y,ms]],on=k=>['in',k],off=k=>['out',k],bow=k=>['bow',k],hop=k=>['jump',k],nod=k=>['wig',k],glow=k=>['shine',k]
    const O=(icon,x,y=62,w=14,h=false)=>[icon,x,y,w,...(h?['h']:[])]
    function scene(bg,a,actions,lines=orig,back=''){
      return {bg,a,s:lines.map((l,i)=>[l,actions[i]||[]]),feet:{},front:new Set(),decor:'',back}
    }
    if(n==='懸崖勒馬')return scene('sky',{mount:O('trail',15,42,26)},[[mv('mount',41,42,1650)],[mv('mount',55,42,930)],[['rein','mount']],[mv('mount',49,42,1300)]],['騎手沿著山路往前跑。','他忽然看見，前面的路在懸崖邊就斷了！','他趕緊拉住韁繩，讓馬停在崖邊。','他帶著馬退回安全的地方。發現自己快要做錯事，及時停下來，就叫懸崖勒馬。'],escarpment)
    if(n==='老馬識途')return scene('park',{house:O('🏡',85,55,18),mount:O('trail',19,61,23)},[[nod('mount')],[mv('mount',30,61)],[mv('mount',56,61,1850)],[mv('mount',70,61)]],['小明騎著老馬，在山路上迷了路。','他讓老馬自己選路。','老馬記得走過的路，一步一步往家裡走。','老馬把小明帶回了家。有經驗的人熟悉情況，知道該怎麼做。'])
    if(has('羽毛未豐 傷天害理')){
      const risk=n==='傷天害理'
      const a={baby:O('nestling',42,32,14),nest:O('nestRim',42,39,19),mother:O('swallow',81,23,17)}
      if(risk)a.child=O('👦',88,62,15)
      return scene('park',a,risk?[[],[mv('child',53,62)],[mv('mother',58,28)],[mv('child',78,62)]]:[[],[mv('mother',60,23,1650)],[['tryWing','baby']],[mv('mother',60,29)]],risk?['樹枝上有一窩小鳥。','有人想把鳥巢拿走。','鳥媽媽急得在巢邊飛來飛去。','有人勸他停手。讓幼鳥失去家，實在太殘忍了。']:['樹枝上的鳥巢裡，有一隻羽毛還沒長齊的雛鳥。','看見媽媽飛過來，牠也想飛。','牠拍了拍短短的翅膀，還飛不起來，只好留在巢裡。','羽毛未豐也用來形容一個人的能力還不夠，需要再學習。'],grove)
    }
    const field='<svg class="ia-set" viewBox="0 0 640 360" preserveAspectRatio="none"><path d="M0 181H640V360H0Z" fill="#72b564"/><path d="M0 201H640M0 330H640M320 201V330M40 201L4 330M600 201L636 330" stroke="#ecf2c1" stroke-width="4"/><ellipse cx="320" cy="272" rx="94" ry="39" fill="none" stroke="#ecf2c1" stroke-width="4"/></svg>'
    const road='<svg class="ia-set" viewBox="0 0 640 360" preserveAspectRatio="none"><path fill="#dfd9bf" d="M0 208H640V360H0Z"/><path fill="#68727a" d="M0 238H640V360H0Z"/><path stroke="#ffdd8d" stroke-width="6" stroke-dasharray="52 32" d="M0 329H640"/></svg>'
    const theatre='<svg class="ia-set" viewBox="0 0 640 360" preserveAspectRatio="none"><path fill="#373153" d="M0 0H640V360H0Z"/><path fill="#fff0ae" opacity=".16" d="M231 0H399L524 266H111Z"/><path fill="#cb905d" d="M0 240H640V360H0Z"/><path fill="#995838" d="M0 306H640V360H0Z"/><path fill="#a73849" d="M0 0H640V269H586L611 164Q548 99 524 21Q308 100 116 21Q92 99 29 164L54 269H0Z"/><path d="M0 167H40M600 167H640" stroke="#f8ca6c" stroke-width="10"/></svg>'
    const duo=()=>({a:O('👧',22),b:O('👦',79)})
    if(has('揚眉吐氣 先發制人 無懈可擊 捲土重來 背水一戰 額手稱慶 十拿九穩')){
      const basket=has('額手稱慶 十拿九穩'),keeper=n==='無懈可擊'
      const a={goal:O(basket?'hoop':'net',83,basket?50:57,basket?36:28),p:O('👦',24),b:O('👧',keeper?65:43),ball:O(basket?'🏀':'⚽',33,basket?64:78,9)}
      if(n==='背水一戰')return scene('park',{...a,c:O('🧒',59)},[[],[mv('p',30,62)],[bow('c'),bow('p'),bow('b')],[hop('c'),hop('p'),hop('b')]],orig,field)
      if(basket)return scene('park',a,[[mv('b',46,62)],[['shoot','ball',[81,40,1250]]],[mv('ball',81,76,520)],[hop('p'),hop('b')]],n==='十拿九穩'?['小強每天都在這座球場練習投籃。','又到他最熟悉的位置了。他瞄準籃框，投出球。','球進了！他在這裡投十次，通常能進九次。','他很有把握能投進，這一球可以說是十拿九穩。']:orig,field)
      return scene('park',a,keeper?[[mv('ball',59,70,760)],[mv('ball',33,78,850)],[mv('ball',59,72,700),bow('b')],[hop('b')]]:[[mv('b',48,62)],[mv('p',31,62),mv('ball',62,76)],[mv('ball',86,74,650)],[hop('b'),hop('p')]],n==='先發制人'?['比賽剛開始，對方還沒站好位置。','小安立刻帶球往前跑。','他先踢進一球，取得領先。','搶先行動，讓對方來不及應付，就叫先發制人。']:orig,field)
    }
    if(has('旗鼓相當 勢均力敵 分庭抗禮')){
      const a={a:O('👦',17),b:O('👧',33),c:O('🧒',67),d:O('🧑',83),rope:O('line',50,68,76)}
      const pull=z=>Object.keys(a).map(k=>mv(k,a[k][1]+z,a[k][2],950))
      return scene('park',a,[[],pull(-3),pull(3),pull(0)],['兩隊同學正在拔河。','左邊用力拉，繩子往左移了一點。','右邊又把繩子拉了回來。','兩邊的力量很接近，誰也沒辦法把對方拉過來。'],field)
    }
    if(has('不同凡響 五體投地 盡善盡美 張口結舌 淋漓盡致')){
      const a={l:O('👦',14,64,11),r:O('👧',86,64,11),p:O('🧑',50,53,17)}
      let actions=[[bow('p')],[nod('l')],[nod('r')],[bow('p'),hop('l'),hop('r')]]
      if(n==='不同凡響'&&orig[0].includes('魔術')){
        a.hat=O('🎩',60,58,10)
        for(let j=0;j<3;j++)a['bird'+j]=O('🕊️',60,54,10,true)
        actions[1]=[0,1,2].flatMap(j=>[on('bird'+j),mv('bird'+j,23+j*27,26-j*4)])
      }else if(n==='五體投地'){
        a.card=O('🃏',59,56,8);a.found=O('🃏',22,68,8,true)
        actions[1]=[off('card')];actions[2]=[on('found'),hop('l')]
      }else if(n==='盡善盡美'){a.keys=O('🎹',50,67,27);actions[1]=[nod('p')];actions[2]=[bow('p')]}
      else if(n==='淋漓盡致'){actions[1]=[bow('p')];actions[2]=[bow('r')]}
      else{a.mic=O('mic',60,60,22);if(n==='張口結舌'){a.p[0]='👦';a.nervous=['😮',50,53,17,'h','as:p'];actions=[[],[nod('l')],[off('p'),on('nervous')],[['shake','nervous']]]}}
      return scene('room',a,actions,orig,theatre)
    }
    if(n==='赴湯蹈火')return scene('park',{building:O('🏢',76,42,31),fire:O('🔥',73,41,12),truck:O('🚒',11,74,22),helper:O('👨',44,66,13,true),kid:O('🧒',69,70,10,true)},[[nod('fire')],[mv('truck',31,74,1300)],[on('helper'),mv('helper',58,66),on('kid')],[off('fire'),mv('helper',43,66),mv('kid',54,70)]],orig,road)
    if(n==='怨聲載道')return scene('park',{barrier:O('🚧',84,74,19),car:O('🚗',34,78,22),van:O('🚙',12,78,21),a:O('😠',65,47,11),b:O('👩',48,47,11)},[[],[mv('car',54,78),mv('van',31,78)],[nod('a')],[nod('b')]],orig,road)
    if(n==='天涯海角')return scene('park',{...duo(),house:O('🏡',50,51,22),plane:O('✈️',12,22,13,true),phone:O('📱',31,64,7,true),phone2:O('📱',70,64,7,true)},[[bow('a'),bow('b')],[on('plane'),mv('plane',55,16,1500)],[mv('plane',90,15),off('plane')],[on('phone'),on('phone2'),nod('a'),nod('b')]],orig)
    if(n==='微乎其微')return scene('park',{leaf:O('🌱',53,69,19),drop:O('💧',52,26,3,true)},[[],[on('drop'),mv('drop',52,64,750)],[glow('drop')],[off('drop')]],['好久沒下雨了，菜園裡的小苗都快乾了。','天空只落下一小滴雨。','葉子沾了一點水，土還是乾的。','這點雨對缺水的菜園幫助微乎其微。'])
    if(n==='豁然開朗')return scene('farm',{train:O('🚆',13,72,18),rock:O('⛰️',33,56,43)},[[mv('train',30,72)],[mv('train',40,72)],[mv('train',66,72)],[mv('train',87,72)]])
    if(n==='同舟共濟')return scene('sea',{a:O('👧',18,54,10),b:O('👦',30,54,10),boat:O('🛶',24,64,31),wave:O('🌊',44,75,15)},[[nod('wave')],[bow('a'),bow('b')],...[46,71].map(z=>[mv('a',z-6,54),mv('b',z+6,54),mv('boat',z,64),mv('wave',z-21,76)])],['小船遇到大浪，快要偏離方向了。','兩個人商量好，一起出力。','他們一起划船，慢慢離開大浪。','兩個人一起克服困難，終於回到平靜的水面。'])
    if(n==='心曠神怡')return scene('sea',{girl:O('👧',27,79,11),bird:O('🕊️',23,26,11)},[[mv('bird',43,20)],[mv('bird',72,26)],[nod('girl')],[hop('girl')]])
    if(has('志同道合 扶老攜幼 莫逆之交 異口同聲 回心轉意 老馬識途'))for(const d of Object.values(A.a))if(KIND[d[0]]||FACE[d[0]])d[3]=Math.min(14,d[3])
    if(n==='物以類聚')return scene('park',{...duo(),c:O('🧒',39),d:O('🧑',57),ball:O('⚽',13,79,9),book:O('📖',87,68,10)},[[],[mv('c',29,62),mv('a',13,62)],[mv('d',63,62)],[bow('d'),nod('b')]],['下課了，大家到公園玩。','愛踢球的同學跑到球旁邊。','喜歡閱讀的同學圍在一起看書。','喜好相近的人常聚在一起。'])
    if(n==='隨機應變')return scene('school',{...duo(),teacher:O('👩',50,58,16),ball:O('⚽',31,80,10,true)},[[nod('teacher')],[bow('a')],[on('ball')],[mv('ball',70,80),hop('b')]],['老師原本要帶大家去操場踢球。','外面突然下起大雨。','老師改用軟球，教大家在教室裡玩滾球遊戲。','計畫遇到變化，就跟著改變做法。'])
    if(n==='隔岸觀火'){A.a.left=O('👧',15);A.a.right=O('👦',85);A.a.owner=O('🧒',50);A.s[2][1].push(bow('owner'))}
    if(n==='烏煙瘴氣'){A.a.left=O('😠',21);A.a.right=O('👦',75);A.s[1][1].push(nod('left'),nod('right'))}
    if(n==='躍躍欲試')return scene('park',{a:O('👦',12),b:O('👧',29),c:O('🧒',45),teacher:O('👩',88),box:O('📦',67,67,19)},[[nod('teacher')],[hop('a'),hop('b')],[hop('c')],[mv('c',53,62)]],['老師在操場擺好跳箱。','同學們搶著說：「我先試試！」','小明也興奮地跳了起來。','他已經等不及要試一試了。'],field)
    if(n==='大聲疾呼'){A.a.speaker=O('👧',26);A.a.boy=O('👦',57);A.s[1][1].push(nod('speaker'));A.s[3][1].push(bow('boy'),bow('speaker'))}
    
    if(n==='作繭自縛'||n==='瓜熟蒂落'){
      const melon=n==='瓜熟蒂落'
      return scene('farm',{tree:O('🌳',47,45,43),bug:O(melon?'🍈':'🐛',56,38,11),shell:O('🥚',56,38,13,true)},[[nod('bug')],[nod('bug')],melon?[mv('bug',56,81,650)]:[off('bug'),on('shell')],[]],melon?['樹上的果實慢慢長大。','果子熟了，果柄也開始鬆動。','果子自然落下，就像瓜熟了會從瓜藤上掉下來。','事情需要的條件都具備了，自然就會成功。']:orig)
    }
    if(n==='如虎添翼')return scene('school',{a:O('👧',24),b:O('👦',83,62,14,true),desk:O('table',51,77,41),art:O('poster',50,50,23),finish:O('pretty',50,50,23,true)},[[nod('a')],[on('b'),mv('b',73,62)],[off('art'),on('finish')],[hop('a'),hop('b')]],['小晴很會寫故事。','擅長畫畫的小安加入了她的創作小組。','有了小安的插圖，故事更吸引人了。','小晴本來就很有本事，加上小安的幫忙，簡直如虎添翼。'])
    if(has('暗箭傷人 一手遮天'))return scene('school',{...duo(),p:O('👩',50),sheet:O('paperwork',32,68,10)},[[nod('a')],[mv('p',58,62),bow('a')],[mv('sheet',15,68),nod('b')],[bow('b')]],n==='暗箭傷人'?['小美寫好報告，準備交給老師。','老師走開時，同學偷偷藏起她的報告。','小美到處找不到，差點沒辦法交作業。','趁別人沒注意，偷偷做事害人，就是暗箭傷人。']:['班上要選校外教學的地點。','班長仗著自己能收選票，只留下他喜歡的地點。','他把其他選票藏起來，還不准同學告訴老師。','他利用手上的權力掩蓋真相，想要一手遮天。'])
    if(has('登峰造極 飛黃騰達 如雷貫耳 洗耳恭聽 毛遂自薦 旁敲側擊 朝三暮四 陽奉陰違 為人作嫁 歷歷在目 隱惡揚善 心血來潮 金蟬脫殼 疲於奔命 巧奪天工')){
      const cfg={
        登峰造極:['👴','👧','paperwork','🖌️'],飛黃騰達:['🧑','👨','paperwork','💻'],如雷貫耳:['👩','👦','📚','📖'],洗耳恭聽:['👨','👧','📖','📚'],毛遂自薦:['👩','👧','📖','📚'],旁敲側擊:['👩','👦','🎁','🏀'],朝三暮四:['👦','👩','🎹','⚽','🎨'],陽奉陰違:['👩','👦','📖','🎮'],為人作嫁:['🧒','🧑','🖼️','📜'],歷歷在目:['👧','👦','🖼️','📖'],隱惡揚善:['🧒','👧','🍵','📚'],心血來潮:['🧒','👩','🍚','💌'],金蟬脫殼:['👨','👧','📦','🧥'],疲於奔命:orig[0].includes('媽媽')?['👩','👶','🍲','🛍️']:['👦','👩','📚','⚽','🎹'],巧奪天工:['👴','👧','🪵','🕊️']
      }[n]
      const [p,q,i,j,z]=cfg,a={p:O(p,16),q:O(q,84),desk:O('table',50,76,48),i:O(i,43,54,12),j:O(j,57,54,12,true)}
      const acts=[[nod('p')],[bow('p')],[on('j'),nod('q')],[bow('q')]]
      if(z){a.z=O(z,50,54,12,true);acts[1]=[off('i'),on('j')];acts[2]=[off('j'),on('z')]}
      if(n==='陽奉陰違')acts[2]=[off('p'),on('j')]
      if(n==='毛遂自薦')acts[2]=[hop('q'),mv('q',75,62)]
      if(n==='金蟬脫殼'){acts[0]=[off('p')];acts[1]=[off('i')];acts[3]=[on('p'),bow('p')]}
      if(n==='巧奪天工')acts[2]=[off('i'),on('j')]
      if(n==='疲於奔命'){a.p[2]=50;a.p[3]=13}if(n==='疲於奔命')for(let t=0;t<4;t++)acts[t].push(mv('p',[30,64,44,19][t],50,900))
      let lines=orig
      if(n==='登峰造極')lines=['老師傅練了五十年的書法。','他一落筆，每一筆的輕重都拿捏得剛剛好。','連來請教的老師也佩服他的字。','他的書法技巧已經達到極高的水準，可以說是登峰造極。']
      if(n==='洗耳恭聽')lines=['校長要和同學分享一本書。','同學安靜下來。','大家仔細聽校長說故事。','專心又恭敬地聽人說話，就叫洗耳恭聽。']
      const R=scene(has('如雷貫耳 洗耳恭聽 毛遂自薦 為人作嫁 隱惡揚善')?'school':'room',a,acts,lines)
      for(const k of ['i','j','z'])if(a[k]){R.feet[k]={};a[k][2]=60}
      return R
    }
    if(n==='隔靴搔癢')return scene('home',{kid:O('👦',48,55,19),boot:O('🥾',53,82,13)},[[nod('boot')],[bow('kid')],[['shake','boot']],[nod('kid')]])
    if(n==='雞犬不寧')return scene('park',{house:O('🏠',25,44,33),chicken:O('🐔',35,72),dog:O('🐕',65,72),kid:O('🧒',82)},[[nod('kid')],[['shake','house']],[hop('chicken'),hop('dog')],[bow('kid')]])
    if(n==='不修邊幅')return scene('room',{bed:O('🛏️',18,65,24),door:O('🚪',83,60,24),p:O('🧑',40)},[[nod('p')],[['shake','p']],[mv('p',67,62)],[off('p')]])
    if(n==='趁火打劫'){A.bg='park';A.back=road}
    if(n==='怨聲載道'||n==='風雨無阻')A.back=road
    if(has('旗開得勝 力爭上游 另眼相看 汗馬功勞 汗流浹背 百折不撓 伯仲之間 一團和氣 橫行霸道 打退堂鼓')){A.bg='park';A.back=field}
    if(n==='飲水思源')A.bg='farm'
    if(n==='每況愈下')A.bg='park'
    if(n==='比比皆是'||n==='亭亭玉立')for(const [k,d] of Object.entries(A.a))if(KIND[d[0]]){A.front.add(k);d[1]=12;d[2]=58}
    
    if(n==='漸入佳境'){for(const d of Object.values(A.a))if(d[0]==='🎹'){d[1]=43;d[3]=22;d[2]=70}}
    if(n==='異口同聲')A.s[2][1].push(...Object.keys(A.a).filter(k=>A.a[k][0]!=='🧑‍🏫'&&KIND[A.a[k][0]]).map(hop))
    if(n==='一廂情願'&&A.a.no)A.a.no=['🙅',74,62,12,'h','as:friend']
    if(n==='天翻地覆')A.s[1][1]=[mv('pal',66,57),mv('item',48,79),['spin','item']]
    if(n==='一觸即發'){A.a.kid=O('👦',22);A.s[2][1].push(hop('kid'))}
    if(n==='德高望重')A.bg='school'
    if(n==='魚目混珠'){A.a.seller=O('👨',16);A.a.buyer=O('👧',84)}
    if(n==='同流合汙')A.bg='school'
    if(n==='顛沛流離'){A.a.child=O('👧',32,68,9);A.a.parent=O('👩',20);A.s[2][1].push(mv('parent',52,62),mv('child',66,68))}
    if(n==='感激涕零')for(const d of Object.values(A.a))if(d[0]==='👜')d[2]=68
    if(n==='有福同享'||n==='一視同仁'||n==='借花獻佛'||n==='心滿意足'||n==='捨己為人'||n==='以偏概全'||n==='屈指可數'){
      for(const [k,d] of Object.entries(A.a))if(['fruit','bruise'].includes(d[0])){d[2]=60;A.feet[k]={};for(const [,acts] of A.s)for(const t of acts)if(t[1]===k&&t[0]==='mv')t[2][1]=60}
    }
    if(n==='震耳欲聾')return scene('school',{player:O('👦',25),drum:O('🥁',38,74,20),a:O('👧',63),b:O('👦',83),c:['🙉',63,62,14,'h','as:a'],d:['🙉',83,62,14,'h','as:b']},[[bow('player')],[['shake','drum'],nod('player')],[off('a'),off('b'),on('c'),on('d')],[['shake','drum']]],['學校表演開始了，小安敲起大鼓。','咚！咚！鼓聲在禮堂裡迴響。','坐在前排的同學趕快摀住耳朵。','鼓聲大得讓人耳朵受不了，真是震耳欲聾。'],theatre)
    if(n==='循規蹈矩')return scene('school',{a:O('👧',13),b:O('👦',29),c:O('🧒',45)},[[nod('c')],[mv('a',21,62),mv('b',37,62),mv('c',53,62)],[mv('a',54,62,1650),mv('b',70,62,1650),mv('c',86,62,1650)],[nod('b')]],['下課了，同學們在教室裡排好隊。','大家跟著前面的同學走。','沒有人搶著往前擠，也沒有人插隊。','大家都照規定做，這就叫循規蹈矩。'])
    if(n==='賓至如歸'){
      delete A.a.home;A.a.visitor=O('👨',92,62,13);A.a.guest[1]=80;A.s[0][1]=[mv('guest',62,76),mv('visitor',74,62)];A.s[3][1]=[bow('visitor')]
      A.s[1][0]='主人熱情地端茶招待客人。'
    }
    if(n==='伯仲之間')return scene('park',{a:O('👧',14,51,12),b:O('👦',14,78,11),flag:O('🏁',81,42,11)},[[mv('a',30,51),mv('b',31,78)],[mv('a',60,51),mv('b',56,78)],[mv('a',89,51),mv('b',89,78)],[nod('b'),nod('a')]],orig,field)
    if(n==='夜以繼日'){
      A.back=road;delete A.a.ham;delete A.a.road;A.a.worker=O('👨',44,63,13);A.a.crane[2]=54;A.s[1][1].push(bow('worker'));A.s[2][1].push(bow('worker'))
    }
    if(n==='賓至如歸'||n==='搖尾乞憐')delete A.a.sign
    if(n==='兢兢業業'){A.a.librarian=O('👩',55,58,14);A.s[1][1].push(bow('librarian'));A.s[2][1].push(nod('librarian'))}
    if(n==='潛移默化'&&A.a.broom)A.a.mom=O('👩',13,59,13)
    if(n==='投其所好'){delete A.a.dino;A.a.giver=O('👧',13);A.a.receiver=O('👦',34);A.s[2][1].push(hop('receiver'))}
    if(n==='心煩意亂')delete A.a.crane
    if(n==='同流合汙'){delete A.a.wall;A.a.paint[2]=67;A.a.paint[3]=6}
    if(n==='一廂情願')A.s[2][1].push(off('friend'))
    if(n==='當務之急'){
      A.a.tap[2]=54;A.a.w1[2]=69;A.s[3][1]=[mv('kid',30,62),off('w1')]
      A.back='<svg class="ia-set" viewBox="0 0 640 360"><ellipse cx="219" cy="290" rx="157" ry="22" fill="#65c3de" opacity=".7"/><path d="M110 271V189H132" stroke="#628198" stroke-width="14" fill="none"/></svg>'
    }
    if(n==='墨守成規'){A.a.tap[1]=80;A.a.tap[2]=49}
    if(n==='亭亭玉立'){delete A.a.sun;
      delete A.a.pond;delete A.a.kid;delete A.a.lotus;delete A.feet.lotus
      A.a.lily=O('lily',50,58,31);A.s[1][1]=[nod('lily')];A.s[2][1]=[glow('lily')];A.front.add('lily')
    }
    if(n==='責無旁貸'||n==='息息相關'){
      if(n==='息息相關')A.a.girl=O('👧',25)
      A.a.can[0]='jug';A.a.can[1]=n==='責無旁貸'?40:35;A.a.can[2]=64;A.a.drop[1]=A.a.can[1]+7;A.a.drop[2]=64
      if(n==='責無旁貸'){A.a.plant[2]=69;A.a.can[3]=14;A.a.kid[1]=30;A.s[2][1]=[on('can'),on('drop'),mv('drop',62,70,900)]}
      else A.s[0][1]=[on('drop'),mv('drop',50,70,800)]
    }
    if(n==='發人深省'){A.a.kid=A.a.kid.slice(0,4);A.a.kid[1]=49;A.a.think[1]=49;A.a.tv[2]=31;A.a.earth[2]=31}
    if(n==='腰纏萬貫'){for(let j=1;j<=3;j++){const coin=A.a['c'+j];coin[1]=56+j*9;coin[2]=79}}
    if(n==='寅吃卯糧'){A.a.mother=O('👩',64);A.a.wallet[1]=41;A.a.wallet[2]=67;A.a.toy[2]=76}
    
    if(n==='死心塌地'){A.a.item[1]=29;A.s[1][1]=[nod('item'),mv('pal',63,57)];A.bg='school'}
    if(n==='漸入佳境'){A.a.kid[1]=43}
    if(n==='水乳交融')A.a.m[1]=58
    if(n==='守口如瓶'){delete A.a.jar;delete A.feet.jar;A.a.friend=O('👦',12)}
    if(n==='魚目混珠')for(const d of Object.values(A.a))if(d[0]==='👁️')d[0]='⚪'
    if(n==='顛沛流離'){for(const [k,d] of Object.entries(A.a))if(d[0]==='👨‍👩‍👧')delete A.a[k]}
    const signs=new Set('✨ 💢 💦 👍 👎 ❌ ✅ ❓ ❗ 💡 🎶 🎵 ⭐ 💬 💖 💕 💗 💞 💛 ❤️ 🗯️ 🎉 🙌 🛑 👂 ✋ ☝️ ⚠️ 🔇 🚫 💭 👀 👏 👥 🔉 🔊 💥 💯 💪 🤝 🔁 🔍 ↩️ ➡️ ⚖️ 🌟 ⭕ ↕️ 👌 ✊ 💤 🌀 💔 1️⃣ 2️⃣ 3️⃣ ➖ 🥇 🏅 📈 📉 📊 🛡️ 🗣️ 💨 🩹 🥁 🔢 🔤 💫 📣 📢 ✂️ 📜 🔒 🪶 🪄 🗡️ 🔪 🖐️ 🕸️ 🏋️ 🌡️ 🚨 🎬 ⏱️ ⏳ 🏮 🧨 👑 🥵'.split(' '))
    for(const [k,d] of Object.entries(A.a)){
      const icon=d[0]
      if((signs.has(icon)&&!d.some(v=>String(v).startsWith('as:')))||(FACE[icon]&&d[2]<49&&!d.some(v=>String(v).startsWith('as:')))){
        delete A.a[k];delete A.feet[k];continue
      }
      if(icon==='🏆'&&n!=='無與倫比'){delete A.a[k];delete A.feet[k];if(!has('後生可畏'))A.decor='';continue}
      if(icon==='🔔'&&n!=='掩耳盜鈴'){delete A.a[k];continue}
      if(icon==='🖼️'&&d[2]<41)d[2]=27
      if(icon==='🌳'&&n!=='大器晚成'&&n!=='碩果僅存'){d[2]=78;A.feet[k]={}}
      if(icon==='🧑‍🤝‍🧑'||icon==='👨‍👩‍👧')d[0]='👨'
      if((KIND[icon]||FACE[icon])&&d[2]<48&&!d.some(v=>String(v).startsWith('as:'))&&d[3]<12)delete A.a[k]
    }
    for(const k of Object.keys(A.feet))if(!A.a[k])delete A.feet[k]
    for(const d of Object.values(A.a))if(['☀️','🌙'].includes(d[0])&&['park','farm'].includes(A.bg)){d[1]=54;d[2]=14;d[3]=10}
    if(n==='墨守成規'){A.a.tank[2]=69;A.a.tap[2]=56;A.a.pail[2]=67;for(const [,steps] of A.s)for(const t of steps)if(t[1]==='pail')t[2][1]=67}
    if(n==='步步為營'){
      A.back='<svg class="ia-set" viewBox="0 0 640 360"><path d="M124 175Q265 218 571 163L553 360H179Z" fill="#60b8c3" stroke="#f0d494" stroke-width="9"/><path d="M160 205q20 6 40 0m143 13q17 8 40 0m56 58h31m-267 34h74m104 11h72" stroke="#b4e8de" fill="none" stroke-width="4" stroke-linecap="round"/></svg>'
      for(const k of ['s1','s2','s3']){A.a[k][2]=77;A.a[k][3]=13}
      for(const [,acts] of A.s)for(const t of acts)if(t[0]==='mv')t[2][1]=51
      A.a.flag[1]=95;A.a.flag[3]=8
    }
    if(n==='汗流浹背'){
      delete A.a.shirt;delete A.a.drop
      A.s[3][1]=[bow('hot')]
      A.s[3][0]='他停下來喘口氣，汗水已經把背上的衣服都弄溼了。'
    }
    if(n==='風雨無阻'){
      A.a={rider:O('👦',8,66,9),...A.a}
      A.front.add('rider');A.front.add('bike');delete A.a.wind
      const ride=x=>[mv('bike',x,84,950),mv('rider',x,66,950)]
      A.s[1][1]=ride(30)
      A.s[2][1]=[on('p1'),...ride(56),...ride(80),['deliver','p2',950],['deliver','p3',1900]]
    }
    const visible=new Set(Object.keys(A.a).filter(k=>!A.a[k].includes('h')))
    A.s.forEach(([line,acts],i)=>{
      const valid=acts.filter(t=>A.a[t[1]])
      for(const t of valid){if(t[0]==='in')visible.add(t[1]);if(t[0]==='out')visible.delete(t[1])}
      if(!valid.length){
        const who=[...visible].filter(k=>KIND[A.a[k][0]]||FACE[A.a[k][0]])
        if(who.length)valid.push(nod(who[i%who.length]))
        else if(visible.size)valid.push(glow([...visible][i%visible.size]))
      }
      A.s[i][1]=valid
    })
    return A
  }
  function build(x) {
    x=H3A.ui.idiomEntry?H3A.ui.idiomEntry(x):x;
    var A = review(x,arrange(x));
    var stage = h('div', { class: 'ia-stage ia-' + (A.bg || 'room'), role: 'img', 'aria-label': x.idiom + '的動畫' });
    stage.innerHTML = landscape(A.bg)+(A.back||"")+A.decor;
    var cap = h('div', { class: 'ia-cap', 'aria-live': 'polite' });
    var end = h('div', { class: 'ia-end', hidden: true }, h('strong', {}, x.idiom), h('span', {}, x.meaning));
    var actors = {};
    function place() {
      if(stage.isConnected)for(const [k,foot] of Object.entries(A.feet)){
        const o=actors[k],svg=o.el.querySelector('svg')
        if(!svg||o.fitted)continue
        const r=svg.getBBox(),v=svg.viewBox.baseVal
        if(!r.height)continue
        const bottom=r.y+r.height
        o.el.style.marginTop=((v.y+v.height/2-bottom)/v.height)+'em'
        svg.insertAdjacentHTML('afterbegin','<ellipse cx="50" cy="'+(bottom+3)+'" rx="45" ry="6" fill="#502414" opacity=".21" stroke="none"/>'+(foot.plate?'<ellipse cx="50" cy="'+(bottom-1)+'" rx="54" ry="10" fill="#fff8e9" stroke="#ab7963" stroke-width="1.4"/><ellipse cx="50" cy="'+(bottom-2)+'" rx="44" ry="6" fill="#e7d4be" stroke="none"/>':''))
        o.fitted=true
      }
      var w = stage.clientWidth || 480;
      Object.keys(actors).forEach(function (k) { actors[k].el.style.fontSize = Math.round(w * actors[k].size / 100) + 'px'; });
    }
    function reset() {
      Object.keys(A.a).forEach(function (k) {
        var d = A.a[k], o = actors[k];
        /* 有身體的人物整個比較高，字小一點，才不會太大 */
        /* 'as:演員名'：換表情時穿一樣的衣服（例如小明變成 🤐） */
        var same = d.slice(4).filter(function (v) { return /^as:/.test(v); })[0];
        if (!o) { var ck = same ? same.slice(3) : k; o = actors[k] = { el: figure(ck, d[0], (A.a[ck] || [])[0]), size: d[3] }; if(o.el.classList.contains('ia-art') && (['shelf'].includes(d[0]) || (d[2]>=68 && /[🚗🏠🏡🚓🚚🚲🐕🧒🏪🌳🏫🏢🧸🍎📦]/u.test(d[0]))))o.el.classList.add('ia-floor');
          if(A.front.has(k))o.el.style.zIndex=3;
          if(A.feet[k])o.el.classList.remove('ia-floor');
          stage.appendChild(o.el); }
        o.el.getAnimations && o.el.getAnimations().forEach(function (an) { an.cancel(); });
        o.el.classList.remove("stepping"); o.x = d[1]; o.y = d[2];
        o.flip = d.indexOf('f', 4) >= 4;
        o.el.style.left = o.x + '%'; o.el.style.top = o.y + '%';
        o.el.style.transform = 'translate(-50%, -50%)' + (o.flip ? ' scaleX(-1)' : '');
        o.el.style.opacity = d.indexOf('h', 4) >= 4 ? '0' : '1';
      });
      cap.textContent = ''; end.hidden = true;
      place();
    }
    function base(o) { return 'translate(-50%, -50%)' + (o.flip ? ' scaleX(-1)' : ''); }
    function act(step) {
      var o = actors[step[1]]; if (!o) return Promise.resolve();
      var el = o.el, b = base(o), arg = step[2], run = token;
      if (step[0] === 'mv') el.classList.add('stepping');
      switch (step[0]) {
        case 'deliver': return wait(arg).then(()=>run===token?act(['in',step[1]]):undefined);
        case 'in': return anim(el, [{ opacity: 0, transform: b + ' scale(.94)' }, { opacity: 1, transform: b + ' scale(1)' }], 500, true).then(function () { if (run !== token) return; el.style.opacity = '1'; });
        case 'out': return anim(el, [{ opacity: 1 }, { opacity: 0 }], 500, true).then(function () { if (run !== token) return; el.style.opacity = '0'; });
        case 'mv':
          var from = { left: o.x + '%', top: o.y + '%' }, to = { left: arg[0] + '%', top: arg[1] + '%' };
          o.x = arg[0]; o.y = arg[1];
          return anim(el, [from, to], arg[2] || 1200, true).then(function () { if (run !== token) return; el.classList.remove('stepping'); el.style.left = to.left; el.style.top = to.top; });
        case 'shine': return anim(el,[{filter:'brightness(1)'},{filter:'brightness(1.24) saturate(1.3)'},{filter:'brightness(1)'}],1100);
        case 'shoot': {const frames=[{left:o.x+'%',top:o.y+'%'},{left:'56%',top:'16%'},{left:arg[0]+'%',top:arg[1]+'%'}];o.x=arg[0];o.y=arg[1];return anim(el,frames,arg[2],true).then(()=>{if(run===token){el.style.left=arg[0]+'%';el.style.top=arg[1]+'%'}})}case 'rein': return anim(el,[{transform:b},{transform:b+' rotate(-4deg) translateY(-1%)'},{transform:b}],700);case 'tryWing': return anim(el,[{transform:b},{transform:b+' translateY(-10%)'},{transform:b}],800);case 'jump': return anim(el, [{ transform: b }, { transform: b + ' translateY(-30%)' }, { transform: b }, { transform: b + ' translateY(-30%)' }, { transform: b }], 900);
        case 'shake': return anim(el, [{ transform: b }, { transform: b + ' translateX(-8%)' }, { transform: b + ' translateX(8%)' }, { transform: b + ' translateX(-8%)' }, { transform: b }], 600);
        case 'wig': return anim(el, [{ transform: b }, { transform: b + ' rotate(-6deg)' }, { transform: b + ' rotate(6deg)' }, { transform: b + ' rotate(-6deg)' }, { transform: b }], 900);
        case 'bob': return anim(el, [{ transform: b }, { transform: b + ' translateY(-6%)' }, { transform: b }, { transform: b + ' translateY(-6%)' }, { transform: b }], 1400);
        case 'pop': return anim(el, [{ transform: b }, { transform: b + ' scale(1.10)' }, { transform: b }], 600);
        case 'spin': return anim(el, [{ transform: b + ' rotate(0)' }, { transform: b + ' rotate(360deg)' }], 900);
        case 'bow': return anim(el, [{ transform: b }, { transform: b + ' rotate(18deg)' }, { transform: b + ' rotate(18deg)' }, { transform: b }], 1200);
        case 'fall': return anim(el, [{ transform: b }, { transform: b + ' rotate(85deg) translateX(20%)' }], 700, true);
        case 'grow': return anim(el, [{ transform: b }, { transform: b + ' scale(' + (arg || 1.6) + ')' }], 700, true);
      }
      return Promise.resolve();
    }
    var token = 0;
    function play() {
      var my = ++token;
      reset();
      btn.textContent = '⏹ 停止';
      var chain = Promise.resolve();
      A.s.forEach(function (seg) {
        chain = chain.then(function () {
          if (my !== token) return;
          cap.textContent = seg[0];
          // 同一位演員要依序走完各段路，不同演員仍同步移動。
          const paths=new Map()
          var acts=(seg[1] || []).map(step=>{
            if(step[0]!=='mv')return act(step)
            const prior=paths.get(step[1])
            const next=prior?prior.then(()=>my===token?act(step):undefined):act(step)
            paths.set(step[1],next)
            return next
          })
          return Promise.all([Promise.all(acts), wait(STEP), H3A.tts.speak(seg[0])]);
        });
      });
      return chain.then(function () {
        if (my !== token) return;
        end.hidden = false; cap.textContent = '';
        return H3A.tts.speak(x.idiom + '。' + x.meaning);
      }).then(function () { if (my === token) btn.textContent = '▶ 再看一次'; });
    }
    function stop() { token++; H3A.tts.stop(); reset(); btn.textContent = '▶ 看動畫'; }
    var btn = h('button', { type: 'button', class: 'btn-secondary ia-play', onclick: function () { if (btn.textContent === '⏹ 停止') stop(); else play(); } }, '▶ 看動畫');
    var box = h('div', { class: 'ia-box' }, stage, cap, end, btn);
    reset();
    if (Object.values(actors).every(o=>o.el.style.opacity==='0')) {
      const preview=A.s.flatMap(seg=>seg[1]||[]).find(step=>step[0]==='in'&&actors[step[1]]);
      if(preview)actors[preview[1]].el.style.opacity='1';
    }
    if (root.ResizeObserver) new ResizeObserver(place).observe(stage);
    else if (root.addEventListener) root.addEventListener('resize', place);
    setTimeout(place, 0);
    box.play = play;
    return box;
  }

  H3A.ui.idiomAnim = function (x) { return x && x.anim && x.anim.s ? build(x) : null; };
})(this);
