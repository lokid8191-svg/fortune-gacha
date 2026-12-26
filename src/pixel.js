// 픽셀 그림 도구: 모든 테두리와 그림을 네모 점으로 그린다
const K='#1E1A16',CR='#FBEDE1',W='#FFFFFF',GOLD='#F5A615',GOLD2='#B9770A',HI='#FCD07A',RED='#DF2A23',ORG='#EE4B23',GRN='#0D7035',GRID='#1F8A50',BLU='#145799',TEAL='#2A93B5',OFF='#E3CDBC';
const GC={N:'#CDBFB2',R:'#45A9CC',SR:'#F286A0',SSR:'#F5A615'},RING={SR:'#B5DBE8',SSR:'#FFF0CB'},STARS={N:1,R:2,SR:3,SSR:4};
const rng=n=>()=>{n=n*1664525+1013904223>>>0;return n/4294967296};
const rect=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}"${f?` fill="${f}"`:''}/>`;
const svg=(w,h,s,cls='',vb)=>`<svg class="${cls}" width="${w}" height="${h}" viewBox="${vb||`0 0 ${w} ${h}`}" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`;

// 모서리가 계단처럼 깎인 사각형. prof는 줄마다 안으로 들어가는 칸 수
const ROUND=[4,2,1,1],SMALL=[2,1];
function steps(x,y,w,h,u,prof){
  const t=[];prof.forEach((p,i)=>t.push([p*u,i*u],[p*u,i*u+u]));t.push([0,prof.length*u]);const r=[...t].reverse();
  return'M'+[...r.map(([a,b])=>[x+a,y+b]),...t.map(([a,b])=>[x+w-a,y+b]),...r.map(([a,b])=>[x+w-a,y+h-b]),...t.map(([a,b])=>[x+a,y+h-b])].map(p=>p.join(' ')).join('L')+'z';
}
function box(w,h,{fill=CR,line=K,hi,lo,prof=ROUND,u=3}={}){
  const path=(m,c,b=0)=>`<path d="${steps(m,m,w-m*2,h-m*2-b,u,prof)}" fill="${c}"/>`;
  return path(0,line)+(lo?path(u,lo):'')+path(u,fill,lo?u*2:0)+(hi?rect(6*u,2*u,w-12*u,u,hi)+rect(3*u,4*u,u,2*u,hi):'');
}

