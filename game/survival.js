"use strict";
function phase(w) { return w.clock<95?"Day":w.clock<110?"Dusk":"Night"; }
function scheduleRain(w) { w.rainAt=52+w.rand()*58; w.rainUntil=Math.min(148,w.rainAt+15+w.rand()*16); }
function raining(w) { return w.clock>=w.rainAt && w.clock<w.rainUntil; }
function daylight(w) {
  if(w.clock<7) return .38+.62*w.clock/7;
  if(w.clock<88) return 1;
  if(w.clock<116) return 1-(w.clock-88)/28;
  return w.clock>144?(w.clock-144)*.38/6:0;
}
function updateSurvival(w,dt) {
  const p=w.player;
  w.clock+=dt;
  if(w.clock>=150) {
    w.clock-=150; w.day++; scheduleRain(w); sound("dawn");
    note(w,"Dawn · Day "+w.day+" survived the ash");
    for(let i=0;i<44;i++) burst(w,p.x+(w.rand()-.5)*640,p.y-160-w.rand()*160,"#ffe18e",1);
    w.drops.push({x:p.x+23,y:p.y+25,type:"ember",count:w.day,wait:.4});
    w.enemies=w.enemies.filter(e=>e.type==="bees");
  }
  w.structures.forEach(s=>{s.fuel=Math.max(0,s.fuel-dt);s.flare=Math.max(0,s.flare-dt*2);});
  for(const n of w.nodes) if(!n.stock && (n.rest-=dt)<=0) n.stock=n.capacity;
  const warm=hotSource(w,p), wet=raining(w) && !underRoof(w,p) && !warm;
  p.hunger=clamp(p.hunger-dt*.38,0,100);
  p.warmth=clamp(p.warmth+dt*(warm?2.8:phase(w)==="Night" || wet?-1.05:0),0,100);
  p.health=clamp(p.health-dt*((wet?1.1:0)+(p.hunger===0?1.6:0)+(p.warmth===0?1.8:0)),0,100);
  p.safe=Math.max(0,p.safe-dt);
  p.cooking=Math.max(0,p.cooking-dt);
  if(p.health<=0) {
    w.mode="dead"; w.panel=""; w.plan=null; w.floats=[]; w.flights=[];
    for(const s of w.structures) s.fuel=0;
    w.clock=129;
    const home=w.structures.find(s=>s.type==="hearth")||w.structures[0]||p;
    w.camera.x=home.x;w.camera.y=home.y;
    sound("hurt");
  }
}
function advanceEffects(w,dt) {
  w.time+=dt; w.noticeTime-=dt; w.hurt=Math.max(0,w.hurt-dt*1.6);
  w.shake=Math.max(0,w.shake-dt*18); w.pulse=Math.max(0,w.pulse-dt);
  for(const f of w.floats) { f.y-=dt*22;f.life-=dt; }
  for(const f of w.flights) f.age+=dt;
  for(const s of w.sparks) {s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=190*dt;s.life-=dt;}
  w.floats=w.floats.filter(f=>f.life>0);w.sparks=w.sparks.filter(s=>s.life>0);w.flights=w.flights.filter(f=>f.age<.48);
}
