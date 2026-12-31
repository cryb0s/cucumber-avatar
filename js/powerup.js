/* Power-up: now and then the avatar powers up. It grows spiky golden hair, a flame-like aura
   burns around it, and an energy bar appears beside it. While it is powered up every bite, slice
   and thrown object misses: the avatar sidesteps, and the attack lands on thin air. Each dodge
   drains the bar. As the bar drops through its four colours the aura shrinks and the hair droops,
   until it is just parted in the middle. At zero the hair falls off and the avatar is worn out
   for a while: slouched, tinted red, and hit by everything again.
   Part of the cucumber avatar. Plain scripts share one global scope,
   so the load order in index.html matters. */

/* the sound is quiet for its first PU_BURST seconds and then bursts: the hair and aura appear on the burst */
var PU_BURST=.4,PU_AURA=[1,.7,.45,.22],PU_SPIKE=[1,.66,.33,0];
var pu={st:'off',e:1,lvl:1,t:0,k:0,hov:0,grow:{x:0,v:0},spike:1,weak:0,cam:0,flash:0,bar:0,last:performance.now(),a:null,fl:0,
 fall:null,fallT:0,q:[],shown:'',arcs:[],arcT:0,dx:{x:0,v:0},dy:{x:0,v:0},tx:0,ty:0,hold:0};
/* how far main.js moves and turns the head for the power-up; puHair is true while the hair is on (the hat comes off) */
var puPose={x:0,y:0,r:0,p:0},puHair=false;
var puSnd=new Audio('sounds/powerup.mp3');puSnd.preload='auto';
function puOn(){return pu.st==='on'}
/* which quarter of the bar the energy is in: 0 blue, 1 green, 2 yellow, 3 red */
function puStage(){return pu.e>.75?0:pu.e>.5?1:pu.e>.25?2:3}
function puQuiet(){if(pu.a){try{pu.a.pause()}catch(e){}pu.a=null}}
function puLater(t,fn){pu.q.push({t:t,fn:fn})}

bigTexs.pup=bigTex('POWER UP!',['#fffbd0','#ffe23a','#ff9a1a'],'#4a2a00');
bigTexs.pdown=bigTex('POWER DOWN!',['#ffd9d0','#ff5a3a','#b01010'],'#2a0505');

/* Power up. who is the name to show (may be empty). */
function powerUp(who){
 puQuiet();
 pu.st='on';pu.e=pu.lvl=1;pu.t=0;pu.fl=0;pu.fall=null;pu.flash=1;pu.spike=1;
 var vol=v('puVol');
 if(vol>0)try{pu.a=puSnd.cloneNode();pu.a.volume=Math.min(1,vol);var p=pu.a.play();
  if(p&&p.catch)p.catch(function(){setStatus('Power-up sound was blocked. Click once inside this window, or start it with launch-cucumber.bat.')})}catch(e){}
 /* the surge closes every wound and burns the stains off */
 bites.forEach(function(b){b.heal=true});cuts.forEach(function(c){c.heal=true});
 severs.forEach(function(e){if(!e.heal){e.heal=true;woundPaint=true}});
 stains.forEach(function(q){q.age=Math.max(q.age,thLife(q))});
 bigShow('pup',0,1.2);
 if(who&&v('biteName')){biteP.copy(head.position);biteP.y-=.2;biteN.set(0,0,1);biteTagShow(who+' set off a power-up!')}
}
/* end it quietly: the hair shrinks away and nothing is worn out */
function powerStop(){puQuiet();pu.st='off'}
/* a dodge costs energy: w is how many ordinary dodges it counts as */
function puDrain(w){
 if(pu.st!=='on')return;
 var s0=puStage();pu.e-=w/Math.max(1,v('puHits'));
 if(pu.e<=1e-6){puBreak();return}
 if(puStage()!==s0)pu.flash=1;
}
/* out of energy: the hair falls off, lock by lock, and the avatar is worn out */
function puBreak(){
 puQuiet();pu.st='weak';pu.e=0;pu.t=0;pu.fallT=0;pu.fall=[];
 for(var i=0;i<=PU_LOCKS.length;i++)pu.fall.push({o:new THREE.Vector3(),v:new THREE.Vector3(biteRnd(-.9,.9),biteRnd(.5,1.9),biteRnd(-.3,.9)),a:0,w:biteRnd(-4,4),d:biteRnd(0,.25)});
 bigShow('pdown',0,1.2);S.pitch.v+=3;
}

