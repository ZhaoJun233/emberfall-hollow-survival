"use strict";
function axeArt(g,x,y,angle,scale=1) {
  g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);
  logArt(g,-2,14,2,-20,2.5);
  polygon(g,[-10,-21,2,-24,9,-28,14,-21,13,-13,4,-12,-1,-17,-10,-16],"#899e98",ink,1.7);
  polygon(g,[9,-27,14,-21,13,-13,9,-14,10,-21],"#dce4d0");
  for(let i=0;i<3;i++) line(g,[-2,-19+i*2,4,-21+i*2],"#d8ad73",1.4);g.restore();
}
function keeperArt(g,w) {
  const p=w.player, t=w.time, direction=Math.cos(p.angle)>=0?1:-1;
  const stride=Math.sin(p.stride)*Math.min(1,Math.hypot(p.vx,p.vy)/95), bob=Math.abs(stride)*2;
  g.save();g.scale(direction,1);g.translate(0,-bob);
  for(const [x,y] of [[-8,-2+stride*3],[6,1-stride*3]]) {
    polygon(g,[x-4,-19,x+5,-19,x+4,y-4,x+8,y-2,x+8,y+2,x-6,y+2,x-7,y-2],"#493e36",ink,2);
    line(g,[x-5,-9,x+4,-8],"#b89469",2);line(g,[x-4,y+1,x+6,y+1],"#c0a37c",1.4);
  }
  polygon(g,[-16,-41,-7,-45,11,-43,16,-32,12,-16,6,-12,-2,-14,-13,-12,-17,-18],"#46675d",ink,2.2);
  polygon(g,[-13,-37,-9,-35,-10,-18,-16,-15],"#6f9180");
  polygon(g,[-18,-41,-11,-46,-7,-32,-11,-21,-21,-24,-23,-33],"#9b724b",ink,2);
  polygon(g,[-22,-37,-15,-40,-12,-34,-20,-31],"#c5a171","#685238",1.2);
  line(g,[-19,-29,-14,-30],"#e9c586",1.6);
  polygon(g,[-12,-24,10,-25,13,-21,-12,-19],"#654b34",ink,1.3);
  polygon(g,[0,-25,6,-25,6,-19,0,-19],"#e6b86e");
  polygon(g,[-9,-42,-19,-34,-24,-34,-17,-43,-29,-39,-22,-48,-9,-50],"#cc603e",ink,1.8);
  polygon(g,[-14,-44,-7,-48,6,-48,13,-44,10,-38,3,-39,-5,-34],"#e6a15b",ink,1.5);
  polygon(g,[-18,-49,-17,-61,-8,-72,3,-76,9,-80,11,-72,17,-67,20,-57,18,-48,12,-43,-2,-40,-14,-44],"#b45136",ink,2.6);
  polygon(g,[-15,-55,-13,-63,-5,-69,2,-71,8,-75,9,-69,14,-65,3,-61,-2,-54,-5,-47,-12,-46],"#e38b50");
  polygon(g,[-2,-55,3,-63,13,-66,19,-60,20,-50,12,-44,2,-46],"#553f33",ink,1.7);
  polygon(g,[0,-54,6,-59,17,-60,19,-54,16,-48,9,-46,2,-49],"#cf9c6f");
  polygon(g,[1,-55,6,-59,17,-60,18,-57,8,-55,4,-51],"#976a4c");
  line(g,[7,-55,9,-55],"#332f2b",2.8);line(g,[16,-56,18,-56],"#332f2b",2.5);
  polygon(g,[1,-50,9,-47,18,-51,19,-46,9,-40,1,-42,-4,-47],"#537d71",ink,1.3);
  line(g,[0,-46,8,-43,15,-45],"#90aa8e",1.6);
  const reach=p.swing>0?15*Math.sin(Math.PI*clamp(p.swing/.26,0,1)):0;
  polygon(g,[9,-39,15,-39,17+reach,-30,13+reach,-25,8,-29],"#b7784c",ink,1.8);
  if(p.cooking>0) {
    line(g,[13,-27,44,-20],"#6a4934",2.8);
    for(let i=0;i<3;i++) oval(g,32+i*4,-23+i,3.4,3.7,"#c75842");
  } else if(countItem(w,"axe")) axeArt(g,18+reach,-27,p.swing>0?.72:-.18,.89);
  else if(countItem(w,"torch")) {logArt(g,13,-21,23,-53,2.8);fireArt(g,23,-52,.46,t);}
  else line(g,[14,-28,26+reach,-39],"#776146",4);
  oval(g,15+reach,-28,4.5,4.7,"#deb185");
  g.restore();
}
function slashArt(g,p) {
  if(p.swing<=0) return;
  const u=1-p.swing/.26;
  g.save();g.translate(p.x,p.y-26);g.scale(1,.76);g.rotate(p.angle+u*.54);
  const r=70,n=18,arr=[];
  for(let i=0;i<=n;i++) {const a=-1.42+i*2.26/n;arr.push(Math.cos(a)*r,Math.sin(a)*r);}
  for(let i=n;i>=0;i--) {const a=-1.42+i*2.26/n,rr=r-1-10*Math.sin(Math.PI*i/n);arr.push(Math.cos(a)*rr,Math.sin(a)*rr);}
  polygon(g,arr,"#fff5c9e6");
  g.beginPath();g.arc(0,0,r+5,-.86,.78);g.strokeStyle="#ffd17c";g.lineWidth=2;g.stroke();g.restore();
}
function beastArt(g,e,t) {
  const heavy=e.type==="brute", flash=e.flash>0, flip=Math.cos(e.angle)>=0?1:-1;
  const fur=flash?"#fff7cf":heavy?"#505257":"#646665", shadow=flash?"#dbd9b9":"#3c4144";
  const highlight=flash?"#fffdea":"#8f918b", stride=Math.sin(t*7+e.seed)*3;
  g.save();g.scale(flip*(heavy?1.38:.96),heavy?1.38:.96);
  for(const [x,s] of [[-21,1],[-9,-1],[13,-1],[22,1]]) {
    polygon(g,[x-5,-19,x+4,-18,x+3+s*stride,-6,x+7+s*stride,0,x-2+s*stride,0,x-2,-7,x-7,-11],shadow,ink,1.7);
  }
  polygon(g,[-18,-18,-33,-19,-45,-25,-55,-40,-44,-35,-48,-43,-35,-34,-26,-32,-17,-35],fur,ink,2);
  polygon(g,[-44,-36,-29,-28,-21,-30,-26,-25,-36,-27],highlight);
  polygon(g,[-28,-15,-27,-28,-19,-36,-8,-37,1,-43,2,-39,13,-48,12,-41,22,-48,20,-42,26,-41,31,-29,24,-16,11,-13,-2,-17,-13,-12,-21,-12],fur,ink,2.2);
  polygon(g,[-23,-30,-13,-35,-2,-34,8,-41,6,-34,16,-40,9,-28,2,-31,-9,-26,-5,-30,-20,-25],highlight);
  polygon(g,[10,-34,13,-48,20,-43,28,-54,32,-42,38,-38,39,-33,49,-28,46,-22,32,-21,24,-15,22,-20,14,-18,17,-23,9,-23],fur,ink,2);
  polygon(g,[15,-45,19,-41,16,-38],"#ad8d79");
  polygon(g,[28,-49,30,-40,25,-39],"#b99479");
  polygon(g,[20,-30,30,-36,38,-33,34,-29,26,-28],shadow);
  polygon(g,[24,-30,34,-34,31,-29,26,-28],"#f45c47");
  oval(g,30,-31,1.8,1.4,"#ffe092");
  polygon(g,[39,-30,49,-28,47,-24,43,-25],"#303537");
  polygon(g,[34,-22,39,-23,37,-17],"#e4d7b7");
  for(const [x,y] of [[-10,-32],[2,-34],[14,-37]]) line(g,[x-3,y+5,x+3,y,x+2,y+4],"#c06a51",1.4);
  g.restore();
}
function beesArt(g,e,t) {
  const r=randomStream(e.seed),flash=e.flash>0;
  for(let j=0;j<8;j++) {
    const a=r()*TAU+t*.7,d=8+r()*24, x=Math.cos(a)*d,y=-26+Math.sin(a)*d*.59+Math.sin(t*7+j)*3;
    line(g,[x-8,y+3,x-12,y+4],"#58634b",1.3);
    oval(g,x-2,y-4,4.2,2.7,"#eff1d0",-.55); oval(g,x+2,y-5,2.8,4,"#d9e4c6",.35);
    oval(g,x,y,6,3.9,"#3c463a",-.12);oval(g,x-.4,y-.4,4.2,3,flash?"#fff9da":"#f6bd5e");
    line(g,[x-1,y-2.5,x-.4,y+2],"#615638",1.8);
  }
}
function enemyBar(g,e) {
  const heavy=e.type==="brute",w=heavy?51:34,y=e.type==="bees"?-55:heavy?-82:-59;
  polygon(g,[-w/2-2,y-2,w/2+2,y-2,w/2+2,y+4,-w/2-2,y+4],"#343c36");
  g.fillStyle="#d98669";g.fillRect(-w/2,y,w*clamp(e.hp/e.maxHp,0,1),2.4);
}
