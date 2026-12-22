// 손그림 엔진: 삐뚤빼뚤한 붓선과 살짝 어긋난 채색을 SVG로 만든다
const INK='#4B2F2B',RED='#BF3F48',BLUE='#9DC5DD',YEL='#F3C966',GRN='#A5C67C',PNK='#F4BDC0',CRM='#FFFBEF',ORG='#E99A4E',NIGHT='#6C82A8',LAV='#C9B8E0',OAT='#E3DACA',WHT='#FFFFFF',BRN='#A8795A',GLD='#E2B04B';
const CAT='#F6C98B',CATD='#D98F4A',DOG='#4C464E',DLN='#211A1E',TAU=Math.PI*2;
let seed=1;
const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const uni=(a,b)=>a+(b-a)*rnd(),ri=(a,b)=>Math.floor(uni(a,b+1)),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const shade=(h,k=.86)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
let uid=0;
class Scene{
  constructor(s=1){seed=s*7919+11;this.o=[];this.m=[[1,0,0,1,0,0]];this.text=true}
  push(x=0,y=0,k=1,r=0,fx=1){const t=r*Math.PI/180,c=Math.cos(t),q=Math.sin(t),[a,b,cc,d,e,f]=this.m.at(-1),A=c*k*fx,B=q*k*fx,C=-q*k,D=c*k;this.m.push([a*A+cc*B,b*A+d*B,a*C+cc*D,b*C+d*D,a*x+cc*y+e,b*x+d*y+f])}
  pop(){this.m.pop()}
  T(p){const[a,b,c,d,e,f]=this.m.at(-1);return[a*p[0]+c*p[1]+e,b*p[0]+d*p[1]+f]}
  get k(){const m=this.m.at(-1);return Math.hypot(m[0],m[1])}
  raw(d){
    const out=[];
    if(Array.isArray(d)){const[cx,cy,rx,ry]=d,st=rnd()*6,q=[];for(let i=0;i<=40;i++)q.push([cx+rx*Math.cos(st+i*TAU/40),cy+ry*Math.sin(st+i*TAU/40)]);out.push([q,true])}
    else{
      const t=d.match(/[MLQCZ]|-?\d*\.?\d+(?:e-?\d+)?/g);let i=0,cmd,cur;const num=k=>{const v=t.slice(i,i+k).map(Number);i+=k;return v};
      while(i<t.length){
        if(/[MLQCZ]/.test(t[i]))cmd=t[i++];
        const L=out.at(-1);
        if(cmd==='Z'){L[0].push(L[0][0]);L[1]=true;continue}
        if(cmd==='M'){cur=num(2);out.push([[cur],false]);cmd='L';continue}
        if(cmd==='L'){cur=num(2);L[0].push(cur)}
        else if(cmd==='Q'){const[a,b,x,y]=num(4),p=cur;for(let k=1;k<15;k++){const u=k/14,v=1-u;L[0].push([v*v*p[0]+2*u*v*a+u*u*x,v*v*p[1]+2*u*v*b+u*u*y])}cur=[x,y]}
        else if(cmd==='C'){const[a,b,c,e,x,y]=num(6),p=cur;for(let k=1;k<19;k++){const u=k/18,v=1-u;L[0].push([v**3*p[0]+3*v*v*u*a+3*v*u*u*c+u**3*x,v**3*p[1]+3*v*v*u*b+3*v*u*u*e+u**3*y])}cur=[x,y]}
      }
    }
    const r=out.map(([q,c])=>[q.map(p=>this.T(p)),c]);if(this.bb)for(const[q]of r)for(const[x,y]of q){const b=this.bb;b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y)}return r;
  }
  pts(d,step=3.4){
    const raw=this.raw(d);let len=0;for(const[q]of raw)for(let i=1;i<q.length;i++)len+=dist(q[i-1],q[i]);
    step=Math.max(1.1,Math.min(step*1.45,len/15));
    return raw.map(([q,c])=>{const out=[q[0]];let acc=0;for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],L=dist(a,b);let pos=step-acc;while(pos<=L&&L>0){out.push([a[0]+(b[0]-a[0])*pos/L,a[1]+(b[1]-a[1])*pos/L]);pos+=step}acc=(acc+L)%step}if(out.length<3||!c)out.push(q.at(-1));return[out,c]});
  }
  wob(q,a,off=0){const p=[0,0,0,0].map(()=>rnd()*6.3);return q.map(([x,y],i)=>{const t=i*3.4;return[x+off+a*(Math.sin(t/21+p[0])+.55*Math.sin(t/8+p[1])),y+off*.7+a*(Math.sin(t/19+p[2])+.55*Math.sin(t/9+p[3]))]})}
  D(q,z=true){
    const n=v=>v.toFixed(1),m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
    if(q.length<4)return'M'+q.map(p=>n(p[0])+' '+n(p[1])).join('L')+(z?'z':'');
    if(z){let s=m(q.at(-1),q[0]),o=`M${n(s[0])} ${n(s[1])}`;q.forEach((p,i)=>{const e=m(p,q[(i+1)%q.length]);o+=`Q${n(p[0])} ${n(p[1])} ${n(e[0])} ${n(e[1])}`});return o+'z'}
    let o=`M${n(q[0][0])} ${n(q[0][1])}`;for(let i=1;i<q.length-1;i++){const e=i<q.length-2?m(q[i],q[i+1]):q.at(-1);o+=`Q${n(q[i][0])} ${n(q[i][1])} ${n(e[0])} ${n(e[1])}`}return o;
  }
  fill(d,c,a=.45,off=.6,op=1){this.o.push(`<path d="${this.pts(d,3.8).map(([q])=>this.D(this.wob(q,Math.min(a,.45),Math.min(off,.6)))).join('')}" fill="${c}"${op<1?` opacity="${op}"`:''}/>`)}
  line(d,w=2.6,c=INK,a=.72,gap=.3,step=3.6){
    w*=.95;let ds='';const big=c===INK&&w<3.2;
    for(let[q,cl]of this.pts(d,step)){
      if(cl&&q.length>8)q=q.concat(q.slice(1,3));
      q=this.wob(q,Math.min(a,.12*Math.sqrt(q.length)));let segs=[q];
      if(q.length>30&&rnd()<gap){const k=ri(8,q.length-9);segs=[q.slice(0,k),q.slice(k+1)]}
      const main=segs.length;
      if(big&&q.length>16&&rnd()<.4){const k=ri(0,q.length-12);segs.push(q.slice(k,k+ri(8,18)).map(([x,y])=>[x+uni(.7,1.3),y+uni(.5,1.1)]))}
      segs.forEach((g,gi)=>{const n=g.length;if(n<2)return;const thin=gi>=main?.45:1,ph=rnd()*6,l=[],r=[];
        g.forEach(([x,y],i)=>{const A=g[Math.max(0,i-1)],B=g[Math.min(n-1,i+1)],dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy)||1,e=Math.min(1,.45+Math.min(i,n-1-i)*.3),h=w/2*e*thin*(1+.3*Math.sin(i*.33+ph)+.1*Math.sin(i*1.1+ph)+uni(-.11,.11));l.push([x-dy/L*h,y+dx/L*h]);r.push([x+dy/L*h,y-dx/L*h])});
        ds+=this.D(l.concat(r.reverse()))});
    }
    this.o.push(`<path d="${ds}" fill="${c}"/>`);
  }
  plain(d,f,w=2.6,c=INK){this.fill(d,f);this.line(d,w,c,.72,0)}
  pencil(d,c,op=.5,side=.5){
    const q=this.raw(d).flatMap(z=>z[0]),X=q.map(p=>p[0]),Y=q.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),w=x1-x0,h=y1-y0;
    if(w<34||h<26)return;this.clip(d);let o='',x=x0+w*side;const g=Math.max(5.5,w/22);
    while(x<x1+h*.3){const a=y1-uni(0,h*.12),b=y0+h*uni(.12,.5),r=[];for(let k=0;k<5;k++)r.push([x+(a-b)*k/4*.45+uni(-.7,.7),a+(b-a)*k/4]);o+=this.D(r,false);x+=g*uni(.7,1.3)}
    this.o.push(`<path d="${o}" fill="none" stroke="${c}" stroke-width="2.1" stroke-linecap="round" opacity="${op}"/>`);this.end();
  }
  sh(d,f,w=2.6,c=INK){this.fill(d,f);if(!Array.isArray(d)&&f!==WHT&&f!==CRM)this.pencil(d,shade(f));this.line(d,w,c)}
  dot(x,y,r=2.2,c=INK){this.fill([x,y,r,r*1.1],c,.12,0)}
  clip(d){const i='k'+(++uid);this.o.push(`<clipPath id="${i}"><path d="${this.raw(d).map(([q])=>this.D(q)).join('')}"/></clipPath><g clip-path="url(#${i})">`)}
  end(){this.o.push('</g>')}
  stroke(p,w,c){this.o.push(`<path d="${p}" fill="none" stroke="${c}" stroke-width="${w.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`)}
  tube(d,w,c,col=INK,ext=5,lw=2.3){const q=this.wob(this.pts(d,3.4)[0][0],.25),k=this.k,p=this.D(q,false);this.stroke(p,w*k+lw*2,col);const a=q[0],b=q[Math.min(2,q.length-1)],L=dist(a,b)||1;this.stroke(this.D([[a[0]-(b[0]-a[0])/L*ext*k,a[1]-(b[1]-a[1])/L*ext*k],...q],false),w*k,c)}
  note(x,y,t,fs=17,rot=-6,c=INK,halo=null){if(!this.text||!t)return;const p=this.T([x,y]);this.o.push(`<text x="${p[0]}" y="${p[1]}" transform="rotate(${rot} ${p[0]} ${p[1]})" font-family="Jua, sans-serif" font-size="${fs}" fill="${c}"${halo?` stroke="${halo}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`:''} text-anchor="middle">${t}</text>`)}
  shadow(x,y,rx,ry=5){this.fill([x,y,rx,ry],INK,.3,0,.14)}
  star(x,y,r,f=null,c=INK,w=2){let d='';for(let i=0;i<10;i++){const q=i%2?r*.45:r;d+=(i?' L':'M')+(x+q*Math.sin(i*Math.PI/5))+' '+(y-q*Math.cos(i*Math.PI/5))}d+=' Z';if(f)this.fill(d,f,.3);this.line(d,w,c,.35,0)}
  spark(x,y,r,f=null,c=RED,w=1.8){const q=r*.3,d=`M${x} ${y-r} Q${x+q} ${y-q} ${x+r} ${y} Q${x+q} ${y+q} ${x} ${y+r} Q${x-q} ${y+q} ${x-r} ${y} Q${x-q} ${y-q} ${x} ${y-r} Z`;if(f)this.fill(d,f,.2);if(w)this.line(d,w,c,.3,0)}
  heart(x,y,r,f=RED,w=2,c=INK){const d=`M${x} ${y+r} C${x-r*1.7} ${y-r*.1} ${x-r*.9} ${y-r*1.3} ${x} ${y-r*.35} C${x+r*.9} ${y-r*1.3} ${x+r*1.7} ${y-r*.1} ${x} ${y+r} Z`;if(f)this.fill(d,f,.3);if(w)this.line(d,w,c,.3,0)}
  flower(x,y,r=5,f=WHT,m=YEL){for(let i=0;i<5;i++){const a=i*TAU/5+.3;this.plain([x+r*Math.cos(a),y+r*Math.sin(a),r*.62,r*.62],f,1.4)}this.fill([x,y,r*.5,r*.5],m,.1,0)}
  tuft(x,y,c='#7E9A5B'){this.line(`M${x-6} ${y-6} Q${x-3} ${y-3} ${x-2} ${y} M${x} ${y-9} L${x} ${y} M${x+6} ${y-6} Q${x+3} ${y-3} ${x+2} ${y}`,1.6,c,.2,0)}
  bush(x,y,k=1,f='#A9C184',c='#6F8450'){this.push(x,y,k);this.sh('M-34 14 C-46 8 -40 -10 -28 -8 C-28 -24 -8 -26 -4 -16 C2 -28 24 -26 24 -10 C38 -12 44 8 32 14 C14 20 -18 20 -34 14 Z',f,2.2,c);this.line('M-20 2 Q-17 -2 -14 2 M-4 -6 Q-1 -10 2 -6 M12 4 Q15 0 18 4 M-10 10 Q-7 6 -4 10',1.4,c,.2,0);this.pop()}
  cloud(x,y,k=1,f=WHT,c=INK){this.push(x,y,k);this.plain('M-30 12 C-44 10 -42 -6 -28 -5 C-26 -20 -6 -22 0 -10 C8 -20 26 -14 24 -2 C40 -4 42 12 28 12 Z',f,2,c);this.pop()}
  burst(cx,cy,rx,ry,c,n=15){let d='',P=[];for(let i=0;i<=n;i++)P.push([cx+rx*Math.cos(i*TAU/n),cy+ry*Math.sin(i*TAU/n)]);d=`M${P[0][0]} ${P[0][1]}`;for(let i=1;i<=n;i++){const a=P[i-1],b=P[i];d+=` Q${cx+((a[0]+b[0])/2-cx)*1.32} ${cy+((a[1]+b[1])/2-cy)*1.32} ${b[0]} ${b[1]}`}this.fill(d+' Z',c)}
  specks(p,c='#B79C78'){for(const[x,y]of p)this.line(`M${x} ${y} L${x+3} ${y-1} M${x+6} ${y+3} L${x+9} ${y+2} M${x+12} ${y} L${x+15} ${y-1}`,1.5,c,.2,0)}
  capsule(x,y,r,c,rot=0,face=false){this.push(x,y,r/20,rot);this.fill([0,0,20,20],WHT,.3,0);this.fill('M-20 0 C-20 -27 20 -27 20 0 Z',c,.3,.3);this.line([0,0,20,20],2.4,INK,.6,0);this.line('M-20 -1 Q0 4 20 -1',2,INK,.6,0);this.line('M-12 -8 Q-9 -14 -3 -15',2,WHT,.2,0);if(face){this.dot(-6,8,1.6);this.dot(6,8,1.6)}this.pop()}
  face(x=0,y=0,k=1,m=0,c=INK){this.push(x,y,k);if(m===1)this.line('M-14 1 Q-10 -5 -6 1 M6 1 Q10 -5 14 1',2.3,c,.15,0);else if(m===2)this.line('M-14 -1 Q-10 4 -6 -1 M6 -1 Q10 4 14 -1',2.3,c,.15,0);else{this.dot(-10,0,2.8*Math.max(1,k*.8)/1,c);this.dot(10,0,2.8*Math.max(1,k*.8),c)}this.line('M-4 5 Q0 10 4 5',2,c,.1,0);this.fill([-18,7,5,3],'#EE9A94',.2,0,.8);this.fill([18,7,5,3],'#EE9A94',.2,0,.8);this.pop()}
  // ---- 고양이와 강아지 ----
  head(kind,x,y,k=1,tilt=0,eyes='dot',hat=null,hc=RED,mouth='w'){
    const cat=kind==='cat',c=cat?CAT:DOG,lc=cat?INK:DLN;this.push(x,y,k,tilt);
    for(const fx of[-1,1]){this.push(0,0,1,0,fx);if(cat){this.plain('M9 -21 C14 -31 21 -40 25 -39 C30 -36 31 -20 29 -8 Z',c,2.4);this.fill('M17 -22 C20 -29 23 -33 25 -31 C27 -27 27 -20 26 -14 Z',PNK,.2,0)}else{this.plain('M5 -21 C7 -34 13 -46 20 -48 C27 -45 32 -28 30 -9 Z',c,2.5,lc);this.fill('M13 -25 C15 -33 18 -39 21 -41 C24 -37 26 -28 25 -19 Z','#D99A98',.2,0)}this.pop()}
    const h='M0 -27 C19 -27 31 -16 32 1 C33 16 19 24 0 24 C-19 24 -33 16 -32 1 C-31 -16 -19 -27 0 -27 Z';this.plain(h,c,2.6,lc);this.clip(h);
    if(cat){this.fill([0,17,17,14],'#FFF6E8',.3,0);this.line('M0 -28 L0 -16 M-8 -27 L-6 -17 M8 -27 L6 -17',3.6,CATD,.2,0);this.line('M-33 0 L-25 2 M-32 8 L-24 8 M33 0 L25 2 M32 8 L24 8',3,CATD,.2,0)}
    else this.fill('M0 1.5 C6 1.5 12 5 12.5 11 C13 18 7 21.5 0 21.5 C-7 21.5 -13 18 -12.5 11 C-12 5 -6 1.5 0 1.5 Z',WHT,.25,0);
    this.end();this.line(h,2.4,lc,.72,0);
    const ec=cat?INK:WHT;
    if(eyes==='dot')for(const e of[-12,12]){if(cat){this.dot(e,0,2.9);this.fill([e-.9,-1.2,.9,.9],WHT,0,0)}else{this.fill([e,-.3,3.9,4.2],'#C9C2C8',.1,0);this.fill([e,-.2,3.2,3.6],'#1B1518',.1,0);this.fill([e-.9,-1.7,1.2,1.2],WHT,0,0)}}
    else if(eyes==='zz')this.line('M-17 0 Q-12 5 -7 0 M7 0 Q12 5 17 0',2.4,ec,.15,0);
    else if(eyes==='star')for(const e of[-12,12])this.spark(e,0,6,YEL,ec,1.2);
    else this.line('M-17 2 Q-12 -5 -7 2 M7 2 Q12 -5 17 2',2.5,ec,.15,0);
    const bx=cat?21:23,bc=cat?'#F3A3A0':'#E58F8E';this.fill([-bx,8,5,3.1],bc,.2,0,.9);this.fill([bx,8,5,3.1],bc,.2,0,.9);
    if(cat)this.fill('M-3.4 4.5 Q0 3.4 3.4 4.5 Q1.6 8 0 8 Q-1.6 8 -3.4 4.5 Z','#D9686F',.1,0);else{this.fill([0,6,4.6,3.2],INK,.1,0);this.fill([-1.2,4.9,1.2,.7],WHT,0,0)}
    if(mouth==='o')this.plain('M-5 11 Q0 9 5 11 Q5 19 0 19 Q-5 19 -5 11 Z','#C95A60',1.8);else this.line('M-7 10 Q-4 14 0 9 Q4 14 7 10',1.9,INK,.12,0);
    if(cat)this.line('M-27 5 L-38 3 M-27 10 L-37 12 M27 5 L38 3 M27 10 L37 12',1.3,INK,.2,0);
    if(hat)this.hat(hat,hc);this.pop();
  }
  hat(t,c){const s=this;({
    cap(){s.push(3,-24,.62,8);s.plain('M-23 2 C-24 -27 24 -27 23 2 Q0 -5 -23 2 Z',c,3.2);s.line('M-14 -9 Q-10 -16 -3 -18',3,'#FFF3E6',.2,0);s.plain('M-26 1 Q0 -8 26 1 L25 8 Q0 -1 -25 8 Z',CRM,2.8);s.pop()},
    post(){s.plain('M-19 -22 C-22 -40 20 -44 21 -24 Q0 -32 -19 -22 Z','#7F9FC4',2.4);s.plain('M-20 -22 Q0 -33 22 -24 L27 -18 Q2 -27 -21 -16 Z','#5F7FA6',2.2);s.plain([0,-32,3.6,3.6],YEL,1.6)},
    night(){s.plain('M-20 -21 C-16 -42 10 -52 30 -38 C38 -32 41 -22 40 -14 C34 -24 26 -26 20 -23 Q0 -33 -20 -21 Z',c,2.4);s.line('M-4 -40 Q3 -34 5 -28 M14 -43 Q22 -34 22 -26',2.6,WHT,.2,0);s.plain('M-22 -20 Q0 -34 22 -22 L21 -16 Q0 -27 -21 -14 Z',CRM,2.1);s.plain([40,-11,5,5],WHT,1.9)},
    party(){s.plain('M-9 -25 L4 -50 L15 -26 Q3 -31 -9 -25 Z',c,2.3);s.line('M-3 -34 L10 -36 M0 -42 L7 -43',2.2,CRM,.1,0);s.plain([4,-51,4,4],YEL,1.7)},
    crown(){s.plain('M-14 -24 L-17 -42 L-7 -34 L0 -46 L7 -34 L17 -42 L14 -24 Q0 -30 -14 -24 Z',YEL,2.3);s.plain([0,-33,2.6,2.6],RED,1.3)},
    chef(){s.plain('M-13 -23 L-14 -34 C-26 -38 -18 -54 -6 -49 C0 -58 12 -54 11 -47 C24 -48 24 -34 14 -34 L13 -23 Q0 -29 -13 -23 Z',WHT,2.3);s.line('M-13 -31 Q0 -36 13 -31',1.5,INK,.2,0)},
    wizard(){s.plain('M-14 -24 L6 -62 L14 -26 Z',c,2.3);s.plain('M-24 -21 Q0 -34 24 -23 Q2 -17 -24 -21 Z',c,2.2);s.star(3,-37,4.5,YEL,INK,1)},
    straw(){s.plain('M-14 -26 C-14 -44 14 -44 14 -26 Z',YEL,2.3);s.line('M-14 -29 Q0 -34 14 -29',3.4,RED,.2,0);s.plain('M-27 -21 Q0 -36 27 -22 Q0 -18 -27 -21 Z',YEL,2.2)},
    beanie(){s.plain('M-19 -20 C-19 -46 19 -46 19 -20 Q0 -29 -19 -20 Z',c,2.3);s.plain('M-21 -20 Q0 -31 21 -20 L20 -13 Q0 -24 -20 -13 Z',CRM,2);s.plain([0,-42,5,5],CRM,1.9)},
    flower(){s.flower(18,-24,5,c)},
    leaf(){s.line('M0 -27 L1 -36',2.6,'#6F8450',.1,0);s.plain('M1 -35 Q-14 -46 -17 -36 Q-9 -29 1 -35 Z',GRN,1.8);s.plain('M1 -35 Q12 -49 18 -40 Q12 -31 1 -35 Z',GRN,1.8)},
    bow(){s.plain('M0 -28 L-12 -36 L-12 -21 Z',c,1.9);s.plain('M0 -28 L12 -36 L12 -21 Z',c,1.9);s.plain([0,-28,3.4,3.4],c,1.7)}
  })[t]()}
  pet(kind,x,y,k=1,o={}){
    const{hl=[-29,-19],hr=[29,-19],legs='stand',tilt=0,eyes='dot',hat=null,hc=RED,scarf=null,tail=1,mouth='w',front='',sh=true,lean=0}=o,cat=kind==='cat',c=cat?CAT:DOG,lc=cat?INK:DLN,s=this;
    s.push(x,y,k);if(sh)s.shadow(0,1,27,4.5);s.push(0,0,1,lean);
    if(tail){if(cat){s.tube(`M${tail*12} -13 C${tail*34} -8 ${tail*40} -22 ${tail*34} -36 C${tail*32} -42 ${tail*38} -46 ${tail*42} -44`,6.5,c,lc,2);s.line(`M${tail*32} -31 L${tail*39} -30 M${tail*34} -23 L${tail*40} -21`,2.6,CATD,.1,0)}else s.tube(`M${tail*12} -15 C${tail*30} -14 ${tail*37} -28 ${tail*28} -36 C${tail*22} -40 ${tail*18} -33 ${tail*23} -29`,7.5,c,lc,2)}
    const cl=o.cl||[(-11+hl[0])/2-4,(-33+hl[1])/2+3],cr=o.cr||[(11+hr[0])/2+4,(-33+hr[1])/2+3],limb=[];
    if(legs==='stand')for(const a of[-9,9])limb.push([`M${a} -12 L${a*1.06} -4`,10]);else if(legs==='walk')limb.push(['M-8 -13 Q-12 -8 -18 -6',10],['M8 -13 L10 -3',10]);
    if(front!=='in')for(const[sd,h,q]of[[-1,hl,cl],[1,hr,cr]])limb.push([`M${sd*10} -32 Q${q[0]} ${q[1]} ${h[0]} ${h[1]}`,9]);
    const K=s.k,ps=limb.map(([d,w])=>[s.D(s.wob(s.pts(d,3.4)[0][0],.25),false),w]);
    for(const[p,w]of ps)s.stroke(p,w*K+4.6,lc);
    const b='M-16 -9 C-21 -26 -15 -42 0 -42 C15 -42 21 -26 16 -9 C12 -3 -12 -3 -16 -9 Z';s.plain(b,c,2.4,lc);
    if(cat){s.clip(b);s.line('M-20 -20 L-13 -19 M-20 -13 L-13 -13 M20 -20 L13 -19 M20 -13 L13 -13',2.6,CATD,.1,0);s.end()}
    for(const[p,w]of ps)s.stroke(p,w*K,c);
    if(cat)s.fill([0,-18,9,11],'#FFF6E8',.2,0);else s.fill('M-7 -38 L7 -38 C10 -30 8 -19 0 -15 C-8 -19 -10 -30 -7 -38 Z',WHT,.2,0);
    if(legs==='sit')for(const sd of[-1,1]){s.plain([sd*13,-5,9,6.5],c,2.3,lc);s.line(`M${sd*13-3} -7 L${sd*13-3} -3 M${sd*13+2} -7 L${sd*13+2} -3`,1.3,cat?INK:'#8D838C',.1,0)}
    if(front==='in')for(const sd of[-1,1])s.tube(`M${sd*6.5} -13 L${sd*6} -4`,8.5,c,lc,3);
    if(scarf){s.plain('M-15 -41 Q0 -31 15 -41 L17 -34 Q0 -23 -17 -34 Z',scarf,2.1);s.plain('M5 -31 L14 -33 L17 -18 L8 -16 Z',scarf,1.9);s.line('M10 -20 L11 -16 M14 -21 L15 -17',1.2,INK,.1,0)}
    s.head(kind,0,-61,1,tilt,eyes,hat,hc,mouth);s.pop();s.pop();
  }
  paw(x,y,kind,r=5){this.plain([x,y,r,r*.9],kind==='cat'?CAT:DOG,2.1,kind==='cat'?INK:DLN)}
  svg(label,vb='0 0 300 260',cls=''){return`<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'} viewBox="${vb}" preserveAspectRatio="xMidYMid slice">${this.o.join('')}</svg>`}
}