/* ---------- dodging ---------- */
/* step aside by (dx,dy) and stay there for hold seconds */
function puDodge(dx,dy,hold){pu.tx=dx;pu.ty=dy;pu.hold=hold;if(dx)S.roll.v+=dx>0?-2.5:2.5}
/* A blade goes through the place the avatar is leaving. side is the flank it was aimed at (1 right,
   -1 left), y the height. across is set for a blow that would have gone straight through.
   Returns where it struck. */
function puSwipe(side,y,across,len,wid,dur,delay){
 head.updateMatrixWorld();biteWorld(side*1.1,y);
 var c=biteP.clone(),ang=across?biteRnd(-.15,.15):Math.PI/2+biteRnd(-.25,.25),d=Math.random()<.5?.4:-.4;
 c.x+=side*(across?.5:.1);
 var p=new THREE.Vector3(c.x-Math.cos(ang)*d,c.y-Math.sin(ang)*d,c.z),q=new THREE.Vector3(c.x+Math.cos(ang)*d,c.y+Math.sin(ang)*d,c.z);
 puLater(delay,function(){sliceFlash(p,q,len,wid,dur)});
 puDodge(-side*(across?1.1:.95),0,across?.6:.5);
 return c;
}
/* the words are kept near the middle, clear of the energy bar */
function puMissTag(c,text){biteP.copy(c);biteP.x=Math.max(-.5,Math.min(.1,biteP.x));biteN.set(0,0,1);biteTagShow(text)}
/* a slice that misses; flurry as in sliceCut() */
function puMissCut(who,flurry){
 var side=Math.random()<.5?1:-1,c;
 /* the quick cuts of a Dimension Slash come in threes from one side, then the other */
 if(flurry===2){side=Math.floor(pu.fl/3)%2?1:-1;pu.fl++}
 if(flurry===1)c=puSwipe(side,biteRnd(-.8,1),false,2.8,.26,.36,.1);
 else if(flurry)c=puSwipe(side,biteRnd(-1,1.1),false,1.7,.15,.2,.03);
 else c=puSwipe(side,biteRnd(-1,1.1),false,2.1,.2,.3,.12);
 puDrain(flurry===1?.5:flurry?.15:1);
 if(!flurry&&v('biteName'))puMissTag(c,who?who+' missed!':'MISS!');
}
/* a critical slice that misses; end and quiet as in sliceOff() */
function puMissOff(who,end,quiet){
 var top=end?end==='top':Math.random()<.35,c=puSwipe(top?1:-1,top?1.15:-1.2,true,2.4,.32,.4,.12);
 puDrain(quiet?.5:2);
 if(!quiet&&v('biteName'))puMissTag(c,who?who+' missed a critical slice!':'MISS!');
}

/* a bite that misses: a set of teeth snaps shut on thin air */
var puJawTex=(function(){
 var c=document.createElement('canvas');c.width=256;c.height=128;var g=c.getContext('2d'),i;
 g.lineJoin='round';
 /* gum */
 g.beginPath();g.moveTo(6,40);g.quadraticCurveTo(128,-22,250,40);g.lineTo(250,62);g.quadraticCurveTo(128,6,6,62);g.closePath();
 g.fillStyle='#c8475a';g.fill();g.lineWidth=5;g.strokeStyle='#40121c';g.stroke();
 /* seven teeth hanging from it, the middle ones longest */
 for(i=0;i<7;i++){var x=22+i*35.3,u=(i-3)/3,y0=52-22*(1-u*u),h=62-12*u*u;
  g.beginPath();g.moveTo(x-15,y0);g.lineTo(x+15,y0);g.quadraticCurveTo(x+13,y0+h*.75,x,y0+h);g.quadraticCurveTo(x-13,y0+h*.75,x-15,y0);g.closePath();
  g.fillStyle='#fffdf2';g.fill();g.lineWidth=4;g.strokeStyle='#3a3a3a';g.stroke()}
 var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;
})();
var puJawGeo=new THREE.PlaneGeometry(.62,.31);
var puJaws=[0,1,2].map(function(){
 var m=new THREE.MeshBasicMaterial({map:puJawTex,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide}),g=new THREE.Group(),
  up=new THREE.Mesh(puJawGeo,m),lo=new THREE.Mesh(puJawGeo,m);
 lo.scale.y=-1;up.renderOrder=lo.renderOrder=19;g.add(up);g.add(lo);g.visible=false;scene.add(g);return{g:g,up:up,lo:lo,m:m,age:0}});
