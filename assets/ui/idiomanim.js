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
  .ia-stage .ia-art{width:1em;height:1em}
  .ia-stage .ia-actor:not(.ia-person):not(.ia-art){font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;filter:drop-shadow(0 2px 1px #382c3738)}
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
  function landscape(bg){
    const snow=bg==='snow',night=bg==='night',sea=bg==='sea',indoor=['school','desk','room','home'].includes(bg)
    const cloud=(x,y)=>`<path transform="translate(${x} ${y})" fill="white" opacity=".76" d="M0 32Q-6 9 19 13Q36 -15 59 12Q93 5 94 32Z"/>`
    const tree=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-11 0L-4 -114H6L12 0Z" fill="#986845"/><path d="M0 -49L-27 -86M0 -60L29 -92" stroke="#986845" stroke-width="7"/><path d="M-44 -79C-80 -90 -62 -131 -44 -130C-43 -185 32 -202 43 -142C79 -125 74 -83 48 -77Q3 -53 -44 -79" fill="#53ae72"/><path d="M-54 -102Q-63 -130 -38 -130Q-31 -178 11 -165Q-19 -149 -21 -120Z" fill="#a1da67"/></g>`
    let sky=night?'#26355b':snow?'#cee5fa':'#94dafa'
    let view=`<rect width="640" height="360" fill="${sky}"/><path d="M0 113Q320 194 640 90V360H0" fill="white" opacity=".19"/>`
    if(indoor){
      view=`<rect width="640" height="360" fill="${bg==='school'?'#dff1d9':'#ffe8cc'}"/><path d="M0 239H640V360H0" fill="#e8b47e"/><path d="M0 235H640" stroke="white" stroke-width="11"/><path d="M0 278H640M0 330H640M94 278V330M510 278V330M240 239V278M316 330V360" stroke="#c89467" stroke-width="3" opacity=".5"/>
      <rect x="26" y="27" width="161" height="134" rx="10" fill="#a6dff7" stroke="#fffdf1" stroke-width="12"/>${cloud(44,55)}
      <path d="M105 25V162M24 95H188" stroke="#fffdf1" stroke-width="8"/>
      ${bg==='school'?'<rect x="256" y="27" width="340" height="136" rx="8" fill="#56948b" stroke="#b77f55" stroke-width="12"/><path d="M516 150h34" stroke="#fff" stroke-width="6"/>':'<rect x="485" y="34" width="112" height="92" rx="5" fill="#f9bb80" stroke="white" stroke-width="11"/><path d="M486 125l35 -46 19 26 23 -19 35 39" fill="#6ba990"/>'}`
    }else{
      view+=night?'<circle cx="542" cy="61" r="29" fill="#fff5b6"/><circle cx="553" cy="50" r="25" fill="#26355b"/>'+Array.from({length:20},(_,i)=>`<circle cx="${i*32}" cy="${12+i*73%152}" r="2" fill="white"/>`).join(''):`<g class="drift">${cloud(43,32)+cloud(440,52)+cloud(262,8)}</g>`
      if(bg!=='sky')view+=sea?'<path d="M0 161H640V360H0" fill="#39adcf"/>'+[173,224,292].map(y=>`<path transform="translate(0 ${y})" d="M0 0${'q20 -10 40 0t40 0'.repeat(8)}" stroke="#a1ecef" stroke-width="7" fill="none"/>`).join(''):`<path d="M0 180Q138 109 316 201Q496 123 640 156V360H0" fill="${night?'#384865':snow?'#e8f8ff':'#78bd91'}"/><path d="M0 223Q161 183 340 213T640 194V360H0" fill="${night?'#495875':snow?'white':'#bce385'}"/>${night||snow?'':tree(17,228,.96)+tree(611,216,.79)+'<path d="M276 207Q466 222 322 271T393 360H160Q89 324 266 267T276 207" fill="#fae2a1"/>'+Array.from({length:34},(_,i)=>`<path d="M${(i*113)%640} ${239+(i*47)%122}l-5 -9 7 4 7 -8 -3 13" fill="#83bf61"/>`).join('')}`
    }
    return '<svg class="ia-set" viewBox="0 0 640 360" preserveAspectRatio="none" aria-hidden="true">'+view+'</svg>'
  }
  function artwork(icon){
    if(icon==='🟫')return '<svg viewBox="0 0 100 100"><rect x="0" y="0" width="100" height="100" rx="6" stroke="#865036" stroke-width="3" fill="#d4894f"/><path d="M1 8Q1 1 7 1H96V13H1Z" fill="#ffc979"/><path d="M13 23H40M80 86H95" stroke="#edac73" stroke-width="5" stroke-linecap="round"/></svg>'
    const petals={'🌷':'#f573a1','🌹':'#f44f57','🌼':'#fff7e9','🌻':'#ffbf27','🌸':'#ff9bc9'}
    const c=petals[icon]
    let drawing=''
    if(c)drawing=`<g class="sway"><path d="M50 95V40" stroke="#256340" stroke-width="7"/><path d="M50 90Q23 88 16 63Q46 63 50 90Q52 62 84 60Q77 84 50 90" fill="#61bc64"/>${Array.from({length:icon==='🌻'?10:6},(_,j)=>`<ellipse transform="rotate(${j*(icon==='🌻'?36:60)} 50 36)" cx="50" cy="17" rx="13" ry="18" fill="${c}"/>`).join('')}<circle cx="50" cy="36" r="15" fill="${icon==='🌻'?'#915235':'#ffcc3e'}"/><circle cx="45" cy="31" r="4" fill="white" stroke="none"/></g>`
    if(icon==='🦋')drawing=`<g class="wing">${[0,1].map(i=>`<g transform="${i?'translate(100) scale(-1 1)':''}"><path d="M50 55C-12 -43 -7 64 26 57C-4 80 36 108 50 55" fill="#a980ff"/><circle cx="23" cy="37" r="9" fill="#ffed90"/><circle cx="30" cy="70" r="6" fill="#f9aec1"/></g>`).join('')}</g><path d="M39 17L50 40L61 17" fill="none"/><ellipse cx="50" cy="55" rx="6" ry="22" fill="#51314c"/>`
    return drawing?'<svg viewBox="0 0 100 100" stroke="#38263a" stroke-width="3" stroke-linejoin="round">'+drawing+'</svg>':''
  }
  function figure(k,emoji,base){
    const pic=artwork(emoji)
    if(pic){const node=h('span',{class:'ia-actor ia-art','aria-hidden':'true'});node.innerHTML=pic;return node}
    if(!KIND[emoji]&&!FACE[emoji])return h('span',{class:'ia-actor','aria-hidden':'true'},emoji)
    const n=hash(k)+(k==="boy"||k==="pal"?3:0),kind=KIND[emoji]||KIND[base]||'kid'
    const el=h('span',{class:'ia-actor ia-person'+(kind==='baby'?' ia-baby':''),'aria-hidden':'true'})
    el.innerHTML=person(kind,FACE[emoji]||'',SHIRTS[n%SHIRTS.length],PANTS[n%PANTS.length])
    return el
  }
  // Keep each lesson's definition, practice questions and original data intact.
  function script(x){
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
      [x.idiom==='另眼相看'?'這次她第一個衝過終點，大家對她刮目相看！':'她替全班贏得冠軍，立下汗馬功勞。',[move('kid',71,62),['out','sweat'],...swap('team','wow'),enter('cup')]]]}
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

  function build(x) {
    var A = script(x);
    var stage = h('div', { class: 'ia-stage ia-' + (A.bg || 'room'), role: 'img', 'aria-label': x.idiom + '的動畫' });
    stage.innerHTML = landscape(A.bg);
    var cap = h('div', { class: 'ia-cap', 'aria-live': 'polite' });
    var end = h('div', { class: 'ia-end', hidden: true }, h('strong', {}, x.idiom), h('span', {}, x.meaning));
    var actors = {};
    function place() {
      var w = stage.clientWidth || 480;
      Object.keys(actors).forEach(function (k) { actors[k].el.style.fontSize = Math.round(w * actors[k].size / 100) + 'px'; });
    }
    function reset() {
      Object.keys(A.a).forEach(function (k) {
        var d = A.a[k], o = actors[k];
        /* 有身體的人物整個比較高，字小一點，才不會太大 */
        /* 'as:演員名'：換表情時穿一樣的衣服（例如小明變成 🤐） */
        var same = d.slice(4).filter(function (v) { return /^as:/.test(v); })[0];
        if (!o) { var ck = same ? same.slice(3) : k; o = actors[k] = { el: figure(ck, d[0], (A.a[ck] || [])[0]), size: d[3] }; stage.appendChild(o.el); }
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
        case 'in': return anim(el, [{ opacity: 0, transform: b + ' scale(.3)' }, { opacity: 1, transform: b + ' scale(1)' }], 500, true).then(function () { if (run !== token) return; el.style.opacity = '1'; });
        case 'out': return anim(el, [{ opacity: 1 }, { opacity: 0 }], 500, true).then(function () { if (run !== token) return; el.style.opacity = '0'; });
        case 'mv':
          var from = { left: o.x + '%', top: o.y + '%' }, to = { left: arg[0] + '%', top: arg[1] + '%' };
          o.x = arg[0]; o.y = arg[1];
          return anim(el, [from, to], arg[2] || 1200, true).then(function () { if (run !== token) return; el.classList.remove('stepping'); el.style.left = to.left; el.style.top = to.top; });
        case 'jump': return anim(el, [{ transform: b }, { transform: b + ' translateY(-30%)' }, { transform: b }, { transform: b + ' translateY(-30%)' }, { transform: b }], 900);
        case 'shake': return anim(el, [{ transform: b }, { transform: b + ' translateX(-8%)' }, { transform: b + ' translateX(8%)' }, { transform: b + ' translateX(-8%)' }, { transform: b }], 600);
        case 'wig': return anim(el, [{ transform: b }, { transform: b + ' rotate(-15deg)' }, { transform: b + ' rotate(15deg)' }, { transform: b + ' rotate(-15deg)' }, { transform: b }], 900);
        case 'bob': return anim(el, [{ transform: b }, { transform: b + ' translateY(-15%)' }, { transform: b }, { transform: b + ' translateY(-15%)' }, { transform: b }], 1400);
        case 'pop': return anim(el, [{ transform: b }, { transform: b + ' scale(1.4)' }, { transform: b }], 600);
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
          var acts = (seg[1] || []).map(act);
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
