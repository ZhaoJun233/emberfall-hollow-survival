"use strict";
let synth, muted = false;
function wakeAudio() {
  if (muted || !window.AudioContext) return;
  synth ??= new AudioContext();
  if (synth.state === "suspended") synth.resume().catch(() => {});
}
function tone(frequency,end,length,type,volume,delay=0) {
  if (!synth || muted || synth.state !== "running") return;
  const osc=synth.createOscillator(), gain=synth.createGain(), start=synth.currentTime+delay;
  osc.type=type;
  osc.frequency.setValueAtTime(frequency,start);
  osc.frequency.exponentialRampToValueAtTime(end,start+length);
  gain.gain.setValueAtTime(.0001,start);
  gain.gain.exponentialRampToValueAtTime(volume,start+.009);
  gain.gain.exponentialRampToValueAtTime(.0001,start+length);
  osc.connect(gain).connect(synth.destination);
  osc.start(start); osc.stop(start+length+.01);
}
function sound(event) {
  switch(event) {
    case "pickup": tone(570,760,.085,"sine",.07); tone(820,1090,.13,"sine",.055,.06); break;
    case "swing": tone(230,62,.095,"triangle",.08); break;
    case "hit": tone(135,38,.13,"sawtooth",.055); break;
    case "hurt": tone(81,42,.18,"sine",.19); tone(70,35,.16,"sine",.15,.23); break;
    case "fire": tone(180,450,.16,"triangle",.07); break;
    case "craft": tone(430,215,.12,"triangle",.12); tone(660,790,.19,"sine",.06,.1); break;
    case "dawn": [262,330,392,523].forEach((f,i)=>tone(f*.95,f,.5,"triangle",.09,i*.14)); break;
  }
}
