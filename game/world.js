"use strict";
const canvas = document.getElementById("hollow");
const ctx = canvas.getContext("2d", {alpha: false});
const TAU = Math.PI * 2;
const LIMIT = 1280;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
function randomStream(seed) {
  let a = seed >>> 0;
  return () => {
    a = (Math.imul(a, 1664525) + 1013904223) >>> 0;
    return a / 4294967296;
  };
}
function nearest(list, at, max, accept = () => true) {
  let best = null;
  for (const item of list) {
    const d = distance(item, at);
    if (d <= max && accept(item)) { best = item; max = d; }
  }
  return best;
}
const resourceTypes = ["wood", "berries", "flint", "fiber", "ember"];
function makeNode(w, type, x, y, size = 1) {
  const capacity = type === "wood" ? 9 : 6;
  const node = {type, x, y, size, seed: Math.floor(w.rand()*999999), capacity, stock: capacity, rest: 0};
  w.nodes.push(node);
  return node;
}
function makeWorld(seed) {
  const w = {seed, rand: randomStream(seed), nodes: [], trees: [], patches: [], tufts: [], pools: [],
    structures: [], enemies: [], drops: [], sparks: [], floats: [], flights: [], bag: [],
    clock: 7, day: 1, time: 0, rainAt: 0, rainUntil: 0, spawnIn: 12, dustIn: 0,
    score: {gathered: 0, kills: 0}, hitStop: 0, shake: 0, hurt: 0, payAttention: 0,
    selected: 0, pulse: 0, panel: "", plan: null, hover: null, aim: {x: 60, y: 50},
    camera: {x: 0, y: 0, zoom: 1, targetZoom: 1}, notice: "", noticeTime: 0,
    player: {x: 54, y: 60, vx: 0, vy: 0, angle: 0, stride: 0, swing: 0, cooldown: 0,
      health: 100, hunger: 84, warmth: 84, safe: 0, cooking: 0}, mode: "play", frozen: false};
  const r = w.rand;
  for (const [x,y,rx,ry] of [[320,125,133,52],[-473,-120,105,41],[90,-340,166,54],[-140,530,193,73],[630,-580,234,96],[-820,240,176,82]]) {
    w.pools.push({x,y,rx,ry,seed: Math.floor(r()*99999)});
  }
  for (let i=0;i<340;i++) {
    w.patches.push({x:(r()-.5)*3060, y:(r()-.5)*3060, size:45+r()*145, seed:i+seed%911});
  }
  for (let i=0;i<5100;i++) {
    const x=(r()-.5)*3000, y=(r()-.5)*3000;
    if (inWater(w,x,y) || (x*x/24000+y*y/13000<1 && r()<.88)) continue;
    w.tufts.push({x,y,seed:Math.floor(r()*99999),size:.48+r()*.8});
  }
  const places = [
    ["wood",149,89],["berries",-346,110],["ember",-463,111],["fiber",-294,-50],
    ["flint",161,-150],["berries",239,253],["fiber",236,150],["ember",335,-107],
    ["wood",-259,180],["flint",-268,61],["wood",376,-36],["fiber",417,184],
    ["berries",-428,-5],["flint",-510,211],["wood",16,225],["ember",-90,242],
    ["fiber",-142,169],["berries",197,-85],["wood",-120,-212],["berries",-65,130]
  ];
  for (const [type,x,y] of places) makeNode(w,type,x,y,.9+r()*.18);
  for (let i=0;i<265;i++) {
    const x=(r()-.5)*2440, y=(r()-.5)*2440;
    if ((Math.abs(x)<535 && Math.abs(y)<275) || inWater(w,x,y) || nearest(w.nodes,{x,y},48)) continue;
    makeNode(w,resourceTypes[i%5],x,y,.8+r()*.45);
  }
  // Groups at the lip of the hollow frame a clearing with distinct return routes.
  const groves = [[-555,-163],[-305,-254],[-73,-307],[212,-289],[492,-203],[583,140],
    [559,352],[316,416],[-382,395],[-648,285],[-661,65]];
  for (let i=0;i<55;i++) {
    const x=(r()-.5)*2800, y=(r()-.5)*2800;
    if (Math.abs(x)>675 || Math.abs(y)>450) groves.push([x,y]);
  }
  for (const [gx,gy] of groves) {
    for(let i=0;i<8;i++) {
      const x=gx+(r()-.5)*168, y=gy+(r()-.5)*99;
      if(inWater(w,x,y) || nearest(w.nodes,{x,y},28)) continue;
      w.trees.push({type:"pine",x,y,size:.62+r()*.68,seed:Math.floor(r()*99999)});
    }
  }
  scheduleRain(w);
  return w;
}
function inWater(w,x,y) {
  return w.pools.some(p => ((p.x-x)/p.rx)**2 + ((p.y-y)/p.ry)**2 < .83);
}
function toScreen(w, x, y) {
  return {x:640+(x-w.camera.x)*w.camera.zoom, y:360+(y-w.camera.y)*w.camera.zoom};
}
function toWorld(w,x,y) {
  return {x:w.camera.x+(x-640)/w.camera.zoom,y:w.camera.y+(y-360)/w.camera.zoom};
}
function visible(w,o,margin=150) {
  return Math.abs(o.x-w.camera.x)<640/w.camera.zoom+margin && Math.abs(o.y-w.camera.y)<360/w.camera.zoom+margin;
}
function note(w, message) { w.notice = message; w.noticeTime = 2.4; }
function floatText(w,x,y,message,color="#fff0cc") { w.floats.push({x,y,message,color,life:1.4}); }
function burst(w,x,y,color,count,power=1) {
  for(let i=0;i<count;i++) {
    const angle=w.rand()*TAU, speed=(22+w.rand()*85)*power;
    w.sparks.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-35*power,
      color,size:1.5+w.rand()*3.3,life:.25+w.rand()*.55});
  }
}
