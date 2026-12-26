// 규칙
const GR=['N','R','SR','SSR'],RATE=[['N',50],['R',30],['SR',15],['SSR',5]],PITY=10,KEY='fortune-gacha-v1';
const CHEER={N:'오늘의 카드가 왔어요',R:'오, 반가운 R이에요!',SR:'반짝반짝, SR이에요!',SSR:'세상에, SSR이에요!'};
function parseCards(t){let g='',n=0;const out=[];for(const l of t.trim().split('\n')){if(l[0]==='#'){g=l.slice(1).trim();continue}if(!l.trim())continue;const[name,msg,kw,cn,hex,ms]=l.split('|');out.push({no:++n,grade:g,name,msg,kw,cn,hex,ms})}return out}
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
let st=load();
const drawnToday=()=>st.last&&st.last.date===dayKey();

// 카드
const no3=n=>String(n).padStart(3,'0'),shiny=g=>g==='SR'||g==='SSR';
const stars=g=>pix(ART.star,{y:GC[g]},2,K).repeat(STARS[g]);
const swatch=(c,n=6)=>`<span class="sw">${pix(Array(n).fill('c'.repeat(n)),{c:c.hex},2.5,K)}${c.cn}</span>`;
const topRow=c=>`<span class="top"><strong class="g">${c.grade}</strong>${stars(c.grade)}<span class="no">No.${no3(c.no)}</span></span>`;
const shell=g=>(w,h)=>{const r=RING[g];return`<g${shiny(g)?` style="filter:drop-shadow(0 0 ${g==='SSR'?'13px #F5A615AA':'8px #F286A077'})"`:''}>${box(w,h,{fill:r||GC[g]})}</g>`+(r?`<path d="${steps(7,7,w-14,h-14,3,[4,2,1])}" fill="${GC[g]}"/>`:'')+`<g transform="translate(12 12)">${box(w-24,h-24,{prof:SMALL})}</g>`};
const windowArt=c=>(w,h)=>{const g=GC[c.grade],id='w'+c.no;return box(w,h,{fill:K,prof:SMALL})+`<clipPath id="${id}"><path d="${steps(3,3,w-6,h-6,3,SMALL)}"/></clipPath><g clip-path="url(#${id})">${twinkle(w,Math.round(h*.6),24,c.no*97,3,[CR,g,GOLD])}${horizon(w,h,Math.round(h*.63),g)}</g>`};
function cardEl(c){
  const el=document.createElement('article');el.className='card '+c.grade;
  el.innerHTML=`${topRow(c)}<div class="win"></div><h2 class="name">${c.name}</h2><p class="msg"><span>${c.msg}</span></p><dl><div><dt>오늘의 키워드</dt><dd class="kw">${c.kw}</dd></div><div><dt>럭키 컬러</dt><dd>${swatch(c)}</dd></div><div><dt>하루 미션</dt><dd>${c.ms}</dd></div></dl>`;
  $('.win',el).append(icon(c.no,CR));return el;
}

