(function(){
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];

// loader
window.addEventListener('load',()=>setTimeout(()=>{ $('#loader').classList.add('done'); document.body.classList.add('loaded'); }, reduce?0:1500));
setTimeout(()=>{ $('#loader').classList.add('done'); document.body.classList.add('loaded'); }, 4000);

// nav
const nav=$('#nav'), wa=$('#wa');
const onScroll=()=>{ const y=scrollY; nav.classList.toggle('scrolled',y>40); wa.classList.toggle('show',y>600);
  $$('.parallax').forEach(el=>{ const r=el.getBoundingClientRect(); el.style.transform=`translateY(${(r.top-innerHeight/2)*parseFloat(el.dataset.speed)}px)`; });
};
addEventListener('scroll',onScroll,{passive:true}); onScroll();
$('#menuBtn').onclick=()=>$('#links').classList.toggle('open');
$$('#links a').forEach(a=>a.onclick=()=>$('#links').classList.remove('open'));

// cursor glow
const glow=$('#glow');
addEventListener('pointermove',e=>{ glow.style.left=e.clientX+'px'; glow.style.top=e.clientY+'px'; });

// counters
function count(el){
  const to=parseFloat(el.dataset.to), dec=+(el.dataset.dec||0), suf=el.dataset.suffix||'', dur=1800, t0=performance.now();
  const step=t=>{ const p=Math.min((t-t0)/dur,1), e=1-Math.pow(1-p,4);
    el.textContent=(to*e).toLocaleString('pt-BR',{minimumFractionDigits:dec,maximumFractionDigits:dec})+suf;
    if(p<1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

// sparklines prep
$$('.draw').forEach(p=>{ const L=p.getTotalLength(); p.style.strokeDasharray=L; p.style.strokeDashoffset=L; p.style.transition='stroke-dashoffset 2s .4s cubic-bezier(.2,.8,.2,1)'; });

// reveal + chart triggers
const io=new IntersectionObserver(es=>es.forEach(en=>{
  if(!en.isIntersecting) return; const el=en.target; el.classList.add('in'); io.unobserve(el);
  $$('.count',el).forEach(c=>{ if(!c.dataset.done){c.dataset.done=1;count(c);} });
  $$('.draw',el).forEach(p=>p.style.strokeDashoffset=0);
  $$('.bars .fill',el).forEach((f,i)=>setTimeout(()=>f.style.height=f.dataset.h+'%',i*120));
  $$('.hbar i',el).forEach((f,i)=>setTimeout(()=>f.style.width=(f.dataset.w/42*100)+'%',i*150));
  $$('.seg',el).forEach((s,i)=>{ s.style.transition='stroke-dasharray 1.6s cubic-bezier(.2,.8,.2,1) '+(i*.5)+'s'; s.style.strokeDashoffset=-s.dataset.o; requestAnimationFrame(()=>s.setAttribute('stroke-dasharray',s.dataset.v+' '+(100-s.dataset.v))); });
  $$('.rg',el).forEach((r,i)=>{ const C=2*Math.PI*17; r.style.strokeDasharray=C; r.style.strokeDashoffset=C; r.style.transition='stroke-dashoffset 1.8s cubic-bezier(.2,.8,.2,1) '+(i*.2)+'s'; requestAnimationFrame(()=>requestAnimationFrame(()=>r.style.strokeDashoffset=C*(1-r.dataset.v/100))); });
  if(el.querySelector('#growth')) drawGrowth();
}),{threshold:.18});
$$('.rv, .steps, .hero-stats').forEach(el=>io.observe(el));
// hero counters after loader
setTimeout(()=>$$('.hero-stats .count').forEach(c=>{ if(!c.dataset.done){c.dataset.done=1;count(c);} }), reduce?0:1700);

// growth chart
function drawGrowth(){
  const svg=$('#growth'), W=700,H=280,pl=44,pr=12,pt=16,pb=30;
  const m=['Dez','Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov'];
  const v=[11.2,11.9,12.4,13.3,14.0,14.6,15.5,16.4,17.1,18.0,19.1,20.0];
  const max=22,min=10, x=i=>pl+i*(W-pl-pr)/(v.length-1), y=d=>pt+(1-(d-min)/(max-min))*(H-pt-pb);
  let g=`<defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4f96" stop-opacity=".45"/><stop offset="1" stop-color="#ff4f96" stop-opacity="0"/></linearGradient>
  <linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#ff4f96"/><stop offset=".6" stop-color="#ff8ab5"/><stop offset="1" stop-color="#e9c39b"/></linearGradient>
  <filter id="glw"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <clipPath id="clipA"><rect id="clipR" x="0" y="0" width="0" height="${H}"/></clipPath></defs>`;
  [10,14,18,22].forEach(t=>{ g+=`<line class="gl" x1="${pl}" x2="${W-pr}" y1="${y(t)}" y2="${y(t)}"/><text x="${pl-10}" y="${y(t)+4}" text-anchor="end">${t}k</text>`; });
  m.forEach((l,i)=>{ if(i%2===0||i===11) g+=`<text x="${x(i)}" y="${H-8}" text-anchor="middle">${l}</text>`; });
  // smooth path
  let d=`M${x(0)},${y(v[0])}`;
  for(let i=0;i<v.length-1;i++){ const x0=x(i),y0=y(v[i]),x1=x(i+1),y1=y(v[i+1]),cx=(x0+x1)/2; d+=` C${cx},${y0} ${cx},${y1} ${x1},${y1}`; }
  g+=`<path d="${d} L${x(11)},${H-pb} L${x(0)},${H-pb}Z" fill="url(#ga)" clip-path="url(#clipA)"/>`;
  g+=`<path id="gline" d="${d}" fill="none" stroke="url(#gl)" stroke-width="3" stroke-linecap="round" filter="url(#glw)"/>`;
  v.forEach((d2,i)=>{ g+=`<circle class="pt" cx="${x(i)}" cy="${y(d2)}" r="${i===11?6:3.5}" fill="${i===11?'#ffc2d6':'#170b12'}" stroke="#ff4f96" stroke-width="2" style="opacity:0;transition:opacity .4s ${1.6+i*.05}s" data-i="${i}"/>`; });
  g+=`<circle cx="${x(11)}" cy="${y(20)}" r="6" fill="none" stroke="#ff4f96" stroke-width="2"><animate attributeName="r" values="6;18" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="1.8s" repeatCount="indefinite"/></circle>`;
  v.forEach((d2,i)=>{ g+=`<rect x="${x(i)-26}" y="0" width="52" height="${H}" fill="transparent" data-i="${i}" class="hit"/>`; });
  svg.innerHTML=g;
  const line=$('#gline',svg), L=line.getTotalLength();
  line.style.strokeDasharray=L; line.style.strokeDashoffset=L; line.getBoundingClientRect();
  line.style.transition='stroke-dashoffset 2.2s cubic-bezier(.4,.1,.2,1)'; line.style.strokeDashoffset=0;
  const cr=$('#clipR',svg); let t0=performance.now();
  (function grow(t){ const p=Math.min((t-t0)/2200,1); cr.setAttribute('width',W*(1-Math.pow(1-p,3))); if(p<1) requestAnimationFrame(grow); })(t0);
  $$('.pt',svg).forEach(p=>p.style.opacity=1);
  const tip=$('#tip'), panel=svg.parentElement;
  $$('.hit',svg).forEach(h=>{
    h.addEventListener('pointerenter',()=>{ const i=+h.dataset.i, r=svg.getBoundingClientRect(), pr2=panel.getBoundingClientRect();
      tip.innerHTML=`<b>${v[i].toLocaleString('pt-BR',{minimumFractionDigits:1})} mil</b> · ${m[i]}`;
      tip.style.left=(r.left-pr2.left+x(i)/W*r.width)+'px'; tip.style.top=(r.top-pr2.top+y(v[i])/H*r.height)+'px'; tip.style.opacity=1; });
    h.addEventListener('pointerleave',()=>tip.style.opacity=0);
  });
}

// tilt
if(!reduce && matchMedia('(hover:hover)').matches){
  $$('.tilt').forEach(c=>{
    c.addEventListener('pointermove',e=>{ const r=c.getBoundingClientRect(), px=(e.clientX-r.left)/r.width-.5, py=(e.clientY-r.top)/r.height-.5;
      c.style.transform=`perspective(900px) rotateY(${px*8}deg) rotateX(${-py*8}deg)`; });
    c.addEventListener('pointerleave',()=>c.style.transform='');
  });
  $$('.magnetic').forEach(b=>{
    b.addEventListener('pointermove',e=>{ const r=b.getBoundingClientRect(); b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.25}px,${(e.clientY-r.top-r.height/2)*.35}px)`; });
    b.addEventListener('pointerleave',()=>b.style.transform='');
  });
  const por=$('#portrait');
  addEventListener('pointermove',e=>{ const px=e.clientX/innerWidth-.5, py=e.clientY/innerHeight-.5; por.style.transform=`translate(${px*-14}px,${py*-14}px)`; });
}
$$('.svc').forEach(s=>s.addEventListener('pointermove',e=>{ const r=s.getBoundingClientRect(); s.style.setProperty('--mx',(e.clientX-r.left)+'px'); s.style.setProperty('--my',(e.clientY-r.top)+'px'); }));

// lightbox
const lb=$('#lightbox');
$$('.gallery figure').forEach(f=>f.onclick=()=>{ $('img',lb).src=$('img',f).src; lb.classList.add('open'); });
lb.onclick=()=>lb.classList.remove('open');
addEventListener('keydown',e=>{ if(e.key==='Escape') lb.classList.remove('open'); });

// sparkles
const cv=$('#sparkles'), ctx=cv.getContext('2d'); let P=[];
function rs(){ cv.width=innerWidth*devicePixelRatio; cv.height=innerHeight*devicePixelRatio; ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);
  P=Array.from({length:Math.min(60,innerWidth/22)},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*1.6+.3,s:Math.random()*.3+.08,a:Math.random()*Math.PI*2})); }
rs(); addEventListener('resize',rs);
if(!reduce) (function tick(){ ctx.clearRect(0,0,innerWidth,innerHeight);
  P.forEach(p=>{ p.y-=p.s; p.a+=.02; if(p.y<-5){p.y=innerHeight+5;p.x=Math.random()*innerWidth;}
    const o=(Math.sin(p.a)+1)/2*.7+.1; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,7); ctx.fillStyle=`rgba(255,${170+Math.floor(o*40)},205,${o})`; ctx.fill(); });
  requestAnimationFrame(tick); })();
})();
