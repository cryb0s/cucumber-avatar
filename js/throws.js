/* Throw object: chat throws something at the avatar. One redeem, and a random object from the pool.
   Soft ones (tomato, peach, plum, water balloon) splat: they squash against the skin, leave a stain
   painted onto it, spray juice and run down it. Solid ones (rubber duck, tennis ball, frying pan)
   bonk, bounce off and fall away, and the avatar sees stars.
   Part of the cucumber avatar. Plain scripts share one global scope,
   so the load order in index.html matters. */

var TH_MAX=10,thActive=[],thQueue=[],thNext=0,thLast='';
var thP=new THREE.Vector3(),thN=new THREE.Vector3(),thA=new THREE.Vector3(),thB=new THREE.Vector3(),thE=new THREE.Vector3();
var thQa=new THREE.Quaternion(),thUpY=new THREE.Vector3(0,1,0),thUpZ=new THREE.Vector3(0,0,1);

/* the scene position of a spot on the skin (angle th around the body, height y) and the way straight out of it */
function thSpot(th,y,P,N){
 head.updateMatrixWorld();
 skinSpot(th,y,thA);dripWorld(thA,P);
 thA.x+=Math.sin(th)*.2;thA.z+=Math.cos(th)*.2;dripWorld(thA,N);N.sub(P).normalize();
}

/* ---------- the objects, all built from simple shapes ---------- */
function thMat(col,o){var m=new THREE.MeshPhysicalMaterial({color:col,roughness:.4,clearcoat:.5,clearcoatRoughness:.3});for(var k in o)m[k]=o[k];return m}
function thMesh(geo,mat,x,y,z,sx,sy,sz){var m=new THREE.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);if(sx)m.scale.set(sx,sy,sz);return m}

