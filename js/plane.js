/* ====================================================== *
 *  PAPER PLANE FLIGHT — drag, release, swirl, land       *
 *  Loads after content.js + render.js.                   *
 * ====================================================== */
const MSG=window.CONTENT.messages;

const plane=document.getElementById('plane');
const planeRot=document.getElementById('planeRot');
const band=document.getElementById('band');
const howto=document.getElementById('howto');
const flightsEl=document.getElementById('flights');
const clearedEl=document.getElementById('cleared');
const stations=[...document.querySelectorAll('.station')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* coarse pointer (touch) → trim per-frame particle FX */
const lowFX=matchMedia('(pointer:coarse)').matches;

/* cached geometry: measured on load / resize / font-load instead of every
   frame, so the flight loop never forces a synchronous layout (reflow). */
const GEO={trig:[],tops:[],ground:0,W:0};
function measure(){
  GEO.W=document.documentElement.clientWidth;
  GEO.trig=stations.map(s=>{const r=s.getBoundingClientRect();return r.top+scrollY+r.height*0.42;});
  GEO.tops=stations.map(s=>s.getBoundingClientRect().top+scrollY);
  const g=document.getElementById('ground').getBoundingClientRect();
  GEO.ground=g.top+scrollY;
}
let targetCache=[];
function measureTargets(){
  targetCache=[...document.querySelectorAll('.target')].map(t=>{
    const r=t.getBoundingClientRect();
    return{el:t,cx:r.left+scrollX+r.width/2,cy:r.top+scrollY+r.height/2};
  });
}

const continueEl=document.getElementById('continue');
const scoreEl=document.getElementById('score');
let score=0;

let state='idle';            // idle | aiming | flying | paused
let px=0,py=0;               // plane doc coords
let vx=0,vy=0,rot=0;
let curStation=0,flights=0,cleared=0;
let aimStart=null,aimCur=null,aimFromPause=false;
let dots=[],raf=null,tPhase=0;

/* tuned for a slower, floatier glide */
const POWER=0.112, GRAV=0.34, DRAG=0.992, VMAX=22;

/* ---- pad positions in document coords ---- */
function padPos(i){
  const pad=document.querySelector(`[data-pad="${i}"]`);
  const r=pad.getBoundingClientRect();
  return{x:r.left+scrollX+r.width/2,y:r.top+scrollY+6};
}
function triggerY(i){
  const r=stations[i].getBoundingClientRect();
  return r.top+scrollY+r.height*0.42;
}
function setPlane(x,y,deg){
  px=x;py=y;
  plane.style.left=x+'px';plane.style.top=y+'px';
  planeRot.setAttribute('transform',`rotate(${deg} 37 37)`);
}
function parkAt(i){
  const p=padPos(i);
  state='idle';vx=vy=0;
  plane.classList.add('idle');plane.classList.remove('flying','paused','grounded');
  setPlane(p.x,p.y-16,0);
}

/* ---- init ---- */
window.addEventListener('load',()=>{measure();measureTargets();parkAt(0);});
/* web fonts can reflow text after load → re-measure once they're ready */
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{measure();measureTargets();});
window.addEventListener('resize',()=>{measure();measureTargets();if(state==='idle')parkAt(curStation===0?0:curStation===4?4:0);});

/* ---- aiming ---- */
plane.addEventListener('pointerdown',e=>{
  if(state==='grounded'){e.preventDefault();taxiToLaunch();return;}
  if(state!=='idle'&&state!=='paused')return;
  e.preventDefault();
  plane.setPointerCapture(e.pointerId);
  aimFromPause=(state==='paused');
  if(aimFromPause)hidePrompt();
  state='aiming';
  plane.classList.remove('idle');
  aimStart={x:px,y:py};
  howto.classList.add('hide');
});
plane.addEventListener('pointermove',e=>{
  if(state!=='aiming')return;
  aimCur={x:e.clientX+scrollX,y:e.clientY+scrollY};
  drawAim();
});
plane.addEventListener('pointerup',e=>{
  if(state!=='aiming')return;
  clearAim();
  const dx=aimStart.x-(e.clientX+scrollX);
  const dy=aimStart.y-(e.clientY+scrollY);
  const power=Math.hypot(dx,dy);
  if(power<26){ // too-weak throw — return to resting state
    if(aimFromPause){state='paused';plane.classList.add('idle','paused');flashPrompt();}
    else{state='idle';plane.classList.add('idle');spawnNote(px,py-44,MSG.weakThrow);}
    return;
  }
  launch(dx,dy,power);
});

