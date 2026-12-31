/* Bites: a chunk is bitten out of the cucumber or pickle at a random spot.
   The skin is dented inward, the flesh is painted onto the skin texture, crumbs fly,
   and a bitten pickle leaks juice. Bites grow back after a while.
   The reshaping and repainting of the skin here also covers the cuts made by slices.js.
   Part of the cucumber avatar. Plain scripts share one global scope,
   so the load order in index.html matters. */

var TAU=Math.PI*2,BITE_MAX=6,bites=[],biteKick=0,biteSide=1;
/* shallow cuts (see slices.js), and flags it sets when the skin has to be reshaped or repainted */
var cuts=[],stains=[],woundMoved=false,woundPaint=false;
/* flesh colours: rind edge, flesh from the rim to the middle, seeds, and (pickle only) pooled juice */
var FLESH={
 cucumber:{rind:'#e4f0bc',edge:'#cfe3a2',mid:'#bcd98e',core:'#a5c878',deep:'#7fa255',seed:'#f1f5d6',seedLine:'rgba(110,150,70,.55)',crumb:0xcfe3a2,peel:0x2a5a1b},
 pickle:{rind:'#cfcb80',edge:'#b9b662',mid:'#a3a24a',core:'#8a8c38',deep:'#6a6e24',seed:'#dcd8a2',seedLine:'rgba(90,96,30,.6)',juice:'rgba(120,128,20,.55)',crumb:0xb4b25c,peel:0x4a521b}
};
function biteCopy(c){var k=document.createElement('canvas');k.width=c.width;k.height=c.height;k.getContext('2d').drawImage(c,0,0);return k}
/* every texture a bite is painted on, with an untouched copy to paint over when bites change */
var biteSkins=[
 {mat:cukeMat,tex:cukeMat.map,flesh:FLESH.cucumber},
 {mat:pickleMat,tex:pickleMat.map,flesh:FLESH.pickle},
 {mat:pickleMat,tex:pickleMat.bumpMap,flat:'#606060'}
];
biteSkins.forEach(function(s){s.clean=biteCopy(s.tex.image);s.stale=false});

/* each skin point's angle around the body and distance from its centre line, worked out once */
var origPos=basePos.slice(),vTh=new Float32Array(origPos.length/3),vRad=new Float32Array(origPos.length/3);
for(var bi=0;bi<vTh.length;bi++){var bx0=origPos[bi*3]-bend(origPos[bi*3+1]),bz0=origPos[bi*3+2];
 vTh[bi]=Math.atan2(bx0,bz0);vRad[bi]=Math.hypot(bx0,bz0)}

/* how deep the skin is dented at angle th around the body and height y, under every bite and cut */
function woundDepth(th,y){
 var depth=0,j,t,da,s,q,dd;
 for(j=0;j<bites.length;j++){var b=bites[j],R=b.r*b.k;if(R<.01)continue;
  t=y-b.y;if(t>R||t<-R)continue;
  da=th-b.a;da-=Math.round(da/TAU)*TAU;s=da*b.rc;q=(s*s+t*t)/(R*R);if(q>=1)continue;
  dd=b.depth*b.k*Math.sqrt(1-q);if(dd>depth)depth=dd}
 /* a cut is a narrow groove along a slanted line */
 for(j=0;j<cuts.length;j++){var c=cuts[j];if(c.k<.01)continue;
  t=y-c.y;if(t>c.l||t<-c.l)continue;
  da=th-c.a;da-=Math.round(da/TAU)*TAU;s=da*c.rc;
  var u=(s*c.cs+t*c.sn)/c.l,w=(t*c.cs-s*c.sn)/c.wg;q=u*u+w*w;if(q>=1)continue;
  dd=c.depth*c.k*(1-q);if(dd>depth)depth=dd}
 return depth;
}
/* the first and last columns of the skin sit on the same line down the front; share their shading */
function seamNormals(na){
 var last=SEG*(N+1)*3;
 for(var j=0;j<=N;j++){var a=j*3,c=last+j*3,x=na[a]+na[c],y=na[a+1]+na[c+1],z=na[a+2]+na[c+2],l=Math.hypot(x,y,z)||1;
  na[a]=na[c]=x/l;na[a+1]=na[c+1]=y/l;na[a+2]=na[c+2]=z/l}
}
/* dent the skin inward under every bite and cut, then work out the shading again */
function biteShape(){
 var n=vTh.length,i,k;
 for(k=0;k<severs.length;k++)severRim(severs[k]);
 for(i=0;i<n;i++){
  var y0=origPos[i*3+1],col=(i/(N+1))|0,off=null;
  for(k=0;k<severs.length;k++){var e=severs[k];if(e.top?y0>e.ry[col]:y0<e.ry[col])off=e}
  /* skin past a clean cut is gathered onto the cut's edge, where it takes up no room */
  if(off){basePos[i*3]=off.rim[col*3];basePos[i*3+1]=off.rim[col*3+1];basePos[i*3+2]=off.rim[col*3+2];continue}
  var rad=vRad[i],f=rad>1e-4?Math.max(rad-woundDepth(vTh[i],y0),rad*.15)/rad:1,bx=bend(y0);
  basePos[i*3]=bx+(origPos[i*3]-bx)*f;basePos[i*3+1]=y0;basePos[i*3+2]=origPos[i*3+2]*f;
 }
 geo.attributes.position.array.set(basePos);geo.computeVertexNormals();
 var na=geo.attributes.normal.array;seamNormals(na);baseNor.set(na);
}

