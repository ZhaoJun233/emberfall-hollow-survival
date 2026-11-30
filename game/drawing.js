"use strict";
// All illustrations use the same cut-paper and ink primitives, in local coordinates.
const ink="#293632", bark="#644b39", paper="#ffedc6";
function polygon(g,points,fill,edge=null,width=1.6) {
  g.beginPath();g.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2) g.lineTo(points[i],points[i+1]);
  g.closePath();
  if(fill) {g.fillStyle=fill;g.fill();}
  if(edge) {g.strokeStyle=edge;g.lineWidth=width;g.stroke();}
}
function line(g,points,color,width=1) {
  g.beginPath();g.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2) g.lineTo(points[i],points[i+1]);
  g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function oval(g,x,y,rx,ry,color,tilt=0) {
  g.beginPath();g.ellipse(x,y,rx,ry,tilt,0,TAU);g.fillStyle=color;g.fill();
}
function local(g,x,y,scale,fn) {
  g.save();g.translate(x,y);g.scale(scale,scale);fn();g.restore();
}
function halo(g,x,y,rx,ry,stops) {
  g.save();g.translate(x,y);g.scale(rx,ry);
  const grad=g.createRadialGradient(0,0,0,0,0,1);
  stops.forEach(([t,color])=>grad.addColorStop(t,color));
  g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
}
function patchShape(g,x,y,rx,ry,seed,color,n=20) {
  const r=randomStream(seed),arr=[];
  for(let i=0;i<n;i++) {
    const a=i*TAU/n, m=.87+r()*.2;
    arr.push(x+Math.cos(a)*rx*m,y+Math.sin(a)*ry*m);
  }
  polygon(g,arr,color);
}
function label(g,txt,x,y,size,color=paper,align="left",font="sans",weight=700,outline=null) {
  g.save();g.textAlign=align;g.textBaseline="middle";g.lineJoin="round";
  g.font=weight+" "+size+"px "+(font==="serif"?'Georgia, "Times New Roman", serif':'"Trebuchet MS", Arial, sans-serif');
  if(outline) {g.strokeStyle=outline;g.lineWidth=size*.18;g.strokeText(txt,x,y);}
  g.fillStyle=color;g.fillText(txt,x,y);g.restore();
}
function logArt(g,x1,y1,x2,y2,r) {
  g.save();g.translate(x1,y1);g.rotate(Math.atan2(y2-y1,x2-x1));
  const length=Math.hypot(x2-x1,y2-y1);
  polygon(g,[0,-r,length,-r+1,length,r,0,r],"#78543b","#3f3831",2);
  polygon(g,[0,-r,length,-r+1,length,-r*.24,0,-r*.4],"#b58a5b");
  line(g,[1,r*.32,length*.6,r*.1,length-1,r*.34],"#513e32",1.5);
  oval(g,length,0,r*.53,r,"#3e3b30");
  oval(g,length,0,r*.39,r*.78,"#d4a773");
  line(g,[length,-r*.46,length+1,r*.18,length-1,r*.42],"#916641",1.5);
  g.restore();
}
function flameGlyph(g,x,y,s,color) {
  local(g,x,y,s,()=>polygon(g,[-1,-15,5,-6,4,-2,9,-7,12,1,10,7,4,12,-4,12,-10,7,-12,2,-9,-6,-7,-1,-3,-6],color));
}
function star(g,x,y,r,color) {polygon(g,[x,y-r,x+r*.25,y-r*.21,x+r*.8,y,x+r*.22,y+r*.23,x,y+r,x-r*.22,y+r*.21,x-r*.8,y,x-r*.23,y-r*.22],color);}
