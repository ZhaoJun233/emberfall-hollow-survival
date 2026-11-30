"use strict";
function fireArt(g,x,y,s,t,flare=0) {
  local(g,x,y,s*(1+flare*.24),()=>{
    const sway=Math.sin(t*5)*3;
    halo(g,0,-16,44,45,[[0,"#ffe28590"],[.6,"#ff89384d"],[1,"#ff773000"]]);
    for(let i=0;i<3;i++) {
      const h=43-i*10+Math.sin(t*7+i*3)*4,w=18-i*4;
      polygon(g,[-w,-3,-w-2,-13,-w*.6,-27,-w*.4,-18,2+sway,-h,8+sway,-h-10,9,-h*.57,15-i*2,-h*.7,w+1,-14,w-2,-4,6,1,-7,1],
        ["#e65c30","#ff9c43","#ffe88c"][i]);
    }
    polygon(g,[-4,0,-6,-7,0,-19,5,-10,6,-3,3,1],"#fff6b1");
    for(let i=0;i<10;i++) {
      const u=(t*(.46+i*.017)+i*.131)%1, xx=Math.sin(i*42+u*5)*13+u*9;
      oval(g,xx,-25-u*52,1.7*(1-u)+.3,2.2*(1-u)+.2,i%2?"#ffc166":"#fff39e");
    }
  });
}
function pennant(g,x,y,s,t) {
  local(g,x,y,s,()=>{
    const flap=Math.sin(t*2.1)*2.6;
    line(g,[0,2,0,-65],"#483c30",4);
    polygon(g,[2,-64,19,-62,34,-58+flap,25,-54+flap,34,-49+flap,14,-51,2,-52],"#bf573a","#644936",1.4);
    line(g,[4,-62,19,-60,28,-57+flap],"#ffd084",1.5);
    oval(g,0,-67,3,3,"#d9ac70");
  });
}
function kilnArt(g,s,t) {
  // Fieldstone plinth, corbelled arch, chimney cap and the keeper's wind pennant.
  pennant(g,19,-72,.9,t);
  polygon(g,[-52,-4,-47,-19,-36,-27,33,-27,49,-16,55,-3,40,6,-29,8],"#58645a",ink,2.6);
  polygon(g,[-36,-13,-38,-48,-28,-73,-16,-85,-14,-112,15,-112,16,-85,31,-78,39,-57,43,-15,27,-8,-21,-7],"#6f7767",ink,3);
  polygon(g,[10,-110,16,-110,16,-84,31,-77,38,-57,42,-15,27,-10,25,-46,16,-67,5,-74],"#516457");
  const courses=[
    [-16,-108,16,10],[-19,-96,20,10],[-22,-83,23,9],[-28,-72,30,10],[-33,-59,34,10]
  ];
  for(let row=0;row<courses.length;row++){
    const [left,top,right,h]=courses[row],step=row>1?19:14;
    for(let x=left,i=0;x<right;x+=step,i++){
      const end=Math.min(x+step-1,right);
      polygon(g,[x,top+2,x+3,top,end-2,top-1,end,top+3,end-1,top+h,x+1,top+h+1],
        ["#aab39a","#889880","#97a48c","#b6b79a"][(i+row)%4],"#596553",1.2);
      line(g,[x+3,top+2,end-2,top+1],"#c9c9a8",1.2);
    }
  }
  polygon(g,[-23,-114,-20,-120,17,-120,23,-114,21,-106,-21,-106],"#6f7a66",ink,2);
  polygon(g,[-20,-117,17,-118,21,-114,5,-111,-21,-113],"#b5bea0");
  polygon(g,[-12,-118,-6,-121,13,-120,11,-116,-5,-115],"#3a4339");
  polygon(g,[-29,-15,-26,-42,-19,-55,-7,-64,8,-65,23,-55,30,-40,31,-14,16,-8,-14,-9],"#373b31","#535446",4);
  polygon(g,[-21,-13,-20,-39,-12,-51,0,-55,15,-48,22,-36,24,-13],"#7e4633");
  for(let i=0;i<9;i++){
    const a=Math.PI+i*Math.PI/8,co=Math.cos(a),si=Math.sin(a);
    g.save();g.translate(31*co,-30+31*si);g.rotate(a+Math.PI/2);
    polygon(g,[-6,-6,-5,-13,5,-13,7,-5,5,3,-5,3],["#a49e7d","#c6b791","#b3ae8b"][i%3],"#50594b",1.4);g.restore();
  }
  for(const side of [-1,1]) {
    for(let i=0;i<2;i++) polygon(g,[side*26,-31+i*10,side*40,-33+i*10,side*42,-23+i*10,side*26,-21+i*10],
      i?"#a7aa8b":"#909d80","#505a49",1.4);
  }
  logArt(g,-22,-10,18,-15,4.8); logArt(g,-13,-15,20,-8,4.2);
  if(s.fuel>0) fireArt(g,0,-13,.89,t,s.flare);
  polygon(g,[-43,-5,-28,-8,-16,-4,-18,2,-34,4,-44,1],"#a5ac8e","#576454",1.3);
  polygon(g,[23,-7,41,-11,48,-4,43,2,27,2],"#a0a286","#576454",1.3);
  polygon(g,[-9,-88,0,-94,10,-88,9,-73,0,-68,-9,-74],"#7d4735","#493e2e",1.5);
  flameGlyph(g,0,-81,.47,"#ffbd69");
}
function roofArt(g,t) {
  for(const [x,y,h] of [[-56,-4,62],[42,-20,63],[59,15,56],[-45,24,55]]) {
    logArt(g,x,y,x-2,y-h,3.7);line(g,[x-5,y-2,x+3,y-3],"#4e503b",2);
  }
  // Open-front ridge tent, with rolled hems and lashings visible against the canvas.
  line(g,[-56,-63,-88,17],"#685a3c",2);logArt(g,-88,18,-91,10,2.4);
  line(g,[55,-48,82,26],"#6b5b3f",2);logArt(g,82,26,84,17,2.4);
  polygon(g,[-68,-57,-23,-99,31,-104,51,-74,68,-45,51,-51,31,-62,-30,-57,-46,-46],"#435f54",ink,2.6);
  polygon(g,[-69,-57,-26,-103,32,-109,10,-77,-42,-39],"#a67a48","#404c3c",2);
  polygon(g,[-63,-58,-25,-99,25,-105,-10,-73,-42,-46],"#cdab6f");
  polygon(g,[-28,-102,32,-109,42,-92,69,-49,54,-44,-7,-37,-42,-39],"#698a74",ink,2.3);
  polygon(g,[-26,-100,-10,-101,14,-41,-3,-39],"#a9b393");
  polygon(g,[1,-103,15,-105,43,-48,28,-44],"#86a28b");
  polygon(g,[22,-106,31,-108,65,-51,53,-49],"#aab391");
  polygon(g,[-42,-39,-22,-41,5,-41,32,-46,69,-50,66,-43,52,-43,42,-39,25,-39,13,-35,-4,-35,-18,-32,-33,-34],"#d6b882",ink,1.7);
  for(let i=0;i<9;i++) line(g,[-32+i*11,-37-i*.98,-29+i*11,-38-i*.98],"#865c3f",1.2);
  polygon(g,[-7,-78,6,-83,18,-62,4,-56],"#b36c4c","#6c5944",1.4);
  line(g,[0,-74,5,-78,13,-64,6,-61,0,-74],"#e7be84",1.4);
  logArt(g,-29,-102,33,-110,3);
  for(const [x,y] of [[-29,-102],[28,-109],[-46,-39],[59,-47]]) {
    for(let j=0;j<3;j++) line(g,[x-3,y+j*2,x+3,y+j*2-2],"#e7c795",1.4);
  }
  const flap=Math.sin(t*2)*2;
  polygon(g,[27,-110,28,-129,52,-123+flap,42,-120,48,-116+flap,30,-119],"#c66b49","#785741",1.2);
}
function wallArt(g,seed) {
  const r=randomStream(seed);
  for(let j=0;j<7;j++) {
    const x=-31+j*9, y=Math.sin(j*.47)*3, h=28+r()*11;
    polygon(g,[x,y,x-1,y-h,x+3,y-h-9,x+8,y-h+1,x+8,y-1],"#8c6847","#414737",1.7);
    polygon(g,[x,y-h,x+3,y-h-9,x+5,y-h+1,x+3,y-3,x+1,y-1],"#c59f6d");
    line(g,[x+6,y-h+4,x+5,y-6],"#644f37",1.3);
  }
  logArt(g,-35,-13,31,-12,2.6);
  for(const x of [-26,20]) for(let i=0;i<3;i++) line(g,[x+i*2,-18,x+3+i*2,-8],"#e0ba83",1.2);
}
function trapArt(g) {
  logArt(g,-19,2,16,-7,3.8);logArt(g,-14,-9,17,5,3.5);
  for(const [x,y,tilt,h] of [[-13,0,-9,19],[-6,-2,-1,25],[5,-6,5,19],[9,4,11,22],[0,4,2,19]]) {
    polygon(g,[x-4,y,x+tilt,y-h,x+3,y-1],"#b6956a","#4c4938",1.4);
    polygon(g,[x+tilt,y-h,x+tilt*.5+1,y-h*.4,x+tilt*.5-2,y-h*.39],"#ead1a0");
  }
}
function firepitArt(g,s,t) {
  oval(g,0,1,30,14,"#695a43");
  for(let i=0;i<11;i++) {
    const a=i*TAU/11;
    local(g,Math.cos(a)*26,Math.sin(a)*10,.37,()=>stoneArt(g,0,0,1));
  }
  logArt(g,-20,-1,17,-8,5);logArt(g,-12,-10,18,0,4.8);
  if(s.fuel>0) fireArt(g,0,-5,1.08,t,s.flare);
}
function structureArt(g,s,t) {
  switch(s.type) {
    case "hearth": kilnArt(g,s,t);break;
    case "roof": roofArt(g,t);break;
    case "wall": wallArt(g,s.seed);break;
    case "trap": trapArt(g);break;
    case "campfire": firepitArt(g,s,t);break;
  }
}