/* outline of the missing chunk: a round hole with a row of tooth marks around its edge */
function bitePath(g,b,R,grow){
 g.beginPath();g.arc(0,0,R+grow,0,TAU);
 b.teeth.forEach(function(q){g.moveTo(q.x*R+q.r*R+grow,q.y*R);g.arc(q.x*R,q.y*R,q.r*R+grow,0,TAU)});
}
function bitePaint(g,W,H,b,skin){
 var R=b.r*b.k;if(R<.02)return;
 var cx=b.a/TAU*W,cy=(.5-b.y/L)*H,sx=W/(TAU*b.rc),sy=H/L,F=skin.flesh;
 [-W,0,W].forEach(function(o){
  g.save();g.translate(cx+o,cy);g.scale(sx,-sy);
  if(skin.flat){bitePath(g,b,R,.012);g.fillStyle=skin.flat;g.fill();g.restore();return}
  bitePath(g,b,R,.016);g.fillStyle=F.rind;g.fill();
  bitePath(g,b,R,0);var gr=g.createRadialGradient(0,0,0,0,0,R*1.1);
  gr.addColorStop(0,F.core);gr.addColorStop(.55,F.mid);gr.addColorStop(1,F.edge);g.fillStyle=gr;g.fill();
  b.seeds.forEach(function(q){g.save();g.translate(q.x*R,q.y*R);g.rotate(q.a);g.scale(1,.45);
   g.beginPath();g.arc(0,0,q.r*R,0,TAU);g.fillStyle=F.seed;g.fill();g.lineWidth=.009;g.strokeStyle=F.seedLine;g.stroke();g.restore()});
  if(F.juice){gr=g.createLinearGradient(0,R*.2,0,-R);gr.addColorStop(0,'rgba(120,128,20,0)');gr.addColorStop(1,F.juice);
   bitePath(g,b,R,0);g.fillStyle=gr;g.fill()}
  g.restore();
 });
}
/* repaint the textures of the variant on screen; the other variant's are repainted when it is shown */
function biteSkinsPaint(all){
 biteSkins.forEach(function(s){
  if(all)s.stale=true;
  if(!s.stale||cuke.material!==s.mat)return;
  var c=s.tex.image,g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.drawImage(s.clean,0,0);
  stains.forEach(function(q){stainPaint(g,c.width,c.height,q,s)});
  bites.forEach(function(b){bitePaint(g,c.width,c.height,b,s)});
  cuts.forEach(function(q){cutPaint(g,c.width,c.height,q,s)});
  s.tex.needsUpdate=true;s.stale=false;
 });
}

/* crumbs */
var CRUMBS=36,crumbPool=[],crumbGeo=new THREE.IcosahedronGeometry(.032,0);
var crumbMats=[new THREE.MeshStandardMaterial({roughness:.6}),new THREE.MeshStandardMaterial({roughness:.5})];
for(var ci=0;ci<CRUMBS;ci++){var cm=new THREE.Mesh(crumbGeo,crumbMats[ci%3?0:1]);cm.visible=false;scene.add(cm);
 crumbPool.push({m:cm,v:new THREE.Vector3(),w:new THREE.Vector3(),age:0,life:0,s:1})}
