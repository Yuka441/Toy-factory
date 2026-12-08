// Braços-Mola: luvas originais sempre visíveis
const gloves={};
for(const[name,color,s]of[['blue',0x2a7fd8,-1],['orange',0xe8741a,1]]){const g=new THREE.Group(),m=mat(color,{roughness:.5,emissive:color,emissiveIntensity:.12}),steel=mat(0x777777,{metalness:.8,roughness:.3});
const add=(geo,ma,x,y,z)=>{const o=new THREE.Mesh(geo,ma);o.position.set(x,y,z);g.add(o);return o};
add(new THREE.CylinderGeometry(.055,.07,.4,10),steel,0,0,.18).rotation.x=Math.PI/2;
for(let i=0;i<3;i++)add(new THREE.TorusGeometry(.075,.014,6,14),m,0,0,.05+i*.1);
add(new THREE.BoxGeometry(.17,.06,.15),m,0,0,-.09);
for(let i=0;i<4;i++)add(new THREE.BoxGeometry(.033,.04,.11),m,-.062+i*.041,.005,-.21).rotation.x=.25;
add(new THREE.BoxGeometry(.04,.04,.1),m,-s*.11,0,-.1).rotation.y=s*.6;
g.position.set(s*.36,-.27,-.6);g.rotation.set(.15,s*.12,0);camera.add(g);gloves[name]=g}
const launch=Anim.hand;Anim.hand=function(cam,color,target){const g=gloves[color===0x39a0ff?'blue':'orange'];g.visible=false;setTimeout(()=>g.visible=true,600);launch.call(this,cam,color,target)};
// susto de perto
const face=Monster.head.clone();face.position.set(0,-.05,-1.1);face.visible=false;camera.add(face);
const veil=document.createElement('div');veil.style.cssText='position:fixed;inset:0;pointer-events:none;box-shadow:inset 0 0 120px 40px #000';document.body.insertBefore(veil,$('hud'));
const arrow=document.createElement('div');arrow.style.cssText='position:fixed;left:50%;top:84px;color:#d9a13b';$('hud').append(arrow);
const label={card:'Cartão',door1:'Porta',note:'Nota',source:'Bateria',gen:'Gerador',pad:'Teclado',core:'Núcleo',tape:'Cassete',l1:'Alavanca',l2:'Alavanca',l3:'Alavanca'};
let beat=0;
const Horror={scare(){face.visible=true;setTimeout(()=>face.visible=false,900)},
update(dt,t){const playing=mode==='play';for(const k in gloves)camera.children.includes(gloves[k])&&(gloves[k].position.y=-.27+Math.sin(bob)*.012);
if(face.visible){face.position.x=(Math.random()-.5)*.08;face.position.z=-.9+Math.random()*.1;face.rotation.z=(Math.random()-.5)*.3}
const m=Monster.mesh.position,d=Monster.active?Math.hypot(m.x-pos.x,m.z-pos.z):99,fear=playing?Math.max(0,1-d/18):0;
veil.style.boxShadow=`inset 0 0 ${120+fear*60}px ${40+fear*30}px rgba(${Math.round(fear*130)},0,0,${.8+fear*.2})`;
World.torch.intensity=fear>.3&&Math.random()<fear*.2?.15:1.2;
if(fear>0&&(beat-=dt)<0){beat=1.1-fear*.75;Snd.tone(60,.15,'sine',.5,35);if(d<12)Snd.step()}
const id=playing&&aim(3.5),far=playing&&!id&&aim(14);
$('dot').textContent=id?'◉ '+label[id]:far?'○ '+label[far]:'+';$('bUse').style.background=id?'#8a6a3f':'';
const goal=!S.card?'card':!S.door1?'door1':!S.power?(S.energy?'gen':'source'):!S.door2?(S.note?'pad':'note'):!S.l1?'l1':!S.l2?'l2':!S.l3?'l3':'core',o=allTargets()[goal].position;
const a=Math.atan2(o.x-pos.x,-(o.z-pos.z))+yaw;arrow.style.transform=`translateX(-50%) rotate(${a}rad)`;arrow.textContent='▲'}};
// modelo opcional: coloca um ficheiro monster.glb junto ao index.html
if(THREE.GLTFLoader)new THREE.GLTFLoader().load('monster.glb',r=>{const b=new THREE.Box3().setFromObject(r.scene),k=3.4/(b.max.y-b.min.y||1);
r.scene.scale.setScalar(k);r.scene.position.y=-b.min.y*k;Monster.mesh.children.forEach(c=>c.visible=false);Monster.mesh.add(r.scene);
const clip=r.animations.find(c=>/run|walk/i.test(c.name))||r.animations[0];if(clip){Monster.mixer=new THREE.AnimationMixer(r.scene);Monster.mixer.clipAction(clip).play()}},undefined,()=>{});
// zona secreta e laboratório
World.items.tape=box(.6,.4,.15,mat(0x111111,{emissive:0x661111}),56,1.4,48);
for(const[x,z]of[[48,22],[60,28],[48,36],[52,46]]){const l=new THREE.PointLight(x>50?0x55ff88:0xff4433,.7,14);l.position.set(x,3.5,z);scene.add(l)}
const glass=mat(0x3aff8a,{transparent:true,opacity:.35,emissive:0x0a5528});
for(const[x,z]of[[45.2,18.8],[62,18.8],[62,30],[45,45],[62,50]]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,2.6,12),glass);c.position.set(x,1.3,z);scene.add(c)}
