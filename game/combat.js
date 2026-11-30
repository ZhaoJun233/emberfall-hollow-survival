"use strict";
function spawnEnemy(w,type,x,y) {
  const hp=type==="brute"?104:type==="bees"?18:38;
  const e={type,x,y,hp,maxHp:hp,angle:0,flash:0,kx:0,ky:0,delay:.6,trapTime:0,seed:Math.floor(w.rand()*9999)};
  w.enemies.push(e);
  return e;
}
function updateSpawns(w,dt) {
  w.spawnIn-=dt;
  if(w.spawnIn>0) return;
  const night=phase(w)==="Night";
  w.spawnIn=night?Math.max(2.2,7-(w.day-1)*.6-(w.clock-110)*.055):20+w.rand()*9;
  if(w.enemies.length>(night?16:2)) return;
  const count=night?Math.min(5,1+Math.floor(w.day/2)+Math.floor((w.clock-110)/20)):1;
  for(let i=0;i<count;i++) {
    const a=w.rand()*TAU;
    const x=clamp(w.player.x+Math.cos(a)*(night?410:365),-LIMIT,LIMIT);
    const y=clamp(w.player.y+Math.sin(a)*(night?350:255),-LIMIT,LIMIT);
    if(!hotSource(w,{x,y}) && distance(w.player,{x,y})>180) spawnEnemy(w,night?(w.rand()<.2+w.day*.025?"brute":"beast"):"bees",x,y);
  }
}
function wound(w,e,n,a,force) {
  e.hp-=n; e.flash=.17; e.kx=Math.cos(a)*force; e.ky=Math.sin(a)*force;
  burst(w,e.x,e.y-20,"#e9ba84",9);
  if(e.hp<=0) {
    w.score.kills++; burst(w,e.x,e.y-22,"#777f83",25,1.4);floatText(w,e.x,e.y-63,"+1 Kill","#ffd398");
    if(e.type!=="bees") w.drops.push({type:"ember",count:e.type==="brute"?2:1,x:e.x,y:e.y,wait:.35});
  }
}
function faceTarget(p,point) {p.angle=Math.atan2(point.y-p.y,point.x-p.x);}
function inSwing(p,target,reach) {
  const d=distance(p,target), a=Math.atan2(target.y-p.y,target.x-p.x)-p.angle;
  return d<reach && (d<26 || Math.cos(a)>.36);
}
function swing(w,aim) {
  const p=w.player;
  if(p.cooldown>0) return;
  faceTarget(p,aim);p.cooldown=.37;p.swing=.26; sound("swing");
  let hit=false;
  const axe=countItem(w,"axe");
  for(const e of w.enemies) if(e.hp>0 && inSwing(p,e,axe?96:74)) {
    wound(w,e,axe?26:13,p.angle,215);hit=true;
  }
  if(hit) {w.hitStop=.064;w.shake=5;sound("hit");return;}
  const node=nearest(w.nodes,aim,Infinity,n=>n.stock>0 && inSwing(p,n,100));
  if(node) {harvest(w,node);return;}
  const fire=nearest(w.structures,aim,58,s=>["campfire","hearth"].includes(s.type) && distance(s,p)<128);
  if(fire) feedFire(w,fire);
}
function updateEnemies(w,dt) {
  const p=w.player;
  updateSpawns(w,dt);
  for(const e of w.enemies) {
    if(e.hp<=0) continue;
    e.delay-=dt;e.trapTime-=dt;e.flash=Math.max(0,e.flash-dt);
    const bee=e.type==="bees", heavy=e.type==="brute";
    let a=Math.atan2(p.y-e.y,p.x-e.x);
    const d=distance(e,p);
    if(bee) a+=Math.sin(w.time*1.9+e.seed)*.70+(d<38?1.4:0);
    e.angle=a;
    const speed=bee?54:heavy?45:79;
    const nx=e.x+(Math.cos(a)*speed+e.kx)*dt, ny=e.y+(Math.sin(a)*speed+e.ky)*dt;
    e.kx*=Math.exp(-9*dt);e.ky*=Math.exp(-9*dt);
    const wall=bee?null:nearest(w.structures,{x:nx,y:ny},46,s=>s.type==="wall" && Math.abs(s.y-ny)<24 && s.hp>0);
    if(wall) {wall.hp-=dt*(heavy?22:12);e.x+=(e.x-wall.x)*dt*.4;}
    else {e.x=nx;e.y=ny;}
    const trap=nearest(w.structures,e,34,s=>s.type==="trap");
    if(trap && !bee && e.trapTime<=0) {wound(w,e,22,a+Math.PI,45);e.trapTime=1.2;}
    if(e.hp>0 && !bee && hotSource(w,e)) {
      e.hp-=dt*5;
      if(e.hp<=0) wound(w,e,0,a,0);
    }
    if(e.hp>0 && d<(heavy?41:34) && e.delay<=0 && p.safe<=0) {
      p.health=Math.max(0,p.health-(heavy?14:bee?4:8)); p.safe=.85; e.delay=1.9;
      e.kx=-Math.cos(a)*125;e.ky=-Math.sin(a)*125;w.hurt=.65;w.shake=5;sound("hurt");
    }
  }
  w.enemies=w.enemies.filter(e=>e.hp>0 && distance(p,e)<1200);
  w.structures=w.structures.filter(s=>s.hp>0);
}
