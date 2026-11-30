"use strict";
const keys=new Set(),pointer={x:690,y:370,down:false,inside:false};
function movePointer(event) {
  const rect=canvas.getBoundingClientRect();
  pointer.x=(event.clientX-rect.left)*1280/rect.width;pointer.y=(event.clientY-rect.top)*720/rect.height;
  pointer.inside=true;
}
function togglePanel(w,page) {w.panel=w.panel===page?"":page;w.plan=null;pointer.down=false;}
function inBox(x,y,left,top,width,height) {return x>=left && x<=left+width && y>=top && y<=top+height;}
function clickHud(w,x,y) {
  if(inBox(x,y,1026,639,234,54)) {togglePanel(w,x<1144?"craft":"build");return true;}
  if(inBox(x,y,20,639,230,54)) {
    const type=x<120?w.bag[w.selected]?.type:"berries";if(type) useItem(w,type);
    return true;
  }
  if(inBox(x,y,slotX(0)-8,slotY-5,538,79)) {
    const slot=clamp(Math.floor((x-slotX(0))/89),0,5);
    w.selected=slot;return true;
  }
  if(w.panel) {
    const list=catalog[w.panel];
    if(inBox(x,y,897,130,363,78+list.length*77)) {
      if(y<182 && x>1207) w.panel="";
      else if(y>=187) {
        const type=list[Math.floor((y-187)/77)];
        if(type) chooseRecipe(w,type);
      }
    } else w.panel="";
    return true;
  }
  return inBox(x,y,20,18,303,167) || inBox(x,y,993,18,267,84);
}
function startRun() {
  keys.clear();pointer.down=false;world=newRun();wakeAudio();
}
function bindInput() {
  canvas.addEventListener("pointermove",movePointer);
  canvas.addEventListener("pointerleave",()=>{pointer.inside=false;pointer.down=false;});
  canvas.addEventListener("contextmenu",event=>event.preventDefault());
  canvas.addEventListener("pointerdown",event=>{
    if(world.frozen) return;
    movePointer(event);canvas.focus({preventScroll:true});wakeAudio();
    if(world.mode!=="play") {
      if(inBox(pointer.x,pointer.y,78,482,255,56)) startRun();return;
    }
    if(event.button===2) {world.plan=null;world.panel="";return;}
    if(event.button!==0 || clickHud(world,pointer.x,pointer.y)) return;
    const aim=toWorld(world,pointer.x,pointer.y);
    world.aim=aim;
    if(world.plan) {placeStructure(world,aim);return;}
    pointer.down=true;swing(world,aim);
  });
  window.addEventListener("pointerup",()=>{pointer.down=false;});
  window.addEventListener("blur",()=>{pointer.down=false;keys.clear();});
  canvas.addEventListener("wheel",event=>{
    if(world.frozen || world.mode!=="play") return;
    event.preventDefault();
    world.camera.targetZoom=clamp(world.camera.targetZoom-Math.sign(event.deltaY)*.12,.85,1.58);
  },{passive:false});
  window.addEventListener("keydown",event=>{
    if(world.frozen) return;
    const k=event.key.toLowerCase();
    if(k.startsWith("arrow") || k===" ") event.preventDefault();
    keys.add(k);
    if(event.repeat) return;
    if(world.mode!=="play") {if(k==="enter" || k===" ") startRun();return;}
    wakeAudio();
    if(k==="c" || k==="b") togglePanel(world,k==="c"?"craft":"build");
    if(k==="escape") {world.panel="";world.plan=null;}
    if(k>="1" && k<="6" && k.length===1) world.selected=Number(k)-1;
    if(k==="x") dropSelected(world);
    if(k==="e" && world.bag[world.selected]) useItem(world,world.bag[world.selected].type);
    if(k==="f") useItem(world,"berries");
    if(k==="m") {muted=!muted;if(!muted)wakeAudio();note(world,muted?"Sound off":"Sound on");}
  });
  window.addEventListener("keyup",event=>keys.delete(event.key.toLowerCase()));
}
function blocked(w,x,y) {
  return w.structures.some(s=>s.type==="wall" && Math.abs(s.x-x)<40 && Math.abs(s.y-y)<14 ||
    s.type==="hearth" && ((s.x-x)/42)**2+((s.y-y)/19)**2<1);
}
function updateKeeper(w,dt) {
  const p=w.player,c=w.camera;
  p.swing=Math.max(0,p.swing-dt);p.cooldown=Math.max(0,p.cooldown-dt);
  const dx=Number(keys.has("d")||keys.has("arrowright"))-Number(keys.has("a")||keys.has("arrowleft"));
  const dy=Number(keys.has("s")||keys.has("arrowdown"))-Number(keys.has("w")||keys.has("arrowup"));
  const vel=(inWater(w,p.x,p.y)?109:183)/(Math.hypot(dx,dy)||1);
  const ease=1-Math.exp(-dt*14);
  p.vx+=(dx*vel-p.vx)*ease;p.vy+=(dy*vel-p.vy)*ease;
  const x=clamp(p.x+p.vx*dt,-LIMIT,LIMIT),y=clamp(p.y+p.vy*dt,-LIMIT,LIMIT);
  if(!blocked(w,x,p.y)) p.x=x;
  if(!blocked(w,p.x,y)) p.y=y;
  const speed=Math.hypot(p.vx,p.vy);p.stride+=speed*dt*.065;
  w.dustIn-=dt;
  if(speed>33 && w.dustIn<=0) {burst(w,p.x,p.y,"#d7c699",2,.26);w.dustIn=.17;}
  const tx=pointer.inside && !reducedMotion?(pointer.x-640)*.13:0,ty=pointer.inside && !reducedMotion?(pointer.y-360)*.13:0;
  const follow=1-Math.exp(-dt*4.7);
  c.zoom+=(c.targetZoom-c.zoom)*follow;
  c.x+=(clamp(p.x+tx+p.vx*.12,-1500+640/c.zoom,1500-640/c.zoom)-c.x)*follow;
  c.y+=(clamp(p.y+ty+p.vy*.12,-1500+360/c.zoom,1500-360/c.zoom)-c.y)*follow;
  w.aim=toWorld(w,pointer.x,pointer.y);
  if(pointer.inside && !w.panel) faceTarget(p,w.aim);
  else if(speed>15) p.angle=Math.atan2(p.vy,p.vx);
  if(pointer.down && !w.plan && !w.panel) swing(w,w.aim);
  w.hover=pointer.inside?nearest(w.nodes,w.aim,46,n=>n.stock && distance(n,p)<100) ||
    nearest(w.structures,w.aim,45,s=>["hearth","campfire"].includes(s.type) && distance(s,p)<120):null;
}
