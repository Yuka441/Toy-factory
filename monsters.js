const Monster={mesh:null,limbs:[],active:false,chase:false,lost:0,wait:0,path:[],think:0,
build(scene){const g=this.mesh=new THREE.Group(),cloth=new THREE.MeshStandardMaterial({color:0x3a2233,roughness:1}),eye=new THREE.MeshBasicMaterial({color:0xff1a0a}),tooth=new THREE.MeshBasicMaterial({color:0xcfc6a8}),dark=new THREE.MeshBasicMaterial({color:0x050000});
const add=(geo,m,x,y,z,p=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
add(new THREE.CylinderGeometry(.22,.42,1.4,7),cloth,0,2,0);
const h=this.head=new THREE.Group();h.position.y=3;g.add(h);add(new THREE.IcosahedronGeometry(.48,1),cloth,0,0,0,h);
add(new THREE.SphereGeometry(.11,8,8),eye,-.18,.12,.43,h);add(new THREE.TorusGeometry(.09,.03,6,10),dark,.19,.12,.45,h);
add(new THREE.BoxGeometry(.6,.24,.1),dark,0,-.18,.43,h);
for(let i=0;i<7;i++)for(const[y,rx]of[[-.09,Math.PI],[-.27,0]])add(new THREE.ConeGeometry(.04,.13,4),tooth,-.25+i*.083,y,.5,h).rotation.x=rx;
for(const s of[-1,1])add(new THREE.ConeGeometry(.13,.9,6),cloth,s*.28,.75,0,h).rotation.z=-s*(s>0?1:.25);
for(const[x,y,len]of[[-.45,2.6,2.2],[.45,2.6,2.2],[-.2,1.4,1.4],[.2,1.4,1.4]]){const p=new THREE.Group();p.position.set(x,y,0);g.add(p);add(new THREE.CylinderGeometry(.09,.05,len,6),cloth,0,-len/2,0,p);
for(let i=-1;i<2;i++)add(new THREE.ConeGeometry(.035,.3,4),tooth,i*.07,-len-.05,.05,p).rotation.x=Math.PI;this.limbs.push(p)}
g.visible=false;scene.add(g)},
spawn(x,z){this.mesh.position.set(x,0,z);this.mesh.visible=this.active=true;this.chase=false;this.path=[];Snd.growl()},
vanish(){this.mesh.visible=this.active=this.chase=false;this.wait=15},
animate(t){if(this.mixer)this.mixer.update(Math.max(0,t-(this.last||t))*(this.chase?1.8:1));this.last=t;this.head.rotation.z=Math.sin(t*3)*.15+(Math.random()<.02?.5:0);const s=this.chase?11:4;this.limbs.forEach((l,i)=>l.rotation.x=Math.sin(t*s+(i%3?Math.PI:0))*(this.chase?.9:.4));this.mesh.rotation.z=Math.sin(t*s/2)*.06},
ai(dt,players){if(!this.active){if((this.wait-=dt)<0)this.spawn(36,24);return}
const p=this.mesh.position;let best=null,d=99;for(const q of players){if(q.z<20||q.z>38)continue;const n=Math.hypot(q.x-p.x,q.z-p.z);if(n<d){d=n;best=q}}
const seen=best&&d<14&&World.sight(p,best);
if(seen){if(!this.chase){Snd.scare()}this.chase=true;this.lost=0;this.goal=best}else if(this.chase&&(this.lost+=dt)>5){this.vanish();return}
if((this.think-=dt)<0){this.think=.5;if(seen)this.goal={x:best.x,z:best.z};else if(!this.path.length)this.goal=World.randomCell();
this.path=World.path(p,this.goal)}
const n=this.path[0]||(seen&&best);if(!n)return;const dx=n.x-p.x,dz=n.z-p.z,l=Math.hypot(dx,dz);
if(l<.3){this.path.shift();return}const v=Math.min(l,(this.chase?4.6:2)*dt);p.x+=dx/l*v;p.z+=dz/l*v;this.mesh.rotation.y=Math.atan2(dx,dz)}};