var biteP=new THREE.Vector3(),biteQ=new THREE.Vector3(),biteN=new THREE.Vector3();
/* scene position of a spot on the skin and the direction pointing straight out of it */
function biteWorld(th,y){
 skinSpot(th,y,biteQ);dripWorld(biteQ,biteP);
 biteQ.x+=Math.sin(th)*.2;biteQ.z+=Math.cos(th)*.2;dripWorld(biteQ,biteN);biteN.sub(biteP).normalize();
}
function biteRnd(a,b){return a+Math.random()*(b-a)}

/* who took the bite, floating up from it */
var biteTagC=document.createElement('canvas');biteTagC.width=768;biteTagC.height=128;
var biteTagT=new THREE.CanvasTexture(biteTagC);biteTagT.encoding=THREE.sRGBEncoding;
var biteTag=new THREE.Sprite(new THREE.SpriteMaterial({map:biteTagT,transparent:true,depthTest:false,opacity:0}));
biteTag.visible=false;biteTag.scale.set(2.4,.4,1);scene.add(biteTag);var biteTagAge=9;
function biteTagShow(text){
 var g=biteTagC.getContext('2d');g.clearRect(0,0,768,128);
 var fs=64,font=function(){g.font='bold '+fs+'px "Trebuchet MS",Verdana,sans-serif'};
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';font();
 /* long lines get smaller letters; a very long name is cut short */
 var tw=g.measureText(text).width;if(tw>730){fs=Math.max(34,Math.floor(64*730/tw));font()}
 while(g.measureText(text).width>730&&text.length>8)text=text.slice(0,-2);
 g.lineWidth=12;g.strokeStyle='rgba(20,30,15,.9)';g.strokeText(text,384,66);g.fillStyle='#f4f1dc';g.fillText(text,384,66);
 biteTagT.needsUpdate=true;biteTag.position.copy(biteP).addScaledVector(biteN,.3);biteTag.position.z+=.6;biteTag.position.y+=.5;
 biteTag.position.x=Math.max(-1.2,Math.min(1.2,biteTag.position.x));biteTagAge=0;biteTag.visible=true;
}

/* Chomp sound. Each bite plays its own copy, so quick bites overlap instead of cutting each other off. */
var biteSnd=new Audio('sounds/chomp.mp3');biteSnd.preload='auto';
function biteSound(){
 var vol=v('biteVol');if(vol<=0)return;
 try{var a=biteSnd.cloneNode();a.volume=Math.min(1,vol);var p=a.play();
  /* Chrome keeps sound off until the window has been clicked, unless it was started with the launcher */
  if(p&&p.catch)p.catch(function(){setStatus('Bite sound was blocked. Click once inside this window, or start it with launch-cucumber.bat.')})}catch(e){}
}