function puChomp(c){
 var j=puJaws.filter(function(x){return!x.g.visible})[0]||puJaws[0];
 j.g.position.copy(c);j.g.rotation.z=biteRnd(-.5,.5);j.age=0;j.g.visible=true;
}
function puMissBite(who){
 var side=Math.random()<.5?1:-1;
 head.updateMatrixWorld();biteWorld(side*biteRnd(.6,1.1),biteRnd(-.9,1.1));
 var c=biteP.clone();c.z+=.3;
 puLater(.12,function(){puChomp(c);biteSound()});
 puDodge(-side*.95,0,.55);puDrain(1);
 if(v('biteName'))puMissTag(c,who?who+' bit thin air!':'MISS!');
}

/* ---------- hair ---------- */
/* One entry per lock. Spiky: it starts at angle th around the head (0 is the front) and height yr,
   leans tilt away from straight up, and is len long and rad thick; curl bends it down.
   Parted: it runs from the crown down the side of the head at angle phe, as far as height yend. */
var PU_LOCKS=[
 [.3,1.6,.12,1.1,.2,.75,.9,0],[2.4,1.6,.32,1,.2,2.5,.55,0],[-2,1.6,.3,.95,.2,-2.25,.55,0],
 [.8,1.44,.55,.9,.19,1.15,.75,0],[-.8,1.44,.55,.9,.19,-1.15,.75,0],[1.9,1.44,.62,.85,.19,1.9,.6,0],[-1.9,1.44,.62,.85,.19,-1.9,.6,0],
 [3.14,1.44,.55,.85,.19,2.95,.5,0],[0,1.46,.4,.7,.16,-.75,.9,0],
 [1.3,1.24,1,.7,.17,1.5,.65,.1],[-1.3,1.24,1,.7,.17,-1.5,.65,.1],[2.35,1.24,1,.66,.17,2.2,.55,.1],[-2.35,1.24,1,.66,.17,-2.6,.5,.1],
 [3.14,1.2,1.1,.6,.17,-2.95,.5,.12],[1.62,1.34,.8,.8,.18,.95,.85,0],[-1.62,1.34,.8,.8,.18,-.95,.85,0],
 [.7,1.22,1.75,.42,.12,.6,.95,.1],[-.7,1.22,1.75,.42,.12,-.6,.95,.1]
];
var PU_RG=7,PU_SD=6,PU_CR=6,PU_CS=24;
var puHairN=PU_LOCKS.length*(PU_RG+1)*PU_SD+(PU_CR+1)*(PU_CS+1);
var puHairGeo=new THREE.BufferGeometry(),puEdgeGeo=new THREE.BufferGeometry();
(function(){
 var idx=[],l,j,k,a,b,base;
 for(l=0;l<PU_LOCKS.length;l++){base=l*(PU_RG+1)*PU_SD;
  for(j=0;j<PU_RG;j++)for(k=0;k<PU_SD;k++){a=base+j*PU_SD+k;b=base+j*PU_SD+(k+1)%PU_SD;idx.push(a,a+PU_SD,b,b,a+PU_SD,b+PU_SD)}}
 /* a cap of hair over the top of the head, under the locks */
 base=PU_LOCKS.length*(PU_RG+1)*PU_SD;
 for(j=0;j<PU_CR;j++)for(k=0;k<PU_CS;k++){a=base+j*(PU_CS+1)+k;b=a+1;idx.push(a,b,a+PU_CS+1,b,b+PU_CS+1,a+PU_CS+1)}
 [puHairGeo,puEdgeGeo].forEach(function(g){g.setIndex(idx);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(puHairN*3),3))});
 puHairGeo.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(puHairN*3),3));
})();
var puHairMat=new THREE.MeshStandardMaterial({color:0xffdc2e,roughness:.5,emissive:0x8a5600,emissiveIntensity:.5,side:THREE.DoubleSide});
var puHairMesh=new THREE.Mesh(puHairGeo,puHairMat);
/* a slightly bigger dark copy seen from the inside gives the hair a drawn outline */
var puEdgeMesh=new THREE.Mesh(puEdgeGeo,new THREE.MeshBasicMaterial({color:0x6e3c00,side:THREE.BackSide}));
puHairMesh.frustumCulled=puEdgeMesh.frustumCulled=false;puHairMesh.visible=puEdgeMesh.visible=false;head.add(puHairMesh);head.add(puEdgeMesh);
var puC=[],puT=new THREE.Vector3(),puB=new THREE.Vector3(),puNn=new THREE.Vector3(),puR=new THREE.Vector3();
for(var pci=0;pci<=PU_RG;pci++)puC.push(new THREE.Vector3());