function buildTomato(){
 var g=new THREE.Group(),leaf=thMat(0x3f8a2a,{roughness:.7,clearcoat:0,side:THREE.DoubleSide});
 g.add(thMesh(new THREE.SphereGeometry(.2,24,16),thMat(0x9a1008,{roughness:.4,clearcoat:.8,clearcoatRoughness:.25,envMapIntensity:.45}),0,0,0,1,.88,1));
 for(var i=0;i<5;i++){var p=new THREE.Group();p.rotation.y=i/5*Math.PI*2;
  var l=thMesh(new THREE.ConeGeometry(.032,.12,4),leaf,.06,.172,0);l.rotation.z=-1.35;p.add(l);g.add(p)}
 g.add(thMesh(new THREE.CylinderGeometry(.012,.012,.07,6),leaf,0,.2,0));
 return g;
}
function buildPeach(){
 var g=new THREE.Group(),geo=new THREE.SphereGeometry(.21,26,18),p=geo.attributes.position,col=new Float32Array(p.count*3),c=new THREE.Color();
 for(var i=0;i<p.count;i++){
  /* orange-yellow on one side, rosy blush on the other */
  var b=Math.max(0,Math.min(1,(p.getX(i)/.21*.7+p.getY(i)/.21*.3+.15)*.8+.25));
  c.setRGB(.9-.1*b,.5-.27*b,.2-.03*b);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
 geo.setAttribute('color',new THREE.BufferAttribute(col,3));
 g.add(thMesh(geo,thMat(0xffffff,{vertexColors:true,roughness:.85,clearcoat:0}),0,0,0,1,.95,1));
 var lf=thMesh(new THREE.SphereGeometry(.07,10,8),thMat(0x4b9a2e,{roughness:.7,clearcoat:0}),.03,.2,0,1,.12,.45);lf.rotation.z=.4;g.add(lf);
 return g;
}
function buildPlum(){
 var g=new THREE.Group();
 g.add(thMesh(new THREE.SphereGeometry(.15,24,16),thMat(0x5a2250,{roughness:.3,clearcoat:.7,clearcoatRoughness:.15}),0,0,0,1,.95,1));
 g.add(thMesh(new THREE.CylinderGeometry(.008,.008,.06,6),thMat(0x4a3a22,{clearcoat:0}),0,.15,0));
 return g;
}
function buildBalloon(){
 var g=new THREE.Group(),m=thMat(0x6fb8ff,{roughness:.1,clearcoat:1,clearcoatRoughness:.05,transparent:true,opacity:.7});
 g.add(thMesh(new THREE.SphereGeometry(.2,24,16),m,0,0,0,1,1.12,1));
 g.add(thMesh(new THREE.ConeGeometry(.045,.1,10),m,0,.26,0));
 g.add(thMesh(new THREE.SphereGeometry(.03,8,6),m,0,.32,0));
 return g;
}
function buildDuck(){
 var g=new THREE.Group(),y=thMat(0xffd21f,{roughness:.3,clearcoat:.6,clearcoatRoughness:.2}),o=thMat(0xff8a1a,{roughness:.4}),k=thMat(0x111111,{clearcoat:0});
 g.add(thMesh(new THREE.SphereGeometry(.17,22,14),y,0,0,0,1.2,.85,.95));
 g.add(thMesh(new THREE.SphereGeometry(.105,20,14),y,.15,.16,0));
 g.add(thMesh(new THREE.SphereGeometry(.05,12,8),o,.25,.13,0,1.15,.45,1));
 [-1,1].forEach(function(s){g.add(thMesh(new THREE.SphereGeometry(.017,8,6),k,.2,.19,s*.07));
  g.add(thMesh(new THREE.SphereGeometry(.08,12,8),thMat(0xf2bd10,{roughness:.35}),-.02,.02,s*.15,1,.55,.4))});
 var t=thMesh(new THREE.ConeGeometry(.05,.13,10),y,-.21,.09,0);t.rotation.z=1.9;g.add(t);
 return g;
}
var thBallTex=null;
function buildTennis(){
 if(!thBallTex){
  var c=document.createElement('canvas');c.width=256;c.height=128;var x=c.getContext('2d');
  x.fillStyle='#c9dd2c';x.fillRect(0,0,256,128);
  for(var i=0;i<900;i++){x.fillStyle='rgba('+(i%2?'235,245,120,.18':'110,130,10,.15')+')';x.fillRect(Math.random()*256,Math.random()*128,2,2)}
  x.strokeStyle='rgba(250,250,245,.92)';x.lineWidth=6;x.lineCap='round';
  [[.3,1],[.7,-1]].forEach(function(q){x.beginPath();for(var u=0;u<=256;u+=4){var yy=128*q[0]+Math.sin(u/256*Math.PI*2)*128*.2*q[1];u?x.lineTo(u,yy):x.moveTo(u,yy)}x.stroke()});
  thBallTex=new THREE.CanvasTexture(c);thBallTex.encoding=THREE.sRGBEncoding;
 }
 var g=new THREE.Group();
 g.add(thMesh(new THREE.SphereGeometry(.13,22,16),new THREE.MeshStandardMaterial({map:thBallTex,roughness:1}),0,0,0));
 return g;
}
function buildPan(){
 var g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0x2f3034,metalness:.85,roughness:.35,side:THREE.DoubleSide});
 var pts=[[0,0],[.2,0],[.255,.04],[.275,.075],[.262,.079],[.24,.045],[.19,.022],[0,.022]].map(function(q){return new THREE.Vector2(q[0],q[1])});
 g.add(thMesh(new THREE.LatheGeometry(pts,28),m,0,-.04,0));
 var h=thMesh(new THREE.CylinderGeometry(.022,.026,.42,10),new THREE.MeshStandardMaterial({color:0x1d1d1f,roughness:.6}),.47,-.01,0);h.rotation.z=Math.PI/2;g.add(h);
 return g;
}

/* One entry per object. kind: splat sticks and leaves a stain, bonk bounces off.
   rad: how far its centre is from the skin when it touches. col/hi: stain colours. stain: stain size.
   jc: juice colour. bc: colour of flying bits. e: bounciness. kick, rollV, pitchV: how hard the avatar is shoved. */
