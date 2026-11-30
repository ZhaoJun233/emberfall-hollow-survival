"use strict";
const requestedScene=new URLSearchParams(location.search).get("shot");
let world=sceneNames.includes(requestedScene)?sceneWorld(requestedScene):titleWorld();
let previousFrame;
function tick(w,dt) {
  if(w.mode==="title") {
    w.time+=dt;w.clock=(w.clock+dt*.82)%150;return;
  }
  if(w.mode==="dead") return;
  if(w.hitStop>0) {w.hitStop-=dt;return;}
  updateKeeper(w,dt);updateEnemies(w,dt);updateSurvival(w,dt);pickupDrops(w,dt);advanceEffects(w,dt);
}
function paint() {
  drawWorld(ctx,world);
  if(world.mode==="play") hud(ctx,world);
  else titleScreen(ctx,world);
}
function frame(now) {
  const elapsed=previousFrame===undefined?0:clamp((now-previousFrame)/1000,0,.1);
  previousFrame=now;
  // Subdivide long frames so melee reach, wall collision and contact damage stay stable.
  const steps=Math.max(1,Math.ceil(elapsed*60));
  for(let i=0;i<steps;i++) tick(world,elapsed/steps);
  paint();requestAnimationFrame(frame);
}
bindInput();paint();
if(!world.frozen) requestAnimationFrame(frame);