/* work out every point of the hair: g is how far it has grown (0 to 1), s how spiky it is (0 to 1) */
function puHairBuild(g,s,t){
 var pa=puHairGeo.attributes.position.array,ea=puEdgeGeo.attributes.position.array,ey=v('eyeY'),o=0,l,j,k,f,x,y,z,c,sn;
 for(l=0;l<=PU_LOCKS.length;l++){
  f=pu.fall?pu.fall[l]:null;var o0=o;
  if(l<PU_LOCKS.length){
   var q=PU_LOCKS[l],th=q[0],yr=q[1],tilt=q[2]+.04*Math.sin(t*11+l*1.7)*pu.k,len=q[3]*(1+.04*Math.sin(t*17+l)*pu.k),rad=q[4],phe=q[5],
    yend=Math.abs(phe)<1.3?Math.max(q[6],ey+.38):q[6],rr=radiusAt(yr)*.75,dx=Math.sin(th)*Math.sin(tilt),dy=Math.cos(tilt),dz=Math.cos(th)*Math.sin(tilt);
   for(j=0;j<=PU_RG;j++){
    var u=j/PU_RG,yp=1.7+(yend-1.7)*u,ph=phe*(.45+.55*u),rp=radiusAt(yp)+.03+.03*Math.sin(Math.PI*u);
    /* the spiky lock, and the same lock lying parted against the head */
    puC[j].set(bend(yr)+Math.sin(th)*rr+dx*len*u,yr-.08+dy*len*u-q[7]*u*u,Math.cos(th)*rr+dz*len*u);
    puR.set(bend(yp)+Math.sin(ph)*rp,yp+.02,Math.cos(ph)*rp);
    puC[j].lerp(puR,1-s);
    if(j)puC[j].sub(puC[0]).multiplyScalar(g).add(puC[0]);
   }
   for(j=0;j<=PU_RG;j++){
    u=j/PU_RG;c=puC[j];
    puT.copy(puC[Math.min(j+1,PU_RG)]).sub(puC[Math.max(j-1,0)]);if(puT.lengthSq()<1e-10)puT.set(dx,dy,dz);puT.normalize();
    /* the flat side of a parted lock lies against the head */
    puR.set(c.x-bend(c.y)+Math.sin(phe)*.2,0,c.z+Math.cos(phe)*.2);
    puB.crossVectors(puT,puR);if(puB.lengthSq()<1e-8)puB.set(Math.cos(phe),0,-Math.sin(phe));puB.normalize();puNn.crossVectors(puB,puT);
    var w=Math.min(1,g*1.5)*(1-Math.pow(u,6)),ra=rad*Math.pow(1-u,.85),a=(ra*s+.17*(1-.8*u*u*u)*(1-s))*w,b=(ra*s+.05*(1-.6*u)*(1-s))*w;
    for(k=0;k<PU_SD;k++){var an=k/PU_SD*TAU,ca=Math.cos(an)*a,sa=Math.sin(an)*b;
     pa[o++]=c.x+puB.x*ca+puNn.x*sa;pa[o++]=c.y+puB.y*ca+puNn.y*sa;pa[o++]=c.z+puB.z*ca+puNn.z*sa}
   }
   puR.copy(puC[0]);
  }else{
   var y0=1.7-(1.7-Math.max(1.15,ey+.42))*g;
   for(j=0;j<=PU_CR;j++){y=y0+(1.7-y0)*j/PU_CR;var r=radiusAt(y)+.03*g;
    for(k=0;k<=PU_CS;k++){var ta=k/PU_CS*TAU;pa[o++]=bend(y)+Math.sin(ta)*r;pa[o++]=y;pa[o++]=Math.cos(ta)*r}}
   puR.set(bend(1.5),1.5,0);
  }
  /* a lock that has fallen off turns about its root and drops */
  if(f&&(f.a||f.o.lengthSq())){c=Math.cos(f.a);sn=Math.sin(f.a);
   for(k=o0;k<o;k+=3){x=pa[k]-puR.x;y=pa[k+1]-puR.y;pa[k]=puR.x+x*c-y*sn+f.o.x;pa[k+1]=puR.y+x*sn+y*c+f.o.y;pa[k+2]+=f.o.z}}
 }
 puHairGeo.attributes.position.needsUpdate=true;puHairGeo.computeVertexNormals();
 var na=puHairGeo.attributes.normal.array;
 for(k=0;k<pa.length;k++)ea[k]=pa[k]+na[k]*.016;
 puEdgeGeo.attributes.position.needsUpdate=true;
}

