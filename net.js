const Net={peer:null,conn:null,guest:false,mate:null,friend:null,acc:0,
live(){return!!(this.conn&&this.conn.open)},
send(d){if(this.live())this.conn.send(d)},state(){this.send({s:S})},
others(){return this.live()&&this.friend?[this.friend]:[]},
close(){const p=this.peer;this.peer=this.conn=this.friend=null;this.guest=false;p&&p.destroy();if(this.mate)this.mate.visible=false},
wire(c){this.conn=c;c.on('data',d=>{if(this.conn!==c)return;
if(d.p){this.friend={x:d.p[0],z:d.p[1],yaw:d.p[2]};this.mate.visible=true;this.mate.position.set(d.p[0],1,d.p[1]);this.mate.rotation.y=d.p[2]}
if(d.r&&!this.guest){Monster.vanish();Yellow.reset()}
if(d.k&&this.guest)Yellow.strike(...d.k);
if(d.y&&this.guest){Yellow.g.position.set(d.y[0],0,d.y[1]);Yellow.g.rotation.y=d.y[2];Yellow.moving=!!d.y[3]}
if(d.a&&!this.guest&&d.a in S)act(d.a);
if(d.s&&this.guest)setState(d.s);
if(d.m&&this.guest&&mode!=='cine'){const[x,z,on,ch]=d.m;if(on&&ch&&!Monster.chase)Snd.scare();Monster.mesh.position.set(x,0,z);Monster.mesh.visible=Monster.active=!!on;Monster.chase=!!ch}});
c.on('close',()=>{if(this.conn!==c)return;say('O outro jogador saiu');this.mate.visible=false;this.conn=this.friend=null;if(this.guest&&!S.end)toMenu()})},
tick(dt){if(!this.live()||(this.acc+=dt)<.08)return;this.acc=0;this.send({p:[pos.x,pos.z,yaw]});
if(!this.guest){const m=Monster.mesh.position;this.send({m:[m.x,m.z,+Monster.active,+Monster.chase]});const y=Yellow.g;this.send({y:[y.position.x,y.position.z,y.rotation.y,+Yellow.moving]})}},
host(){this.close();Snd.init();const code=Math.random().toString(36).slice(2,7).toUpperCase().padEnd(5,'X');$('net').textContent='A criar sala...';
this.peer=new Peer('tfactory-'+code);this.peer.on('open',()=>$('net').textContent='Código da sala: '+code+'. À espera do teu amigo...');
this.peer.on('connection',c=>{if(this.conn)return c.on('open',()=>c.close());this.wire(c);c.on('open',()=>{start();this.state();say('O teu amigo entrou')})});this.peer.on('error',e=>$('net').textContent='Erro de ligação: '+e.type)},
join(){const code=$('code').value.trim().toUpperCase();if(code.length!==5)return $('net').textContent='Escreve o código de 5 caracteres';
this.close();Snd.init();this.guest=true;$('net').textContent='A ligar...';this.peer=new Peer();
this.peer.on('open',()=>{const c=this.peer.connect('tfactory-'+code,{reliable:true});this.wire(c);c.on('open',()=>start())});this.peer.on('error',e=>$('net').textContent='Não foi possível entrar: '+e.type)}};
Net.mate=new THREE.Group();{const b=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,1.4,8),mat(0xff8a1f)),h=new THREE.Mesh(new THREE.SphereGeometry(.28,10,8),mat(0xe0b090));h.position.y=.95;Net.mate.add(b,h)}
Net.mate.visible=false;scene.add(Net.mate);
$('bHost').onclick=()=>Net.host();$('bJoin').onclick=()=>Net.join();