var TH_TYPES=[
 {id:'tomato',name:'Tomato',art:'a tomato',kind:'splat',build:buildTomato,rad:.19,T:.4,spin:9,
  col:'205,30,22',hi:'255,140,120',stain:.3,jc:0x9c1209,bc:0xa8160c,bits:16,seeds:true,fling:12,run:5,kick:.55,rollV:3,pitchV:1.5,txt:'SPLAT!'},
 {id:'peach',name:'Peach',art:'a peach',kind:'splat',build:buildPeach,rad:.2,T:.42,spin:7,
  col:'242,150,80',hi:'255,215,150',stain:.26,jc:0xe0701f,bc:0xe58a35,bits:12,fling:10,run:5,kick:.5,rollV:2.6,pitchV:1.3,txt:'SPLAT!'},
 {id:'plum',name:'Plum',art:'a plum',kind:'splat',build:buildPlum,rad:.15,T:.38,spin:10,
  col:'92,28,84',hi:'170,100,160',stain:.22,jc:0x4a1245,bc:0x5a1f50,bits:10,fling:10,run:4,kick:.45,rollV:2.2,pitchV:1.1,txt:'SPLAT!'},
 {id:'balloon',name:'Water balloon',art:'a water balloon',kind:'splat',build:buildBalloon,rad:.22,T:.45,spin:5,pop:true,wet:true,
  col:'150,200,240',hi:'235,246,255',stain:.38,jc:0xa8d4f2,bc:0xa8d4f2,bits:0,fling:26,run:6,kick:.4,rollV:2,pitchV:1,txt:'SPLASH!'},
 {id:'duck',name:'Rubber duck',art:'a rubber duck',kind:'bonk',build:buildDuck,rad:.14,T:.48,spin:5,e:.5,kick:.4,rollV:2.5,pitchV:1.2,snd:'duck',txt:'BONK!'},
 {id:'tennis',name:'Tennis ball',art:'a tennis ball',kind:'bonk',build:buildTennis,rad:.13,T:.34,spin:13,e:.8,kick:.6,rollV:3.5,pitchV:1.8,snd:'tennis',txt:'BONK!'},
 {id:'pan',name:'Frying pan',art:'a frying pan',kind:'bonk',build:buildPan,rad:.05,T:.55,spin:9,e:.25,kick:1.2,rollV:6.5,pitchV:3,yawV:2.5,snd:'pan',txt:'BONG!',pan:true}
];
function thDropMat(c,wet){return new THREE.MeshPhysicalMaterial({color:c,roughness:.1,clearcoat:1,clearcoatRoughness:.05,transparent:true,opacity:wet?.65:.92,envMapIntensity:.35})}
TH_TYPES.forEach(function(T){
 if(T.kind!=='splat')return;
 T.dm=thDropMat(T.jc,T.wet);T.bm=new THREE.MeshStandardMaterial({color:T.bc,roughness:.55,envMapIntensity:.4});
});

/* ---------- sounds: wet slaps are reused from Pickle Mode; the bonks are made on the spot ---------- */
var thAC=null;
function thAudio(){
 if(!thAC){try{thAC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}
 if(thAC.state==='suspended'){try{thAC.resume()}catch(e){}}
 return thAC;
}
function thTone(ac,t0,f0,f1,dur,vol,type){
 var o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';
 o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(Math.max(f1,20),t0+dur);
 g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(Math.max(vol,.0002),t0+.006);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
 o.connect(g);g.connect(ac.destination);o.start(t0);o.stop(t0+dur+.02);
}
function thNoise(ac,t0,dur,vol,freq){
 var n=Math.floor(ac.sampleRate*dur),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);
 for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
 var s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
 s.buffer=b;f.type='bandpass';f.frequency.value=freq;g.gain.value=vol;
 s.connect(f);f.connect(g);g.connect(ac.destination);s.start(t0);
}
function thSound(T){
 var vol=v('throwVol');if(vol<=0)return;
 if(T.kind==='splat'){
  try{var s=PLAPS[Math.floor(Math.random()*PLAPS.length)].cloneNode();s.volume=Math.min(1,vol);var p=s.play();if(p&&p.catch)p.catch(function(){})}catch(e){}
  return;
 }
 var ac=thAudio();if(!ac)return;var t=ac.currentTime+.005;
 if(T.snd==='duck'){thNoise(ac,t,.05,.5*vol,900);thTone(ac,t+.03,1000,1700,.09,.35*vol,'triangle');thTone(ac,t+.13,1700,1200,.12,.3*vol,'triangle')}
 else if(T.snd==='tennis'){thTone(ac,t,380,140,.12,.7*vol);thNoise(ac,t,.04,.5*vol,1500)}
 else{thNoise(ac,t,.05,.8*vol,2500);[[196,1],[311,.7],[469,.5],[733,.3]].forEach(function(q){thTone(ac,t,q[0],q[0]*.97,.75,.3*vol*q[1])})}
}

