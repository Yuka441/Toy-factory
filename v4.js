const KK='https://raw.githubusercontent.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0/15b62b9bad122f72926c10fb14d622c73819fa54/addons/kaykit_character_pack_skeletons/Characters/gltf/';
const warped=[];
function skeleton(name,parent,scale,done){const loader=new THREE.GLTFLoader(),file=name==='Mage'?'boss.glb':'monster.glb';
const ready=own=>r=>{const o=r.scene;
const all=r.animations.find(a=>a.name==='allanimations');
if(all){const cut=(n,a,b)=>THREE.AnimationUtils.subclip(all,n,a,b,30);r.animations=[cut('idle',0,54),cut('walk',132,173),cut('run',132,173),cut('attack',336,396)]}parent.children.forEach(c=>c.visible=false);
const night=r.animations.find(a=>a.name==='Armature|ArmatureAction');
if(night){const slam=night.clone();slam.name='attack';slam.uuid=THREE.MathUtils.generateUUID();night.name='idle';r.animations=[night,slam]}
if(night){o.scale.setScalar(3.7/945);o.position.y=.07}else if(all){o.scale.setScalar(3.4/297)}else if(own){const b=new THREE.Box3().setFromObject(o),k=3.3*(parent===boss?1:1.05)/(b.max.y-b.min.y||1);o.scale.setScalar(k);o.position.y=-b.min.y*k}else o.scale.setScalar(scale);
o.traverse(n=>{if(n.isMesh){n.frustumCulled=false;n.castShadow=true;if(!own){
if(/glow/i.test(n.material.name))n.material=new THREE.MeshBasicMaterial({color:0xff1500,skinning:!!n.isSkinnedMesh});
else{n.material=n.material.clone();n.material.color.setHex(0x6e5a4c);n.material.roughness=1}}}
if(!own&&n.isBone){if(/^(upper|lower)arm/i.test(n.name))warped.push([n,1.25]);if(/^head/i.test(n.name))warped.push([n,.75])}});
parent.add(o);const eyes=new THREE.PointLight(0xff2200,.9,6);eyes.position.set(0,2.4,.8);parent.add(eyes);
const mixer=new THREE.AnimationMixer(o),clip=(...names)=>{let c;for(const n of names)c=c||THREE.AnimationClip.findByName(r.animations,n);
const kind=/run/i.test(names[0])?/run/i:/walk/i.test(names[0])?/walk/i:/spell/i.test(names[0])?/attack|spell/i:/idle/i;
c=c||r.animations.find(x=>kind.test(x.name))||r.animations[0];if(!c)return{play(){},setEffectiveWeight(){}};const act=mixer.clipAction(c);if(night&&c.name==='attack')act.timeScale=2.5;if(all)act.timeScale=c.name==='run'?2.2:c.name==='walk'?1.15:1;return act};
done&&done(mixer,clip,o)};
loader.load(file,ready(true),undefined,()=>loader.load(KK+'Skeleton_'+name+'.glb',ready(false),undefined,()=>say('Sem ligação ao modelo 3D: a usar o monstro de recurso')))}
let bite,walk,run2,foe,king,idle,cast;
skeleton('Warrior',Monster.mesh,1.4,(m,clip)=>{foe=m;walk=clip('Walking_D_Skeletons','Walking_A');run2=clip('Running_A');walk.play();run2.play()});
skeleton('Mage',boss,1.3,(m,clip)=>{king=m;idle=clip('Idle');cast=clip('Spellcast_Raise','Spellcast_Shoot');idle.play();cast.play()});
skeleton('Warrior',face,1.4,(m,clip,o)=>{o.position.set(0,-2.9,-.5);bite=m;clip('attack','Idle').play();m.update(0)});
// texturas: primeiro sujidade em tudo, depois fotografias CC0 da Poly Haven
const grime=tex('#c8c2b8','#8a847a');
scene.traverse(o=>{const m=o.material;if(o.isMesh&&m.isMeshStandardMaterial&&!m.map){m.map=grime;m.needsUpdate=true}});
function ph(id,list,r=1){new THREE.TextureLoader().load(`https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${id}/${id}_diff_1k.jpg`,x=>{x.wrapS=x.wrapT=THREE.RepeatWrapping;x.repeat.set(r,r);list.forEach(m=>{m.map=x;m.bumpMap=x;m.bumpScale=.05;m.needsUpdate=true})})}
const metals=new Set(),woods=new Set();scene.traverse(o=>{const m=o.material;if(o.isMesh&&m.isMeshStandardMaterial&&m!==World.mats.floor&&m!==World.mats.wall){if(m.metalness>.5)metals.add(m);else if(m.map===grime)woods.add(m)}});
ph('rusty_metal_02',[...metals]);ph('brown_planks_03',[...woods]);ph('red_brick_03',[World.mats.wall]);ph('concrete_floor_worn_001',[World.mats.floor],14);
// Braços-Mola: mochila, cabos e palmas luminosas
for(const[k,g]of Object.entries(gloves)){const s=k==='blue'?-1:1,c=k==='blue'?0x39a0ff:0xff8a1f;
const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,.35),new THREE.Vector3(s*.18,-.12,.45),new THREE.Vector3(s*.1,-.45,.6)]);
g.add(new THREE.Mesh(new THREE.TubeGeometry(curve,14,.022,6),mat(0x151515)));
const palm=new THREE.Mesh(new THREE.CircleGeometry(.045,14),new THREE.MeshBasicMaterial({color:c}));palm.rotation.x=-Math.PI/2;palm.position.set(0,.032,-.09);g.add(palm)}
// asa leste: dois fusíveis
for(const[k,x,z]of[['f1',84,20],['f2',84,48]])World.items[k]=box(.4,.8,.4,mat(0x33ddff,{emissive:0x116688}),x,1.4,z);
for(const[x,z]of[[72,20],[84,34],[72,46]]){const l=new THREE.PointLight(0x8866ff,.8,16);l.position.set(x,3.5,z);scene.add(l)}
for(let i=0;i<14;i++)box(1,1+Math.random(),1,mat(0x777066,{map:grime}),68+(i%4)*5.3,.6,i<7?18.6:50.4);
const V4={update(dt){const moving=Monster.active;
if(foe){walk.setEffectiveWeight(Monster.chase?0:1);run2.setEffectiveWeight(Monster.chase?1:0);if(moving)foe.update(dt)}
if(king){const hit=Yellow.hit>0;idle.setEffectiveWeight(hit?0:1);cast.setEffectiveWeight(hit?1:0);king.update(dt)}
if(bite&&face.visible)bite.update(dt);
for(const[n,k]of warped)n.scale.setScalar(k);
if(foe&&Math.random()<.015)Monster.mesh.rotation.z=(Math.random()-.5)*.35;
World.items.f1.visible=!S.f1;World.items.f2.visible=!S.f2;
if(Cine.on&&Monster.chase){camera.position.x+=(Math.random()-.5)*.06;camera.position.y+=(Math.random()-.5)*.06}}};
Cine.chase=function(end){Monster.spawn(36,24);this.play([
[1.8,'O gerador acordou-o.',()=>{World.flicker=5;this.fly([20,1.7,24],[22,1.4,24],1.8,[36,2.5,24])}],
[2.2,'FOGE!',()=>{Monster.chase=true;Snd.scare();const p=Monster.mesh.position;Anim.add(2.2,k=>{p.x=36-10*k;camera.lookAt(p.x,2.4,24)})}]],
()=>{Monster.mesh.position.set(4,0,24);Monster.chase=true;Monster.lost=0;Monster.goal={x:pos.x,z:pos.z};Monster.path=World.path(Monster.mesh.position,pos);end()})};
