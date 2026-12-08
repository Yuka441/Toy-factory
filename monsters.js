const Monster={mesh:null,limbs:[],active:false,chase:false,lost:0,wait:0,path:[],think:0,
build(scene){const g=this.mesh=new THREE.Group(),blue=new THREE.MeshStandardMaterial({color:0x1d4fbf,roughness:.9}),eye=new THREE.MeshBasicMaterial({color:0xfff2a0}),dark=new THREE.MeshBasicMaterial({color:0x200000});
const add=(geo,m,x,y,z,p=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
add(new THREE.CylinderGeometry(.3,.45,1.3,8),blue,0,2,0);add(new THREE.SphereGeometry(.5,12,10),blue,0,3.05,0);
for(const x of[-.18,.18])add(new THREE.SphereGeometry(.1,8,8),eye,x,3.15,.43);add(new THREE.BoxGeometry(.5,.1,.1),dark,0,2.85,.46);
for(const[x,y,len]of[[-.5,2.6,2],[.5,2.6,2],[-.2,1.4,1.4],[.2,1.4,1.4]]){const p=new THREE.Group();p.position.set(x,y,0);g.add(p);add(new THREE.BoxGeometry(.15,len,.15),blue,0,-len/2,0,p);this.limbs.push(p)}
g.visible=false;scene.add(g)},
spawn(x,z){this.mesh.position.set(x,0,z);this.mesh.visible=this.active=true;this.chase=false;this.path=[];Snd.growl()},
vanish(){this.mesh.visible=this.active=this.chase=false;this.wait=15},
animate(t){const s=this.chase?11:4;this.limbs.forEach((l,i)=>l.rotation.x=Math.sin(t*s+(i%3?Math.PI:0))*(this.chase?.9:.4));this.mesh.rotation.z=Math.sin(t*s/2)*.06},
ai(dt,players){if(!this.active){if((this.wait-=dt)<0)this.spawn(36,24);return}
const p=this.mesh.position;let best=null,d=99;for(const q of players){if(q.z<20||q.z>38)continue;const n=Math.hypot(q.x-p.x,q.z-p.z);if(n<d){d=n;best=q}}
const seen=best&&d<14&&World.sight(p,best);
if(seen){if(!this.chase){Snd.scare()}this.chase=true;this.lost=0;this.goal=best}else if(this.chase&&(this.lost+=dt)>5){this.vanish();return}
if((this.think-=dt)<0){this.think=.5;if(seen)this.goal={x:best.x,z:best.z};else if(!this.path.length)this.goal=World.randomCell();
this.path=World.path(p,this.goal)}
const n=this.path[0]||(seen&&best);if(!n)return;const dx=n.x-p.x,dz=n.z-p.z,l=Math.hypot(dx,dz);
if(l<.3){this.path.shift();return}const v=Math.min(l,(this.chase?4.6:2)*dt);p.x+=dx/l*v;p.z+=dz/l*v;this.mesh.rotation.y=Math.atan2(dx,dz)}};
