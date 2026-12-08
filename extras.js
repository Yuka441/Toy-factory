// Texturas e modelo CC0/MIT do repositório three.js; se falharem, ficam os de recurso.
const CDN='https://raw.githubusercontent.com/mrdoob/three.js/r128/examples/';
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
function photo(m,file,rx,ry,key='map'){new THREE.TextureLoader().load(CDN+'textures/'+file,x=>{x.wrapS=x.wrapT=THREE.RepeatWrapping;x.repeat.set(rx,ry);x.anisotropy=4;m[key]=x;m.needsUpdate=true})}
const {wall,floor}=World.mats;
photo(wall,'brick_diffuse.jpg',1,1);photo(wall,'brick_bump.jpg',1,1,'bumpMap');wall.color.setHex(0xaa9088);wall.bumpScale=.08;
photo(floor,'hardwood2_diffuse.jpg',8,10);photo(floor,'hardwood2_bump.jpg',8,10,'bumpMap');photo(floor,'hardwood2_roughness.jpg',8,10,'roughnessMap');floor.color.setHex(0x998877);floor.metalness=.1;floor.bumpScale=.04;
const crate=mat(0xbbaa99);photo(crate,'crate.gif',1,1);World.boxes.forEach(b=>b.material=crate);
for(const[x,z]of[[5,34],[6.2,34.2],[35,38],[27,46.5],[13,50]])box(1.2,1.2,1.2,crate,x,.6,z);
const rust=mat(0x6e3b22,{metalness:.8,roughness:.5});
for(const z of[22.3,25.7,34.5]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,36,8),rust);p.rotation.z=Math.PI/2;p.position.set(20,3.7,z);scene.add(p)}
for(let z=19;z<52;z+=5)box(40,.25,.3,rust,20,3.9,z);
// sala do boss com teto alto
for(let r=0;r<5;r++)[...MAP[r]].forEach((c,i)=>{if(c!=='.')box(4,4,4,wall,i*4,6,r*4)});
box(44,.2,16,mat(0x0c0a09),20,8.1,6);
const boss=Monster.mesh.clone();boss.scale.set(2,2,2);boss.position.set(20,0,3.6);boss.visible=true;
boss.traverse(o=>{if(o.isMesh&&o.material.color.getHex()===0x3a2233)o.material=mat(0x6b1420,{roughness:.8})});scene.add(boss);
[[2.3,8],[37.7,8],[2.3,13]].forEach(([x,z],i)=>World.items['l'+(i+1)]=box(.5,.9,.3,mat(0xcc2222,{emissive:0x550000}),x,1.8,z));
const limbs=boss.children.slice(-4);
const ring=new THREE.Mesh(new THREE.RingGeometry(1.8,2.3,24),new THREE.MeshBasicMaterial({color:0xff2200,side:THREE.DoubleSide}));
ring.rotation.x=-Math.PI/2;ring.visible=false;scene.add(ring);
// brinquedo amarelo: só se mexe quando ninguém olha
const Yellow={g:new THREE.Group(),mixer:null,moving:false,safe:0,slam:3,hit:0,
reset(){this.g.position.set(4,0,24)},
strike(x,z){ring.position.set(x,.05,z);ring.visible=true;this.hit=1.3;Snd.growl()}};
const dummy=box(.8,2,.5,mat(0xe8b21e),0,1,0);Yellow.g.add(dummy);scene.add(Yellow.g);Yellow.g.visible=false;Yellow.reset();
if(THREE.GLTFLoader)new THREE.GLTFLoader().load(CDN+'models/gltf/RobotExpressive/RobotExpressive.glb',r=>{
Yellow.g.remove(dummy);r.scene.scale.setScalar(.5);r.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});Yellow.g.add(r.scene);
Yellow.mixer=new THREE.AnimationMixer(r.scene);Yellow.mixer.clipAction(THREE.AnimationClip.findByName(r.animations,'Walking')).play()});
Yellow.update=function(dt){const on=!!(S.power&&!S.door2&&mode!=='menu'&&mode!=='cine'),p=this.g.position;this.g.visible=on;this.safe-=dt;
if(on&&!Net.guest){const all=[{x:pos.x,z:pos.z,yaw},...Net.others()].filter(q=>q.z>20&&q.z<38);
const watched=all.some(q=>{const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz)||1;return(-Math.sin(q.yaw)*dx-Math.cos(q.yaw)*dz)/d>.6&&World.sight(q,p)});
const aim=all.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];this.moving=!!aim&&!watched;
if(this.moving){const n=World.path(p,aim)[0]||aim,dx=n.x-p.x,dz=n.z-p.z,l=Math.hypot(dx,dz);if(l>.1){const v=Math.min(l,2.8*dt);p.x+=dx/l*v;p.z+=dz/l*v;this.g.rotation.y=Math.atan2(dx,dz)}}}
if(this.mixer&&this.moving)this.mixer.update(dt*1.6);
if(on&&mode==='play'&&this.safe<0&&Math.hypot(p.x-pos.x,p.z-pos.z)<1.2)caught(p)};
Yellow.boss=function(dt,t){boss.visible=!S.end;boss.rotation.z=Math.sin(t*1.5)*.05;
limbs.forEach((l,i)=>l.rotation.x=i<2?Math.sin(t*2+i*3)*.8-.4:0);
const fighting=S.door2&&!S.end&&mode!=='menu'&&mode!=='cine';if(!fighting){ring.visible=false;this.hit=0;return}
boss.rotation.y=Math.atan2(pos.x-20,pos.z-3.6);
if(!Net.guest&&(this.slam-=dt)<0){this.slam=3.5;const all=[pos,...Net.others()].filter(q=>q.z<14);if(all.length){const q=all[Math.floor(Math.random()*all.length)];this.strike(q.x,q.z);Net.send({k:[q.x,q.z]})}}
if(this.hit>0&&(this.hit-=dt)<=0){ring.visible=false;Snd.scare();if(mode==='play'&&this.safe<0&&Math.hypot(pos.x-ring.position.x,pos.z-ring.position.z)<2.2)caught(boss.position)}};
