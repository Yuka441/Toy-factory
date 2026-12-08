const Anim={list:[],
add(dur,fn,done){this.list.push({t:0,dur,fn,done})},
update(dt){for(const a of [...this.list]){a.t+=dt;const k=Math.min(1,a.t/a.dur);a.fn(k*k*(3-2*k));if(k===1){this.list.splice(this.list.indexOf(a),1);a.done&&a.done()}}},
door(mesh,open){const from=mesh.position.y,to=open?6:2;if(from!==to){Snd.door();this.add(1.4,k=>mesh.position.y=from+(to-from)*k)}},
fall(mesh){const y=mesh.position.y;this.add(.7,k=>{mesh.position.y=y+(.4-y)*k*k;mesh.rotation.z=k*2},()=>Snd.step())},
hand(cam,color,target){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.3});
const arm=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1,6),m),palm=new THREE.Mesh(new THREE.BoxGeometry(.22,.22,.08),m);
for(let i=-1;i<2;i++){const f=new THREE.Mesh(new THREE.BoxGeometry(.05,.14,.05),m);f.position.set(i*.07,.17,0);palm.add(f)}
g.add(arm,palm);cam.parent.add(g);Snd.hand();
const side=color===0x39a0ff?-1:1;
this.add(.6,k=>{const a=cam.localToWorld(new THREE.Vector3(side*.36,-.27,-.65));const p=a.clone().lerp(target,Math.sin(k*Math.PI));palm.position.copy(p);palm.lookAt(a);
arm.position.copy(a).add(p).multiplyScalar(.5);arm.scale.y=a.distanceTo(p)||.01;arm.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),p.clone().sub(a).normalize())},()=>g.parent.remove(g))}};