// 홈
// top과 foot은 그림을 놓을 수 있는 위아래 끝(날짜 줄 아래부터 말풍선 위까지)
function sceneArt(w,h,top,foot){
  const small=w<330||h<360,big=w>=500&&h>=460,u=small?4:big?7:5,hz=Math.round(h*.604),room=foot-top,k=Math.max(3,Math.min(big?15:8,Math.floor((room-16)/220*6),Math.floor((w-(small?100:big?210:150))/156*6)))/6;
  const cw=156*k,ch=210*k,cx=Math.round((w-cw)/2),cy=Math.round(top+Math.max(0,(room-ch)*.32)),d=6*k,sx=w/2-20*d,sy=cy+4,base=foot-(small?17:33);
  let sun='',hills='';disc(40,false).forEach((r,y)=>{const a=r.indexOf('a'),yy=sy+y*d;if(a>=0&&![22,25,28,31].includes(y)&&yy<hz)sun+=rect(sx+a*d,yy,(40-a*2)*d,d+.05)});
  const ls=[1,2,2,3,4,4,3,2,2,1,1],rs=[1,1,2,3,3,4,5,4,3,2,2];ls.forEach((v,i)=>hills+=rect(i*8,hz-v*8,8,v*8));rs.forEach((v,i)=>hills+=rect(w-(11-i)*8,hz-v*8,8,v*8));
  return`<clipPath id="sc"><path d="${steps(0,0,w,h,3,ROUND)}"/></clipPath><g clip-path="url(#sc)">${rect(0,0,w,h,K)}<g transform="translate(0 40)">${twinkle(w,hz-50,22,21)}</g><g fill="${GOLD}">${sun}</g><g fill="#3B332C">${hills}</g>${rect(0,hz,w,h-hz,K)}${horizon(w,h,hz,GRID)}
  ${h<260?'':dots(ART.moon,{y:GOLD},small?3:big?6:4,20,top+12)+dots(ART.cloud,{w:CR},small?3:big?6:4,w-(small?46:big?92:62),top+18)}${h>380?dots(ART.cloud,{w:'#C9BCB1'},big?5:3,12,top+(big?120:90)):''}
  <g transform="translate(${cx} ${cy}) scale(${k})"><g class="bob">${BACK}</g></g>
  ${dots(ART.spark,{w:CR},small?2:3,cx-22,cy+40)}${dots(ART.spark,{w:CR},small?2:3,cx+cw+10,cy+62)}
  ${dots(ART.ball,{a:TEAL,b:CR,c:BLU,s:GOLD2,S:GOLD},u,10+u,base-17*u+u,K)}${dots(ART.chest,{b:'#9C1C17',B:RED,y:GOLD,k:K},u,w-10-16*u,base-11*u,K)}${dots(ART.coin,{y:GOLD,h:CR,o:GOLD2},small?2:3,w-10-9*u-(small?9:14),base-11*u-(small?24:big?37:36),K)}</g>`;
}
let sceneSize='';
function drawScene(){const el=$('#scene'),w=el.offsetWidth,h=el.offsetHeight,talk=$('#talk'),top=$('.hud').offsetHeight+9,foot=talk.offsetHeight?talk.offsetTop-9:h-12,key=[w,h,top,foot,el.className].join('/');if(!w||!h||sceneSize===key)return;sceneSize=key;
  el.innerHTML=svg(w,h,el.className?`<clipPath id="sc"><path d="${steps(0,0,w,h,3,ROUND)}"/></clipPath><g clip-path="url(#sc)">${rect(0,0,w,h,K)}${horizon(w,h,Math.round(h*.74),GRID)}</g>`:sceneArt(w,h,top,foot))}
new ResizeObserver(drawScene).observe($('#scene'));
let homeCard=0,today='';
function renderHome(){
  today=dayKey();const done=drawnToday(),c=done&&CARDS[st.last.no-1],d=new Date(),t=$('#today');
  $('#date').textContent=`${d.getMonth()+1}월 ${d.getDate()}일`;
  $('#left').innerHTML=`남은 뽑기<span class="sr">${done?0:1}번</span>`+pix(ART.heart,done?{r:'#6B6056',w:'#8D8075'}:{r:RED,w:CR},3);
  $('#scene').className=done?'plain':'';$('#talk').hidden=!!done;t.hidden=$('#mission').hidden=!done;drawScene();
  if(c&&homeCard!==c.no){homeCard=c.no;t.className=c.grade;
    t.innerHTML=`${topRow(c)}<span class="mid"><span class="name">${c.name}</span></span><span class="msg">${c.msg}</span><span class="low"><span><small>키워드</small>${c.kw}</span><span><small>럭키 컬러</small>${swatch(c,4)}</span><u>크게 보기</u></span>`;
    $('.mid',t).prepend(icon(c.no));frame(t,(w,h)=>box(w,h,{fill:GC[c.grade]})+`<g transform="translate(7 7)">${box(w-14,h-14,{prof:SMALL})}</g>`)}
  if(done){$('#mission input').checked=st.mission;$('#mission b').textContent=c.ms}
  const left=PITY-st.pity;
  $('.count').textContent=`${st.pity}/${PITY}`;$('.eggs').innerHTML=Array.from({length:PITY},(_,i)=>pix(ART.star,{y:i<st.pity?GOLD:OFF},3,K)).join('');
  $('.gmsg').textContent=left?`${left}번 더 가면 SSR 확정`:'다음 뽑기는 SSR 확정!';
  const b=$('#draw');b.disabled=!!done;$('span',b).innerHTML=done?'내일 또 만나요':pix(ART.cards,CARDS_C,3)+'오늘 카드 뽑기';frame(b,done?{fill:'#D9C9BB'}:{fill:GOLD,lo:GOLD2,hi:HI});
}