/* Take a bite. who is the name to show (may be empty). */
function bite(who){
 /* powered up: it dodges, and the teeth close on thin air */
 if(puOn()){puMissBite(who);return}
 var a,y,r=biteRnd(.24,.33),tries=0,ok=false,ey=v('eyeY'),my=v('mouthY');
 /* a random spot the viewer can see, clear of the eyes, the mouth, earlier bites and any end that is cut off */
 while(!ok&&tries++<40){
  a=biteRnd(-1.7,1.7);y=biteRnd(-1.2,1.3);
  ok=!(Math.abs(a)<.95&&y>my-.5&&y<ey+.42)&&skinY(a,y+r)===y+r&&skinY(a,y-r)===y-r;
  bites.forEach(function(b){var da=a-b.a;da-=Math.round(da/TAU)*TAU;if(Math.hypot(da*b.rc,y-b.y)<(r+b.r)*.9)ok=false});
 }
 var rc=radiusAt(y),b={a:(a+TAU)%TAU,y:y,r:r,rc:rc,depth:Math.min(r*.85,rc*.5),k:0,age:0,leak:0,teeth:[],seeds:[]};
 var nt=Math.round(TAU*r/.105),i;
 for(i=0;i<nt;i++){var ta=(i+biteRnd(-.15,.15))/nt*TAU;b.teeth.push({x:Math.cos(ta)*.92,y:Math.sin(ta)*.92,r:biteRnd(.17,.23)})}
 for(i=0;i<7;i++){var sa=biteRnd(0,TAU),sd=biteRnd(.12,.55);b.seeds.push({x:Math.cos(sa)*sd,y:Math.sin(sa)*sd,a:biteRnd(0,TAU),r:biteRnd(.1,.15)})}
 bites.push(b);
 /* too many: the oldest starts growing back now */
 var live=bites.filter(function(q){return!q.heal});if(live.length>BITE_MAX)live[0].heal=true;
 /* crumbs, a flinch, and for the pickle a squirt of juice */
 head.updateMatrixWorld();biteWorld(a,y);
 var pick=isPickle(),F=pick?FLESH.pickle:FLESH.cucumber,n=0;
 crumbMats[0].color.setHex(F.crumb);crumbMats[1].color.setHex(F.peel);
 crumbPool.forEach(function(c){if(c.m.visible||n>=16)return;n++;
  c.m.visible=true;c.age=0;c.life=biteRnd(.7,1.2);c.s=biteRnd(.6,1.5);
  c.m.position.copy(biteP).add(biteQ.set(biteRnd(-1,1),biteRnd(-1,1),biteRnd(-1,1)).multiplyScalar(r*.5));
  c.v.copy(biteN).multiplyScalar(biteRnd(1,2.6)).add(biteQ.set(biteRnd(-1,1),biteRnd(.2,1.8),biteRnd(-1,1)));
  c.w.set(biteRnd(-9,9),biteRnd(-9,9),biteRnd(-9,9))});
 if(pick)for(i=0;i<12;i++){var d=dripSpawn(a+biteRnd(-.6,.6)*r/rc,y+biteRnd(-.6,.6)*r,biteRnd(.02,.12),0);
  if(d)d.kick.copy(biteN).multiplyScalar(biteRnd(1.2,3.2)).add(biteQ.set(biteRnd(-1,1),biteRnd(-.2,1.6),biteRnd(-1,1)))}
 biteSound();
 biteKick=1;biteSide=Math.sin(a)>=0?1:-1;S.roll.v+=biteSide*3.5;S.pitch.v+=1.5;
 if(v('biteName'))biteTagShow(who?who+' took a bite!':'CHOMP!');
}

/* runs every frame */
function bitesUpdate(dt,pickle){
 var moved=false,paint=false,i;
 for(i=bites.length-1;i>=0;i--){
  var b=bites[i],k0=b.k;b.age+=dt;
  if(!b.heal&&b.age>v('biteLast'))b.heal=true;
  if(b.heal)b.k=Math.max(0,b.k-dt/1.1);else if(b.k<1)b.k=Math.min(1,b.k+dt/.09);
  if(b.k!==k0){moved=true;
   /* repaint in a few steps while it changes size; every frame would be a lot of texture uploads */
   var st=Math.round(b.k*10);if(st!==b.step||b.k===0||b.k===1){b.step=st;paint=true}}
  /* a bitten pickle leaks: a gush at first, then a steady dribble from the lower edge that runs down the skin */
  if(pickle&&b.k>.6){
   b.leak+=dt*(1.3+5*Math.exp(-b.age/1.2));
   while(b.leak>=1){b.leak-=1;var s=biteRnd(-.75,.75)*b.r;
    dripSpawn(b.a+s/b.rc,b.y-Math.sqrt(b.r*b.r-s*s)*.92,biteRnd(.5,1.3),biteRnd(.25,.6))}
  }
  if(b.k===0&&b.heal)bites.splice(i,1);
 }
 if(moved||woundMoved)biteShape();
 biteSkinsPaint(paint||woundPaint);woundMoved=woundPaint=false;
 biteKick*=Math.exp(-7*dt);
 crumbPool.forEach(function(c){if(!c.m.visible)return;
  c.age+=dt;c.v.y-=7.5*dt;c.m.position.addScaledVector(c.v,dt);
  c.m.rotation.x+=c.w.x*dt;c.m.rotation.y+=c.w.y*dt;c.m.rotation.z+=c.w.z*dt;
  c.m.scale.setScalar(c.s*Math.max(0,Math.min(1,(c.life-c.age)/.2)));
  if(c.age>=c.life)c.m.visible=false});
 if(biteTag.visible){biteTagAge+=dt;biteTag.position.y+=dt*.35;
  biteTag.material.opacity=Math.max(0,Math.min(1,biteTagAge/.15,(2.6-biteTagAge)/.6));if(biteTagAge>2.6)biteTag.visible=false}
}