/* ---------- stains painted onto the skin ---------- */
/* The skin textures are painted by biteSkinsPaint() in bites.js, which calls this for each stain. */
function stainPaint(g,W,H,q,skin){
 if(skin.flat||q.k<=0)return;
 var cx=q.a/TAU*W,cy=(.5-q.y/L)*H,sx=W/(TAU*q.rc),sy=H/L,al=q.k*(q.wet?.5:.92);
 [-W,0,W].forEach(function(o){
  g.save();g.translate(cx+o,cy);g.scale(sx,-sy);
  g.globalAlpha=al;g.fillStyle='rgb('+q.col+')';g.strokeStyle='rgb('+q.col+')';g.lineCap='round';
  g.beginPath();q.blobs.forEach(function(b){g.moveTo(b.x+b.r,b.y);g.arc(b.x,b.y,b.r,0,TAU)});
  q.dots.forEach(function(b){g.moveTo(b.x+b.r,b.y);g.arc(b.x,b.y,b.r,0,TAU)});g.fill();
  q.streaks.forEach(function(s){g.lineWidth=s.w;g.beginPath();g.moveTo(s.x,s.y0);g.lineTo(s.x+s.w*.3,s.y1);g.stroke()});
  /* a glossy patch and, for a tomato, seeds */
  g.globalAlpha=al*.4;g.fillStyle='rgb('+q.hi+')';
  g.beginPath();g.ellipse(-q.r*.12,q.r*.15,q.r*.3,q.r*.18,.5,0,TAU);g.fill();
  g.globalAlpha=al;g.fillStyle='rgba(250,230,150,.9)';
  q.seeds.forEach(function(b){g.beginPath();g.ellipse(b.x,b.y,b.r*1.4,b.r*.7,b.a,0,TAU);g.fill()});
  g.restore();
 });
}
function thStain(T,a,y){
 var r=T.stain*biteRnd(.85,1.2),i,an,
  q={a:(a+TAU)%TAU,y:y,rc:radiusAt(y),r:r,k:1,step:10,age:0,col:T.col,hi:T.hi,wet:!!T.wet,blobs:[{x:0,y:0,r:r*.6}],streaks:[],dots:[],seeds:[]};
 for(i=0;i<9;i++){an=biteRnd(0,TAU);var d=biteRnd(.25,.8)*r;q.blobs.push({x:Math.cos(an)*d,y:Math.sin(an)*d*.9,r:biteRnd(.18,.4)*r})}
 for(i=0;i<4;i++)q.streaks.push({x:biteRnd(-.55,.55)*r,y0:-r*.2,y1:-r*biteRnd(.9,2.1),w:r*biteRnd(.1,.18)});
 for(i=0;i<14;i++){an=biteRnd(0,TAU);var dd=biteRnd(1,1.9)*r;q.dots.push({x:Math.cos(an)*dd,y:Math.sin(an)*dd,r:r*biteRnd(.04,.1)})}
 if(T.seeds)for(i=0;i<6;i++){an=biteRnd(0,TAU);var sd=biteRnd(.05,.5)*r;q.seeds.push({x:Math.cos(an)*sd,y:Math.sin(an)*sd,a:biteRnd(0,TAU),r:r*.045})}
 stains.push(q);
 /* too many: the oldest starts fading now */
 var live=stains.filter(function(s){return!s.old});if(live.length>8){live[0].old=true;live[0].age=Math.max(live[0].age,thLife(live[0]))}
 woundPaint=true;
}
function thLife(q){return q.wet?Math.min(6,v('throwLast')):v('throwLast')}

/* ---------- bits, stars ---------- */
var TH_BITS=60,thBits=[],thBitGeo=new THREE.IcosahedronGeometry(.035,0);
for(var tbi=0;tbi<TH_BITS;tbi++){var tbm=new THREE.Mesh(thBitGeo,new THREE.MeshStandardMaterial());tbm.visible=false;scene.add(tbm);
 thBits.push({m:tbm,v:new THREE.Vector3(),w:new THREE.Vector3(),age:0,life:0,s:1})}
