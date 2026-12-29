(() => {
  const base = new URL('.', document.currentScript.src);
  const endpoint = document.currentScript.dataset.endpoint;
  const host = document.createElement('aside');
  host.lang = 'en';
  host.setAttribute('aria-label', 'IJAT portfolio assistant');
  document.body.append(host);
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `
  <style>
    :host{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));z-index:11;font:500 15px/1.45 "DM Sans",sans-serif;color:#f6fcff;--a:#64e6fb}
    *{box-sizing:border-box}
    [hidden]{display:none!important}
    button,a,input{font:inherit;color:inherit;border:0;background:none;text-decoration:none;padding:0}
    button,a{cursor:pointer}
    :focus-visible{outline:2px solid var(--a);outline-offset:2px}
    #toggle{display:grid;justify-items:center;position:relative;width:104px;border-radius:22px;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:grab}
    :host{pointer-events:none}
    #toggle,#panel{pointer-events:auto}
    #toggle{transition:transform 220ms ease-out}
    #toggle.compact{transform:scale(.68);transition-duration:150ms}
    @media(prefers-reduced-motion:reduce){#toggle,#toggle.compact{transition:none}}
    #toggle:active{cursor:grabbing}
    #figure{position:relative;width:100px;height:125px;filter:drop-shadow(0 0 0.9px #fff) drop-shadow(0 0 1px #fff) drop-shadow(0 0 5px #ffffff75);pointer-events:none}
    video,img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
    #label{white-space:nowrap;display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700;background:#0c1822;border:1px solid #64e6fb85;border-radius:30px;padding:7px 12px;box-shadow:0 4px 18px #0006}
    #label:before{content:"";width:7px;height:7px;background:var(--a);border-radius:50%}
    #toggle:hover #label{color:var(--a)}
    #panel{width:min(355px,calc(100vw - 28px));max-height:calc(100dvh - 36px);overflow:auto;overscroll-behavior:contain;background:#10171f;border:1px solid #354754;box-shadow:0 12px 45px #0008;border-radius:22px;padding:16px}
    .top{display:flex;align-items:center;gap:10px;background:radial-gradient(circle at 12% 60%,#214958,transparent 47%);margin:-16px -16px 14px;padding:10px 12px;border-bottom:1px solid #ffffff19}
    .top #figure{width:76px;height:95px}
    .top b{font-size:21px;letter-spacing:-.6px}
    .top small{display:block;color:var(--a);font-size:12px}
    #close{margin-left:auto;align-self:flex-start;font-size:24px;border-radius:50%;width:38px;height:38px}
    #answer{margin:0 0 14px;overflow-wrap:anywhere;color:#e0ebf3}
    #notice{display:block;color:#b3c8d5;font-size:12px;margin-top:8px}
    #answer a{display:block;color:var(--a);margin-top:7px;font-weight:700}
    .choices{display:grid;gap:6px}
    .choices>*{display:flex;align-items:center;gap:12px;border:1px solid #ffffff16;background:#19232e;padding:11px 13px;border-radius:12px;text-align:left;font-size:14px}
    .choices>*:after{content:"↗";margin-left:auto;color:var(--a)}
    .choices button:after{content:"›"}
    svg{width:18px;height:18px;stroke:var(--a);stroke-width:1.7;fill:none;stroke-linejoin:round;stroke-linecap:round}
    .choices>*:hover,#close:hover{background:#243948;color:var(--a)}
    form{display:flex;align-items:center;margin-top:12px;gap:6px;padding:5px 5px 5px 12px;border:1px solid #52616e;border-radius:14px}
    input{min-width:0;flex:1;font-size:16px}
    input::placeholder{color:#abbcca;font-size:14px}
    form button{width:37px;height:37px;border-radius:10px;background:var(--a);color:#081118;font-size:21px}
    @media(max-width:650px),(max-height:600px){:host{right:14px;bottom:max(12px,env(safe-area-inset-bottom))}#toggle{width:82px}#figure{width:74px;height:93px}#label{font-size:11px;padding:6px 7px;gap:4px}}
  </style>
  <button id="toggle" aria-expanded="false" aria-controls="panel" title="Drag or use arrow keys to move. Click to chat."><span id="figure" aria-hidden="true"><img alt=""></span><span id="label">Ask IJAT</span></button>
  <div id="panel" role="region" aria-label="Ask IJAT" hidden>
    <div class="top"><div><b>Ask IJAT</b><small>Portfolio assistant</small></div><button id="close" aria-label="Close">×</button></div>
    <div role="status" id="answer"></div>
    <div class="choices">
      <a href="#karya" data-action="thumb">View portfolio</a>
      <button id="cv">View resume</button>
      <a href="#what-i-do" data-action="thumb">My services</a>
      <a id="wa" target="_blank" rel="noopener noreferrer" data-action="thumb">WhatsApp IJAT</a>
    </div>
    <form><input aria-label="Ask about IJAT in English or Malay" aria-describedby="notice" placeholder="Ask in English or Malay…" maxlength="300" required autocomplete="off"><button aria-label="Send">↑</button></form>
    <small id="notice"></small>
  </div>`;
  const get = s => root.querySelector(s);
  const paths = ['M3 5h18v14H3z M10 9l5 3-5 3z','M5 3h10l4 4v14H5z M14 3v5h5 M9 12h6 M9 16h5','M3 7h18v13H3z M8 7V4h8v3 M3 12h18 M12 11v3','M4 17a9 9 0 1 1 4 3l-5 1z M8 9h8 M8 13h5'];
  root.querySelectorAll('.choices>*').forEach((el,i)=>el.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>'));
  const toggle=get('#toggle'),panel=get('#panel'),figure=get('#figure'),poster=get('img'),answer=get('#answer');
  const positionKey='ijat-assistant-position';
  const clamp=(v,hi)=>Math.min(Math.max(0,v),Math.max(0,hi));
  let left=false, heightRatio=1, drag=null, suppressClick=false;
  try{
    const saved=JSON.parse(localStorage.getItem(positionKey));
    if(typeof saved?.left==='boolean' && Number.isFinite(saved.heightRatio)){
      left=saved.left; heightRatio=clamp(saved.heightRatio,1);
    }
  }catch{}
  function bounds(){
    const compact=matchMedia('(max-width:650px),(max-height:600px)').matches;
    const x=compact?14:18,y=compact?12:18;
    return {x,y,w:Math.max(0,document.documentElement.clientWidth-host.offsetWidth-2*x),
      h:Math.max(0,innerHeight-host.offsetHeight-2*y)};
  }
  function dock(save=false){
    if(drag)return;
    const {x,y,w,h}=bounds();
    toggle.style.transformOrigin=left?'left center':'right center';
    Object.assign(host.style,{right:'auto',bottom:'auto',left:(x+(left?0:w))+'px',top:Math.round(y+h*heightRatio)+'px'});
    if(save)try{localStorage.setItem(positionKey,JSON.stringify({left,heightRatio}))}catch{}
  }
  let scrollTimer;
  function restoreSize(){
    clearTimeout(scrollTimer);
    toggle.classList.remove('compact');
  }
  window.addEventListener('scroll',()=>{
    if(drag||!panel.hidden)return;
    toggle.classList.add('compact');
    clearTimeout(scrollTimer);
    scrollTimer=setTimeout(restoreSize,450);
  },{passive:true});
  toggle.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||drag)return;
    restoreSize();
    suppressClick=false;
    const rect=host.getBoundingClientRect();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,l:rect.left,t:rect.top,moved:false};
    toggle.setPointerCapture(e.pointerId);
  });
  toggle.addEventListener('pointermove',e=>{
    if(e.pointerId!==drag?.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<7)return;
    drag.moved=true;
    const {x,y,w,h}=bounds();
    host.style.left=(x+clamp(drag.l+dx-x,w))+'px';
    host.style.top=(y+clamp(drag.t+dy-y,h))+'px';
  });
  function finishDrag(e){
    if(e.pointerId!==drag?.id)return;
    suppressClick=drag.moved;
    const save=drag.moved&&e.type==='pointerup';
    if(save){
      const {x,y,w,h}=bounds();
      left=host.offsetLeft-x<w/2;
      if(h)heightRatio=clamp((host.offsetTop-y)/h,1);
    }
    drag=null;
    dock(save);
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])toggle.addEventListener(event,finishDrag);
  toggle.addEventListener('keydown',e=>{
    if(drag||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
    restoreSize();
    e.preventDefault();
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')left=e.key==='ArrowLeft';
    else if(e.key==='Home'||e.key==='End')heightRatio=e.key==='Home'?0:1;
    else heightRatio=clamp(heightRatio+(e.key==='ArrowUp'?-.1:.1),1);
    dock(true);
  });
  new ResizeObserver(()=>dock()).observe(host);
  window.addEventListener('resize',()=>dock());
  dock();
  poster.src=new URL('mascot.webp',base);
  get('#wa').href=document.querySelector('a[href*="wa.me/"]').href;
  const resume=document.querySelector('.resume-link').href;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const clips=new Map();
  let active, state='wave', pending;
  get('#notice').textContent=endpoint?'Cloudflare Workers AI processes your questions. Avoid sharing personal details. AI can make mistakes.':'Quick answers from IJAT’s portfolio.';
  function cancel(){
    pending?.abort();
    pending=null;
    get('form button').disabled=false;
  }
  function play(name) {
    state=name;
    if(document.hidden || document.querySelector('dialog[open]') || motion.matches || navigator.connection?.saveData){
      active?.pause();
      if(active) active.hidden=true;
      poster.hidden=false;
      active=null;
      return;
    }
    if(!clips.has(name)){
      const v=document.createElement('video');
      v.muted=true; v.playsInline=true; v.hidden=true;
      v.loop=name==='idle'||name==='think';
      v.src=new URL(name+'-small.webm',base);
      v.onended=()=>{if(active===v)play('idle')};
      v.onplaying=()=>{
        if(active!==v)return;
        for(const other of clips.values())other.hidden=other!==v;
        poster.hidden=true;
      };
      clips.set(name,v);figure.append(v);
    }
    const next=clips.get(name);
    if(active===next && !next.paused)return;
    active?.pause(); active=next; next.currentTime=0;
    next.play().catch(()=>{
      if(active!==next)return;
      for(const v of clips.values())v.hidden=true;
      poster.hidden=false;
    });
  }
  function say(text,label,url){
    answer.textContent=text;
    if(!url)return;
    const a=document.createElement('a');
    a.href=url;a.textContent=label+' ↗';
    if(url.startsWith('#'))a.dataset.action='thumb';
    else {a.target='_blank';a.rel='noopener noreferrer'}
    answer.append(a);
  }
  function close(name='idle',focus=true){
    cancel();
    toggle.prepend(figure);panel.hidden=true;toggle.hidden=false;
    toggle.setAttribute('aria-expanded','false');
    dock();
    if(focus)toggle.focus({preventScroll:true});
    play(name);
  }
  toggle.onclick=e=>{
    if(suppressClick&&e.detail){suppressClick=false;return}
    restoreSize();
    toggle.hidden=true;panel.hidden=false;get('.top').prepend(figure);
    toggle.setAttribute('aria-expanded','true');
    say('Hi! Want to explore IJAT’s work or view his resume?');
    dock();
    panel.scrollTop=0; get('#close').focus({preventScroll:true});play('wave');
  };
  get('#close').onclick=()=>close();
  get('#cv').onclick=()=>{
    cancel();play('resume');
    say('IJAT edits drama episodes and trailers at Metrowealth International Group.','Download resume (PDF)',resume);
    panel.scrollTop=0;
  };
  root.addEventListener('click',e=>{
    const link=e.target.closest('[data-action]');
    if(link)close(link.dataset.action);
  });
  document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!e.composedPath().includes(host))close('idle',false)});
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close()});
  const replies=[
    [/resume|résumé|\bcv\b/,'Resume IJAT merangkumi pengalaman kerja dan kemahiran produksi.','Download resume (PDF)',resume],
    [/contact|hubung|whatsapp|email|hire|tempah|harga|price|how much|charge|pricing|cost|fee|budget|bajet|quote/,'Bincangkan skop projek, tempoh video dan tarikh siap terus dengan IJAT.','Contact IJAT','#hubungi'],
    [/tool|software|perisian|premiere|after effect|\bai\b/,'IJAT menggunakan Premiere Pro, After Effects dan alat AI dalam proses produksi.','View tools','#tools'],
    [/drama|trailer|kredit|astro|iqiyi|tv3/,'IJAT menyunting episod drama dan trailer mingguan.','View drama credits','#drama-credits'],
    [/servis|service|event|acara|videogra/,'IJAT menawarkan videografi acara, koordinasi audiovisual serta suntingan drama dan trailer.','View services','#what-i-do'],
    [/experience|pengalaman|belajar|pendidikan|diploma|kerja di/,'IJAT berlatar belakang teknologi media dan pernah bekerja dalam bidang multimedia serta kejuruteraan audio.','View experience','#pengalaman'],
    [/portfolio|video|contoh|projek|project|work|karya/,'Lihat pilihan projek video IJAT dan tapis mengikut kategori.','View portfolio','#karya'],
    [/siapa|who|about|ijat|kenal/,'IJAT ialah penyunting video di Metrowealth International Group.','About IJAT','#about']
  ];
  get('input').onfocus=()=>play('think');
  get('input').onblur=()=>{if(state==='think'&&!pending)play('idle')};
  get('form').onsubmit=async e=>{
    e.preventDefault();
    const input=get('input'),q=input.value.trim();
    if(!q||pending)return;
    const task=pending=new AbortController();
    input.value='';input.blur();get('form button').disabled=true;
    const match=replies.find(([pattern])=>pattern.test(q.toLowerCase()));
    say('Searching the portfolio…');play('think');panel.scrollTop=0;
    const timeout=setTimeout(()=>task.abort(),15000);
    try {
      if(!endpoint)throw Error();
      const res=await fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
        headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q}),signal:task.signal});
      if(!res.ok)throw Error();
      const {answer:text}=await res.json();
      if(pending!==task)return;
      if(typeof text!=='string'||!text.trim())throw Error();
      say(text.replace(/\*{1,2}([^*\n]+)\*{1,2}/g, '$1'),match?.[2],match?.[3]);
      play(match?.[3]===resume?'resume':'thumb');
    } catch {
      if(pending!==task)return;
      const prefix=endpoint?'AI is temporarily unavailable. ':'';
      if(match)say(prefix+match[1],match[2],match[3]);
      else say(prefix+'Aku boleh bantu cari projek, servis, pengalaman atau resume.','Contact IJAT','#hubungi');
      play(match?.[3]===resume?'resume':'idle');
    } finally {
      clearTimeout(timeout);
      if(pending===task)cancel();
    }
  };
  const sync=()=>play(state);
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',sync);
  for(const dialog of document.querySelectorAll('dialog'))new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']});
  sync();
})();

