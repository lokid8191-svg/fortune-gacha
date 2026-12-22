// 규칙
const RATE=[['N',50],['R',30],['SR',15],['SSR',5]],PITY=10,KEY='fortune-gacha-v1';
const GC={N:OAT,R:BLUE,SR:LAV,SSR:YEL},SUB='#6B4F49';
const CHEER={N:'오늘의 카드가 왔어요',R:'오, 반가운 R이에요!',SR:'반짝반짝, SR이에요!',SSR:'세상에, SSR이에요!'};
const CARDS=parseCards(document.getElementById('cards').textContent),BY=Object.fromEntries(GR.map(g=>[g,CARDS.filter(c=>c.grade===g)]));
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];

function draw(pity,rand=Math.random){
  let g='SSR';const sure=pity>=PITY;
  if(!sure){let x=rand()*100;for(const[k,w]of RATE){if(x<w){g=k;break}x-=w}}
  const pool=BY[g];return{card:pool[Math.floor(rand()*pool.length)],pity:g==='SSR'?0:pity+1,sure};
}

// 저장
const dayKey=(d=new Date())=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(v=>String(v).padStart(2,'0')).join('-');
const blank=()=>({owned:{},pity:0,last:null,mission:false});
let memory=null,canSave=true;
function load(){
  if(!canSave)return memory||blank();
  try{const v=JSON.parse(localStorage.getItem(KEY)),b=blank();if(!v||typeof v!=='object')return b;
    for(const k in v.owned||{})if(CARDS[k-1])b.owned[k]=v.owned[k];
    b.pity=Math.max(0,Math.min(PITY,v.pity|0));if(v.last&&CARDS[v.last.no-1])b.last=v.last;b.mission=!!v.mission;return b;
  }catch(e){return memory||blank()}
}
function save(){memory=st;try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){canSave=false}$('#nosave').hidden=canSave}
let st=load(),testPity=0;
const drawnToday=()=>st.last&&st.last.date===dayKey();

// 손그림 테두리: 요소 크기에 맞춰 그리고, 크기가 바뀌면 다시 그린다
let frameNo=0;
function frameSvg(w,h,o,n){
  const s=new Scene(500+n),i=3,d=RR(i,i,w-i*2,h-i*2,Math.min(o.r||14,h/2-i)),lw=o.lw||2.4;
  s.fill(d,o.f||WHT);
  if(o.shine){s.clip(d);for(const[x,c]of o.shine)s.line(`M${x*w} ${h} L${x*w+h*.35} 0`,15,c,1,0,9);s.end()}
  s.line(d,lw,o.c||INK,.72,o.gap??.3,6);
  if(o.double)s.line(RR(9,9,w-18,h-18,(o.r||14)-3),1.5,o.c||INK,.6,0,6);
  return s.svg('',`0 0 ${w} ${h}`,'fr');
}
const frames=new WeakMap(),ro=new ResizeObserver(es=>es.forEach(x=>paint(x.target)));
function paint(el){const o=frames.get(el),w=el.offsetWidth,h=el.offsetHeight;if(!o||!w||!h||o.w===w&&o.h===h)return;o.w=w;o.h=h;$(':scope>.fr',el)?.remove();el.insertAdjacentHTML('afterbegin',frameSvg(w,h,o,o.n))}
function frame(el,o={}){el.classList.add('framed');frames.set(el,{...o,n:++frameNo});ro.observe(el);paint(el)}
const icon=(w,h,fn,cls='')=>{const s=new Scene(300+w+h+cls.length);G=s;fn(s);return s.svg('',`0 0 ${w} ${h}`,cls).replace('<svg ',`<svg width="${w}" height="${h}" `)};
const deco={star:s=>s.star(20,20,13,null,RED,1.9),spark:s=>s.spark(20,20,13),heart:s=>s.heart(20,20,11,null,1.9,RED),
  clover:s=>{for(let a=0;a<4;a++){const t=a*TAU/4+.78;s.line([20+7*Math.cos(t),16+7*Math.sin(t),6,6],1.8,RED,.3,0)}s.line('M21 22 Q24 30 20 37',1.8,RED,.2,0)}};
const capIcon=s=>s.capsule(17,17,13,RED,-10),bookIcon=s=>{s.sh('M3 8 Q10 4 17 9 Q24 4 31 8 L31 28 Q24 24 17 29 Q10 24 3 28 Z',YEL,2);s.line('M17 9 L17 29',1.8)};

