(() => {
  const reel = document.querySelector('#showreel');
  const head = reel?.querySelector('.peek-head');
  if (!head) return;
  const pause = reel.querySelector('#reel-motion');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const eyes = document.createElement('canvas');
  eyes.width = 512;
  eyes.height = 96;
  eyes.style.cssText = 'position:absolute;left:0;top:.75em;width:1em;height:.1875em;pointer-events:none';
  const ctx = eyes.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(2,0,0,2,0,-384);
  head.append(eyes);

  // Coordinates in the front view of the 256-unit character.
  function eye(cx,cy,angle,x,y,blink) {
    ctx.save();
    ctx.translate(cx,cy);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(-21,2);
    ctx.bezierCurveTo(-12,-11,12,-11,21,3);
    ctx.bezierCurveTo(9,8,-10,8,-21,2);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle='#eda075';
    ctx.fillRect(-22,-12,44,24);
    ctx.beginPath();
    ctx.moveTo(-21,2);
    const lid=-11+18*blink;
    ctx.bezierCurveTo(-12,lid,12,lid,21,3);
    ctx.lineTo(21,12);
    ctx.lineTo(-21,12);
    const white=ctx.createRadialGradient(0,3,4,0,3,21);
    white.addColorStop(0,'#fff9f1');
    white.addColorStop(1,'#c88c76');
    ctx.fillStyle=white;
    ctx.fill();
    ctx.strokeStyle='#471f15';
    ctx.lineWidth=3;
    ctx.stroke();
    ctx.clip();
    const dx=x*10, dy=y*4;
    function circle(a,b,r,color) {
      ctx.beginPath();ctx.arc(a,b,r,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();
    }
    circle(dx,dy,9.3,'#31150b');
    circle(dx,dy,8.1,'#74401d');
    circle(dx,dy,6.3,'#140e10');
    circle(dx+2.3,dy-2.6,1.95,'white');
    ctx.restore();
  }
  let tracking=false, raf=0, timer=0, last=0, nextBlink=0;
  let x=0,y=0,tx=0,ty=0,frame=24,lean=0,nod=0;
  const clamp=v=>Math.max(-1,Math.min(1,v));
  function blocked(){
    return reduce.matches || document.hidden || pause?.classList.contains('paused') || document.querySelector('dialog[open]');
  }
  function schedule(){
    clearTimeout(timer);
    if (!raf) raf=requestAnimationFrame(render);
  }
  function reset(){
    tracking=false;
    clearTimeout(timer);cancelAnimationFrame(raf);raf=0;
    ctx.clearRect(0,192,256,48);
    if(!head.style.animationName)return;
    head.style.removeProperty('animation-name');
    head.style.removeProperty('background-position');
    head.style.removeProperty('transform');
    // Rejoin the idle cycle on a forward-facing frame.
    for(const a of head.getAnimations())a.currentTime=2860;
  }
  function render(now){
    raf=0;
    if(blocked())return reset();
    const dt=Math.min(80,Math.max(1,now-last));last=now;
    const ease=1-Math.exp(-dt/65);
    x+=(tx-x)*ease;y+=(ty-y)*ease;
    const slow=1-Math.exp(-dt/110);
    frame+=(24-frame)*slow;
    lean+=(x*5-lean)*slow;
    nod+=(y*0.052-nod)*slow;
    const index=Math.round(frame);
    head.style.backgroundPosition=(-index)+'em 0';
    head.style.transform='translate('+(lean*.013)+'em,'+nod+'em) rotate('+lean+'deg)';
    ctx.clearRect(0,192,256,48);
    const age=now-nextBlink;
    const blink=age<0?0:Math.max(0,Math.min(1,age/75,(195-age)/100));
    if(age>195)nextBlink=now+3100+Math.random()*1600;
    if(index===24){
      ctx.globalAlpha=tracking?1:Math.min(1,Math.hypot(x,y)*3);
      eye(96,212,.14,x,y,blink);
      eye(177,215,-.035,x,y,blink);
    }
    const settled=Math.abs(frame-24)<.15 && Math.abs(lean-tx*5)<.035 &&
      Math.abs(nod-ty*.052)<.001 && Math.hypot(tx-x,ty-y)<.01;
    if(!settled || (age>=0 && age<=195))schedule();
    else if(!tracking)reset();
    else timer=setTimeout(schedule,Math.max(1,nextBlink-now));
  }
  function follow(e){
    if(e.pointerType!=='mouse'||blocked())return;
    const rect=reel.getBoundingClientRect();
    tx=clamp((e.clientX-rect.left)/rect.width*2-1);
    ty=clamp((e.clientY-rect.top)/rect.height*1.5-.35);
    if(!tracking){
      if(!head.style.animationName){
        const css=getComputedStyle(head);
        const pos=Math.round(-parseFloat(css.backgroundPositionX)/parseFloat(css.fontSize));
        frame=pos>48?24:pos;
        const m=new DOMMatrix(css.transform==='none'?undefined:css.transform);
        lean=Math.atan2(m.b,m.a)*180/Math.PI;
        nod=m.f/parseFloat(css.fontSize);
        head.style.animationName='none';
      }
      tracking=true;last=performance.now();nextBlink=last+2500;
    }
    schedule();
  }
  function leave(){
    if(!tracking)return;
    tracking=false;tx=ty=0;schedule();
  }
  reel.addEventListener('pointerenter',follow);
  reel.addEventListener('pointermove',follow,{passive:true});
  reel.addEventListener('pointerleave',leave);
  reel.addEventListener('pointercancel',leave);
  window.addEventListener('blur',leave);
  const stop=()=>{if(blocked())reset()};
  document.addEventListener('visibilitychange',stop);
  reduce.addEventListener('change',stop);
  const observer=new MutationObserver(stop);
  if(pause)observer.observe(pause,{attributes:true,attributeFilter:['class']});
  for(const dialog of document.querySelectorAll('dialog'))observer.observe(dialog,{attributes:true,attributeFilter:['open']});
})();