/* ---------- aura ---------- */
var puAuraGeo=new THREE.PlaneGeometry(1,1);
function puAuraMat(alpha,front){
 return new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:!front,uniforms:{t:{value:0},k:{value:0},al:{value:alpha}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:[
   'uniform float t,k,al;varying vec2 vUv;',
   'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
   'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
   ' return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}',
   'float fbm(vec2 p){return n(p)*.6+n(p*2.1)*.3+n(p*4.3)*.1;}',
   'void main(){',
   ' vec2 p=vUv*2.-1.;float y=vUv.y;',
   /* a flame: round and wide low down, drawn up to a point, with tongues that climb its edge */
   ' float w=.6*pow(max(sin(3.14159*pow(y,.62)),0.),.6);',
   ' float e=fbm(vec2(p.x*3.,y*6.-t*3.2));',
   ' float r=1.-abs(2.*fbm(vec2(p.x*6.+3.,y*9.-t*5.))-1.);',
   ' w*=.72+.4*e*(.4+y)+.14*r*y;',
   ' float d=abs(p.x)/max(w,.001);',
   ' float a=smoothstep(1.,.9,d)*(.13+.87*pow(d,3.));',
   ' float s=fbm(vec2(p.x*8.,y*3.-t*4.5));',
   ' a+=smoothstep(1.,.7,d)*.3*smoothstep(.55,.85,s);',
   ' vec3 col=mix(vec3(1.,.78,.08),vec3(1.,1.,.72),smoothstep(.45,1.,d));',
   ' gl_FragColor=vec4(col,clamp(a,0.,1.)*al*min(1.,.25+.75*k)*min(1.,k*8.));',
   '}'].join('\n')});
}
var puAuraB=new THREE.Mesh(puAuraGeo,puAuraMat(1,false)),puAuraF=new THREE.Mesh(puAuraGeo,puAuraMat(.1,true));
puAuraB.visible=puAuraF.visible=false;puAuraB.renderOrder=-1;puAuraF.renderOrder=5;scene.add(puAuraB);scene.add(puAuraF);

