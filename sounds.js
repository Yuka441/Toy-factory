const Snd={
  ctx:null,vol:.7,
  init(){
    if(this.ctx){this.ctx.resume();return}
    const c=this.ctx=new(window.AudioContext||window.webkitAudioContext)();
    this.out=c.createGain();this.out.gain.value=this.vol;this.out.connect(c.destination);
    // drone ambiente
    [41,43.5,82.4,164].forEach((f,i)=>{
      const o=c.createOscillator(),g=c.createGain();
      o.type=i<2?'sawtooth':'sine';o.frequency.value=f;
      g.gain.value=i<2?.02:.015;
      const l=c.createBiquadFilter();l.frequency.value=200;l.Q.value=2;
      o.connect(l).connect(g).connect(this.out);o.start();
    });
    // sussurros aleatórios
    setInterval(()=>{
      if(Math.random()<.6)this.tone(80+Math.random()*700,1.4,'triangle',.025,40);
      if(Math.random()<.15)this.tone(200+Math.random()*300,.6,'sawtooth',.03,80);
    },3500);
  },
  tone(f,d,type='square',v=.15,end){
    if(!this.ctx)return;
    const c=this.ctx,t=c.currentTime;
    const o=c.createOscillator(),g=c.createGain();
    o.type=type;o.frequency.setValueAtTime(f,t);
    if(end)o.frequency.exponentialRampToValueAtTime(end,t+d);
    g.gain.setValueAtTime(v,t);
    g.gain.exponentialRampToValueAtTime(.001,t+d);
    o.connect(g).connect(this.out);o.start(t);o.stop(t+d);
  },
  step(){this.tone(90,.1,'triangle',.22,40);this.tone(60,.06,'sine',.15,30)},
  door(){this.tone(120,1.4,'sawtooth',.2,45);this.tone(240,.8,'square',.08,60)},
  pick(){this.tone(500,.25,'sine',.22,1200)},
  hand(){this.tone(200,.3,'square',.12,800)},
  growl(){this.tone(110,.9,'sawtooth',.25,50);this.tone(70,.6,'square',.12,40)},
  scare(){[300,317,640,180].forEach((f,i)=>setTimeout(()=>this.tone(f,1.1,'sawtooth',.32,80),i*20))},
  music(){[220,262,330,440,392,330,262].forEach((f,i)=>setTimeout(()=>this.tone(f,2.2,'sine',.22),i*600))},
  setVol(v){this.vol=v;if(this.out)this.out.gain.value=v}
};