var thStarTex=(function(){
 var c=document.createElement('canvas');c.width=c.height=64;var g=c.getContext('2d');g.translate(32,34);g.beginPath();
 for(var i=0;i<10;i++){var r=i%2?12:28,an=-Math.PI/2+i*Math.PI/5;g.lineTo(Math.cos(an)*r,Math.sin(an)*r)}
 g.closePath();g.lineJoin='round';g.lineWidth=5;g.strokeStyle='#e08a00';g.stroke();g.fillStyle='#ffd93b';g.fill();
 var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;
})();
var thStars=[];
for(var tsi=0;tsi<12;tsi++){var tss=new THREE.Sprite(new THREE.SpriteMaterial({map:thStarTex,transparent:true,depthTest:false,opacity:0}));
 tss.visible=false;tss.scale.set(.16,.16,1);scene.add(tss);thStars.push({m:tss,age:9,a:0,y:0,phi:0})}

/* ---------- throwing ---------- */
/* Chat throws something. who is the name to show (may be empty); id forces one object (for testing). */
function throwObject(who,id){
 if(thQueue.length+thActive.length>=24)return;
 thQueue.push({who:who||'',id:id||''});
}
function thLaunch(q){
 var T=null;
 TH_TYPES.forEach(function(t){if(t.id===q.id)T=t});
 if(!T){do{T=TH_TYPES[Math.floor(Math.random()*TH_TYPES.length)]}while(T.id===thLast&&TH_TYPES.length>1)}
 thLast=T.id;
 var side=Math.random()<.5?-1:1,ey=v('eyeY'),my=v('mouthY'),a,y,tries=0,ok=false,miss=puOn();
 /* a spot on the front half that is on the skin; stains keep clear of the face, bonks can land anywhere */
 while(!ok&&tries++<60){
  a=side*biteRnd(.05,1.45);y=biteRnd(-1.2,1.15);
  ok=skinY(a,y+.1)===y+.1&&skinY(a,y-.1)===y-.1;
  if(ok&&T.kind==='splat'&&Math.abs(a)<.95&&y>my-.5&&y<ey+.42)ok=false;
 }
 /* powered up, it will sidestep: aim at the flank it is about to leave */
 if(miss){a=side*biteRnd(.7,1.2);y=biteRnd(-1.1,.3)}
 thSpot(a,y,thP,thN);
 var halfH=camera.position.z*Math.tan(camera.fov*Math.PI/360),halfW=halfH*camera.aspect;
 var o={T:T,who:q.who,a:a,y:y,t:0,st:'fly',tt:T.T*biteRnd(.9,1.15),start:new THREE.Vector3(),prev:new THREE.Vector3(),
  v:new THREE.Vector3(),q:new THREE.Quaternion(),axis:new THREE.Vector3(),root:new THREE.Group(),age:0,sq:0,H:0};
 if(Math.random()<.25){o.start.set(side*biteRnd(0,halfW*.7),halfH+.8,biteRnd(.8,2));o.H=biteRnd(.1,.3)}
 else{o.start.set(side*(halfW+.8),thP.y+biteRnd(-.4,1),biteRnd(.6,2.4));o.H=biteRnd(.35,.9)}
 /* a throw that is going to miss is lobbed high from the side, so that it drops past the avatar and not into it */
 if(miss){o.miss=true;o.side=side;o.fix=thP.clone().addScaledVector(thN,T.rad);if(o.start.y<halfH)o.H=Math.max(1.5,(halfW+.3)*.75)}
 o.pivot=T.build();o.root.add(o.pivot);o.root.position.copy(o.start);o.prev.copy(o.start);scene.add(o.root);
 if(T.pan){o.q.setFromEuler(new THREE.Euler(biteRnd(-.4,.4),biteRnd(0,TAU),biteRnd(-.4,.4)));o.axis.set(0,1,0).applyQuaternion(o.q)}
 else{o.q.setFromEuler(new THREE.Euler(biteRnd(0,TAU),biteRnd(0,TAU),biteRnd(0,TAU)));o.axis.set(biteRnd(-1,1),biteRnd(-1,1),biteRnd(-1,1)).normalize()}
 o.rate=T.spin*biteRnd(.8,1.2)*(Math.random()<.5?-1:1);
 o.pivot.quaternion.copy(o.q);
 thActive.push(o);
}
function thFree(o){
 scene.remove(o.root);
 o.root.traverse(function(m){if(m.isMesh){m.geometry.dispose();if(m.material!==undefined&&!m.material.map)m.material.dispose()}});
}

