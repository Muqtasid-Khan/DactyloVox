(()=>{
// Deployed DactyloVox app (Vercel). Change it here only.
const APP_URL='https://dactylovox-six.vercel.app/';
window.DACTYLOVOX_APP_URL=APP_URL;
const NAV=[['/welcome.html','Home'],['/how-it-works.html','How it works'],['/status.html','Honest status'],['/privacy.html','Privacy']];
const path=location.pathname.replace(/\/$/,'')||'/welcome.html';
const nav=document.getElementById('site-nav');
if(nav)nav.outerHTML=`<header class="nav"><div class="w"><a class="logo" href="/welcome.html">Dactylo<i>Vox</i></a><button class="burger" aria-label="Menu" aria-expanded="false">☰</button><nav class="nl" aria-label="Main">${NAV.map(([h,t])=>`<a href="${h}"${path===h?' aria-current="page"':''}>${t}</a>`).join('')}<a href="/app.html?mode=solo"${path==='/app.html'?' aria-current="page"':''}>Sign to Speech</a></nav><a class="sotd" href="/app.html?mode=solo" aria-label="Try Sign to Speech: live sign ticker"><span class="e" aria-hidden="true">👋</span><span class="t"><b>Hello</b><i lang="ur" dir="rtl">ہیلو</i></span><span class="go" aria-hidden="true">→</span></a></div></header>`;
// Live sign ticker (replaces the old Open app button): cycles signs in English + Urdu
(()=>{const el=document.querySelector('.sotd');if(!el)return;
const L=[['👋','Hello','ہیلو'],['💧','Water','پانی'],['🆘','Help','مدد'],['🙏','Thank you','شکریہ'],['👍','Yes','ہاں'],['🤟','I love you','مجھے پیار ہے']];
const e=el.querySelector('.e'),b=el.querySelector('b'),u=el.querySelector('i');let k=0;
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
setInterval(()=>{el.classList.add('sw');setTimeout(()=>{k=(k+1)%L.length;e.textContent=L[k][0];b.textContent=L[k][1];u.textContent=L[k][2];el.classList.remove('sw')},220)},2600)})();
const foot=document.getElementById('site-foot');
if(foot)foot.outerHTML=`<footer class="foot"><div class="w"><span>Dactylo<b style="color:#10d5d2">Vox</b>: Hands in. Voice out.</span><span>Not a medical device or an interpreter replacement. Keep a human fallback for emergencies.</span><a href="https://github.com/Muqtasid-Khan/DactyloVox">Source and feedback</a></div></footer>`;
const bg=document.querySelector('.burger'),nl=document.querySelector('.nl');
if(bg)bg.onclick=()=>{const o=nl.classList.toggle('open');bg.setAttribute('aria-expanded',o)};
// reveal + 3D tilt
const io=new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('on');io.unobserve(x.target)}}),{threshold:.15});
document.querySelectorAll('.rv').forEach(e=>io.observe(e));
if(matchMedia('(hover:hover)').matches)document.querySelectorAll('.tilt').forEach(c=>{
 c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`rotateY(${x*14}deg) rotateX(${-y*14}deg) translateZ(10px)`});
 c.addEventListener('pointerleave',()=>c.style.transform='')});
