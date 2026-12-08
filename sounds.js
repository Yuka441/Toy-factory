const Snd={ctx:null,vol:.7,
init(){if(this.ctx){this.ctx.resume();return}const c=this.ctx=new(window.AudioContext||window.webkitAudioContext)();
this.out=c.createGain();this.out.gain.value=this.vol;this.out.connect(c.destination);
[41,43.5,82.4].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain();o.type=i<2?'sawtooth':'sine';o.frequency.value=f;g.gain.value=.025;
const l=c.createBiquadFilter();l.frequency.value=220;o.connect(l).connect(g).connect(this.out);o.start()});
setInterval(()=>{if(Math.random()<.5)this.tone(80+Math.random()*600,1.2,'triangle',.03,40)},4000)},
tone(f,d,type='square',v=.15,end){if(!this.ctx)return;const c=this.ctx,t=c.currentTime,o=c.createOscillator(),g=c.createGain();
o.type=type;o.frequency.setValueAtTime(f,t);if(end)o.frequency.exponentialRampToValueAtTime(end,t+d);
g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(this.out);o.start(t);o.stop(t+d)},
step(){this.tone(90,.09,'triangle',.2,40)},door(){this.tone(120,1.2,'sawtooth',.18,50)},pick(){this.tone(500,.25,'sine',.2,1000)},
hand(){this.tone(200,.3,'square',.1,700)},growl(){this.tone(110,.7,'sawtooth',.2,55)},scare(){[300,317,640].forEach(f=>this.tone(f,1,'sawtooth',.3,90))},
music(){[220,262,330,440,392,330].forEach((f,i)=>setTimeout(()=>this.tone(f,2,'sine',.2),i*600))},
setVol(v){this.vol=v;if(this.out)this.out.gain.value=v}};