function drawAim(){
  clearAim();
  const dx=aimStart.x-aimCur.x, dy=aimStart.y-aimCur.y;
  /* rubber band */
  const ang=Math.atan2(aimCur.y-aimStart.y,aimCur.x-aimStart.x);
  band.style.display='block';
  band.style.left=aimStart.x+'px';band.style.top=aimStart.y+'px';
  band.style.width=Math.min(Math.hypot(dx,dy),200)+'px';
  band.style.transform=`rotate(${ang}rad)`;
  /* rotate plane opposite the drag */
  const fang=Math.atan2(dy,dx)*180/Math.PI;
  planeRot.setAttribute('transform',`rotate(${fang} 37 37)`);
  /* trajectory preview dots */
  let sx=aimStart.x,sy=aimStart.y;
  let pv=clampSpeed(dx*POWER,dy*POWER);
  let pvx=pv.x,pvy=pv.y;
  const steps=lowFX?18:26;
  for(let i=0;i<steps;i++){
    sx+=pvx;sy+=pvy;pvy+=GRAV;pvx*=DRAG;
    /* skip dots that fall outside the viewport so they can't widen the page */
    if(sx-scrollX<4||sx-scrollX>GEO.W-4)continue;
    if(i%2===0){
      const d=document.createElement('div');
      d.className='aimdot'+(i>14?' faint':'');
      d.style.left=sx+'px';d.style.top=sy+'px';
      document.body.appendChild(d);dots.push(d);
    }
  }
}
function clampSpeed(x,y){
  const sp=Math.hypot(x,y),max=VMAX;
  if(sp>max){x=x/sp*max;y=y/sp*max;}
  return{x,y};
}
function clearAim(){dots.forEach(d=>d.remove());dots=[];band.style.display='none';}

/* ---- launch ---- */
function launch(dx,dy,power){
  /* refresh geometry once per throw — layout is static for the flight, so this
     stays accurate (vh/address-bar/font shifts) without per-frame reflows */
  measure();measureTargets();
  state='flying';
  plane.classList.add('flying');plane.classList.remove('idle','paused','grounded');
  hidePrompt();hideArrow();
  const v=clampSpeed(dx*POWER,dy*POWER);
  vx=v.x;vy=v.y;tPhase=0;
  camY=scrollY;                 // camera starts exactly where the user is — no jump
  flights++;flightsEl.textContent=flights;
  burstAt(px,py);
  if(raf)cancelAnimationFrame(raf);
  lastT=performance.now();
  raf=requestAnimationFrame(step);
}

/* ---- physics loop ---- */
let lastT=0,speedTimer=0,loopTimer=0,camY=0;
function step(now){
  const dt=Math.min((now-lastT)/16.7,2);lastT=now;
  tPhase+=dt*0.11;

  /* gravity + gentle drag (slow, floaty glide) */
  vy+=GRAV*dt;
  vx*=Math.pow(DRAG,dt);

  /* swirl: perpendicular sway while airborne */
  const sway=Math.sin(tPhase*2.4)*1.5;
  const sp=Math.hypot(vx,vy)||1;
  const nx=-vy/sp, ny=vx/sp;             // perpendicular unit
  px+=(vx+nx*sway)*dt;
  py+=(vy+ny*sway)*dt;

  /* soft wall + ceiling bounce */
  const margin=40,W=GEO.W;
  if(px<margin){px=margin;vx=Math.abs(vx)*0.55;}
  if(px>W-margin){px=W-margin;vx=-Math.abs(vx)*0.55;}
  if(py<margin){py=margin;vy=Math.abs(vy)*0.55;}

  rot=Math.atan2(vy,vx)*180/Math.PI;
  setPlane(px,py,rot);

  /* fx — sparser on touch devices to keep DOM churn / paint cost down */
  speedTimer+=dt;
  if(speedTimer>(lowFX?6.5:3.6)){speedTimer=0;spawnSpeed(px,py,rot);}
  loopTimer+=dt;
  if(!lowFX&&Math.abs(sway)>1.35&&loopTimer>28){loopTimer=0;spawnLoop(px,py);}

  /* camera eases toward the plane — no sudden jump */
  const targetScroll=py-innerHeight*0.42;
  camY+=(targetScroll-camY)*Math.min(0.085*dt,1);
  scrollTo({top:camY,behavior:'auto'});

  /* hit targets on any section (hero or final zone) */
  checkTargets();

  /* checkpoint: pause mid-path when reaching the next station */
  const next=Math.min(curStation+1,4);
  if(next<4){
    if(py>=GEO.trig[next]&&vy>0){pauseAt(next);return;}
  }else{
    /* final zone: reveal section as soon as the plane enters, fall to the ground */
    if(py>=GEO.tops[4])unlockStation(4);
    if(py>=GEO.ground-10&&vy>0){groundPlane(GEO.ground);return;}
  }
  /* safety net */
  if(py>document.body.scrollHeight-30){groundPlane(GEO.ground);return;}
  raf=requestAnimationFrame(step);
}

