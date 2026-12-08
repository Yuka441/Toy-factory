const $=id=>document.getElementById(id),S4=4;
const MAP=['#######################','#.........#############','#.........#############','#.........#############','#####2#################','#...#.#...#...........#','#...........##.##.###.#','#...#.#...#.#...#...#.#','###.#.#.###.#.#.###...#','#.............#.....#.#','#####1#######.###.###.#','#.........#.....#.....#','#.........#.....#.....#','#####g#################'];
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.prepend(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x050403);scene.fog=new THREE.FogExp2(0x050403,.045);
const camera=new THREE.PerspectiveCamera(70,1,.1,90);camera.rotation.order='YXZ';scene.add(camera);
const resize=()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()};addEventListener('resize',resize);resize();
function tex(base,line){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,128,128);
for(let i=0;i<900;i++){x.fillStyle=`rgba(0,0,0,${Math.random()*.35})`;x.fillRect(Math.random()*128,Math.random()*128,2+Math.random()*5,2)}
x.strokeStyle=line;x.lineWidth=3;for(let i=0;i<=128;i+=32){x.strokeRect(i,-2,32,132)}return new THREE.CanvasTexture(c)}
const mat=(color,o={})=>new THREE.MeshStandardMaterial({color,...o});
function box(w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o}
const World={doors:{},items:{},boxes:[],lamps:[],flicker:0,
cell(x,z){return(MAP[Math.round(z/S4)]||'')[Math.round(x/S4)]||'#'},
solid(x,z){const c=this.cell(x,z);return c==='#'||c==='g'||(c==='1'&&!S.door1)||(c==='2'&&!S.door2)},
sight(a,b){for(let i=1;i<20;i++)if(this.solid(a.x+(b.x-a.x)*i/20,a.z+(b.z-a.z)*i/20))return false;return true},
randomCell(){for(;;){const x=4*(1+Math.floor(Math.random()*21)),z=4*(5+Math.floor(Math.random()*5));if(!this.solid(x,z))return{x,z}}},
path(a,b){const key=(c,r)=>c+','+r,s=[Math.round(a.x/4),Math.round(a.z/4)],e=key(Math.round(b.x/4),Math.round(b.z/4)),q=[s],from={[key(...s)]:null};
while(q.length){const[c,r]=q.shift();if(key(c,r)===e){const out=[];for(let n=[c,r];from[key(...n)];n=from[key(...n)])out.unshift({x:n[0]*4,z:n[1]*4});return out}
for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=[c+i,r+j];if(key(...n)in from||n[1]<5||n[1]>9||this.solid(n[0]*4,n[1]*4))continue;from[key(...n)]=[c,r];q.push(n)}}return[]},
build(){const wall=mat(0xffffff,{map:tex('#6b4a3a','#2c1d15')}),floor=mat(0xffffff,{map:tex('#4a4a44','#222'),roughness:.45,metalness:.3}),metal=mat(0x555a5e,{metalness:.7,roughness:.4});this.mats={wall,floor};
box(92,.2,56,floor,44,-.1,26);box(92,.2,36,mat(0x14110f),44,4.1,32);
MAP.forEach((row,r)=>[...row].forEach((c,i)=>{if(c==='#')box(4,4,4,wall,i*4,2,r*4);if('12g'.includes(c))this.doors[c]=box(4,4,.5,metal,i*4,2,r*4)}));this.gate=this.doors.g;
for(let i=0;i<40;i++){const toy=box(.4,.4+Math.random()*.4,.4,mat([0x8c2f2a,0x2f6b8c,0xc49a2c,0x4f7a3a][i%4]),i%2?3+Math.random()*.4:37,1+(i%3)*.8,43+Math.random()*6);toy.rotation.y=i}
for(const x of[3,37])for(let y=.7;y<3;y+=.8)box(1.2,.08,8,metal,x,y,46);
for(const[x,z]of[[18,28],[22,30],[19,25]])this.boxes.push(box(.8,.8,.8,mat(0x7a5a32),x,3.5,z));
for(const x of[6,12,28,34])for(const z of[6,12])box(2,1.4,2,metal,x,.7,z);
this.gears=[8,32].map(x=>{const g=new THREE.Mesh(new THREE.TorusGeometry(1.2,.3,6,12),metal);g.position.set(x,2.4,2.3);scene.add(g);return g});
const item=(id,m,x,y,z,s=.5)=>this.items[id]=box(s,s,s,m,x,y,z);
item('card',mat(0xffd23f,{emissive:0x806000}),4,2.6,48,.4);item('note',mat(0xeeeecc,{emissive:0x555540}),60,1.5,36,.5);
item('source',mat(0xff8a1f,{emissive:0xaa4400}),4,1.5,36,.9);item('gen',mat(0x223344,{emissive:0x000000}),32,1.2,24,1.6);
item('pad',mat(0x992222,{emissive:0x440000}),22.4,1.6,18.15,.4);item('core',mat(0x66ffee,{emissive:0x228877}),20,2,8,1.6);
scene.add(new THREE.HemisphereLight(0x7788aa,0x221100,.35));
for(const[x,z]of[[20,46],[8,36],[32,36],[20,24],[32,24],[20,8]]){const l=new THREE.PointLight(0xffb866,.8,16);l.position.set(x,3.6,z);scene.add(l);this.lamps.push(l)}
this.torch=new THREE.SpotLight(0xfff0d0,1.1,24,.5,.6);this.torch.shadow.mapSize.set(512,512);camera.add(this.torch,this.torch.target);this.torch.target.position.set(0,0,-1);
const v=[];for(let i=0;i<500;i++)v.push(Math.random()*40,Math.random()*4,Math.random()*52);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
this.dust=new THREE.Points(g,new THREE.PointsMaterial({color:0xaa9977,size:.03}));scene.add(this.dust)}};
const fresh=()=>({card:0,door1:0,note:0,energy:0,power:0,door2:0,f1:0,f2:0,l1:0,l2:0,l3:0,end:0});
let S=fresh(),mode='menu',run=false,yaw=0,pitch=0,bob=0,t=0,last=0,msgT,checkpoint={x:20,z:48};const pos={x:20,z:48},keys={},move={x:0,y:0};
World.build();Monster.build(scene);
function say(s){$('msg').textContent=s;clearTimeout(msgT);msgT=setTimeout(()=>$('msg').textContent='',3500)}
function refresh(){$('goal').textContent=!S.card?'Encontra o cartão amarelo na loja da receção':!S.door1?'Abre a porta de segurança':!(S.f1&&S.f2)?'Apanha os 2 fusíveis azuis no extremo leste ('+(S.f1+S.f2)+'/2)':!S.power?'Leva energia da bateria laranja ao gerador':!S.door2?(S.note?'Usa o código no teclado vermelho':'Procura o código no laboratório, a leste'):!(S.l1&&S.l2&&S.l3)?'Baixa as 3 alavancas ('+(S.l1+S.l2+S.l3)+'/3) e foge dos círculos vermelhos':'O gigante enfraqueceu. Ativa o núcleo';
$('inv').textContent='Inventário: '+([S.card&&'cartão',S.note&&'nota 4271',S.energy&&!S.power&&'energia'].filter(Boolean).join(', ')||'vazio');
World.items.card.visible=!S.card;[1,2,3].forEach(i=>{const l=World.items['l'+i];if(l)l.rotation.x=S['l'+i]?2.6:0});World.items.gen.material.emissive.setHex(S.power?0x22aa44:0)}
function setState(n){const old=S;S=n;Anim.door(World.doors['1'],!!S.door1);Anim.door(World.doors['2'],!!S.door2);refresh();
if(S.door1&&!old.door1){checkpoint={x:20,z:36};save();if(mode==='play'){mode='cine';Cine.encounter(resume);Monster.wait=10}}
if(S.power&&!old.power){checkpoint={x:20,z:24};save();if(mode==='play'){mode='cine';Cine.chase(resume)}}
if(S.door2&&!old.door2){checkpoint={x:20,z:12};save()}
if(S.end&&!old.end){mode='cine';show();$('pad').classList.add('hide');Cine.finale(toMenu)}}
function save(){if(!Net.guest)try{localStorage.setItem('toyfactory',JSON.stringify({S,checkpoint}))}catch(e){}}
function act(k){if(Net.guest)return Net.send({a:k});if(S[k])return;setState({...S,[k]:1});save();Net.state()}
const allTargets=()=>({...World.items,door1:World.doors['1']});
function aim(range){const look=camera.getWorldDirection(new THREE.Vector3()),all=allTargets();let id,best=range;
for(const k in all){const o=all[k];if(!o.visible||(k==='door1'&&S.door1))continue;const v=o.position.clone().sub(camera.position),d=v.length();
if(d<best&&v.normalize().dot(look)>.86&&(k==='door1'||World.sight(pos,{x:pos.x+(o.position.x-pos.x)*.8,z:pos.z+(o.position.z-pos.z)*.8}))){best=d;id=k}}return id}
function use(hand){if(mode!=='play')return;const look=camera.getWorldDirection(new THREE.Vector3());
const targets=allTargets(),id=aim(hand?14:3.5);if(!hand&&(id==='source'||id==='gen'))hand='orange';
if(hand)Anim.hand(camera,hand==='blue'?0x39a0ff:0xff8a1f,id?targets[id].position.clone():camera.position.clone().addScaledVector(look,6));
if(!id)return say('Nada ao alcance. Aponta a mira ao objeto.');
if(id==='card'){Snd.pick();act('card');say('Cartão apanhado')}
else if(id==='door1'){if(S.card)act('door1');else say('Precisa de um cartão')}
else if(id==='note'){Snd.pick();act('note');say('Nota: "O código é 4271"')}
else if(id==='source'){if(hand!=='orange')return say('Só a mão laranja transporta energia');act('energy');say('Mão carregada. Toca no gerador.')}
else if(id==='gen'){if(!(S.f1&&S.f2))say('Faltam fusíveis no gerador');else if(hand==='orange'&&S.energy)act('power');else say('O gerador precisa de energia da mão laranja')}
else if(id==='pad'){if(!S.power)return say('Sem eletricidade');mode='pad';$('pad').classList.remove('hide');$('pad').firstElementChild.value=''}
else if(id==='tape'){Snd.growl();say('Cassete: "Cosemos o Remendado com o que sobrou dos outros..."')}
else if(id==='core'){if(S.l1&&S.l2&&S.l3)act('end');else say('O gigante protege o núcleo. Faltam alavancas.')}
else{Snd.door();act(id)}}
for(const n of[1,2,3,4,5,6,7,8,9,'X',0]){const b=document.createElement('button');b.textContent=n;$('pad').lastElementChild.append(b);
b.onclick=()=>{const o=$('pad').firstElementChild;if(n!=='X'){o.value+=n;Snd.pick();if(o.value.length<4)return;if(o.value==='4271')act('door2');else say('Código errado')}$('pad').classList.add('hide');if(mode==='pad')mode='play'}}
const show=id=>['menu','settings','credits','pause'].forEach(p=>$(p).classList.toggle('hide',p!==id));
function resume(){mode='play';show();$('hud').classList.remove('hide')}
function toMenu(){mode='menu';Cine.stop();Monster.vanish();Net.close();show('menu');$('hud').classList.add('hide')}
function start(data,intro){Snd.init();Yellow.reset();Monster.vanish();S=fresh();checkpoint={x:20,z:48};World.boxes.forEach(b=>{b.position.y=3.5;b.rotation.z=0});
mode='load';if(data){S={...fresh(),...data.S};checkpoint=data.checkpoint}World.doors['1'].position.y=S.door1?6:2;World.doors['2'].position.y=S.door2?6:2;
Object.assign(pos,checkpoint);yaw=pitch=0;refresh();show();$('hud').classList.add('hide');if(intro){mode='cine';Cine.intro(resume)}else resume()}
function caught(m=Monster.mesh.position){mode='dead';Snd.scare();camera.lookAt(m.x,3,m.z);Horror.scare();setTimeout(()=>{if(mode==='dead')$('fade').style.opacity=1},800);
setTimeout(()=>{if(mode!=='dead')return;Object.assign(pos,checkpoint);Yellow.safe=3;if(Net.guest)Net.send({r:1});else{Monster.vanish();Yellow.reset()}$('fade').style.opacity=0;mode='play';say('Voltaste ao último checkpoint')},2100)}
let back='menu';$('bPlay').onclick=()=>{Net.close();start(null,true)};
$('bCont').onclick=()=>{Net.close();let d;try{d=JSON.parse(localStorage.getItem('toyfactory'))}catch(e){}if(d)start(d);else $('net').textContent='Ainda não há progresso gravado'};
$('bSet').onclick=()=>{back='menu';show('settings')};$('bPSet').onclick=()=>{back='pause';show('settings')};$('bCred').onclick=()=>{back='menu';show('credits')};
document.querySelectorAll('.back').forEach(b=>b.onclick=()=>show(back));
$('bPause').onclick=()=>{mode='pause';show('pause')};$('bRes').onclick=resume;$('bQuit').onclick=toMenu;$('bSkip').onclick=()=>Cine.finish();
$('vol').oninput=e=>Snd.setVol(+e.target.value);
$('shad').onchange=e=>{renderer.shadowMap.enabled=World.torch.castShadow=e.target.checked;scene.traverse(o=>o.material&&(o.material.needsUpdate=true))};
$('bUse').onpointerdown=()=>use();$('bBlue').onpointerdown=()=>use('blue');$('bOrange').onpointerdown=()=>use('orange');
$('bRun').onpointerdown=()=>{run=!run;$('bRun').textContent=run?'A correr':'Correr'};
let sid=null,lid=null,sx,sy;
addEventListener('pointerdown',e=>{if(mode!=='play'||e.target.closest('button'))return;if(e.clientX<innerWidth/2){if(sid===null){sid=e.pointerId;sx=e.clientX;sy=e.clientY;Object.assign($('stick').style,{left:sx-55+'px',bottom:innerHeight-sy-55+'px'})}}else if(lid===null){lid=e.pointerId;e.target.lx=e.clientX;lx=e.clientX;ly=e.clientY}});
let lx,ly;addEventListener('pointermove',e=>{if(e.pointerId===sid){const x=(e.clientX-sx)/50,y=(e.clientY-sy)/50,l=Math.max(1,Math.hypot(x,y));move.x=x/l;move.y=y/l;$('stick').firstElementChild.style.translate=`${move.x*35}px ${move.y*35}px`}
if(e.pointerId===lid&&mode==='play'){const k=$('sens').value/1000;yaw-=(e.clientX-lx)*k;pitch=Math.max(-1.2,Math.min(1.2,pitch-(e.clientY-ly)*k));lx=e.clientX;ly=e.clientY}});
const up=e=>{if(e.pointerId===sid){sid=null;move.x=move.y=0;$('stick').firstElementChild.style.translate='0 0'}if(e.pointerId===lid)lid=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='KeyE')use();if(e.code==='KeyQ')use('blue');if(e.code==='KeyR')use('orange')});addEventListener('keyup',e=>keys[e.code]=0);
function loop(now){requestAnimationFrame(loop);if(typeof Net==="undefined"||typeof V4==="undefined")return;const dt=Math.min(.05,(now-last)/1000||0);last=now;
const online=Net.live();if(mode==='pause'&&!online)return renderer.render(scene,camera);t+=dt;Anim.update(dt);
if(mode==='play'){let mx=move.x+(keys.KeyD||0)-(keys.KeyA||0),mz=move.y+(keys.KeyS||0)-(keys.KeyW||0);const l=Math.hypot(mx,mz);
if(l>.1){const fast=run||keys.ShiftLeft,v=(fast?6:3.5)*dt/Math.max(1,l),dx=(mx*Math.cos(yaw)+mz*Math.sin(yaw))*v,dz=(mz*Math.cos(yaw)-mx*Math.sin(yaw))*v;
if(!World.solid(pos.x+dx+Math.sign(dx)*.5,pos.z))pos.x+=dx;if(!World.solid(pos.x,pos.z+dz+Math.sign(dz)*.5))pos.z+=dz;
const o=Math.sin(bob);bob+=dt*(fast?13:8);if(o>0&&Math.sin(bob)<=0)Snd.step()}}
if(mode!=='cine'&&mode!=='dead'&&mode!=='menu'){camera.position.set(pos.x,1.7+Math.sin(bob)*.06,pos.z);camera.rotation.set(pitch,yaw,0)}
if(mode==='menu'){camera.position.set(20,2,50);camera.rotation.set(0,Math.sin(t*.2)*.6,0)}
if(S.door1&&mode!=='cine'&&mode!=='menu'){if(!Net.guest)Monster.ai(dt,[...(mode==='dead'?[]:[pos]),...Net.others()]);
const m=Monster.mesh.position;if(mode==='play'&&Monster.active&&Math.hypot(m.x-pos.x,m.z-pos.z)<1.2)caught()}
Monster.animate(t);Yellow.update(dt);Yellow.boss(dt,t);Horror.update(dt,t);V4.update(dt);Net.tick(dt);World.flicker-=dt;
World.lamps.forEach((l,i)=>l.intensity=(World.flicker>0||Monster.chase||i===3)&&Math.random()<.15?.1:.8);
World.gears.forEach(g=>g.rotation.z+=S.power?dt:0);World.items.core.rotation.y+=dt;World.dust.position.y=Math.sin(t*.3)*.2;
renderer.render(scene,camera)}requestAnimationFrame(loop);
