/* Decorative human form; illustrative particles, not research data. No dependencies. */
(() => {
  const canvas = document.getElementById('human-particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const button = document.getElementById('motion-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches, visible = true, frame = 0, last = 0, time = 0;
  let width = 0, height = 0;
  const portrait = canvas.parentElement;
  const pointer = {active:false,x:0,y:0,tiltX:0,tiltY:0};
  let ease = .1;
  portrait.addEventListener('pointermove', event => {
    if(event.pointerType !== 'mouse' || paused || reduced.matches) return;
    const rect=canvas.getBoundingClientRect();
    pointer.x=event.clientX-rect.left; pointer.y=event.clientY-rect.top;
    pointer.active=pointer.x>=0 && pointer.x<=rect.width && pointer.y>=0 && pointer.y<=rect.height;
  });
  const releasePointer=()=>{pointer.active=false;};
  portrait.addEventListener('pointerleave',releasePointer);
  portrait.addEventListener('pointercancel',releasePointer);
  window.addEventListener('blur',releasePointer);
  let seed = 59;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const points = [];
  // Elliptical cross sections blend shoulders, waist and hips into a continuous torso.
  const levels = [[-.64,.13,.11],[-.54,.15,.12],[-.46,.29,.13],[-.32,.30,.16],[-.12,.24,.14],[.12,.20,.12],[.32,.24,.15],[.43,.23,.14]];
  function add(x,y,z) { points.push({x,y,z,phase:random()*Math.PI*2,spread:random(),size:.55+random()*.9,offsetX:0,offsetY:0}); }
  for(let i=0;i<1400;i++) {
    const y=-.64+random()*1.07;
    let j=0; while(j<levels.length-2 && y>levels[j+1][0]) j++;
    const a=levels[j],b=levels[j+1],f=(y-a[0])/(b[0]-a[0]);
    const theta=random()*Math.PI*2,r=.85+random()*.15;
    add(Math.cos(theta)*(a[1]+(b[1]-a[1])*f)*r,y,Math.sin(theta)*(a[2]+(b[2]-a[2])*f)*r);
  }
  function ellipsoid(cx,cy,cz,rx,ry,rz,n) {
    for(let i=0;i<n;i++) { const u=random()*2-1,a=random()*Math.PI*2,s=Math.sqrt(1-u*u);add(cx+rx*s*Math.cos(a),cy+ry*u,cz+rz*s*Math.sin(a)); }
  }
  ellipsoid(0,-.85,0,.145,.205,.15,640);
  for(const side of [-1,1]) {
    for(let i=0;i<500;i++) { const t=random(),a=random()*Math.PI*2,r=.065*(1-.35*t);add(side*(.28+.19*t)+r*Math.cos(a),-.43+t*.91,r*Math.sin(a)); }
    ellipsoid(side*.475,.51,0,.045,.09,.045,80);
    for(let i=0;i<550;i++) { const t=random(),a=random()*Math.PI*2,r=.105*(1-.48*t);add(side*(.125+.025*t)+r*Math.cos(a),.36+t*.86,r*Math.sin(a)); }
  }
  function draw() {
    ctx.clearRect(0,0,width,height);
    const dark=document.documentElement.dataset.theme==='dark';
    const scale=Math.min(width*.84,height*.43),angle=Math.sin(time*.23)*.46+pointer.tiltX;
    const interactive=pointer.active && !paused && !reduced.matches;
    const radius=Math.min(width,height)*.23;
    const disperse=Math.pow(Math.max(0,Math.sin(time*.32-.9)),4)*.65;
    const projected=points.map(p=>{
      const x=p.x+Math.cos(p.phase+time*.16)*disperse*(.3+p.spread);
      const y=p.y+Math.sin(p.phase)*disperse*.65;
      const z=p.z+Math.sin(p.phase+time*.2)*disperse*.6;
      const rx=x*Math.cos(angle)+z*Math.sin(angle),rz=-x*Math.sin(angle)+z*Math.cos(angle);
      const ry=y*Math.cos(pointer.tiltY)-rz*Math.sin(pointer.tiltY);
      const zz=y*Math.sin(pointer.tiltY)+rz*Math.cos(pointer.tiltY);
      const depth=2.8/(2.8-zz);
      const px=width/2+rx*scale*depth,py=height*.45+ry*scale*depth;
      const dx=px-pointer.x,dy=py-pointer.y,distance=Math.hypot(dx,dy);
      const force=interactive ? Math.pow(Math.max(0,1-distance/radius),2)*radius*.65 : 0;
      const direction=distance>.01 ? Math.atan2(dy,dx) : p.phase;
      if(!paused) {
        p.offsetX+=(Math.cos(direction)*force-p.offsetX)*ease;
        p.offsetY+=(Math.sin(direction)*force-p.offsetY)*ease;
      }
      return {x:px+p.offsetX,y:py+p.offsetY,z:zz,r:p.size*depth};
    }).sort((a,b)=>a.z-b.z);
    for(const p of projected) {
      ctx.fillStyle=dark?`rgba(159,192,255,${.25+(p.z+.7)*.42})`:`rgba(36,86,164,${.16+(p.z+.7)*.46})`;
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();
    }
    // Sparse ambient points suggest a surrounding field without labeling scientific effects.
    for(let i=0;i<45;i++) {const a=i*2.399+time*.025,r=scale*(.64+(i%7)*.06);ctx.fillStyle=dark?'#9ab9ff55':'#2456c444';ctx.beginPath();ctx.arc(width/2+Math.cos(a)*r,height*.5+Math.sin(a)*r,1.2,0,Math.PI*2);ctx.fill();}
  }
  function tick(now) {frame=0;if(paused||!visible||document.hidden)return; const dt=last?Math.min((now-last)/1000,.05):1/60;time+=dt;last=now;
    ease=1-Math.exp(-dt*9);
    const active=pointer.active&&!reduced.matches;
    pointer.tiltX+=((active?(pointer.x/width-.5)*.5:0)-pointer.tiltX)*ease;
    pointer.tiltY+=((active?(pointer.y/height-.5)*.2:0)-pointer.tiltY)*ease;
    draw();frame=requestAnimationFrame(tick);}
  function sync() {if(paused||!visible||document.hidden)pointer.active=false;cancelAnimationFrame(frame);frame=0;last=0;button.setAttribute('aria-pressed',String(paused));button.querySelector('[data-lang="en"]').textContent=paused?'Play animation':'Pause animation';button.querySelector('[data-lang="es"]').textContent=paused?'Reproducir animación':'Pausar animación';draw();if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(tick);}
  new ResizeObserver(()=>{const rect=canvas.getBoundingClientRect();width=rect.width;height=rect.height;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw();}).observe(canvas);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();}).observe(canvas);
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  button.addEventListener('click',()=>{paused=!paused;sync();});
  reduced.addEventListener('change',()=>{paused=reduced.matches;sync();});
  document.addEventListener('visibilitychange',sync);
  sync();
})();