/* ---- pause mid-flight at a checkpoint : drag and release to fly on ---- */
function pauseAt(i){
  cancelAnimationFrame(raf);raf=null;
  state='paused';curStation=i;
  plane.classList.add('idle','paused');plane.classList.remove('flying','grounded');
  unlockStation(i);
  spawnNote(px,py-58,MSG.pauseNotes[Math.floor(Math.random()*MSG.pauseNotes.length)]);
  flashPrompt();
}

/* prompt: brief flash at pause, then only on plane hover */
let promptTimer=null;
function positionPrompt(){continueEl.style.left=px+'px';continueEl.style.top=(py+44)+'px';}
function flashPrompt(){
  positionPrompt();continueEl.style.display='block';
  clearTimeout(promptTimer);
  promptTimer=setTimeout(()=>{if(state==='paused')continueEl.style.display='none';},2200);
}
function hidePrompt(){clearTimeout(promptTimer);continueEl.style.display='none';}
plane.addEventListener('mouseenter',()=>{if(state==='paused'){positionPrompt();continueEl.style.display='block';}});
plane.addEventListener('mouseleave',()=>{if(state==='paused')hidePrompt();});

/* ---- station unlock ---- */
function unlockStation(i){
  const st=stations[i];
  if(st.classList.contains('locked')){
    st.classList.remove('locked');st.classList.add('cleared');
    cleared++;clearedEl.textContent=cleared;
  }
}

/* ---- ground & taxi (final station) ---- */
function groundY(){
  const g=document.getElementById('ground').getBoundingClientRect();
  return g.top+scrollY;
}
function groundPlane(gy){
  cancelAnimationFrame(raf);raf=null;
  curStation=4;
  unlockStation(4);
  state='grounded';
  plane.classList.remove('flying','idle','paused');
  plane.classList.add('grounded');
  const lean=(vx>=0?9:-9);
  setPlane(px,gy-9,lean);
  burstAt(px,gy,true);
  spawnNote(px,gy-52,MSG.landed);
  showArrow();
}
const arrowEl=document.getElementById('planeArrow');
function showArrow(){
  arrowEl.style.left=px+'px';
  arrowEl.style.top=(py-92)+'px';
  arrowEl.style.display='block';
}
function hideArrow(){arrowEl.style.display='none';}
let taxiRaf=null;
function taxiToLaunch(){
  hideArrow();
  const from={x:px,y:py,r:(vx>=0?9:-9)};
  const p=padPos(4);
  const to={x:p.x,y:p.y-16};
  const t0=performance.now(),dur=650;
  state='taxi';
  cancelAnimationFrame(taxiRaf);
  (function tw(now){
    const k=Math.min((now-t0)/dur,1);
    const e=1-Math.pow(1-k,3); // ease-out
    setPlane(from.x+(to.x-from.x)*e,from.y+(to.y-from.y)*e,from.r*(1-e));
    if(k<1){taxiRaf=requestAnimationFrame(tw);}
    else{
      state='idle';plane.classList.add('idle');plane.classList.remove('grounded');
      spawnNote(to.x,to.y-50,MSG.taxiDone);
    }
  })(t0);
}

/* ---- targets ---- */
const targetSVG='<svg viewBox="0 0 62 70"><circle class="ring-o" cx="31" cy="31" r="27"/><circle class="ring-m" cx="31" cy="31" r="17"/><circle class="ring-i" cx="31" cy="31" r="7"/><path class="cross" d="M31 0 V12 M31 50 V62 M0 31 H10 M52 31 H62"/></svg>';
const zone=document.getElementById('targetZone');
function spawnZoneTargets(){
  zone.innerHTML='';
  /* restore any downed hero targets too */
  document.querySelectorAll('#st0 .target.hit').forEach(t=>t.classList.remove('hit'));
  const ct=10;
  /* avoid the center band (20%-80% horizontal) where text sits */
  for(let i=0;i<ct;i++){
    const side=Math.random()<.5;
    const xPct=side?2+Math.random()*16:82+Math.random()*14;  /* left 2-18% or right 82-96% */
    const yPct=6+Math.random()*78;
    const t=document.createElement('div');
    t.className='target';
    const n=String(i+1).padStart(2,'0');
    t.innerHTML=targetSVG+'<div class="tlabel">TGT-'+n+'</div>';
    t.style.left=xPct+'%';t.style.top=yPct+'%';
    t.style.transform=`rotate(${Math.random()*14-7}deg)`;
    zone.appendChild(t);
  }
  measureTargets();   // cache the new targets' positions for the flight loop
}
spawnZoneTargets();

