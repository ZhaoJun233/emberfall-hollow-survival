"use strict";
const ui={cream:"#fff1cf",muted:"#d1c7a7",gold:"#f4b970",dark:"#2b332e"};
const slotX=i=>377+i*89;
const slotY=624;
function woodPanel(g,x,y,w,h,light=false) {
  const pts=[x+9,y,x+w-8,y,x+w,y+8,x+w,y+h-7,x+w-8,y+h,x+7,y+h,x,y+h-7,x,y+8];
  g.save();g.translate(0,3);polygon(g,pts,"#24352d58");g.restore();
  polygon(g,pts,light?"#62543e":"#373d33","#27322c",2.5);
  const grad=g.createLinearGradient(x,y,x,y+h);
  grad.addColorStop(0,light?"#7e694411":"#69604455");grad.addColorStop(1,"#1b252357");
  polygon(g,pts,grad);
  g.save();g.clip();
  const r=randomStream(391+w*9+h);
  for(let i=0;i<h*.15;i++) {
    const yy=y+r()*h, xx=x+r()*w, l=7+r()*w*.44;
    line(g,[xx,yy,xx+l*.38,yy-.8,xx+l*.65,yy+.55,xx+l,yy-.7],"#dac48a0e",1);
  }
  g.restore();
  line(g,[x+3,y+9,x+10,y+3,x+w-10,y+3,x+w-4,y+8],"#c6b38375",1);
  line(g,[x+7,y+h-5,x+w-8,y+h-5],"#a4966a47",1);
}
function pin(g,x,y) {oval(g,x,y+1,1.9,2,"#202921");oval(g,x-.4,y-.4,1.55,1.5,"#b3a07b");}
function drawItem(g,type,x,y,s=1) {
  local(g,x,y,s,()=>{
    switch(type) {
      case "wood":
        logArt(g,-11,4,7,-9,5.4);logArt(g,-9,9,12,-6,5.1);logArt(g,-15,1,4,-13,4);break;
      case "berries":
        polygon(g,[-5,-5,-13,-12,-7,-14,-1,-10,2,-18,7,-16,5,-9,13,-10,10,-5,1,-3],"#a1b784","#495141",1.3);
        for(const [a,b] of [[-7,1],[6,-2],[0,8]]) {oval(g,a,b,7,7,"#713f39");oval(g,a,b-1,6,6,"#d96754");oval(g,a-2,b-3,2,1.8,"#ffbd88");}break;
      case "flint": stoneArt(g,-1,8,.8);break;
      case "fiber":
        for(let i=0;i<5;i++) {
          const xx=-10+i*5;
          line(g,[-5+i,14,xx,-11+(i%2)*3],"#d7b375",1.8);
          for(let j=0;j<4;j++) oval(g,xx-j*.45,-14+j*3.1+(i%2)*3,2.1,3.9,j%2?"#c79757":"#edcf87",j%2?.5:-.5);
        }
        line(g,[-8,5,4,3],"#805e39",2.2);break;
      case "ember": stoneArt(g,1,14,.76,true);local(g,-6,13,.43,()=>{g.rotate(-.38);stoneArt(g,0,0,1,true);});break;
      case "axe": axeArt(g,-2,3,.69,.86);break;
      case "torch": logArt(g,-6,15,4,-6,3);flameGlyph(g,5,-9,.76,"#ffae5c");flameGlyph(g,5,-7,.39,"#fff1a2");break;
      case "bandage":
        polygon(g,[-14,-6,7,-13,15,1,12,9,-8,15,-15,4],"#d4bf92",ink,1.6);
        for(let j=0;j<3;j++)line(g,[-10+j*5,-4-j, -4+j*5,10-j],"#f4e5b8",3);break;
      case "stone": stoneArt(g,0,9,.78);flameGlyph(g,0,0,.46,"#ffb367");break;
      default: {
        const scale={roof:.24,hearth:.26,wall:.45,trap:.68,campfire:.55}[type];
        if(scale) local(g,0,type==="hearth" || type==="roof"?15:8,scale,()=>structureArt(g,{type,fuel:2,flare:0,seed:6},1.9));
      }
    }
  });
}
function vitalIcon(g,type,x,y,s=1) {
  local(g,x,y,s,()=>{
    if(type==="Health") polygon(g,[-1,7,-9,-1,-9,-5,-6,-8,-2,-8,0,-5,3,-8,7,-8,10,-5,10,-1,1,8],"#ea876e");
    else if(type==="Hunger") {
      line(g,[-7,8,6,-8],"#e4bd74",1.8);
      for(let i=0;i<3;i++){oval(g,-5+i*3,2-i*3,2,4,"#e7bb70",-.45);oval(g,-1+i*3,5-i*3,3.5,1.7,"#e7bb70",-.4);}
    } else {
      line(g,[-4,4,0,0,-2,-4,1,-9,3,-6],"#85c5cb",2.8);line(g,[2,8,7,3,5,-1,7,-5],"#85c5cb",2.3);
    }
  });
}
function dial(g,w,x,y) {
  const night=phase(w)==="Night",t=night?(w.clock-110)/40:w.clock/110;
  g.beginPath();g.arc(x,y,20,Math.PI,TAU);g.strokeStyle="#b5aa84";g.lineWidth=1.4;g.stroke();
  line(g,[x-23,y+2,x+23,y+2],"#b5aa84",1);
  for(let i=0;i<7;i++){
    const a=Math.PI+i*Math.PI/6;
    line(g,[x+Math.cos(a)*23,y+Math.sin(a)*23,x+Math.cos(a)*26,y+Math.sin(a)*26],"#aaa483",1);
  }
  const a=Math.PI+t*Math.PI,px=x+Math.cos(a)*20,py=y+Math.sin(a)*20;
  oval(g,px,py,5.8,5.8,night?"#d1e7db":"#f6c477");
  if(night) oval(g,px+2.6,py-2,4.5,4.5,"#424637");
}
function vitals(g,w) {
  woodPanel(g,20,18,303,167);
  dial(g,w,59,60);
  label(g,"Emberfall Hollow",94,45,25,ui.cream,"left","serif",700);
  line(g,[33,71,310,71],"#a9986e66",1);
  const rows=[["Health",w.player.health,"#de806b"],["Hunger",w.player.hunger,"#dfb469"],["Warmth",w.player.warmth,"#84bbc3"]];
  rows.forEach(([name,value,color],i)=>{
    const y=91+i*35;
    vitalIcon(g,name,45,y);label(g,name,64,y,18);
    g.fillStyle="#212e2a";g.fillRect(145,y-5,111,10);
    g.fillStyle=color;g.fillRect(146,y-4,109*value/100,8);
    for(const dx of [27,54,81]) {g.fillStyle="#37413488";g.fillRect(146+dx,y-4,1,8);}
    label(g,String(Math.ceil(value)),300,y,18,ui.cream,"right");
    if(name==="Warmth" && value<100 && hotSource(w,w.player)) line(g,[306,y+3,309,y-2,312,y+3],"#a6cda3",1.6);
  });
}
function weatherIcon(g,wet,night,x,y) {
  local(g,x,y,1,()=>{
    if(wet) {
      polygon(g,[-20,0,-17,-6,-11,-7,-8,-13,-1,-15,6,-13,11,-7,17,-7,22,-2,19,2,-18,2],"#c5d39b","#82916e",1.5);
      for(let j=0;j<3;j++) polygon(g,[-13+j*11,16,-10+j*11,7,-7+j*11,5,-8+j*11,12],"#e6cf82");
    } else if(night) {
      polygon(g,[-1,-16,-7,-10,-8,-1,-4,8,3,13,11,13,5,17,-4,16,-12,10,-16,3,-15,-5,-10,-12],"#dbe6cd");
      star(g,12,-8,6,"#eacf90");star(g,19,0,2.8,"#efdfa9");
    } else {
      oval(g,-1,0,9,9,"#efc16e");
      for(let i=0;i<8;i++){const a=i*TAU/8;line(g,[Math.cos(a)*13-1,Math.sin(a)*13,Math.cos(a)*18-1,Math.sin(a)*18],"#eac17d",2);}
    }
  });
}
function weatherPanel(g,w) {
  const wet=raining(w),night=phase(w)==="Night",forecast=!wet && w.rainAt-w.clock>=0 && w.rainAt-w.clock<18;
  woodPanel(g,993,18,267,84);
  weatherIcon(g,wet||forecast,night,1030,59);
  line(g,[1060,30,1060,89],"#beb08155",1);
  label(g,"Day "+w.day+" · "+phase(w),1074,44,25,ui.cream,"left","serif");
  label(g,wet?"Acid rain":forecast?"Rain approaching":night?"Ash beast horde":phase(w)==="Dusk"?"Last light":"Clear skies",1074,76,17,wet||forecast?ui.gold:ui.muted);
}
function backpack(g,w) {
  woodPanel(g,slotX(0)-8,slotY-5,538,79);
  for(let i=0;i<6;i++) {
    const x=slotX(i),s=w.bag[i],sel=i===w.selected, flash=w.pulse>0 && w.pulseSlot===i;
    const pts=[x+4,slotY,x+79,slotY,x+83,slotY+4,x+83,slotY+61,x+79,slotY+65,x+4,slotY+65,x,slotY+61,x,slotY+4];
    polygon(g,pts,sel||flash?"#6b5d42":"#3f4538",sel||flash?"#f4b86d":"#8e896b",sel||flash?2.2:1);
    label(g,String(i+1),x+8,slotY+12,13,sel?ui.gold:ui.muted);
    if(s) {
      drawItem(g,s.type,x+42,slotY+23,(flash&&!reducedMotion?1.23:1.08));
      label(g,String(s.count),x+75,slotY+19,17,ui.cream,"right","sans",800,"#3d4235");
      label(g,s.type==="axe"?"Axe":names[s.type],x+42,slotY+51,15,ui.cream,"center");
    }
  }
  for(const f of w.flights) {
    const p=toScreen(w,f.x,f.y),u=f.age/.48,t=u*u;
    drawItem(g,f.type,p.x+(slotX(f.slot)+39-p.x)*t,p.y+(slotY+22-p.y)*t-Math.sin(Math.PI*u)*45,.63);
  }
}
function keyCap(g,key,x,y,width=24) {
  polygon(g,[x+3,y,x+width-2,y,x+width,y+2,x+width,y+20,x+width-3,y+23,x+2,y+23,x,y+20,x,y+3],"#5b5c47","#a99c78",1.1);
  label(g,key,x+width/2,y+11.5,14,ui.cream,"center");
}
function buttons(g,w) {
  woodPanel(g,1026,639,234,54);
  keyCap(g,"C",1040,654);label(g,"Craft",1071,666,18,w.panel==="craft"?ui.gold:ui.cream);
  line(g,[1143,649,1143,682],"#9a906d88",1);
  keyCap(g,"B",1155,654);label(g,"Build",1187,666,18,w.panel==="build"?ui.gold:ui.cream);
}
function panelRecipes(g,w) {
  const entries=catalog[w.panel], x=897,y=130,width=363;
  woodPanel(g,x,y,width,78+entries.length*77);
  label(g,w.panel==="craft"?"Crafting":"Construction",x+20,y+30,26,ui.cream,"left","serif");
  label(g,"×",x+width-24,y+28,27,ui.muted,"center");
  entries.forEach((type,i)=>{
    const yy=y+57+i*77,avail=affordable(w,type);
    g.fillStyle=i%2?"#2a352c55":"#ffffff07";g.fillRect(x+9,yy,width-18,75);
    drawItem(g,type,x+36,yy+34,.96);
    label(g,names[type],x+67,yy+16,19,avail?ui.cream:ui.muted);
    label(g,recipeUse[type],x+67,yy+37,14,ui.muted,"left","sans",500);
    let dx=x+67;
    for(const [material,n] of Object.entries(recipes[type])) {
      const str=n+" "+names[material];
      label(g,str,dx,yy+58,15,countItem(w,material)>=n?"#b9d3a3":"#f1a18a");
      g.font="700 15px Arial";dx+=g.measureText(str).width+14;
    }
  });
}
function hud(g,w) {
  vitals(g,w);weatherPanel(g,w);backpack(g,w);buttons(g,w);
  woodPanel(g,20,639,230,54);
  keyCap(g,"E",34,654);label(g,"Use",65,666,17);keyCap(g,"F",124,654);label(g,"Eat berries",155,666,16);
  if(w.panel) panelRecipes(g,w);
  let hint=w.noticeTime>0?w.notice:w.plan?"Place "+names[w.plan]+" · click ground · Esc cancels":"";
  if(!hint && w.hover && !w.panel && !w.frozen) {
    const o=w.hover;
    hint=o.fuel!==undefined?names[o.type]+" · "+Math.ceil(o.fuel)+"s fuel · click to add wood":"Click to gather "+names[o.type];
  }
  if(hint) {
    g.font="700 17px Arial";const width=g.measureText(hint).width+36;
    woodPanel(g,640-width/2,570,width,37);label(g,hint,640,589,17,ui.cream,"center");
  }
  const danger=nearest(w.enemies,w.player,720,e=>e.type!=="bees" && !visible(w,e,-20));
  if(danger) {
    const a=Math.atan2(danger.y-w.camera.y,danger.x-w.camera.x);
    const dx=Math.cos(a),dy=Math.sin(a),r=Math.min(610/Math.abs(dx),320/Math.abs(dy));
    local(g,640+dx*r,360+dy*r,1,()=>{
      g.rotate(a);
      for(let j=0;j<3;j++)polygon(g,[-9,j*6-8,5,j*6-14,-2,j*6-5],"#ce735c");
    });
  }
}
function titleScreen(g,w) {
  const dead=w.mode==="dead",grad=g.createLinearGradient(0,0,1100,130);
  grad.addColorStop(0,"#172923f7");grad.addColorStop(.34,"#23372de8");grad.addColorStop(.65,"#21382e92");grad.addColorStop(1,"#23382e00");
  g.fillStyle=grad;g.fillRect(0,0,1280,720);
  const x=78;
  // The hearth sigil is cut into both the chimney keystone and the title seal.
  polygon(g,[x,109,x+22,96,x+44,109,x+44,135,x+22,149,x,136],"#5a5943","#d7b379",2);
  flameGlyph(g,x+22,123,1,"#f2bf79");
  if(dead) {
    label(g,"The embers",x,228,80,ui.cream,"left","serif");
    label(g,"went cold.",x,306,86,ui.cream,"left","serif");
    label(g,(w.day-1)+" days survived",x,390,32,ui.gold,"left","serif");
    label(g,w.score.gathered+" resources gathered   ·   "+w.score.kills+" enemies defeated",x,434,20,ui.cream);
  } else {
    label(g,"Emberfall",x,231,100,ui.cream,"left","serif");
    label(g,"Hollow",x,324,106,ui.cream,"left","serif");
    label(g,"Gather by day. Tend the hearth. Outlast the horde.",x+3,411,22,ui.cream,"left","sans",500);
  }
  polygon(g,[x+8,482,x+247,482,x+255,490,x+255,530,x+247,538,x+8,538,x,530,x,490],"#eeb06b","#453e30",2.4);
  label(g,dead?"Try again":"Enter the hollow",x+111,510,21,"#373c2f","center");
  line(g,[x+213,510,x+229,510,x+224,505,x+229,510,x+224,515],"#4c5039",2);
  label(g,"WASD / arrows   Move     ·     Mouse   Aim & strike",x,606,17,ui.muted);
  label(g,"C   Craft       B   Build       F   Eat       E   Use item",x,637,17,ui.muted);
}