/* ---------- energy bar ---------- */
var puBarC=document.createElement('canvas');puBarC.width=128;puBarC.height=512;
var puBarT=new THREE.CanvasTexture(puBarC);puBarT.encoding=THREE.sRGBEncoding;
var puBar=new THREE.Sprite(new THREE.SpriteMaterial({map:puBarT,transparent:true,depthTest:false,opacity:0}));
puBar.visible=false;puBar.renderOrder=22;scene.add(puBar);
var PU_COLS=[['#a6e6ff','#2f8dff','#1546e0'],['#9dfca8','#35c956','#15903a'],['#fff6a0','#ffd91e','#e8a400'],['#ffa193','#ff2a1a','#b00000']];
function puBarDraw(t){
 var g=puBarC.getContext('2d'),x0=40,x1=88,yT=28,yB=484,st=puStage(),lv=Math.max(0,Math.min(1,pu.lvl)),top=yB-(yB-yT)*lv,col=PU_COLS[st],y,i;
 /* in the yellow quarter the whole bar squirms */
 var wob=function(y){return st===2?Math.sin(y*.045+t*9)*7+Math.sin(y*.11-t*13)*3:0};
 var shape=function(a,b,m){g.beginPath();
  for(y=a;y<b;y+=6)g.lineTo(x0-m+wob(y),y);g.lineTo(x0-m+wob(b),b);
  for(y=b;y>a;y-=6)g.lineTo(x1+m+wob(y),y);g.lineTo(x1+m+wob(a),a);g.closePath()};
 g.clearRect(0,0,128,512);g.lineJoin='round';g.shadowBlur=0;g.globalAlpha=1;
 shape(yT,yB,6);g.fillStyle='rgba(8,12,24,.82)';g.fill();
 /* blue and red pulse, green and yellow are steady */
 var pulse=st===0?.5+.5*Math.sin(t*7):st===3?.5+.5*Math.sin(t*13):1;
 if(lv>.004){
  shape(top,yB,-2);var gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,col[1]);gr.addColorStop(.4,col[0]);gr.addColorStop(1,col[2]);
  g.fillStyle=gr;if(st===0||st===3){g.shadowColor=col[1];g.shadowBlur=8+24*pulse;g.globalAlpha=.55+.45*pulse}
  g.fill();g.shadowBlur=0;g.globalAlpha=1;
 }
 shape(yT,yB,6);g.lineWidth=5;g.strokeStyle='rgba(235,245,255,.95)';g.stroke();
 g.lineWidth=3;g.strokeStyle='rgba(235,245,255,.7)';
 for(i=1;i<4;i++){y=yB-(yB-yT)*i/4;g.beginPath();g.moveTo(x0-6+wob(y),y);g.lineTo(x0+6+wob(y),y);g.stroke()}
 /* in the blue quarter sparks crackle across it */
 if(st===0&&lv>.004){
  if(t-pu.arcT>.07||t<pu.arcT){pu.arcT=t;pu.arcs=[0,1,2].map(function(){var a=[],x=8+Math.random()*18,yy=top+Math.random()*(yB-top);
   for(i=0;i<7;i++){a.push(x,yy);x+=14+Math.random()*7;yy+=(Math.random()-.5)*36}return a})}
  g.strokeStyle='rgba(225,244,255,.95)';g.lineWidth=2.5;g.shadowColor='#6fc4ff';g.shadowBlur=8;
  pu.arcs.forEach(function(a){g.beginPath();for(i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.stroke()});g.shadowBlur=0;
 }
 /* a white flash when it drops into the next colour */
 if(pu.flash>.02){g.globalAlpha=Math.min(1,pu.flash);shape(yT,yB,6);g.fillStyle='#fff';g.fill();g.globalAlpha=1}
 puBarT.needsUpdate=true;
}

function puClock(ms){var s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+(s%60<10?'0':'')+s%60}