// 카드
const no3=n=>String(n).padStart(3,'0');
const SHINE={SR:[[-.2,PNK],[-.1,CRM],[0,BLUE],[.55,PNK],[.65,CRM],[.75,BLUE]],SSR:[[-.12,'#FCE9B6'],[-.02,CRM],[.6,'#FCE9B6'],[.7,CRM]]};
const shiny=g=>g==='SR'||g==='SSR';
function cardEl(c){
  const el=document.createElement('article');el.className='card g-'+c.grade;
  el.innerHTML=`${shiny(c.grade)?'<i class="holo"></i>':''}<div class="top"><b class="tag">${c.grade}</b><span class="no">No.${no3(c.no)}</span></div>
  <div class="pic">${scene(c).svg(c.name)}${shiny(c.grade)?'<i class="sweep"></i>':''}</div>
  <div class="say"><h2>${c.name}</h2><p>${c.msg}</p></div>
  <dl><div><dt>오늘의 키워드</dt><dd>${c.kw}</dd></div><div><dt>럭키 컬러</dt><dd>${icon(20,20,s=>s.sh([10,10,8,8],c.hex,1.8),'sw')}${c.cn}</dd></div><div class="wide"><dt>하루 미션</dt><dd>${c.ms}</dd></div></dl>`;
  return el;
}
function dressCard(el,g){
  frame(el,{f:GC[g],r:20,lw:3,double:shiny(g),shine:SHINE[g],gap:0});frame($('.tag',el),{r:10,lw:2.1});frame($('.no',el),{r:9,lw:1.9});frame($('.pic',el),{f:'none',r:9,lw:2.3,gap:0});frame($('.say',el),{r:12,lw:2.1});$$('dl>div',el).forEach(d=>frame(d,{r:10,lw:2}));
}

// 홈
function gauge(el,pity,msg){
  $('.count',el).textContent=`${pity} / ${PITY}`;$('.eggs',el).innerHTML=icon(308,32,s=>{for(let i=0;i<PITY;i++)i<pity?s.capsule(16+i*30.6,16,12,YEL,[-14,8,-6,12][i%4],true):s.line([16+i*30.6,16,12,12],1.7,'#A8927E',.4,0)});
  $('.gmsg',el).textContent=msg;
}
let homeCard=0,today='';
function renderHome(){
  today=dayKey();const done=drawnToday(),c=done&&CARDS[st.last.no-1],d=new Date();
  $('#date').textContent=`${d.getMonth()+1}월 ${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}요일`;
  $('#machine').hidden=!!done;$('#today').hidden=$('#mission').hidden=!done;
  if(c&&homeCard!==c.no){homeCard=c.no;const t=$('#today');$('.tag',t).textContent=c.grade;$('.pic',t).innerHTML=scene(c).svg(c.name);$('h2',t).textContent=c.name;frames.delete(t);t.className='g-'+c.grade;
    frame(t,{f:GC[c.grade],r:20,lw:2.8,double:shiny(c.grade),shine:SHINE[c.grade],gap:0});frame($('.pic',t),{f:'none',r:9,lw:2.3,gap:0});frame($('.tag',t),{r:10,lw:2.1})}
  if(done){$('#mission input').checked=st.mission;$('#mission b').textContent=c.ms}
  const left=PITY-st.pity;
  gauge($('#gauge'),st.pity,left===0?'다음 뽑기는 SSR 확정이에요!':done&&c.grade==='SSR'?'SSR이 나와서 처음부터 다시 세고 있어요.':`${left}번 더 안 나오면 그다음은 SSR 확정이에요.`);
  const b=$('#draw');b.disabled=!!done;$('span',b).textContent=done?'내일 또 만나요':'오늘 카드 뽑기';frame(b,done?{f:'#EADFCF',r:18,lw:2.6}:{f:RED,r:18,lw:2.6});
  [$('#today'),$('#mission'),$('#gauge')].forEach(paint);
}

