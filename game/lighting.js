"use strict";
const shadeSheet=document.createElement("canvas");
shadeSheet.width=1280;shadeSheet.height=720;
function shadow(g,o,rx) {
  oval(g,o.x+rx*.25,o.y+1,rx,rx*.31,"#324e4136",-.14);
  oval(g,o.x,o.y+1,rx*.64,rx*.64*.31,"#31443927");
}
function wetPools(g,w) {
  for(const p of w.pools) if(visible(w,p,220)) {
    const r=randomStream(p.seed);
    patchShape(g,p.x,p.y,p.rx*.94,p.ry*.94,p.seed,"#9ab247ce",34);
    for(let i=0;i<40;i++) {
      const a=r()*TAU,d=Math.sqrt(r())*.84,x=p.x+Math.cos(a)*p.rx*d,y=p.y+Math.sin(a)*p.ry*d;
      const u=(w.time*.7+r())%1,rad=3+u*9;
      g.beginPath();g.ellipse(x,y,rad,rad*.34,0,0,TAU);
      g.lineWidth=1.5;g.strokeStyle="#e6f4ac";g.stroke();
      if(i%2===0) {
        const radius=3.5+u*3,top=y-3-u*10;
        oval(g,x,top,radius,radius*1.06,"#718647");
        oval(g,x,top-1,radius-.9,radius-.6,"#ddf28c");
        oval(g,x-radius*.32,top-radius*.44,radius*.34,radius*.23,"#fcffd8");
      }
    }
  }
}
function lightWorld(g,w,lights) {
  const dark=1-daylight(w),wet=raining(w),dusk=phase(w)==="Dusk";
  const z=w.camera.zoom;
  if(dark>.005 || wet) {
    const s=shadeSheet.getContext("2d");
    s.clearRect(0,0,1280,720);
    s.fillStyle=dusk?"rgba(71,49,83,"+(.22+dark*.44)+")":"rgba(17,25,67,"+(dark*.87)+")";
    s.fillRect(0,0,1280,720);
    if(wet) {s.fillStyle="#48594e33";s.fillRect(0,0,1280,720);}
    s.globalCompositeOperation="destination-out";
    for(const fire of lights) {
      const p=toScreen(w,fire.x,fire.y-29),radius=heatRadius(fire)*z;
      halo(s,p.x,p.y,radius*1.52,radius*1.16,[[0,"#000"],[.39,"#000f"],[.62,"#000c"],[1,"#0000"]]);
    }
    if(w.mode!=="dead") {
      const p=toScreen(w,w.player.x,w.player.y-32),r=(countItem(w,"torch")?175:71)*z;
      halo(s,p.x,p.y,r,r,[[0,"#0009"],[1,"#0000"]]);
    }
    s.globalCompositeOperation="source-over";g.drawImage(shadeSheet,0,0);
  }
  for(const fire of lights) {
    const p=toScreen(w,fire.x,fire.y-22),radius=heatRadius(fire)*z*(1+Math.sin(w.time*4)*.012);
    g.save();g.globalAlpha=.18+dark*.82;
    halo(g,p.x,p.y,radius*1.48,radius*1.03,[[0,"#ffb35840"],[.42,"#ffc07855"],[.7,"#ff9d6633"],[1,"#ffac4000"]]);
    g.restore();
  }
  if(dark>.25) {
    for(const n of w.nodes) if(n.type==="ember" && n.stock && visible(w,n)) {
      const p=toScreen(w,n.x,n.y-20);
      halo(g,p.x,p.y,32*z,28*z,[[0,"#ffc27c68"],[1,"#fa965100"]]);
      star(g,p.x-4*z,p.y-5*z,3*z,"#ffdda5");
    }
    for(const e of w.enemies) if(e.hp>0 && e.type!=="bees" && visible(w,e)) {
      const size=(e.type==="brute"?1.38:.96),sign=Math.cos(e.angle)>=0?1:-1;
      const p=toScreen(w,e.x+30*size*sign,e.y-31*size);
      halo(g,p.x,p.y,11*z,8*z,[[0,"#ff573598"],[1,"#ff4d3200"]]);
      line(g,[p.x-4*z*sign,p.y+1.5*z,p.x+3*z*sign,p.y-1.6*z],"#ff7560",2*z);
    }
  }
}
function air(g,w) {
  const wet=raining(w),t=w.time,r=randomStream(w.seed);
  for(let i=0;i<(wet?240:52);i++) {
    const u=r(),v=r(), k=.5+r()*.7;
    if(wet) {
      const x=(u*1630+180-(t*155*k)%1630+1630)%1630-130, y=(v*810+t*435*k)%810-60;
      line(g,[x,y,x-15*k,y+42*k],i%4?"#e0f3bba6":"#f3ffd9ed",2.1*k);
      if(i%9===0) {const h=(t+u)%1;line(g,[x-8*h,y+13,x-3,y+15,x+6*h,y+13],"#d7e9a3",1.3);}
    } else {
      const x=(u*1360+t*9*k)%1360-40,y=(v*800-t*8*k%800+800)%800-40;
      oval(g,x,y,1.6*k,.9*k,phase(w)==="Night"?"#d9c29894":"#faf1bfa3",-.6);
    }
  }
}
function drawWorld(g,w) {
  const cam=w.camera,t=w.time;
  g.setTransform(1,0,0,1,0,0);g.lineJoin="round";g.lineCap="round";
  g.fillStyle="#5c7867";g.fillRect(0,0,1280,720);
  g.save();
  const shake=reducedMotion || w.frozen?0:w.shake;
  g.translate(640+Math.sin(t*98)*shake,360+Math.cos(t*113)*shake*.6);
  g.scale(cam.zoom,cam.zoom);g.translate(-cam.x,-cam.y);
  g.drawImage(terrain(w),-1550,-1550);
  if(raining(w)) wetPools(g,w);
  const visibleStructures=w.structures.filter(s=>visible(w,s));
  const lights=visibleStructures.filter(s=>s.fuel>0);
  for(const s of lights) {
    const radius=heatRadius(s);
    halo(g,s.x,s.y,radius,radius*.72,[[0,"#ffb86968"],[.75,"#ffc47a25"],[1,"#ffcd7800"]]);
  }
  const entities=[];
  for(const n of [...w.trees,...w.nodes]) if(visible(w,n)) {
    shadow(g,n,(n.type==="pine"?45:n.stock===0?11:26)*n.size);entities.push(n);
  }
  for(const s of visibleStructures) {shadow(g,s,footprint[s.type]*1.06);entities.push(s);}
  for(const e of w.enemies) if(e.hp>0 && visible(w,e)) {shadow(g,e,e.type==="brute"?44:27);entities.push(e);}
  if(w.mode!=="dead") {shadow(g,w.player,22);entities.push(w.player);}
  for(const d of w.drops) if(visible(w,d)) {
    shadow(g,d,10);drawItem(g,d.type,d.x,d.y-9-Math.sin(t*3)*2,.55);
  }
  entities.sort((a,b)=>a.y-b.y);
  for(const o of entities) {
    if(o===w.player) {local(g,o.x,o.y,1,()=>keeperArt(g,w));continue;}
    if(o.stock!==undefined || o.type==="pine") {drawPlant(g,o);continue;}
    local(g,o.x,o.y,1,()=>{
      if(o.maxHp!==undefined && o.angle!==undefined) {
        if(o.type==="bees") beesArt(g,o,t); else beastArt(g,o,t);
        enemyBar(g,o);
      } else structureArt(g,o,t);
    });
  }
  if(w.plan) {
    const a=w.aim, color=placeReason(w,w.plan,a)?"#ec8069":"#d9f1aa";
    g.save();g.globalAlpha=.62;local(g,a.x,a.y,1,()=>structureArt(g,{type:w.plan,seed:1,fuel:1,flare:0},t));g.restore();
    g.beginPath();g.ellipse(a.x,a.y,footprint[w.plan],footprint[w.plan]*.52,0,0,TAU);g.strokeStyle=color;g.lineWidth=3;g.stroke();
  }
  g.restore();
  lightWorld(g,w,lights);
  g.save();g.translate(640,360);g.scale(cam.zoom,cam.zoom);g.translate(-cam.x,-cam.y);
  slashArt(g,w.player);
  for(const s of w.sparks) polygon(g,[s.x-s.size,s.y,s.x+2,s.y-s.size,s.x+s.size,s.y+1,s.x-1,s.y+2],s.color);
  g.restore();air(g,w);
  const vignette=g.createRadialGradient(640,325,205,640,350,790);
  vignette.addColorStop(0,"#18363300");vignette.addColorStop(.67,"#18363309");vignette.addColorStop(1,"#182f3543");
  g.fillStyle=vignette;g.fillRect(0,0,1280,720);
  if(w.hurt>0) {
    g.save();g.globalAlpha=w.hurt;
    const v=g.createRadialGradient(640,360,230,640,360,730);
    v.addColorStop(0,"#ab403500");v.addColorStop(1,"#b63a31");g.fillStyle=v;g.fillRect(0,0,1280,720);g.restore();
  }
  for(const f of w.floats) {
    const p=toScreen(w,f.x,f.y);
    g.save();g.globalAlpha=clamp(f.life*4,0,1);
    label(g,f.message,p.x,p.y,24,f.color,"center","sans",800,"#384238");g.restore();
  }
}