// 도감
let cells=null,filter='all';
function buildBook(){
  cells=[];for(const g of[...GR].reverse()){
    const sec=document.createElement('section');sec.dataset.g=g;sec.className=g;sec.style.setProperty('--c',GC[g]);sec.innerHTML=`<header><h2 class="g">${g}</h2><span class="n"></span></header><div class="grid"></div>`;$('#list').append(sec);
    for(const c of BY[g]){const el=document.createElement('button');el.type='button';el.className='cell';el.dataset.no=c.no;$('.grid',sec).append(el);cells[c.no-1]={c,el,own:null}}
  }
}
function renderBook(){
  if(!cells)buildBook();const n=Object.keys(st.owned).length,pc=n?Math.max(1,Math.floor(n/CARDS.length*100)):0;
  $('#pct').textContent=pc+'%';$('#sum').textContent=`모은 카드 ${n}/${CARDS.length}`;$('#bar').setAttribute('aria-valuenow',pc);
  frame($('#bar'),(w,h)=>{const m=20,s=(w-9)/m,on=n?Math.max(1,Math.floor(n/CARDS.length*m)):0;return box(w,h,{fill:'#2B2520',line:CR,prof:[1]})+Array.from({length:m},(_,i)=>rect((6+i*s).toFixed(1),6,(s-3).toFixed(1),10,i<on?GOLD:'#4A4038')).join('')});
  for(const k of cells){const own=!!st.owned[k.c.no],fresh=!!(own&&drawnToday()&&st.last.no===k.c.no&&st.owned[k.c.no]===1);if(own===k.own&&fresh===k.fresh)continue;k.own=own;k.fresh=fresh;k.el.disabled=!own;
    k.el.innerHTML=`<span class="num">${no3(k.c.no)}${fresh?'<span>새 카드</span>':''}</span>${own?'':'<span class="q" aria-hidden="true">?</span>'}<span class="nm">${own?k.c.name:'아직 비밀'}</span>`;if(own)$('.num',k.el).after(icon(k.c.no))}
  for(const s of $$('#list section')){const g=s.dataset.g;$('.n',s).textContent=`${BY[g].filter(c=>st.owned[c.no]).length} / ${BY[g].length}`;s.hidden=filter!=='all'&&filter!==g}
  $$('#chips button').forEach(b=>{const on=b.dataset.g===filter,c=GC[b.dataset.g]||CR;b.setAttribute('aria-pressed',on);b.style.setProperty('--c',c);frame(b,{fill:on?c:'#2B2520',line:c,prof:SMALL})});
}
function go(tab){for(const t of['home','book'])$('#'+t).hidden=t!==tab;
  $$('nav button').forEach(b=>{const h=b.dataset.t==='home',on=b.dataset.t===tab;on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');$('svg',b)?.remove();b.insertAdjacentHTML('afterbegin',pix(h?ART.cards:ART.book,on?{k:GOLD,w:K,r:RED,c:GRN}:h?CARDS_C:BOOK_C,3))});
  tab==='home'?renderHome():renderBook();scrollTo(0,0)}

// 결과 창과 연출
const dlg=$('#show'),still=matchMedia('(prefers-reduced-motion: reduce)');
let timers=[],pushed=false,finish=null,fxGrade='N';
const wait=(ms,fn)=>timers.push(setTimeout(fn,ms));
function openShow(){if(dlg.open)return;dlg.showModal();document.documentElement.classList.add('lock');try{history.pushState({show:1},'');pushed=true}catch(e){}}
function closeShow(back=true){
  timers.forEach(clearTimeout);timers=[];finish=null;if(dlg.open)dlg.close();document.documentElement.classList.remove('lock');dlg.className='';$('#stage').replaceChildren();$('.conf')?.remove();
  if(pushed){pushed=false;if(back)history.back()}
  $('#book').hidden?renderHome():renderBook();
}
function buttons(list){
  $('#acts').replaceChildren(...list.map(([t,main,fn])=>{const x=document.createElement('button');x.type='button';if(main)x.className='main';x.innerHTML=`<span>${t==='도감 구경'?pix(ART.book,BOOK_C,2):''}${t}</span>`;x.onclick=fn;return x}));
  $$('#acts button').forEach((x,i)=>frame(x,list[i][1]?{fill:GOLD,lo:GOLD2,hi:HI}:{lo:'#C9BCB1',hi:W}));
}
function drawFx(){
  const el=$('#fx'),w=el.offsetWidth,h=el.offsetHeight,g=fxGrade,c=GC[g];if(!w||!h)return;
  el.innerHTML=svg(w,h,`<clipPath id="fc"><path d="${steps(0,0,w,h,3,ROUND)}"/></clipPath><g clip-path="url(#fc)">${rect(0,0,w,h,K)}${twinkle(w,h*.72,46,12,4,[CR,CR,GOLD,c])}${horizon(w,h,Math.round(h*.75),c)}<g class="ray a">${rect(0,0,w,h,K)}${rect(0,0,w,h,c+'44')}${rays(w,h,6,c,.13)}</g><g class="ray b">${rect(0,0,w,h,K)}${rect(0,0,w,h,c+'44')}${rays(w,h,6,c,.13+Math.PI/12)}</g></g>`);
}
new ResizeObserver(drawFx).observe($('#fx'));
function confetti(g){
  const b=document.createElement('div');b.className='conf';const col=g==='SSR'?[RED,GOLD,TEAL,'#F286A0','#2C9152']:['#F286A0',CR,TEAL];
  for(let i=0;i<(g==='SSR'?40:16);i++){const s=document.createElement('i');s.style.cssText=`left:${Math.floor(Math.random()*50)*2}%;background:${col[i%col.length]};--d:${(Math.random()*.7).toFixed(2)}s;--t:${(1.6+Math.random()*1.4).toFixed(2)}s;--x:${Math.floor(Math.random()*11-5)*8}px`;b.append(s)}
  $('#in').append(b);wait(4000,()=>b.remove());
}
function typeOut(p,text){p.classList.add('type');p.innerHTML=[...text].map((c,i)=>c===' '?' ':`<b style="--i:${i}">${c}</b>`).join('');wait(text.length*32+150,()=>typed(p,text))}
function typed(p,text){p.classList.remove('type');p.textContent=text}
let endTyping=null;
function reveal(c,{animate,title,sub,acts,party}){
  timers.forEach(clearTimeout);timers=[];endTyping=null;$('.conf')?.remove();fxGrade=c.grade;dlg.className='';openShow();dlg.scrollTop=0;
  const stage=$('#stage'),front=cardEl(c),back=ghost=>{const b=document.createElement('div');b.className='back'+(ghost?' ghost':'');b.innerHTML=svg(156,210,BACK);return b},line=$('.msg span',front),move=animate&&!still.matches;
  stage.replaceChildren(front);if(move)stage.append(back(true),back(false));
  if(shiny(c.grade))for(const[x,y,u,col,dl]of[['left:4px','top:-6px',4,GOLD,0],['right:2px','top:-14px',4,CR,.8],['left:8px','bottom:-24px',4,CR,.4],['right:6px','bottom:-22px',4,GOLD,1.2]])stage.insertAdjacentHTML('beforeend',`<i class="sp" style="${x};${y};animation-delay:-${dl}s">${pix(ART.spark,{w:col},u)}</i>`);
  $('#cheer').textContent=title;$('#subcheer').textContent=sub||'';$('#subcheer').hidden=!sub;buttons(acts);frame($('#cheer'),{fill:K,line:W,prof:[1]});
  frame(front,shell(c.grade));frame($('.win',front),windowArt(c));drawFx();$('#marquee').textContent=move?'두근두근…':party?`${c.grade} 등장!`:`${c.grade} 카드`;
  finish=()=>{if(!finish)return;finish=null;timers.forEach(clearTimeout);timers=[];$$('.back',stage).forEach(x=>x.remove());dlg.className='done';if(party)$('#marquee').textContent=`${c.grade} 등장!`;
    if(move){typeOut(line,c.msg);endTyping=()=>{endTyping=null;typed(line,c.msg)}}
    if(party&&!still.matches&&shiny(c.grade))confetti(c.grade);$('#acts .main').focus({preventScroll:true})};
  if(!move){finish();return}
  dlg.className='shake';dlg.focus({preventScroll:true});
  wait(950,()=>dlg.className='shine');wait(1650,()=>dlg.className='turn');wait(2190,()=>finish&&finish());
}
dlg.addEventListener('click',()=>finish?finish():endTyping&&endTyping());
dlg.addEventListener('keydown',e=>{if(finish&&(e.key==='Enter'||e.key===' ')){e.preventDefault();finish()}});
dlg.addEventListener('cancel',e=>{e.preventDefault();finish?finish():closeShow()});
addEventListener('popstate',()=>{if(pushed){pushed=false;closeShow(false)}});
const later=fn=>e=>{e.stopPropagation();fn()};

function drawToday(){
  st=load();if(drawnToday()){renderHome();return}
  const r=draw(st.pity),n=r.card.no;st.pity=r.pity;st.owned[n]=(st.owned[n]||0)+1;st.last={date:dayKey(),no:n};st.mission=false;save();
  reveal(r.card,{animate:true,party:true,title:CHEER[r.card.grade],sub:r.sure?'천장에 닿아서 꼭 만난 SSR이에요.':st.owned[n]>1?`${st.owned[n]}번째 만남이에요.`:'',acts:[['도감 구경',0,later(()=>{closeShow();go('book')})],['잘 받았어요',1,later(closeShow)]]});
}
const peek=c=>reveal(c,{animate:false,title:c.no===st.last?.no&&drawnToday()?'오늘의 카드':'다시 만난 카드',acts:[['닫기',1,later(closeShow)]]});

// 시작
const fill=(k,s)=>$$(`[data-${k}]`).forEach(x=>x.innerHTML=s);
fill('star',pix(ART.star,{y:GOLD},3,K));fill('cal',pix(ART.cal,{r:RED,w:CR,k:K},3));fill('arrow',pix(ART.arrow,{k:ORG},2));fill('check',pix(ART.check,{k:K},2));fill('crown',pix(ART.crown,CROWN_C,2,K));
fill('stick',pix(ART.stick,{a:RED,b:CR,c:'#A01B17',w:CR,W:'#CFC6B2',s:GRN,S:K},4,K));
frame($('#gauge'),{fill:CR,lo:'#C9BCB1'});
$$('.sign').forEach(x=>frame(x,(w,h)=>{const n=Math.floor((w-36)/20);return box(w,h,{fill:ORG,lo:'#9E2A10'})+Array.from({length:h<56?0:n},(_,i)=>(h<70?[7,h-16]:[12,h-20]).map((y,j)=>rect(Math.round((w-(n-1)*20)/2)-2+i*20,y,4,4,(i+j)%2?GOLD:CR)).join('')).join('')}));
$$('.screen').forEach(x=>frame(x,(w,h)=>box(w,h)+`<path d="${steps(9,9,w-18,h-18,3,ROUND)}" fill="${K}"/>`));
frame($('#talk'),{prof:SMALL});frame($('#mission'),{prof:SMALL});
$('#chips').innerHTML=['all',...[...GR].reverse()].map(g=>`<button type="button" data-g="${g}">${g==='all'?'전체':g}</button>`).join('');
$$('#chips button').forEach(b=>b.onclick=()=>{filter=b.dataset.g;renderBook()});
$$('nav button').forEach(b=>b.onclick=()=>go(b.dataset.t));
$('#list').onclick=e=>{const b=e.target.closest('.cell');if(b&&!b.disabled)peek(CARDS[b.dataset.no-1])};
$('#draw').onclick=drawToday;$('#today').onclick=()=>peek(CARDS[st.last.no-1]);
$('#mission input').onchange=e=>{st.mission=e.target.checked;save()};
const refresh=()=>{if(dlg.open)return;st=load();$('#home').hidden?renderBook():renderHome()};
addEventListener('storage',refresh);document.addEventListener('visibilitychange',()=>document.hidden||refresh());
setInterval(()=>{if(today!==dayKey())refresh()},15000);
save();go('home');