// 도감
let cells=null,filter='all';const queue=[];let busy=false;
const url=s=>`url("data:image/svg+xml,${encodeURIComponent(s)}")`;
function thumb(cv,c,own){
  let s;if(own)s=scene(c,false).svg('');else{const g=new Scene(c.no);G=g;fit(c.prop,150,222,190,184);s=g.svg('').replace(/(fill|stroke)="#[0-9A-Fa-f]+"/g,'$1="#B7A28D"').replace(/ opacity="[^"]+"/g,'')}
  return new Promise(ok=>{const im=new Image(),u=URL.createObjectURL(new Blob([s.replace('<svg ','<svg width="300" height="260" ')],{type:'image/svg+xml'}));
    im.onload=()=>{const r=Math.min(3,devicePixelRatio||1),w=cv.clientWidth*r,h=cv.clientHeight*r;if(w&&h){cv.width=w;cv.height=h;const k=Math.max(w/300,h/260);cv.getContext('2d').drawImage(im,(w-300*k)/2,(h-260*k)/2,300*k,260*k)}else cv.dataset.need=1;URL.revokeObjectURL(u);ok()};
    im.onerror=()=>{URL.revokeObjectURL(u);ok()};im.src=u});
}
async function pump(){if(busy)return;busy=true;while(queue.length){const x=queue.shift();if(!x.vis){x.wait=true;continue}await thumb(x.cv,x.c,x.own);await new Promise(r=>setTimeout(r))}busy=false}
const io=new IntersectionObserver(es=>{for(const x of es){const k=cells[x.target.dataset.no-1];k.vis=x.isIntersecting;if(k.vis&&k.wait){k.wait=false;queue.push(k)}}pump()},{rootMargin:'250px'});
function buildBook(){
  const box=$('#list');cells=[];
  for(const g of[...GR].reverse()){
    const sec=document.createElement('section');sec.dataset.g=g;sec.innerHTML=`<header><h2 class="tag">${g}</h2><span class="n"></span></header><div class="grid"></div>`;box.append(sec);
    for(const c of BY[g]){const el=document.createElement('button');el.type='button';el.className='cell';el.dataset.no=c.no;el.innerHTML=`<span class="num">${no3(c.no)}</span><em hidden>새 카드</em><canvas></canvas><span class="nm"></span>`;$('.grid',sec).append(el);cells[c.no-1]={c,el,cv:$('canvas',el),own:null,vis:false,wait:true}}
    frame($('.tag',sec),{r:10,lw:2.1});
  }
  cells.forEach(k=>io.observe(k.el));skinBook();
}
let skinW=0;
function skinBook(){const w=cells?.[0].el.offsetWidth||cells?.find(k=>k.el.offsetWidth)?.el.offsetWidth;if(!w||w===skinW)return;skinW=w;const st=$('#book').style;
  for(const g of GR)st.setProperty('--f-'+g,url(frameSvg(w,148,{f:GC[g],r:11,lw:2.2,gap:0},GR.indexOf(g)+20)));st.setProperty('--f-no',url(frameSvg(w,148,{f:'#F1E8D8',c:'#A8927E',r:11,lw:2,gap:0},30)))}
function renderBook(){
  if(!cells)buildBook();const n=Object.keys(st.owned).length,pc=n?Math.max(1,Math.floor(n/CARDS.length*100)):0;
  $('#pct').textContent=pc+'%';$('#sum').textContent=n?`${CARDS.length}장 중 ${n}장을 만났어요.`:'첫 카드를 기다리고 있어요.';
  $('#bar').innerHTML=icon(350,24,s=>{const d=RR(3,3,344,18,9),w=n/CARDS.length*344;s.fill(d,WHT);if(n){s.clip(d);s.fill(`M0 0 L${3+w} 0 L${3+w} 24 L0 24 Z`,RED,0,0);for(let x=-6;x<w-8;x+=9)s.line(`M${x} 24 L${x+14} 0`,1.8,'#D9787E',.3,0);s.line(`M${4+w} 2 L${3+w} 22`,2.2);s.end()}s.line(d,2.3,INK,.5,0)});
  $('#bar').setAttribute('aria-valuenow',pc);
  for(const k of cells){const own=!!st.owned[k.c.no],fresh=drawnToday()&&st.last.no===k.c.no&&st.owned[k.c.no]===1;
    $('em',k.el).hidden=!fresh;if(own===k.own)continue;k.own=own;k.el.disabled=!own;k.el.style.backgroundImage=`var(--f-${own?k.c.grade:'no'})`;$('.nm',k.el).textContent=own?k.c.name:'아직 비밀';k.vis?queue.push(k):k.wait=true}
  for(const s of $$('#list section')){const g=s.dataset.g;$('.n',s).textContent=`${BY[g].filter(c=>st.owned[c.no]).length} / ${BY[g].length}`;s.hidden=filter!=='all'&&filter!==g}
  $$('#chips button').forEach(b=>{const on=b.dataset.g===filter;b.setAttribute('aria-pressed',on);frame(b,{f:on?INK:b.dataset.g==='all'?WHT:GC[b.dataset.g],r:11,lw:2})});
  skinBook();pump();
}
function go(tab){for(const t of['home','book'])$('#'+t).hidden=t!==tab;$$('nav button').forEach(b=>b.dataset.t===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));tab==='home'?renderHome():renderBook();scrollTo(0,0)}

