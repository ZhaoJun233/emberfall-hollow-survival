"use strict";
const sceneNames=["cover","gather","acidrain","night"];
function settledCamp(w) {
  install(w,"hearth",13,-20);
  install(w,"roof",-146,-35);
  install(w,"campfire",-72,11);
  for(const [x,y] of [[-188,-116],[-122,-122],[-56,-124],[11,-125],[78,-124],[145,-115],[-221,-47],[-219,24],[190,-48]]) install(w,"wall",x,y);
  for(const [x,y] of [[-220,95],[-155,108],[109,-177],[212,16],[206,83],[34,142]]) install(w,"trap",x,y);
}
function sceneWorld(name) {
  const w=makeWorld(781913);
  settledCamp(w);w.frozen=true;w.day=2;w.time=18.4;
  const p=w.player,c=w.camera;
  const frame=(x,y,zoom)=>Object.assign(c,{x,y,zoom,targetZoom:zoom});
  [["wood",12],["berries",8],["flint",5],["fiber",9],["ember",3],["axe",1]].forEach(([k,n])=>stow(w,k,n));
  w.selected=5;p.hunger=77;p.warmth=91;p.health=96;
  w.clock=47;w.rainAt=101;w.rainUntil=124;
  if(name==="cover") {
    frame(38,-9,1.12);
    Object.assign(p,{x:84,y:82});
    swing(w,{x:149,y:89});
    spawnEnemy(w,"bees",295,-69);
    advanceEffects(w,.18);p.swing=.14;
  } else if(name==="gather") {
    frame(-308,63,1.5);w.clock=64;
    Object.assign(p,{x:-392,y:116,hunger:66});
    const bush=nearest(w.nodes,p,100,n=>n.type==="berries");
    swing(w,bush);advanceEffects(w,.15);p.swing=.08;w.selected=1;
    spawnEnemy(w,"bees",-203,-14);
  } else if(name==="acidrain") {
    frame(13,1,1.13);w.clock=105;w.rainAt=92;w.rainUntil=119;
    Object.assign(p,{x:-122,y:-8,hunger:38,warmth:64});
    w.selected=1;useItem(w,"berries");advanceEffects(w,.16);
    spawnEnemy(w,"bees",224,-43);
  } else {
    frame(48,0,1.15);w.clock=132;
    Object.assign(p,{x:87,y:68,hunger:63,warmth:84,health:83});
    const ring=[[-310,-76,"beast"],[-268,100,"brute"],[-101,180,"beast"],
      [74,-173,"brute"],[240,-109,"beast"],[301,28,"brute"],[226,164,"beast"],[-381,32,"beast"]];
    for(const [x,y,type] of ring) {
      const e=spawnEnemy(w,type,x,y);e.angle=Math.atan2(p.y-y,p.x-x);
    }
    const target=spawnEnemy(w,"beast",153,64);target.angle=Math.PI;
    swing(w,target);advanceEffects(w,.1);p.swing=.145;
  }
  w.hitStop=0;w.shake=0;return w;
}
function newRun() {
  const w=makeWorld(Math.floor(Math.random()*0xffffffff));
  stow(w,"wood",1);stow(w,"berries",3);stow(w,"flint",1);
  w.camera.x=w.player.x;w.camera.y=w.player.y;
  note(w,"Chop deadwood nearby · build a campfire with B");w.noticeTime=6;
  return w;
}
function titleWorld() {
  const w=sceneWorld("cover");w.frozen=false;w.mode="title";w.clock=76;
  Object.assign(w.camera,{x:-214,y:7,zoom:1.24,targetZoom:1.24});
  w.flights=[];w.floats=[];w.sparks=[];w.player.swing=0;return w;
}