/* runs every frame from main.js, before the head is placed */
function powerUpdate(dt,t){
 var now=performance.now(),on=puOn(),i,every=v('puEvery')*60000;
 /* the roll of the dice: once every so many minutes there is a chance of a power-up */
 if(now-pu.last>=every){pu.last=now;if(pu.st==='off'&&Math.random()*100<v('puPct'))powerUp('');on=puOn()}
 pu.t+=dt;
 if(pu.st==='weak'&&pu.t>=v('puWeak'))pu.st='off';
 for(i=pu.q.length-1;i>=0;i--){pu.q[i].t-=dt;if(pu.q[i].t<=0)pu.q.splice(i,1)[0].fn()}
 var burst=on&&pu.t>=PU_BURST,st=puStage();

 /* pose: hovering and trembling while powered up, sidestepping, slouching when worn out */
 pu.hold-=dt;if(pu.hold<=0)pu.tx=pu.ty=0;
 if(!on)pu.tx=pu.ty=0;
 var dx=sp(pu.dx,pu.tx,dt,700,34),dy=sp(pu.dy,pu.ty,dt,700,34);
 pu.hov+=((burst?1:0)-pu.hov)*Math.min(1,dt*4);
 pu.weak+=((pu.st==='weak'?1:0)-pu.weak)*Math.min(1,dt*3);
 pu.cam+=((on?1:0)-pu.cam)*Math.min(1,dt*4);
 var sh=on?(pu.t<PU_BURST?pu.t/PU_BURST:Math.max(0,1-(pu.t-PU_BURST)/.7)):0,wk=pu.weak;
 puPose.x=dx+Math.sin(t*90)*.02*sh;
 puPose.y=dy+pu.hov*(.08+.02*Math.sin(t*2.2)+.005*Math.sin(t*47))-wk*(.2-.015*Math.sin(t*4.5));
 puPose.r=-dx*.22+wk*.16;puPose.p=wk*.4;

 /* a golden glow on the skin while powered up, a faint red one when worn out */
 var gl=pu.k*.045,rd=wk*(.055+.02*Math.sin(t*3));
 [cukeMat,pickleMat].forEach(function(m){m.emissive.setRGB(gl+rd,gl*.72+rd*.05,gl*.08+rd*.03)});

 /* aura */
 var kT=on?(burst?PU_AURA[st]:.3*pu.t/PU_BURST):0;
 pu.k+=(kT-pu.k)*Math.min(1,dt*(kT>pu.k?9:4));
 var show=pu.k>.01;puAuraB.visible=puAuraF.visible=show;
 if(show){var sc=.82+.18*pu.k;
  [puAuraB,puAuraF].forEach(function(m,n){m.material.uniforms.t.value=t;m.material.uniforms.k.value=pu.k;
   m.scale.set(3.8*sc,5.3*sc,1);m.position.set(head.position.x,head.position.y+.05+.3*pu.k,n?1.3:-1.3)})}

 /* hair: it springs up on the burst, droops as the bar drops, and falls off when the bar is empty */
 if(pu.fall){pu.fallT+=dt;
  pu.fall.forEach(function(f){if(pu.fallT<f.d)return;f.v.y-=6*dt;f.o.addScaledVector(f.v,dt);f.a+=f.w*dt});
  if(pu.fallT>2.4){pu.fall=null;pu.grow.x=pu.grow.v=0}}
 var g=pu.fall?pu.grow.x:Math.max(0,sp(pu.grow,burst?1:0,dt,170,13)),topK=0;
 if(!on&&!pu.fall&&g<.02)pu.grow.x=pu.grow.v=g=0;
 /* a top end that is still growing back has no room for hair yet */
 severs.forEach(function(e){if(e.top)topK=Math.max(topK,e.k)});g*=1-topK;
 if(on)pu.spike+=(PU_SPIKE[st]-pu.spike)*Math.min(1,dt*3);
 puHair=on||!!pu.fall||g>.02;
 puHairMesh.visible=puEdgeMesh.visible=g>.02;
 if(g>.02){puHairBuild(g,pu.spike,t);puHairMat.emissiveIntensity=.25+.45*pu.k}

 /* energy bar */
 pu.lvl+=(pu.e-pu.lvl)*Math.min(1,dt*6);pu.flash*=Math.exp(-6*dt);
 pu.bar+=((on?1:0)-pu.bar)*Math.min(1,dt*(on?6:3));
 puBar.visible=pu.bar>.01;
 if(puBar.visible){
  var hw=(camera.position.z-.9)*Math.tan(camera.fov*Math.PI/360)*camera.aspect;
  puBar.position.set(Math.min(1.8,hw-.3),camera.position.y-.15,.9);puBar.scale.set(.5*pu.bar,2*pu.bar,1);puBar.material.opacity=Math.min(1,pu.bar*1.5);
  puBarDraw(t)}

 /* teeth that bit thin air */
 puJaws.forEach(function(j){if(!j.g.visible)return;j.age+=dt;
  var open=.24*Math.max(0,1-j.age/.07),shk=j.age>.07&&j.age<.2?biteRnd(-.012,.012):0;
  j.up.position.set(shk,.15+open,0);j.lo.position.set(shk,-.15-open,0);
  j.m.opacity=Math.max(0,Math.min(1,j.age/.04,(.6-j.age)/.25));if(j.age>.6)j.g.visible=false});

 var txt=on?'Powered up: energy '+Math.ceil(pu.e*100)+'%':pu.st==='weak'?'Worn out: '+puClock((v('puWeak')-pu.t)*1000)+' left':
  v('puPct')>0?'Power-up: off. Next roll in '+puClock(every-(now-pu.last)):'Power-up: off (chance is 0%)';
 if(txt!==pu.shown){pu.shown=txt;$('puStatus').textContent=txt}
}

/* the number beside a slider */
[].slice.call(document.querySelectorAll('[data-val]')).forEach(function(o){
 var e=$(o.getAttribute('data-val')),f=function(){o.textContent=e.value};e.addEventListener('input',f);f()});
$('puTest').onclick=function(){powerUp('')};
$('puStop').onclick=powerStop;