// 결과 창과 연출
const dlg=$('#show'),still=matchMedia('(prefers-reduced-motion: reduce)');
let timers=[],pushed=false,finish=null;
const wait=(ms,fn)=>timers.push(setTimeout(fn,ms));
function openShow(){if(dlg.open)return;dlg.showModal();document.documentElement.classList.add('lock');try{history.pushState({show:1},'');pushed=true}catch(e){}}
function closeShow(back=true){
  timers.forEach(clearTimeout);timers=[];finish=null;if(dlg.open)dlg.close();document.documentElement.classList.remove('lock');dlg.className='';$('#stage').replaceChildren();
  if(pushed){pushed=false;if(back)history.back()}
  $('#book').hidden?renderHome():renderBook();
}
function buttons(list){const b=$('#acts');b.replaceChildren(...list.map(([t,main,fn])=>{const x=document.createElement('button');x.type='button';x.className='btn'+(main?' main':'');x.innerHTML=`<span>${t}</span>`;x.onclick=fn;return x}));$$('button',b).forEach((x,i)=>frame(x,{f:list[i][1]?RED:CRM,r:18,lw:2.6}))}
function confetti(g){
  const box=document.createElement('div');box.className='conf';const col=g==='SSR'?[RED,YEL,BLUE,PNK,GRN]:[LAV,PNK,BLUE];
  for(let i=0;i<(g==='SSR'?34:14);i++){const s=document.createElement('i');s.style.cssText=`left:${Math.random()*100}%;background:${col[i%col.length]};--d:${(Math.random()*.7).toFixed(2)}s;--t:${(1.6+Math.random()*1.4).toFixed(2)}s;--x:${(Math.random()*80-40).toFixed()}px;--r:${(Math.random()*720-360).toFixed()}deg`;box.append(s)}
  $('#stage').append(box);wait(4000,()=>box.remove());
}
function reveal(c,{animate,title,sub,acts,party}){
  timers.forEach(clearTimeout);timers=[];openShow();dlg.scrollTop=0;dlg.className='';
  const stage=$('#stage'),flip=document.createElement('div');flip.className='flip';const front=cardEl(c),back=document.createElement('div');back.className='back';back.innerHTML=icon(120,120,s=>{s.capsule(60,60,46,YEL,-10);s.face(62,80,1)})+'<b>오늘의 운세</b>';
  flip.append(front,back);stage.replaceChildren(flip);$('#cheer').textContent=title;$('#subcheer').textContent=sub||'';$('#subcheer').hidden=!sub;buttons(acts);
  dressCard(front,c.grade);frame(back,{f:RED,r:20,lw:3,double:true,gap:0});
  finish=()=>{if(!finish)return;finish=null;timers.forEach(clearTimeout);timers=[];$('.act',stage)?.remove();dlg.className='done';if(party&&!still.matches&&shiny(c.grade))confetti(c.grade);$('#acts .main').focus({preventScroll:true})};
  if(!animate||still.matches){finish();return}
  const act=document.createElement('div');act.className='act';act.innerHTML=`<div class="mc"></div><div class="glow"></div><p>화면을 누르면 바로 볼 수 있어요</p>`;
  const m=new Scene(7);G=m;drawMachine();$('.mc',act).innerHTML=m.svg('','-10 0 364 346');
  $('.glow',act).innerHTML=icon(300,300,s=>{s.burst(150,150,112,112,shade(GC[c.grade],1),14);for(let i=0;i<12;i++){const a=i*TAU/12;s.line(`M${150+84*Math.cos(a)} ${150+84*Math.sin(a)} L${150+106*Math.cos(a)} ${150+106*Math.sin(a)}`,4,c.grade==='N'?'#B7A28D':shade(GC[c.grade],.8),.5,0)}s.capsule(150,150,58,GC[c.grade],-12);s.face(154,176,1.15);if(shiny(c.grade))for(const[x,y,r]of[[40,50,12],[262,58,15],[266,236,10],[44,240,11]])s.spark(x,y,r,WHT)});
  stage.append(act);dlg.className='shake';dlg.focus({preventScroll:true});
  wait(700,()=>dlg.className='shine');wait(1350,()=>{act.remove();dlg.className='turn'});wait(2050,()=>finish&&finish());
}
dlg.addEventListener('click',()=>finish&&finish());
dlg.addEventListener('keydown',e=>{if(finish&&(e.key==='Enter'||e.key===' ')){e.preventDefault();finish()}});
dlg.addEventListener('cancel',e=>{e.preventDefault();finish?finish():closeShow()});
addEventListener('popstate',()=>{if(pushed){pushed=false;closeShow(false)}});
const later=fn=>e=>{e.stopPropagation();fn()};

