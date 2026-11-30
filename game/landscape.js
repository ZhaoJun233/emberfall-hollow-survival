"use strict";
function grass(g,t) {
  const r=randomStream(t.seed),gold=r()<.29, s=t.size;
  const shade=gold?"#a5a36a":"#578c77", light=gold?"#d6c784":"#a7c39a";
  for(let j=0;j<5;j++) {
    const x=t.x+(r()-.5)*18*s,y=t.y+r()*5*s,h=(3+r()*12)*s;
    polygon(g,[x-1.5*s,y,x+(.22+r()*.4)*h,y-h,x+2*s,y-1],j%3?shade:light);
  }
  if(r()<.12) {oval(g,t.x+11,t.y-9,2.1,1.5,"#e5dcac");oval(g,t.x+6,t.y-3,1.8,1.2,"#f4dfa5");}
}
function drawPool(g,p) {
  const {x,y,rx,ry,seed}=p, r=randomStream(seed);
  patchShape(g,x,y+4,rx+9,ry+7,seed,"#98aa87",37);
  patchShape(g,x,y+2,rx+4,ry+3,seed,"#d4c99c",37);
  patchShape(g,x,y,rx,ry,seed,"#588e8c",37);
  patchShape(g,x-2,y+2,rx*.91,ry*.81,seed,"#76b3aa",33);
  patchShape(g,x+9,y+4,rx*.72,ry*.58,seed,"#86c2b5",29);
  for(let i=0;i<32;i++) {
    const a=r()*TAU, d=Math.sqrt(r())*.87, px=x+Math.cos(a)*rx*d, py=y+Math.sin(a)*ry*d;
    line(g,[px-3,py+1,px,py,px+2+r()*14,py],i%3?"#a8d4c1":"#5b9e98",1+r());
  }
  for(let i=0;i<9;i++) {
    const a=r()*TAU,px=x+Math.cos(a)*rx*1.03,py=y+Math.sin(a)*ry*1.05;
    grass(g,{x:px,y:py,seed:i+11,size:1.4});
  }
}
function terrain(w) {
  if(w.terrain) return w.terrain;
  const sheet=document.createElement("canvas"),extent=1550;
  sheet.width=sheet.height=extent*2;
  const g=sheet.getContext("2d",{alpha:false}),r=randomStream(w.seed+289);
  g.translate(extent,extent);g.fillStyle="#90af8f";g.fillRect(-extent,-extent,2*extent,2*extent);
  for(const p of w.patches) patchShape(g,p.x,p.y,p.size,p.size*.56,p.seed,
    ["#94b394","#9ab695","#89ab90","#86a98f","#99b396"][p.seed%5],16);
  // Broad brush marks follow drainage downhill. Sparse short strokes suggest paper grain.
  for(let i=0;i<42000;i++) {
    const x=(r()-.5)*3100,y=(r()-.5)*3100,l=2+r()**4*28;
    polygon(g,[x,y,x+l*.68,y-2,x+l,y-1,x+l*.33,y+1],i%3?"#59887324":"#e4dca53d");
  }
  for(const p of w.pools) drawPool(g,p);
  for(const t of w.tufts) grass(g,t);
  // Faded game trails converge on the central fire ground.
  for(const [sx,sy,ex,ey] of [[-510,132,0,25],[32,15,480,-88],[20,62,178,367]]) {
    for(let i=0;i<250;i++){
      const u=r(),x=sx+(ex-sx)*u+Math.sin(u*6)*18,y=sy+(ey-sy)*u+Math.sin(u*4)*24;
      const d=(r()-.5)*34;
      polygon(g,[x-3,y+d,x+7,y+d-2,x+13+r()*7,y+d-1,x+3,y+d+1],"#d0c39470");
    }
  }
  patchShape(g,-5,7,210,106,473,"#c1ba8b87",33);
  for(let i=0;i<400;i++) {
    const a=r()*TAU,d=Math.sqrt(r()),x=-5+Math.cos(a)*205*d,y=7+Math.sin(a)*103*d;
    line(g,[x,y,x+2+r()*8,y-1],i%3?"#a79f78":"#d1c799",1.3);
  }
  // An eroded ridge gives the playable boundary a visible lip.
  g.strokeStyle="#526d5b";g.lineWidth=9;g.strokeRect(-LIMIT-18,-LIMIT-18,LIMIT*2+36,LIMIT*2+36);
  w.terrain=sheet;return sheet;
}
function pineArt(g,seed) {
  const r=randomStream(seed), lean=(r()-.5)*15;
  polygon(g,[-9,1,-6,-47,3,-75,7,-44,6,-1,18,2,2,5,-17,4],"#564d38",ink,1.7);
  line(g,[-2,-37,-3,-4,-9,0],"#c09a62",2);
  const low=["#365949","#406753","#47715a"],lit=["#759775","#83a17a","#8fa982"];
  const hue=Math.floor(r()*3);
  for(let tier=0;tier<4;tier++) {
    const y=-10-tier*21,wide=48-tier*8+(r()-.5)*5,top=y-54+tier*2,mid=lean*(tier+1)/4;
    const outline=[mid,top];
    for(let i=1;i<=5;i++){const f=i/5;outline.push(mid+wide*f,y-28*(1-f)+r()*4,mid+wide*(f-.09),y-24*(1-f)+3);}
    for(let i=0;i<=7;i++) outline.push(mid+wide*(1-i/3.5),y+3+Math.sin(i*Math.PI/7)*9-r()*7);
    for(let i=5;i>=1;i--){const f=i/5;outline.push(mid-wide*f,y-26*(1-f),mid-wide*(f-.12),y-27*(1-f)-4);}
    polygon(g,outline,low[hue],ink,1.5);
    polygon(g,[mid,top+2,mid+4,top+21,mid-1,y-13,mid-12,y-1,mid-9,y-10,mid-24,y-1,mid-20,y-10,mid-wide*.88,y-1],lit[hue]);
    for(let i=0;i<9;i++) {
      const side=i%2?1:-1,h=r(),xx=mid+side*(3+r()*wide*.69)*h,yy=top+14+(y-top-15)*h;
      line(g,[xx,yy,xx+side*(2+r()*5),yy+3+r()*5],side<0?"#c2c59b96":"#72957999",1.4);
    }
  }
}
function deadwoodArt(g) {
  polygon(g,[-20,0,-10,-9,-8,-38,-25,-54,-24,-65,-18,-55,-7,-50,-9,-82,-4,-88,1,-77,7,-81,8,-51,20,-61,25,-79,29,-77,26,-57,9,-38,11,-12,23,2,10,-1,0,4,-7,-2],"#74583f",ink,2.6);
  polygon(g,[-9,-81,-3,-76,0,-45,-4,-13,-11,-4,-6,-24],"#b79566");
  polygon(g,[-8,-81,-4,-88,1,-77,7,-81,2,-71],"#dab582");
  line(g,[3,-66,4,-37,1,-18,5,-6],"#443f31",2.4);
  line(g,[-11,-48,-21,-56,-23,-61],"#bb9669",2);
  line(g,[10,-44,20,-55,24,-61],"#bea278",2);
  polygon(g,[-5,-26,7,-30,6,-25,-4,-21],"#e7c489");
  oval(g,6,-31,4.8,3,"#b89f6a");oval(g,5,-33,4.9,2,"#ddbd79");
  line(g,[-19,4,-8,1,1,3,15,2],"#778563",2);
}
function stoneArt(g,x,y,s,crystal=false) {
  local(g,x,y,s,()=>{
    if(crystal) {
      polygon(g,[-9,0,-12,-26,-5,-39,4,-31,10,-7,6,1],"#d95a42","#653e3c",1.7);
      polygon(g,[-5,-39,2,-30,5,-7,-2,-3,-6,-28],"#ffac6c");
      polygon(g,[-12,-26,-5,-39,-6,-27,-3,-6,-8,-9],"#ffdf95");
      line(g,[4,-30,7,-10],"#f77953",1.3);
    } else {
      polygon(g,[-19,-3,-14,-15,0,-24,14,-18,22,-5,9,2,-9,3],"#647b79",ink,1.6);
      polygon(g,[-17,-6,-13,-15,0,-23,9,-18,1,-13,-5,-4],"#afc5b5");
      polygon(g,[1,-13,10,-18,15,-14,19,-7,8,-5],"#839e96");
      line(g,[-12,-4,-8,-10,-2,-12],"#d6d5b9",1.2);
    }
  });
}
function resourceArt(g,type,seed,stock=6) {
  const r=randomStream(seed);
  if(!stock) {
    if(type==="wood"){logArt(g,0,0,-1,-14,10);oval(g,-1,-14,10,4,"#d5ba89");}
    else for(let i=0;i<4;i++) grass(g,{x:i*5-9,y:1,seed:seed+i,size:.75});
    return;
  }
  if(type==="wood") {deadwoodArt(g);return;}
  if(type==="berries") {
    for(let j=0;j<29;j++) {
      const a=r()*TAU,d=Math.sqrt(r()),x=Math.cos(a)*30*d,y=-14+Math.sin(a)*15*d;
      polygon(g,[x-12,y,x-8,y-7,x-5,y-6,x-4,y-13,x+2,y-11,x+7,y-14,x+12,y-7,x+11,y+1,x+4,y+5,x-3,y+5],
        ["#476d53","#608356","#799961","#86a469"][j%4],j<5?"#415946":null);
      line(g,[x-5,y+1,x+1,y-5,x+6,y-7],"#b2b881",1.3);
    }
    for(let j=0;j<13;j++) {
      const a=r()*TAU,d=Math.sqrt(r()),x=Math.cos(a)*29*d,y=-15+Math.sin(a)*15*d;
      oval(g,x,y,4.8,5,"#693d38");oval(g,x-.5,y-1,3.9,3.8,"#d2614d");oval(g,x-1.8,y-2.5,1.5,1.1,"#ffbf86");
    }
  } else if(type==="fiber") {
    for(let j=0;j<21;j++) {
      const x=(r()-.5)*39,y=r()*7,h=21+r()*31,tip=x+(r()-.28)*19;
      polygon(g,[x-2,y,x+(tip-x)*.35,y-h*.55,tip,y-h,x+2,y],"#9c9458");
      if(j%2) {
        line(g,[x,y,tip,y-h],"#c1a063",1.8);
        for(let k=0;k<4;k++) {
          oval(g,tip-k*.55,y-h+k*2.4,1.8,4,"#efce83",k%2?.5:-.45);
        }
      }
    }
  } else {
    for(const [x,y,s,tilt] of [[-22,-1,.7,-.43],[6,-9,.96,.25],[21,1,.63,.59],[-5,5,1.02,-.13]]) {
      g.save();g.translate(x,y);g.rotate(type==="ember"?tilt:0);stoneArt(g,0,0,s,type==="ember");g.restore();
    }
  }
}
const landscapeStamps=new Map();
function drawPlant(g,obj) {
  const {type,seed,size}=obj,empty=obj.stock===0,variant=seed%17;
  const key=type+variant+empty;
  if(!landscapeStamps.has(key)) {
    const sheet=document.createElement("canvas");
    sheet.width=164;sheet.height=180;
    const p=sheet.getContext("2d");p.translate(82,157);p.lineJoin="round";p.lineCap="round";
    if(type==="pine") pineArt(p,3503+variant*117);
    else resourceArt(p,type,4193+variant*723,empty?0:6);
    landscapeStamps.set(key,sheet);
  }
  g.drawImage(landscapeStamps.get(key),obj.x-82*size,obj.y-157*size,164*size,180*size);
}
