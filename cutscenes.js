const Cine={
  on:false,timers:[],end:null,shake:0,
  play(steps,end){
    this.stop();this.on=true;this.end=end;
    $('cine').classList.remove('hide');
    let t=0;
    for(const[d,text,fn]of steps){
      this.timers.push(setTimeout(()=>{
        $('cine').firstElementChild.textContent=text;
        fn&&fn();
      },t*1000));
      t+=d;
    }
    this.timers.push(setTimeout(()=>this.finish(),t*1000));
  },
  stop(){
    this.timers.forEach(clearTimeout);this.timers=[];this.on=false;
    $('cine').classList.add('hide');$('fade').style.opacity=0;this.shake=0;
  },
  finish(){
    const e=this.end;this.end=null;this.stop();
    Anim.list.forEach(a=>a.t=a.dur);
    e&&e();
  },
  // voo de câmara suave com easing
  fly(a,b,d,look,shake=0){
    Anim.add(d,k=>{
      const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
      const sh=shake*(1-e)*.08;
      camera.position.set(
        a[0]+(b[0]-a[0])*e+(Math.random()-.5)*sh,
        a[1]+(b[1]-a[1])*e+(Math.random()-.5)*sh,
        a[2]+(b[2]-a[2])*e+(Math.random()-.5)*sh
      );
      camera.lookAt(...look);
    });
  },
  // zoom dramático
  zoom(fov,to,d){
    const from=camera.fov;
    Anim.add(d,k=>{camera.fov=from+(to-from)*k;camera.updateProjectionMatrix()});
  },
  intro(end){
    const f=$('fade');f.style.opacity=1;
    camera.fov=75;camera.updateProjectionMatrix();
    this.play([
      [4,'"Eles ainda estão à tua espera. Volta à fábrica."',()=>{
        f.style.opacity=0;
        this.fly([20,6,80],[20,3,60],4,[20,3,50]);
      }],
      [3,'A fábrica de brinquedos fechou há 20 anos...',()=>{
        this.fly([20,3,60],[20,2,52],3,[20,3,40]);
      }],
      [3,'...mas as luzes ainda se acendem sozinhas.',()=>{
        Anim.door(World.gate,true);
        Snd.door();
      }],
      [4,'',()=>{
        this.fly([20,2,52],[20,1.7,48],3.5,[20,1.7,30]);
        this.zoom(75,60,4);
      }]
    ],()=>{Anim.door(World.gate,false);camera.fov=75;camera.updateProjectionMatrix();end()});
  },
  encounter(end){
    Monster.spawn(36,24);World.flicker=4;
    this.play([
      [2,'As luzes piscam...',()=>{
        this.fly([20,1.7,36],[20,1.7,30],2,[20,2,24]);
        Monster.mesh.position.set(20,0,21);
        World.boxes.forEach(b=>Anim.fall(b));
        Snd.tone(80,.4,'sawtooth',.3,40);
      }],
      [2.5,'Há alguma coisa ali...',()=>{
        this.fly([20,1.7,30],[20,2.4,25],2.5,[20,3,21],.6);
        this.zoom(75,55,2.5);
        Snd.growl();
      }],
      [2,'NÃO!',()=>{
        Snd.scare();this.shake=1;
        this.zoom(55,95,.4);
        Horror.scare();
        Monster.mesh.position.set(19.5,0,19);
      }],
      [1,'',()=>{
        Monster.vanish();
        this.zoom(95,75,1.2);
      }]
    ],()=>{Monster.vanish();camera.fov=75;camera.updateProjectionMatrix();end()});
  },
  chase(end){
    Monster.spawn(36,24);
    this.play([
      [1.8,'O gerador acordou-o.',()=>{
        World.flicker=5;
        this.fly([20,1.7,24],[22,1.4,24],1.8,[36,2.5,24]);
      }],
      [2.2,'FOGE!',()=>{
        Monster.chase=true;Snd.scare();this.shake=1;
        const p=Monster.mesh.position;
        Anim.add(2.2,k=>{
          p.x=36-10*k;
          camera.lookAt(p.x,2.4,24);
        });
      }]
    ],()=>{
      Monster.mesh.position.set(4,0,24);Monster.chase=true;Monster.lost=0;
      Monster.goal={x:pos.x,z:pos.z};
      Monster.path=World.path(Monster.mesh.position,pos);
      end();
    });
  },
  finale(end){
    Monster.vanish();Snd.music();
    this.play([
      [4,'O núcleo acende-se. Há centenas de gravações.',()=>{
        this.fly([20,1.7,16],[20,3,11],4,[20,2,8]);
        World.items.core.material.emissiveIntensity=2;
      }],
      [4,'As vozes dos brinquedos eram de quem os desenhou: memórias copiadas.',()=>{
        Snd.tone(440,3,'sine',.1,220);
      }],
      [4,'A mensagem que recebeste... tem a tua própria voz.',()=>{
        Monster.spawn(20,5);Monster.mesh.visible=true;Snd.scare();
        this.zoom(75,50,1);this.shake=.6;
      }],
      [5,'Toy Factory: The Forgotten Toys.\nObrigado por jogares.',()=>{
        $('fade').style.opacity=1;
      }]
    ],end);
  }
};