function drawToday(){
  st=load();if(drawnToday()){renderHome();return}
  const r=draw(st.pity),n=r.card.no;st.pity=r.pity;st.owned[n]=(st.owned[n]||0)+1;st.last={date:dayKey(),no:n};st.mission=false;save();
  reveal(r.card,{animate:true,party:true,title:CHEER[r.card.grade],sub:r.sure?'천장에 닿아서 꼭 만난 SSR이에요.':st.owned[n]>1?`${st.owned[n]}번째 만남이에요.`:'',acts:[['도감 구경',0,later(()=>{closeShow();go('book')})],['잘 받았어요',1,later(closeShow)]]});
}
function drawTest(){
  const r=draw(testPity);testPity=r.pity;
  reveal(r.card,{animate:true,party:true,title:CHEER[r.card.grade],sub:`테스트 카드라 도감에 남지 않아요. 테스트 천장 ${testPity} / ${PITY}`,acts:[['그만 볼래요',0,later(closeShow)],['한 번 더',1,later(drawTest)]]});
}
const peek=c=>reveal(c,{animate:false,title:c.no===st.last?.no&&drawnToday()?'오늘의 카드':'다시 만난 카드',acts:[['닫기',1,later(closeShow)]]});

// 시작
$$('[data-deco]').forEach(x=>x.innerHTML=icon(40,40,deco[x.dataset.deco]));
$('#under').innerHTML=icon(240,8,s=>s.line('M4 5 Q120 0 236 4',6,YEL,.6,0));
{const m=new Scene(7);G=m;drawMachine();$('#machine').innerHTML=m.svg('고양이와 검은 강아지, 캡슐 뽑기 기계','-10 0 364 346').replace('slice','meet')}
$('nav').insertAdjacentHTML('afterbegin',(()=>{const s=new Scene(3);s.sh('M-20 10 Q100 2 215 7 Q330 2 450 9 L450 110 L-20 110 Z',BLUE,2.6);return s.svg('','0 0 430 100')})());
$$('nav button').forEach(b=>{b.insertAdjacentHTML('afterbegin',icon(34,34,b.dataset.t==='home'?capIcon:bookIcon));b.onclick=()=>go(b.dataset.t)});
$('#chips').innerHTML=['all',...[...GR].reverse()].map(g=>`<button type="button" data-g="${g}"><span>${g==='all'?'전체':g}</span></button>`).join('');
$$('#chips button').forEach(b=>b.onclick=()=>{filter=b.dataset.g;renderBook()});
$('#list').onclick=e=>{const b=e.target.closest('.cell');if(b&&!b.disabled)peek(CARDS[b.dataset.no-1])};
$('#draw').onclick=drawToday;$('#test').onclick=drawTest;$('#today').onclick=()=>peek(CARDS[st.last.no-1]);
$('#mission input').onchange=e=>{st.mission=e.target.checked;save()};
frame($('#gauge'));frame($('#mission'));
const refresh=()=>{if(dlg.open)return;st=load();$('#home').hidden?renderBook():renderHome()};
addEventListener('storage',refresh);addEventListener('resize',skinBook);document.addEventListener('visibilitychange',()=>document.hidden||refresh());
setInterval(()=>{if(today!==dayKey())refresh()},15000);
save();go('home');