// 글자로 적은 도트 그림. line을 주면 바깥에 외곽선을 두른다
function dots(rows,col,u,x=0,y=0,line){
  const at=(a,b)=>rows[b]?.[a]&&rows[b][a]!=='.',W0=rows[0].length,H0=rows.length;let s='';
  for(let b=-1;b<=H0;b++)for(let a=-1;a<=W0;a++){const c=at(a,b)?col[rows[b][a]]:line&&(at(a-1,b)||at(a+1,b)||at(a,b-1)||at(a,b+1))?line:0;if(c)s+=rect(a,b,1.02,1.02,c)}
  return`<g transform="translate(${x} ${y}) scale(${u})">${s}</g>`;
}
const pix=(rows,col,u,line,cls='pix')=>{const o=line?1:0,w=rows[0].length+o*2,h=rows.length+o*2;return svg(w*u,h*u,dots(rows,col,u,o*u,o*u,line),cls)};
function disc(d,light=true){
  const r=d/2;return Array.from({length:d},(_,y)=>Array.from({length:d},(_,x)=>{const a=x+.5-r,b=y+.5-r;
    return a*a+b*b>r*r?'.':light&&(a+r*.38)**2+(b+r*.4)**2<(r*.3)**2?'b':light&&(a+r*.22)**2+(b+r*.22)**2>(r*.98)**2?'c':'a'}).join(''));
}
const ART={
  star:['...y...','...y...','yyyyyyy','.yyyyy.','..yyy..','.yy.yy.','.y...y.'],
  heart:['.rr.rr.','rwrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],
  spark:['..w..','..w..','wwwww','..w..','..w..'],
  cloud:['....www.....','..wwwwwww...','.wwwwwwwwww.','wwwwwwwwwwww','.wwwwwwwwww.'],
  clover:['......aa.aa......','.....abbaaaa.....','.....abaaaaa.....','......aaaaa......','.......aaa.......','.aa..aaaaaaa..aa.','abba.aaaaaaa.abba','abaaaakaaakaaaaaa','.aaaaakaaakaaaaa.','aaaappakakappaaaa','aaaa.aakkkaa.aaaa','.aa..aaaaaaa..aa.','.......aaa.dd....','......aaaaa..d...','.....aaaaaaa.dd..','.....aaaaaaa.....','......aa.aa......'],
  chest:['..bbbbbbbbbbb..','.bBBBBBBBBBBBb.','bBBBBBBBBBBBBBb','bBBBBBBBBBBBBBb','yyyyyyyyyyyyyyy','bBBBBByyyBBBBBb','bBBBBBykyBBBBBb','bBBBBByyyBBBBBb','bBBBBBBBBBBBBBb','ybbbbbbbbbbbbby'],
  cal:['.r...r.','rrrrrrr','wwwwwww','wkwkwkw','wwwwwww','wkwkwww','wwwwwww'],
  crown:['y...y...y','yy.yyy.yy','yyyyyyyyy','yyryyyryy','yyyyyyyyy','ooooooooo'],
  moon:['...yyyy..','.yyyy....','.yyy.....','yyy......','yyy......','yyyy....y','.yyyyyyy.','..yyyyy..'],
  coin:['..yyyyy..','.yhhyyyo.','yhyyoyyyo','yhyoooyyo','yyooooooy','yyyoooyyo','yyyoyoyyo','.yyyyyoo.','..ooooo..'],
  cards:['..kkkkkkk.','..kwwwwwk.','kkkwrwrwk.','kckwrrrwk.','kckwwrwwk.','kckwwwwwk.','kckkkkkkk.','kcccck....','kkkkkk....'],
  book:['.kkkk.kkkk.','kwwwwkwwwwk','kwrwwkwwwwk','kwwwwkwwrwk','kwwwwkwwwwk','kwwwwkwwwwk','.kkkkkkkkk.'],
  check:['......k','.....kk','k...kk.','kk.kk..','.kkk...','..k....'],
  arrow:['kkkkkkk','.kkkkk.','..kkk..','...k...'],
  ball:[...disc(13),'..sssssssss..','.sSSSSSSSSSs.','.sssssssssss.'],
  stick:[...disc(9).map(r=>`....${r}....`),...Array(4).fill('.......wwW.......'),'...wwwwwwwwwww...','.sssssssssssssss.','sssssssssssssssss','.SSSSSSSSSSSSSSS.'],
};
const CARDS_C={k:K,w:CR,r:RED,c:GRN},BOOK_C={k:K,w:W,r:RED},CROWN_C={y:GOLD,r:RED,o:GOLD2};

// 배경 조각
const horizon=(w,h,hz,c)=>{let s='';const z=Math.max(1,w/420);for(let i=0;i<7;i++)s+=rect(0,Math.round(hz+(h-hz)*(i/7)**1.8),w,2,c);for(let i=-6;i<7;i++)s+=`<path d="M${w/2+i*30*z} ${hz}L${w/2+i*88*z} ${h}" stroke="${c}" stroke-width="2"/>`;return s};
function twinkle(w,h,n,seed,u=4,cs=[CR,CR,GOLD,GRID]){const r=rng(seed);r();let s='';for(let i=0;i<n;i++)s+=`<rect class="tw${i%4}" x="${Math.floor(r()*w/u)*u}" y="${Math.floor(r()*h/u)*u}" width="${u}" height="${u}" fill="${cs[Math.floor(r()*cs.length)]}"/>`;return s}
function rays(w,h,u,c,turn,n=12){
  let s='';for(let y=0;y<h;y+=u){let run=-1;for(let x=0;x<w+u;x+=u){const a=Math.atan2(y+u/2-h/2,x+u/2-w/2),on=x<w&&Math.floor((a+Math.PI+turn)/(2*Math.PI)*2*n)%2===0;if(on&&run<0)run=x;if(!on&&run>=0){s+=`M${run} ${y}H${x}V${y+u}H${run}z`;run=-1}}}
  return`<path d="${s}" fill="${c}"/>`;
}

// 카드 뒷면, 156 x 210
const BACK=(()=>{
  let s=box(156,210)+`<g transform="translate(9 9)">${box(138,192,{fill:BLU,prof:SMALL})}</g><g fill="#fff" opacity=".16">`;
  for(let a=0;a<11;a++)for(let b=0;b<15;b++)s+=rect(12+a*12,12+b*12,6,6)+rect(18+a*12,18+b*12,6,6);
  s+='</g>';for(const[x,y]of[[18,18],[124,18],[18,178],[124,178]])s+=dots(ART.heart,{r:GOLD,w:CR},2,x,y);
  return s+`<g transform="translate(21 48)">${box(114,114,{prof:[9,6,4,3,2,2,1,1,1]})}</g>`+dots(ART.clover,{a:'#2C9152',b:'#8CC79A',d:GRN,k:K,p:'#F48FA6'},5,36,63,K);
})();

// 카드 아이콘: 24 x 24칸을 캔버스에 찍고 CSS로 또렷하게 키운다
const ICONS=ICON_DATA.icons.map(s=>s.replace(/(\D)(\d+)/g,(_,c,n)=>c.repeat(n)));
function icon(n,halo){
  const cv=document.createElement('canvas'),x=cv.getContext('2d'),s=ICONS[n-1],at=(a,b)=>a>=0&&b>=0&&a<24&&b<24&&s[b*24+a]!=='.';cv.width=cv.height=26;cv.className='icon';cv.setAttribute('aria-hidden','true');
  for(let b=-1;b<25;b++)for(let a=-1;a<25;a++){const c=at(a,b)?ICON_DATA.pal[s[b*24+a]]:halo&&(at(a-1,b)||at(a+1,b)||at(a,b-1)||at(a,b+1))?halo:0;if(c){x.fillStyle=c;x.fillRect(a+1,b+1,1,1)}}
  return cv;
}

// 요소 크기에 맞춰 뒤에 깔리는 그림. draw(w,h)는 SVG 조각을 돌려준다
const frames=new WeakMap(),ro=new ResizeObserver(es=>es.forEach(e=>paint(e.target)));
function paint(el){
  const f=frames.get(el),w=Math.round(el.offsetWidth),h=Math.round(el.offsetHeight);if(!f||!w||!h||f.w===w&&f.h===h)return;
  f.w=w;f.h=h;el.querySelector(':scope>.fr')?.remove();el.insertAdjacentHTML('afterbegin',svg(w,h,f.draw(w,h),'fr'));
}
function frame(el,o={}){el.classList.add('framed');frames.set(el,{draw:typeof o==='function'?o:(w,h)=>box(w,h,o)});ro.observe(el);paint(el)}