/* it has reached the skin: the avatar is hit, and the object splats or bonks */
function thImpact(o,dt){
 var T=o.T,a=o.a,y=o.y,i,side=Math.sin(a)>=0?1:-1;
 thSpot(a,y,thP,thN);
 head.updateMatrixWorld();
 biteWorld(a,y);
 /* shove the avatar away from where it was hit, and flinch */
 biteKick=Math.max(biteKick,T.kick);biteSide=side;
 S.roll.v+=side*T.rollV;S.pitch.v+=T.pitchV;if(T.yawV)S.yaw.v+=-side*T.yawV;
 thSound(T);
 if(v('throwName'))biteTagShow(o.who?o.who+' threw '+T.art+'!':T.txt);
 if(T.kind==='splat'){
  thStain(T,a,y);
  var rc=radiusAt(y),k=biteRnd,i2,d;
  for(i2=0;i2<T.fling;i2++){d=dripSpawn(a+k(-.7,.7)*T.stain/rc,y+k(-.7,.7)*T.stain,k(.02,.12),0,T.dm);
   if(d)d.kick.copy(thN).multiplyScalar(k(1.2,3.4)).add(thB.set(k(-1,1),k(-.2,1.6),k(-1,1)))}
  for(i2=0;i2<T.run;i2++){var s=k(-.7,.7)*T.stain;
   dripSpawn(a+s/rc,y-Math.sqrt(Math.max(T.stain*T.stain-s*s,0))*.9,k(.5,1.3),k(.25,.6),T.dm)}
  var n=0;
  thBits.forEach(function(b){if(b.m.visible||n>=T.bits)return;n++;
   b.m.visible=true;b.m.material=T.bm;b.age=0;b.life=k(.7,1.2);b.s=k(.6,1.5);
   b.m.position.copy(thP).addScaledVector(thN,.1).add(thB.set(k(-1,1),k(-1,1),k(-1,1)).multiplyScalar(.1));
   b.v.copy(thN).multiplyScalar(k(1,2.8)).add(thB.set(k(-1,1),k(.2,1.8),k(-1,1)));
   b.w.set(k(-9,9),k(-9,9),k(-9,9))});
  if(T.pop){thFree(o);o.st='gone';return}
  /* squash flat against the skin for a moment */
  o.st='squash';o.sq=0;o.root.quaternion.setFromUnitVectors(thUpZ,thN);
 }else{
  /* bounce off: reflect the way it was travelling, losing speed */
  var vin=o.v;if(vin.lengthSq()<1)vin.copy(thN).multiplyScalar(-6);
  var vn=vin.dot(thN);o.v.addScaledVector(thN,-(1+T.e)*vn);
  o.v.add(thB.set(biteRnd(-1,1),biteRnd(-.3,1),biteRnd(-1,1)).multiplyScalar(.9));
  if(o.v.length()>7)o.v.setLength(7);
  if(T.pan)o.q.setFromUnitVectors(thUpY,thN);
  o.st='bounce';o.age=0;
  /* stars circle the spot */
  var m=0;
  thStars.forEach(function(s){if(s.m.visible||m>=5)return;m++;s.m.visible=true;s.age=0;s.a=a;s.y=y;s.phi=m/5*TAU})
 }
}

