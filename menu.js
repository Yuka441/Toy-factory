const Menu={light:new THREE.PointLight(0xff3a1a,0,12),jump:6,note:0,
sync(){let has=false;try{has=!!localStorage.getItem('toyfactory')}catch(e){}$('bCont').disabled=!has},
frame(dt,t){const near=(this.jump-=dt)<0;
if(this.jump<-.35){this.jump=7+Math.random()*6;World.flicker=.8}
camera.position.set(20+Math.sin(t*.3)*.25,1.9+Math.sin(t*.7)*.05,50.5);camera.rotation.set(0,Math.sin(t*.2)*.03,0);
const m=Monster.mesh;m.visible=true;m.position.set(near?22.4:23.6,0,near?47.8:45.5);m.rotation.y=Math.atan2(camera.position.x-m.position.x,50.5-m.position.z);
this.light.intensity=near?3:1.3+Math.random()*.25;if(typeof foe!=='undefined'&&foe)foe.update(dt*(near?2:.3));
if(Snd.ctx&&(this.note-=dt)<0){this.note=.65;const tune=[659,0,523,587,0,440,494,0,392,0,415,0];const f=tune[this.i=((this.i||0)+1)%tune.length];if(f)Snd.tone(f,1.4,'sine',.06,f*.985)}}};
Menu.light.position.set(22.5,1,48);scene.add(Menu.light);Menu.sync();
$('menu').addEventListener('pointerdown',e=>{Snd.init();if(e.target.tagName==='BUTTON')Snd.pick()});
$('bOnline').onclick=()=>{back='menu';show('online')};
const ready=()=>{$('bPlay').disabled=false;$('load').classList.add('hide')};
THREE.DefaultLoadingManager.onProgress=(u,done,total)=>$('load').firstElementChild.style.setProperty('--p',100*done/total+'%');
THREE.DefaultLoadingManager.onLoad=ready;setTimeout(ready,20000);