document.querySelectorAll('[data-count]').forEach(el=>{const to=+el.dataset.count;new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();let t=0;const f=()=>{t+=.04;el.textContent=Math.round(to*Math.min(1,1-Math.pow(1-t,3)));if(t<1)requestAnimationFrame(f)};f()}}).observe(el)});
// 3D scenes
const cv=document.getElementById('scene');if(!cv||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const kind=document.body.dataset.scene||'hand',ctx=cv.getContext('2d');let W,H,D;
const fit=()=>{D=Math.min(devicePixelRatio,2);W=cv.width=innerWidth*D;H=cv.height=innerHeight*D};fit();addEventListener('resize',fit);
let mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
const chain=(x,y,z,L,c,out,dx=0)=>{let a=0,yy=y,zz=z,xx=x;for(let i=0;i<L.length;i++){a+=c*.55;yy+=L[i]*Math.cos(a);zz+=L[i]*Math.sin(a);xx+=dx*L[i];out.push([xx,yy,zz,i==L.length-1])}};
const S={
 hand(t){const p=[[0,-.9,0,0]],e=[];const base=[];
  chain(-.55,-.35,0,[.45,.3,.25,.22],0,p,.55);/*thumb*/ for(let i=0;i<4;i++)e.push(i?[i,i+1]:[0,1]);e.pop();
  [[.5,.3,.25],[.55,.34,.27],[.5,.31,.25],[.4,.26,.2]].forEach((L,f)=>{const s=p.length;chain(-.3+f*.27,.2,0,[...L],.2+.6*(.5+.5*Math.sin(t*1.2+f*.9)),p);e.push([0,s]);for(let i=0;i<L.length-1+1;i++)if(i)e.push([s+i-1,s+i]);if(f)e.push([s-4+(f==1?0:0),s])});
  return[p,e]},
 helix(t){const p=[],e=[];for(let i=0;i<40;i++){const a=i*.45+t,y=(i-20)*.1;p.push([Math.cos(a)*.8,y,Math.sin(a)*.8,i%8==0],[-Math.cos(a)*.8,y,-Math.sin(a)*.8,i%8==4]);if(i)e.push([2*i,2*i-2],[2*i+1,2*i-1]);if(i%2==0)e.push([2*i,2*i+1])}return[p,e]},
 globe(t){const p=[],e=[];const N=14,M=18;for(let i=1;i<N;i++)for(let j=0;j<M;j++){const th=i/N*Math.PI,ph=j/M*Math.PI*2;p.push([Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph),i==7&&j%6==0]);const k=p.length-1;if(j)e.push([k-1,k]);if(j==M-1)e.push([k,k-M+1]);if(i>1)e.push([k,k-M])}const s=1+.03*Math.sin(t*2);p.forEach(q=>{q[0]*=s;q[1]*=s;q[2]*=s});return[p,e]},
 rings(t){const p=[],e=[];for(let r=0;r<4;r++)for(let i=0;i<24;i++){const a=i/24*6.283+t*(r%2?-.3:.3),R=.4+r*.25;p.push([Math.cos(a)*R,Math.sin(r+t*.2)*.15,Math.sin(a)*R,i==0]);const k=p.length-1;if(i)e.push([k-1,k]);if(i==23)e.push([k,k-23])}return[p,e]}
};
const dust=Array.from({length:70},()=>[Math.random()*4-2,Math.random()*4-2,Math.random()*4-2]);
const R=(p,ry,rx)=>{const[x,y,z]=p,c=Math.cos(ry),s=Math.sin(ry),x1=x*c+z*s,z1=-x*s+z*c,c2=Math.cos(rx),s2=Math.sin(rx);return[x1,y*c2-z1*s2,y*s2+z1*c2]};
let t0=performance.now();
(function f(n){const t=(n-t0)/1000;ctx.clearRect(0,0,W,H);
 const wide=innerWidth>900&&document.body.dataset.pos!=='center',cx=W*(wide?.72:.5),cy=H*(wide?.5:.42),sc=Math.min(W,H)*(wide?.36:.3),ry=t*.35+mx*1.2,rx=-.25+my*.5;
 const pr=q=>{const r=R(q,ry,rx),k=3/(3-r[2]*.9);return[cx+r[0]*sc*k,cy-r[1]*sc*k,k,r[2]]};
 ctx.globalAlpha=.35;dust.forEach(d=>{d[1]+=.0015;if(d[1]>2)d[1]=-2;const[x,y,k]=pr(d);ctx.fillStyle='#10d5d2';ctx.beginPath();ctx.arc(x,y,1.4*D*k,0,6.3);ctx.fill()});
 const[p,e]=S[kind](t),P=p.map(pr);ctx.lineWidth=1.6*D;
 e.forEach(([a,b])=>{if(!P[a]||!P[b])return;const g=ctx.createLinearGradient(P[a][0],P[a][1],P[b][0],P[b][1]);g.addColorStop(0,'#10d5d2');g.addColorStop(1,'#28bdb8');ctx.strokeStyle=g;ctx.globalAlpha=Math.max(.15,Math.min(.8,.35+P[a][3]*.4));ctx.beginPath();ctx.moveTo(P[a][0],P[a][1]);ctx.lineTo(P[b][0],P[b][1]);ctx.stroke()});
 P.forEach((q,i)=>{ctx.globalAlpha=Math.max(.3,Math.min(1,.7+q[3]*.4));ctx.fillStyle=p[i][3]?'#ff795f':'#10d5d2';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=14*D;ctx.beginPath();ctx.arc(q[0],q[1],(p[i][3]?5:3.2)*D*q[2],0,6.3);ctx.fill()});
 ctx.shadowBlur=0;requestAnimationFrame(f)})(t0);
})();
