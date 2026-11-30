"use strict";
const recipes = {
  torch:{wood:1,fiber:2}, axe:{wood:2,flint:2}, bandage:{fiber:2,berries:1}, stone:{flint:1,ember:2},
  campfire:{wood:3,flint:1}, hearth:{wood:5,flint:4,ember:2}, wall:{wood:2},
  trap:{wood:1,flint:2}, roof:{wood:3,fiber:3}
};
const catalog = {craft:["torch","axe","bandage","stone"],build:["campfire","hearth","wall","trap","roof"]};
const recipeUse = {torch:"Lights your path",axe:"Stronger chops and strikes",bandage:"Restores 38 health",stone:"Long-burning hearth fuel",
  campfire:"Heat and rain cover",hearth:"A lasting fire to defend",wall:"Blocks approaching beasts",trap:"Pierces beasts that cross",roof:"Shelters from acid rain"};
const footprint = {campfire:29,hearth:51,wall:31,trap:22,roof:49};
function affordable(w,type) { return Object.entries(recipes[type]).every(([k,v])=>countItem(w,k)>=v); }
function pay(w,type) { for (const [k,v] of Object.entries(recipes[type])) consume(w,k,v); }
function chooseRecipe(w,type) {
  if(!affordable(w,type)) return note(w,"Gather the missing materials");
  if(catalog.build.includes(type)) {
    w.plan=type; w.panel=""; return;
  }
  pay(w,type);
  award(w,type,1,w.player.x,w.player.y); sound("craft");
}
function install(w,type,x,y) {
  const hp=type==="wall"?170:100;
  const s={type,x,y,hp,maxHp:hp,fuel:type==="hearth"?105:type==="campfire"?70:0,flare:0,seed:Math.floor(w.rand()*100000)};
  w.structures.push(s);
  return s;
}
function placeReason(w,type,point) {
  if(distance(w.player,point)>176) return "Move closer";
  if(Math.abs(point.x)>LIMIT || Math.abs(point.y)>LIMIT || inWater(w,point.x,point.y)) return "Needs dry ground";
  const r=footprint[type];
  if(type!=="roof" && distance(w.player,point)<r+10) return "Step back";
  if(w.structures.some(s=>distance(s,point)<(footprint[s.type]+r)*.84) ||
    nearest(w.nodes,point,r*.74,n=>n.stock>0) || nearest(w.trees,point,r*.8)) return "Space occupied";
  return "";
}
function placeStructure(w,point) {
  const type=w.plan;
  if(!type || !affordable(w,type)) return;
  const why=placeReason(w,type,point);
  if(why) return note(w,why);
  pay(w,type);
  install(w,type,point.x,point.y);
  burst(w,point.x,point.y-8,"#deb381",18);
  floatText(w,point.x,point.y-62,names[type]+" built");
  w.plan=null; sound("craft");
}
function heatRadius(s) { return s.type==="hearth"?166:103; }
function hotSource(w,at) {
  return nearest(w.structures,at,185,s=>s.fuel>0 && distance(s,at)<heatRadius(s));
}
function underRoof(w,p) {
  return w.structures.some(s=>s.type==="roof" && Math.abs(s.x-p.x)<69 && Math.abs(s.y-p.y)<44);
}
function feedFire(w,s,type="wood") {
  if (!consume(w,type)) return note(w,"Gather "+names[type]+" for fuel");
  s.fuel=Math.min(300,s.fuel+(type==="stone"?125:34)); s.flare=1;
  sound("fire"); burst(w,s.x,s.y-35,"#ffc666",28);
  floatText(w,s.x,s.y-82,"+"+(type==="stone"?"125":"34")+"s fuel");
}
