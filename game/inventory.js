"use strict";
const names = {wood:"Wood", berries:"Berries", flint:"Flint", fiber:"Fiber", ember:"Ember", torch:"Torch",
  axe:"Stone axe", bandage:"Bandage", stone:"Warm stone", campfire:"Campfire", hearth:"Hearth",
  wall:"Wooden wall", trap:"Spike trap", roof:"Shelter roof"};
const itemColor = {wood:"#d69b5c",berries:"#fa7b69",flint:"#b4d6d4",fiber:"#efc77c",ember:"#ff8863",
  torch:"#ffc668",axe:"#c6deda",bandage:"#f4dcbc",stone:"#ffb455"};
const countItem = (w,type) => w.bag.find(s=>s?.type===type)?.count || 0;
function stow(w,type,count) {
  let i=w.bag.findIndex(s=>s?.type===type);
  if (i<0) {
    i=Array.from({length:6},(_,j)=>j).find(j=>!w.bag[j]);
    if (i===undefined) return -1;
    w.bag[i]={type,count:0};
  }
  w.bag[i].count+=count;
  return i;
}
function consume(w,type,n=1) {
  const slot=w.bag.findIndex(s=>s?.type===type);
  if (slot<0 || w.bag[slot].count<n) return false;
  w.bag[slot].count-=n;
  if (!w.bag[slot].count) w.bag[slot]=null;
  return true;
}
function award(w,type,n,x,y) {
  const slot=stow(w,type,n);
  if(slot<0) {
    w.drops.push({type,count:n,x,y,wait:1});
    note(w,"Pack full · X drops the selected stack");
  } else {
    w.pulse=.5; w.pulseSlot=slot;
    w.flights.push({type,x,y:y-18,slot,age:0});
    floatText(w,x,y-65,"+"+n+" "+names[type],itemColor[type]);
    sound("pickup");
  }
}
function harvest(w,node) {
  if(!node || node.stock<=0) return false;
  const yieldCount = node.type==="berries" || (node.type==="wood" && countItem(w,"axe")) ||
    (node.type==="ember" && phase(w)==="Night") ? 2 : 1;
  const n=Math.min(node.stock,yieldCount);
  node.stock-=n;
  if (!node.stock) node.rest=78;
  w.score.gathered+=n;
  award(w,node.type,n,node.x,node.y);
  burst(w,node.x,node.y-23,itemColor[node.type],15,1.15);
  w.shake=3; w.hitStop=.048;
  return true;
}
function pickupDrops(w,dt) {
  for (const drop of w.drops) {
    drop.wait-=dt;
    if (drop.wait>0 || distance(drop,w.player)>46) continue;
    if (w.bag.filter(Boolean).length===6 && !countItem(w,drop.type)) continue;
    award(w,drop.type,drop.count,drop.x,drop.y);
    drop.count=0;
  }
  w.drops=w.drops.filter(d=>d.count);
}
function dropSelected(w) {
  const s=w.bag[w.selected];
  if (!s) return;
  w.drops.push({...s,x:w.player.x+Math.cos(w.player.angle)*55,y:w.player.y+Math.sin(w.player.angle)*55,wait:2});
  w.bag[w.selected]=null;
  note(w,"Dropped "+names[s.type]);
}
function useItem(w,type) {
  const p=w.player, fire=hotSource(w,p);
  if (!countItem(w,type)) return note(w,"Gather "+(names[type]||"supplies")+" first");
  if (type==="berries") {
    if (p.hunger>=99.9) return note(w,"Already full");
    consume(w,type); p.hunger=clamp(p.hunger+(fire?32:18),0,100);
    p.cooking=fire?1.7:0;
    floatText(w,p.x,p.y-66,fire?"Roasted berries":"+18 Hunger","#ffda87");
    sound("fire");
  } else if (type==="bandage") {
    if(p.health>=99.9) return note(w,"Already healthy");
    consume(w,type); p.health=Math.min(100,p.health+38);
    floatText(w,p.x,p.y-62,"+38 Health","#ffad94"); sound("pickup");
  } else if (type==="stone" || type==="wood") {
    const target=nearest(w.structures,p,125,s=>s.type==="hearth" || (type==="wood" && s.type==="campfire"));
    if(target) feedFire(w,target,type);
    else note(w,type==="stone"?"Carry a warm stone to a hearth":"Carry wood to a fire");
  } else if(type==="axe" || type==="torch") note(w,names[type]+" equipped while carried");
  else note(w,"Use "+names[type]+" in a recipe");
}