function checkTargets(){
  /* iterate cached doc-space centers — no getBoundingClientRect per frame */
  for(const o of targetCache){
    if(o.el.classList.contains('hit'))continue;
    if(Math.hypot(px-o.cx,py-o.cy)<36){
      o.el.classList.add('hit');
      score+=10;scoreEl.textContent=score;
      burstAt(o.cx,o.cy);
      spawnPlus(o.cx,o.cy-34);
      /* respawn only once every target — hero and zone — is down */
      if(!document.querySelector('.target:not(.hit)')){
        setTimeout(()=>spawnNote(o.cx-80,o.cy,MSG.allTargetsDown),200);
        setTimeout(spawnZoneTargets,3200);
      }
    }
  }
}
function spawnPlus(x,y){
  const n=document.createElement('div');
  n.className='note plus';n.textContent='+10';
  n.style.left=x+'px';n.style.top=y+'px';
  n.style.transform='translateX(-50%)';
  document.body.appendChild(n);
  setTimeout(()=>n.remove(),1300);
}

/* ---- fx spawners ---- */
function burstAt(x,y,small){
  const n=small?6:10;
  for(let i=0;i<n;i++){
    const b=document.createElement('div');
    b.className='burst';
    b.style.left=x+'px';b.style.top=y+'px';
    b.style.width=(10+Math.random()*16)+'px';
    b.style.setProperty('--a',(i/n*360+Math.random()*16)+'deg');
    document.body.appendChild(b);
    setTimeout(()=>b.remove(),520);
  }
}
function spawnSpeed(x,y,deg){
  const s=document.createElement('div');
  s.className='speed';
  const len=22+Math.random()*30;
  s.style.width=len+'px';
  s.style.left=(x-len-20)+'px';
  s.style.top=(y+(Math.random()*26-13))+'px';
  document.body.appendChild(s);
  setTimeout(()=>s.remove(),560);
}
function spawnLoop(x,y){
  const l=document.createElement('div');
  l.className='looptrail';
  const r=8+Math.random()*8;
  l.innerHTML=`<svg width="${r*2+4}" height="${r*2+4}"><circle cx="${r+2}" cy="${r+2}" r="${r}"/></svg>`;
  l.style.left=(x-r-26)+'px';l.style.top=(y-r)+'px';
  document.body.appendChild(l);
  setTimeout(()=>l.remove(),1000);
}
function spawnNote(x,y,text){
  const n=document.createElement('div');
  n.className='note';n.textContent=text;
  n.style.left=x+'px';n.style.top=y+'px';
  n.style.transform='translateX(-50%)';
  document.body.appendChild(n);
  setTimeout(()=>n.remove(),1300);
}

/* ---- go to base : return to launch point 01 ---- */
document.getElementById('gotobase').addEventListener('click',e=>{
  e.stopPropagation();
  if(raf){cancelAnimationFrame(raf);raf=null;}
  if(taxiRaf)cancelAnimationFrame(taxiRaf);
  hidePrompt();hideArrow();
  curStation=0;
  parkAt(0);
  scrollTo({top:Math.max(padPos(0).y-innerHeight*0.62,0),behavior:'smooth'});
});

/* ---- skip / accessibility ---- */
document.getElementById('skipBtn').addEventListener('click',e=>{
  e.stopPropagation();
  stations.forEach(st=>{st.classList.remove('locked');st.classList.add('cleared');});
  cleared=4;clearedEl.textContent=cleared;
  howto.classList.add('hide');
  hidePrompt();hideArrow();
  if(raf){cancelAnimationFrame(raf);raf=null;}
  if(taxiRaf)cancelAnimationFrame(taxiRaf);
  if(state==='flying'||state==='paused'||state==='taxi'){state='idle';plane.classList.add('idle');plane.classList.remove('flying','paused','grounded');}
});
if(reduced){document.getElementById('skipBtn').click();}
