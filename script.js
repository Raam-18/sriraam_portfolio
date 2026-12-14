(function(){
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];

  /* MSGI ONE screen tabs: autoplay, arrows, dots, swipe, captions */
  (()=>{
  const shots=['images/img1.webp','images/img7.webp','images/img8.webp','images/img9.webp','images/img10.webp','images/img12.webp','images/img11.webp','images/img13.webp','images/img14.webp','images/img15.webp'];
  const caps=[
    'Posts, photos and wins shared across the MSGI community.',
    'Pitch student ideas, attach proposals and find mentors.',
    'Alumni-posted openings with filters, batch and deadlines.',
    'College and outside events with dates, mode and registration.',
    'Connection requests, mentorship invites and messages in one place.',
    'Quick add menu to post an update, a job or an event.',
    'Profile with headline, completeness meter and connections.',
    'Your alumni and student network, searchable and sortable.',
    'What MSGI ONE offers: connect, explore, events and growth.',
    'Side menu for profile, saved items, posts and settings.'];
  const shot=$('#shot'), tabs=$$('.tabs button'), dots=$('#dots'), prog=$('#prog'), capT=$('#cap-t'), capD=$('#cap-d');
  const DUR=4200; let msc=0, timer=null, paused=false, t0=0, raf=0;
  shots.forEach(s=>{const i=new Image();i.src=s}); // preload
  shots.forEach((_,i)=>{const d=document.createElement('i');d.onclick=()=>go(i,true);dots.append(d)});
  function showScreen(i){
    msc=(i+shots.length)%shots.length;
    shot.style.opacity=0;
    setTimeout(()=>{shot.src=shots[msc];shot.alt='MSGI ONE '+tabs[msc].textContent+' screen';shot.style.opacity=1},160);
    tabs.forEach((x,k)=>x.setAttribute('aria-pressed',k===msc));
    [...dots.children].forEach((d,k)=>d.classList.toggle('on',k===msc));
    capT.textContent=tabs[msc].textContent; capD.textContent=caps[msc];
  }
  function tick(now){
    if(!t0)t0=now;
    if(!paused){const p=Math.min((now-t0)/DUR,1);prog.style.transform='scaleX('+p+')';if(p>=1){showScreen(msc+1);t0=now}}
    else t0=now-parseFloat(prog.style.transform.slice(7)||0)*DUR;
    raf=requestAnimationFrame(tick);
  }
  function go(i,stop){showScreen(i);t0=0;prog.style.transform='scaleX(0)';if(stop)paused=true}
  tabs.forEach(b=>b.addEventListener('click',()=>go(+b.dataset.i,true)));
  $('#prev').onclick=()=>go(msc-1,true); $('#next').onclick=()=>go(msc+1,true);
  const art=$('.show-art');
  art.addEventListener('mouseenter',()=>paused=true); art.addEventListener('mouseleave',()=>paused=false);
  let sx=0; art.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;paused=true},{passive:true});
  art.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40)go(msc+(dx<0?1:-1),true)});
  document.addEventListener('keydown',e=>{const r=$('#msgi').getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0&&!document.querySelector('dialog[open]')){if(e.key==='ArrowRight')go(msc+1,true);if(e.key==='ArrowLeft')go(msc-1,true)}});
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
    const vis=new IntersectionObserver(es=>{paused=!es[0].isIntersecting;},{threshold:.35});vis.observe($('#msgi'));
    raf=requestAnimationFrame(tick);
  } else paused=true;
  showScreen(0);
  })();

  /* Skills: split comma lists into chips (keeps commas inside brackets) and wrap each pair */
  const dl=$('dl.skills');
  if(dl){
    $$('dt',dl).forEach(t=>{
      const d=t.nextElementSibling,g=document.createElement('div');g.className='g';
      t.before(g);g.append(t,d);
      d.innerHTML=d.textContent.split(/, (?![^(]*\))/).map(s=>'<span>'+s.trim()+'</span>').join('');
    });
  }

  /* Lightbox with prev/next + keyboard */
  const D=document.createElement('dialog'),Z=new Image(),P=document.createElement('button'),N=document.createElement('button'),C=document.createElement('span');
  P.className='lb-nav lb-prev';P.textContent='‹';P.setAttribute('aria-label','Previous image');
  N.className='lb-nav lb-next';N.textContent='›';N.setAttribute('aria-label','Next image');C.className='lb-count';
  D.append(Z,P,N,C);document.body.append(D);
  const items=$$('[data-full]');let cur=0;
  const show=i=>{cur=(i+items.length)%items.length;const b=items[cur],im=$('img',b);Z.src=b.dataset.full;Z.alt=b.dataset.alt||(im&&im.alt)||'';C.textContent=(cur+1)+' / '+items.length};
  D.addEventListener('click',e=>{if(e.target===P)show(cur-1);else if(e.target===N)show(cur+1);else D.close()});
  items.forEach((b,i)=>b.addEventListener('click',()=>{show(i);D.showModal()}));
  addEventListener('keydown',e=>{if(!D.open)return;if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1)});

  /* Scroll progress + active nav link */
  const bar=$('#bar'),links=$$('.links a');
  addEventListener('scroll',()=>{
    const m=document.documentElement.scrollHeight-innerHeight;
    bar.style.transform='scaleX('+(m?scrollY/m:0)+')';
  },{passive:true});
  const secs=links.map(a=>$(a.getAttribute('href'))).filter(Boolean);
  const spy=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting)links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id));
  }),{rootMargin:'-45% 0px -50% 0px'});
  secs.forEach(s=>spy.observe(s));

  /* Reveal on scroll */
  const io=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}
  }),{threshold:.12});
  $$('.reveal').forEach((el,i)=>{el.style.transitionDelay=(i%3)*80+'ms';io.observe(el)});

  /* Stat counters */
  $$('.stats b').forEach(b=>{
    const n=+b.dataset.n,t0=performance.now(),dur=1100;
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    const tick=t=>{const p=Math.min((t-t0)/dur,1);b.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(tick)};
    b.textContent=0;requestAnimationFrame(tick);
  });


  /* Card spotlight follows cursor */
  $$('.p').forEach(c=>c.addEventListener('pointermove',e=>{
    const r=c.getBoundingClientRect();
    c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');
  }));

  /* Hero phones: gentle parallax on mouse move */
  const art=$('.hero-art');
  if(art&&matchMedia('(pointer:fine)').matches)art.parentElement.addEventListener('pointermove',e=>{
    const x=(e.clientX/innerWidth-.5)*14,y=(e.clientY/innerHeight-.5)*14;
    art.style.transform='rotateY('+x+'deg) rotateX('+(-y)+'deg)';
  });

  /* Role typewriter */
  const role=$('#role');
  if(role&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    const words=['Android apps','Spring Boot APIs','offline-first products','real-time chat'];let w=0,c=0,del=false;
    (function type(){
      const full=words[w];c+=del?-1:1;role.textContent=full.slice(0,c);
      let t=del?35:70;
      if(!del&&c===full.length){del=true;t=1500}else if(del&&c===0){del=false;w=(w+1)%words.length;t=300}
      setTimeout(type,t);
    })();
  }

  /* Ambient cursor glow */
  if(matchMedia('(pointer:fine)').matches){
    const g=document.createElement('div');g.className='cursor-glow';document.body.append(g);
    addEventListener('pointermove',e=>{g.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)'},{passive:true});
  }

  /* Project cards: subtle 3D tilt */
  if(matchMedia('(pointer:fine)').matches)$$('.p').forEach(c=>{
    c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      c.style.transform='perspective(900px) rotateX('+(-y*4)+'deg) rotateY('+(x*5)+'deg) translateY(-6px)'});
    c.addEventListener('pointerleave',()=>c.style.transform='');
  });

  /* Back to top + copy email */
  const tb=$('#top-btn');
  addEventListener('scroll',()=>tb.classList.toggle('on',scrollY>700),{passive:true});
  tb.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));
  const cp=$('#copy');
  if(cp)cp.addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText('srir73257@gmail.com');cp.textContent='Copied ✓';cp.classList.add('ok')}catch(e){cp.textContent='srir73257@gmail.com'}
    setTimeout(()=>{cp.textContent='Copy email';cp.classList.remove('ok')},2000);
  });

  /* Theme toggle */
  $('#theme').addEventListener('click',()=>{
    const r=document.documentElement,next=r.dataset.theme==='dark'?'light':'dark';
    r.dataset.theme=next;try{localStorage.setItem('theme',next)}catch(e){}
  });
})();
