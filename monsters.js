animate(t){
  if(this.mixer)this.mixer.update(Math.max(0,t-(this.last||t))*(this.chase?2:1));
  this.last=t;
  this.head.rotation.z=Math.sin(t*3)*.18+(Math.random()<.02?.6:0);
  this.head.rotation.y=Math.sin(t*1.5)*.25;
  const s=this.chase?13:4.5;
  this.limbs.forEach((l,i)=>l.rotation.x=Math.sin(t*s+(i%3?Math.PI:0))*(this.chase?1.1:.4));
  this.mesh.rotation.z=Math.sin(t*s/2)*(this.chase?.12:.06);
  // glow dos olhos
  const eyes=this.mesh.children.find(c=>c.isPointLight);
  if(eyes)eyes.intensity=1.5+Math.random()*.8+(this.chase?1.5:0);
},
ai(dt,players){
  if(!this.active){
    if((this.wait-=dt)<0)this.spawn(36,24);
    return;
  }
  const p=this.mesh.position;
  let best=null,d=99;
  for(const q of players){
    if(q.z<20||q.z>38)continue;
    const n=Math.hypot(q.x-p.x,q.z-p.z);
    if(n<d){d=n;best=q}
  }
  const seen=best&&d<16&&World.sight(p,best);
  if(seen){
    if(!this.chase)Snd.scare();
    this.chase=true;this.lost=0;this.goal=best;
  }else if(this.chase&&(this.lost+=dt)>5){
    this.vanish();return;
  }
  if((this.think-=dt)<0){
    this.think=.5;
    if(seen)this.goal={x:best.x,z:best.z};
    else if(!this.path.length)this.goal=World.randomCell();
    this.path=World.path(p,this.goal);
  }
  const n=this.path[0]||(seen&&best);
  if(!n)return;
  const dx=n.x-p.x,dz=n.z-p.z,l=Math.hypot(dx,dz);
  if(l<.3){this.path.shift();return}
  const v=Math.min(l,(this.chase?5.2:2)*dt);
  p.x+=dx/l*v;p.z+=dz/l*v;
  this.mesh.rotation.y=Math.atan2(dx,dz);
}