/* runs every frame, after the body has been bent for this frame */
function throwsUpdate(dt){
 thNext-=dt;
 /* a pile of throws goes out one after another, not all at once */
 if(thQueue.length&&thActive.length<TH_MAX&&thNext<=0){thLaunch(thQueue.shift());thNext=.14}
 var i,k;
 for(i=thActive.length-1;i>=0;i--){
  var o=thActive[i],T=o.T;
  o.t+=dt;
  if(o.st==='fly'){
   var s=Math.min(1,o.t/o.tt);
   /* the power-up ran out before it got there: it lands after all */
   if(o.miss&&!o.dg&&!puOn())o.miss=false;
   if(o.miss){thE.copy(o.fix);if(!o.dg&&s>=.45){o.dg=true;puDodge(-o.side*.95,0,.6);puDrain(1)}}
   else{thSpot(o.a,o.y,thP,thN);thE.copy(thP).addScaledVector(thN,T.rad)}
   o.prev.copy(o.root.position);
   o.root.position.lerpVectors(o.start,thE,s);o.root.position.y+=o.H*4*s*(1-s);
   o.v.copy(o.root.position).sub(o.prev).multiplyScalar(1/Math.max(dt,.004));
   thQa.setFromAxisAngle(o.axis,o.rate*dt);o.q.premultiply(thQa);
   if(T.pan&&!o.miss){var w=Math.max(0,Math.min(1,(s-.55)/.4));w=w*w*(3-2*w);
    thQa.setFromUnitVectors(thUpY,thN);o.pivot.quaternion.copy(o.q).slerp(thQa,w)}
   else o.pivot.quaternion.copy(o.q);
   if(s>=1){o.root.position.copy(thE);
    if(o.miss){o.st='bounce';o.age=0;if(v('throwName'))puMissTag(thE,o.who?o.who+' missed!':'MISS!')}
    else thImpact(o,dt)}
  }else if(o.st==='squash'){
   o.sq+=dt/.1;var p=Math.min(1,o.sq);
   thSpot(o.a,o.y,thP,thN);
   o.root.position.copy(thP).addScaledVector(thN,T.rad*(1-.6*p));
   o.root.quaternion.setFromUnitVectors(thUpZ,thN);
   o.root.scale.set(1+.8*p,1+.8*p,1-.7*p);
   if(p>=1){thFree(o);o.st='gone'}
  }else if(o.st==='bounce'){
   o.age+=dt;o.v.y-=9*dt;o.root.position.addScaledVector(o.v,dt);
   thQa.setFromAxisAngle(o.axis,o.rate*dt);o.q.premultiply(thQa);o.pivot.quaternion.copy(o.q);
   if(o.age>2.4||o.root.position.y<-4){thFree(o);o.st='gone'}
  }
  if(o.st==='gone')thActive.splice(i,1);
 }
 /* stains fade out after "Mess stays for" seconds, in steps so the skin is not repainted every frame */
 for(i=stains.length-1;i>=0;i--){
  var q=stains[i];q.age+=dt;var life=thLife(q);
  if(q.age>life){
   var st=Math.max(0,Math.round((1-(q.age-life)/3)*10));
   if(st!==q.step){q.step=st;q.k=st/10;woundPaint=true}
   if(st===0)stains.splice(i,1);
  }
 }
 thBits.forEach(function(b){if(!b.m.visible)return;
  b.age+=dt;b.v.y-=7.5*dt;b.m.position.addScaledVector(b.v,dt);
  b.m.rotation.x+=b.w.x*dt;b.m.rotation.y+=b.w.y*dt;b.m.rotation.z+=b.w.z*dt;
  b.m.scale.setScalar(b.s*Math.max(0,Math.min(1,(b.life-b.age)/.2)));
  if(b.age>=b.life)b.m.visible=false});
 thStars.forEach(function(s){if(!s.m.visible)return;
  s.age+=dt;
  if(s.age>1.3){s.m.visible=false;s.m.material.opacity=0;return}
  thSpot(s.a,s.y,thP,thN);
  var an=s.phi+s.age*7;
  s.m.position.copy(thP).addScaledVector(thN,.2);
  s.m.position.x+=Math.cos(an)*.22;s.m.position.y+=Math.sin(an)*.08+.12+s.age*.1;
  s.m.material.rotation=s.age*3;
  s.m.material.opacity=Math.max(0,Math.min(1,s.age/.08,(1.3-s.age)/.4))});
}

/* test controls in the panel: pick one object or leave it on random */
(function(){
 var sel=$('throwKind');
 TH_TYPES.forEach(function(t){var op=document.createElement('option');op.value=t.id;op.textContent=t.name;sel.appendChild(op)});
 $('throwTest').onclick=function(){throwObject('',sel.value)};
})();
