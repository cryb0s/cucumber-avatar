/* Slices: a blade flashes across the cucumber or pickle and leaves a shallow cut at a random spot.
   Now and then a slice is critical: it goes straight through and the end past the cut falls off.
   More rarely it is a Dimension Slash: a string of quick cuts in time with its sound, ending with
   both ends cut off.
   Cuts close and cut-off ends grow back after a while, like bites. A cut pickle leaks juice.
   Part of the cucumber avatar. Plain scripts share one global scope,
   so the load order in index.html matters. */

var SLICE_MAX=8,sliceV=new THREE.Vector3(),sliceU=new THREE.Vector3(),sliceQ=new THREE.Quaternion();

/* two ordinary slice sounds, picked at random, one for a critical slice, and one for a Dimension Slash */
var dimSnd=new Audio('sounds/dimension-slash.mp3');dimSnd.preload='auto';
var sliceSnd=['sounds/slice1.mp3','sounds/slice2.mp3','sounds/slice-critical.mp3'].map(function(f){var a=new Audio(f);a.preload='auto';return a});
function sliceSound(crit){
 var vol=v('sliceVol');if(vol<=0)return;
 try{var a=sliceSnd[crit?2:Math.floor(Math.random()*2)].cloneNode();a.volume=Math.min(1,vol);var p=a.play();
  if(p&&p.catch)p.catch(function(){setStatus('Slice sound was blocked. Click once inside this window, or start it with launch-cucumber.bat.')})}catch(e){}
}

/* the flash of the blade: a bright streak, pointed at both ends, that sweeps along the cut */
var flashC=document.createElement('canvas');flashC.width=512;flashC.height=64;
(function(){var g=flashC.getContext('2d');
 [[30,'rgba(150,205,255,.16)'],[20,'rgba(190,225,255,.3)'],[11,'rgba(225,240,255,.6)'],[5,'#fff']].forEach(function(q){
  g.beginPath();g.moveTo(2,32);g.quadraticCurveTo(310,32-q[0]*2,510,32);g.quadraticCurveTo(310,32+q[0]*2,2,32);g.fillStyle=q[1];g.fill()})})();
var flashTex=new THREE.CanvasTexture(flashC);flashTex.encoding=THREE.sRGBEncoding;
var flashGeo=new THREE.PlaneGeometry(1,1);flashGeo.translate(.5,0,0);
var flashes=[0,1,2,3,4,5,6,7].map(function(){
 var m=new THREE.Mesh(flashGeo,new THREE.MeshBasicMaterial({map:flashTex,transparent:true,depthTest:false,depthWrite:false}));
 m.visible=false;m.renderOrder=20;m.frustumCulled=false;scene.add(m);return{m:m,age:0,len:1,wid:1,dur:1}});
/* p and q are the two ends of the cut in the scene; the blade sweeps from p towards q and on past both */
function sliceFlash(p,q,len,wid,dur){
 var f=flashes.filter(function(x){return!x.m.visible})[0]||flashes[0],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1;
 f.m.position.set((p.x+q.x)/2-dx/d*len/2,(p.y+q.y)/2-dy/d*len/2,Math.max(p.z,q.z)+.4);
 f.m.rotation.z=Math.atan2(dy,dx);f.age=0;f.len=len;f.wid=wid;f.dur=dur;f.m.scale.set(.01,wid,1);f.m.material.opacity=1;f.m.visible=true;
}

/* a few words in big letters: cols are the fill from top to bottom, edge is the outline */
function bigTex(text,cols,edge){
 var c=document.createElement('canvas');c.width=768;c.height=192;
 var g=c.getContext('2d'),fs=124,font=function(){g.font='italic 900 '+fs+'px Impact,"Arial Black",sans-serif'};
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';font();
 var tw=g.measureText(text).width;if(tw>690){fs=Math.floor(fs*690/tw);font()}
 var gr=g.createLinearGradient(0,100-fs*.45,0,100+fs*.45);gr.addColorStop(0,cols[0]);gr.addColorStop(.5,cols[1]);gr.addColorStop(1,cols[2]);
 g.lineWidth=24;g.strokeStyle=edge;g.strokeText(text,384,100);
 g.lineWidth=9;g.strokeStyle='#fff';g.strokeText(text,384,100);
 g.fillStyle=gr;g.fillText(text,384,100);
 var tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;return tx;
}
var bigTexs={crit:bigTex('CRITICAL!',['#fff6a8','#ffc21a','#ff3b1a'],'#3a0606'),
 dim:bigTex('DIMENSION SLASH!',['#f4fbff','#8fd6ff','#8a5cff'],'#150a3a')};
var critTag=new THREE.Sprite(new THREE.SpriteMaterial({map:bigTexs.crit,transparent:true,depthTest:false,opacity:0}));
critTag.visible=false;critTag.renderOrder=21;scene.add(critTag);var critAge=9,critAt=new THREE.Vector3();
/* slam one of the big texts onto the screen at (x,y) */
function bigShow(name,x,y){critTag.material.map=bigTexs[name];critAt.set(x,y,1.2);critAge=0;critTag.visible=true}

/* outline of a shallow cut: a thin sliver, pointed at both ends */
function cutLens(g,l,w){g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(0,w*2,l,0);g.quadraticCurveTo(0,-w*2,-l,0)}
function cutPaint(g,W,H,c,skin){
 if(c.k<.05)return;
 var cx=c.a/TAU*W,cy=(.5-c.y/L)*H,sx=W/(TAU*c.rc),sy=H/L,F=skin.flesh,l=c.l*(.35+.65*c.k),w=c.w*c.k;
 [-W,0,W].forEach(function(o){
  g.save();g.translate(cx+o,cy);g.scale(sx,-sy);g.rotate(c.ph);
  if(skin.flat){cutLens(g,l,w+.008);g.fillStyle='#2c2c2c';g.fill();g.restore();return}
  cutLens(g,l+.012,w+.013);g.fillStyle=F.rind;g.fill();
  cutLens(g,l,w);g.fillStyle=F.mid;g.fill();
  cutLens(g,l*.95,w*.42);g.fillStyle=F.deep;g.fill();
  g.restore()});
}

/* the cut face of a sliced-through cucumber: rind, flesh and three lobes of seeds */
function capTex(F,skinCol){
 var c=document.createElement('canvas');c.width=c.height=256;var g=c.getContext('2d'),R=128,k,i;
 g.fillStyle=skinCol;g.fillRect(0,0,256,256);g.translate(R,R);
 g.beginPath();g.arc(0,0,R*.95,0,TAU);g.fillStyle=F.rind;g.fill();
 var gr=g.createRadialGradient(0,0,0,0,0,R*.89);gr.addColorStop(0,F.core);gr.addColorStop(.6,F.mid);gr.addColorStop(1,F.edge);
 g.beginPath();g.arc(0,0,R*.89,0,TAU);g.fillStyle=gr;g.fill();
 for(k=0;k<3;k++){g.save();g.rotate(k*TAU/3+.4);
  g.beginPath();g.ellipse(0,R*.34,R*.22,R*.3,0,0,TAU);g.fillStyle='rgba(255,255,235,.16)';g.fill();
  g.beginPath();g.moveTo(0,0);g.lineTo(R*.5*Math.sin(TAU/6),-R*.5*Math.cos(TAU/6));g.lineWidth=2;g.strokeStyle=F.seedLine;g.stroke();
  for(i=0;i<6;i++){g.save();g.translate(rnd(-.15,.15)*R,rnd(.14,.56)*R);g.rotate(rnd(-.5,.5));g.scale(.5,1);
   g.beginPath();g.arc(0,0,R*.075,0,TAU);g.fillStyle=F.seed;g.fill();g.lineWidth=2.5;g.strokeStyle=F.seedLine;g.stroke();g.restore()}
  g.restore()}
 var tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;return tx;
}
var capMats={
 cucumber:new THREE.MeshStandardMaterial({map:capTex(FLESH.cucumber,'#234d17'),roughness:.55,side:THREE.DoubleSide}),
 pickle:new THREE.MeshStandardMaterial({map:capTex(FLESH.pickle,'#4a521b'),roughness:.22,side:THREE.DoubleSide})
};
/* a flat disc: one point per column of the skin around its edge, and one in the middle */
function capMake(){
 var g=new THREE.BufferGeometry(),n=SEG+2,uv=new Float32Array(n*2),idx=[],i;
 for(i=0;i<=SEG;i++){var th=i/SEG*TAU;uv[i*2]=.5+.475*Math.sin(th);uv[i*2+1]=.5+.475*Math.cos(th);if(i<SEG)idx.push(SEG+1,i,i+1)}
 uv[(SEG+1)*2]=.5;uv[(SEG+1)*2+1]=.5;
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(idx);
 var m=new THREE.Mesh(g,capMats.cucumber);m.frustumCulled=false;m.visible=false;return m;
}
/* lay a disc over the cut face of e, swinging with the bottom half. off (if given) is taken away
   from every point, for the piece that falls, which is built around its own middle. */
function capSet(m,e,off){
 var pa=m.geometry.attributes.position.array,i;
 for(i=0;i<=SEG+1;i++){
  if(i<=SEG)sliceV.set(e.rim[i*3],e.rim[i*3+1],e.rim[i*3+2]);else sliceV.set(bend(e.cy),e.cy,0);
  lagPoint(sliceV);if(off)sliceV.sub(off);pa[i*3]=sliceV.x;pa[i*3+1]=sliceV.y;pa[i*3+2]=sliceV.z}
 m.geometry.attributes.position.needsUpdate=true;m.geometry.computeVertexNormals();
}
/* Where a clean cut meets the skin, column by column. The cut slopes across the body (m), and
   also front to back (mz) so that the cut face is turned towards the viewer. While the end grows
   back (k going from 1 to 0) the cut moves out to the tip and levels off. */
function severRim(e){
 var yend=e.top?L/2:-L/2,yc=yend+(e.y-yend)*e.k,i;
 e.cy=yc;
 for(i=0;i<=SEG;i++){
  var th=i/SEG*TAU,sn=Math.sin(th),cs=Math.cos(th),h=(e.m*sn+e.mz*cs)*e.k,y=yc+h*radiusAt(yc);y=yc+h*radiusAt(y);y=Math.max(-L/2,Math.min(L/2,y));
  var rad=radiusAt(y),r=Math.max(rad-woundDepth(th,y),rad*.15);
  e.ry[i]=y;e.rim[i*3]=bend(y)+sn*r;e.rim[i*3+1]=y;e.rim[i*3+2]=cs*r}
}
/* the two ends that can come off: each has a disc for the stump and a loose piece that falls */
var sliceEnds={};
['top','bot'].forEach(function(n){
 var g=new THREE.BufferGeometry();g.setIndex(geo.index);g.setAttribute('uv',geo.attributes.uv);
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(origPos.length),3));
 g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(origPos.length),3));
 var P={cap:capMake(),g:new THREE.Group(),skin:new THREE.Mesh(g,cukeMat),pcap:capMake(),
  v:new THREE.Vector3(),ax:new THREE.Vector3(0,0,1),w:0,on:false,age:0,pick:false,acc:0};
 P.skin.frustumCulled=false;P.pcap.visible=true;P.g.add(P.skin);P.g.add(P.pcap);P.g.visible=false;
 head.add(P.cap);scene.add(P.g);sliceEnds[n]=P;
});
function severRemove(i){sliceEnds[severs[i].top?'top':'bot'].cap.visible=false;severs.splice(i,1);woundMoved=woundPaint=true}

function sliceCrumbs(n,spread,pick){
 var F=pick?FLESH.pickle:FLESH.cucumber,k=0;
 crumbMats[0].color.setHex(F.crumb);crumbMats[1].color.setHex(F.peel);
 crumbPool.forEach(function(c){if(c.m.visible||k>=n)return;k++;
  c.m.visible=true;c.age=0;c.life=biteRnd(.6,1.1);c.s=biteRnd(.4,1.1);
  c.m.position.copy(biteP).add(sliceV.set(biteRnd(-1,1),biteRnd(-.3,.3),biteRnd(-.3,.3)).multiplyScalar(spread));
  c.v.copy(biteN).multiplyScalar(biteRnd(.8,2.2)).add(sliceV.set(biteRnd(-1,1),biteRnd(.2,1.8),biteRnd(-1,1)));
  c.w.set(biteRnd(-9,9),biteRnd(-9,9),biteRnd(-9,9))});
}

/* Take a slice. who is the name to show (may be empty). kind 'cut', 'crit' or 'dim' forces an
   ordinary slice, a critical one or a Dimension Slash; left out, the chance settings decide. */
function slice(who,kind){
 if(kind===true)kind='crit';else if(kind===false)kind='cut';
 /* while the avatar is powered up a Dimension Slash is 5 points likelier */
 if(!kind){var r=Math.random()*100,d=v('dimPct')+(puOn()?5:0);kind=r<d?'dim':r<d+v('critPct')?'crit':'cut'}
 /* one Dimension Slash at a time */
 if(kind==='dim'&&dim)kind='crit';
 head.updateMatrixWorld();
 if(kind==='dim'){dimStart(who);return}
 if(kind==='crit')sliceOff(who);else sliceCut(who);
 sliceSound(kind==='crit');
}

/* Dimension Slash, in time with sounds/dimension-slash.mp3. The times are seconds from the start
   of the sound: three opening slashes, a flurry of quick cuts, then the top and the bottom end
   are cut off on its two last blows. */
var DIM_CUTS=[.1,.62,1.03],DIM_OFF=[3.36,3.5],dim=null;
(function(){for(var t=1.68;t<3.06;t+=.085)DIM_CUTS.push(t)})();
function dimStart(who){
 dim={t:0,i:0,j:0,a:null};
 var vol=v('sliceVol');
 if(vol>0)try{dim.a=dimSnd.cloneNode();dim.a.volume=Math.min(1,vol);var p=dim.a.play();
  if(p&&p.catch)p.catch(function(){setStatus('Slice sound was blocked. Click once inside this window, or start it with launch-cucumber.bat.')})}catch(e){}
 bigShow('dim',0,1.1);
 if(who&&v('biteName')){biteP.copy(head.position);biteP.y-=.2;biteN.set(0,0,1);biteTagShow(who+' unleashed a Dimension Slash!')}
}
function dimUpdate(dt){
 /* follow the sound itself while it plays, so the cuts stay on the beat; without sound, follow the clock */
 dim.t=dim.a&&!dim.a.paused&&!dim.a.ended?Math.max(dim.t,dim.a.currentTime):dim.t+dt;
 head.updateMatrixWorld();
 while(dim.i<DIM_CUTS.length&&dim.t>=DIM_CUTS[dim.i]){sliceCut('',dim.i<3?1:2);dim.i++}
 while(dim.j<2&&dim.t>=DIM_OFF[dim.j]){sliceOff('',dim.j?'bot':'top',true);dim.j++}
 if(dim.j>=2)dim=null;
}

/* an ordinary slice: a shallow cut. flurry is set for the cuts of a Dimension Slash, which show
   no name: 1 for its big opening slashes, 2 for its quick cuts. */
function sliceCut(who,flurry){
 /* powered up: it dodges the blade */
 if(puOn()){puMissCut(who,flurry);return}
 var a,y,ph,cs,sn,rc,l=flurry===1?biteRnd(.38,.46):biteRnd(.24,.38),tries=0,ok=false,ey=v('eyeY'),my=v('mouthY');
 /* a random slanted line the viewer can see. Its middle and both ends stay clear of the eyes,
    the mouth and any end that is cut off; it also avoids earlier cuts and bites while there is room. */
 while(!ok&&tries++<80){
  a=biteRnd(-1.25,1.25);y=biteRnd(-1.25,1.3);ph=biteRnd(.25,1.15)*(Math.random()<.5?1:-1);rc=radiusAt(y);cs=Math.cos(ph);sn=Math.sin(ph);ok=true;
  [-1,0,1].forEach(function(e){var pa=a+e*l*cs/rc,py=y+e*l*sn;
   if(Math.abs(pa)<.95&&py>my-.5&&py<ey+.42)ok=false;
   if(Math.abs(pa)>1.75||Math.abs(py)>1.45||skinY(pa,py)!==py)ok=false});
  if(tries<50){
   cuts.forEach(function(c){var da=a-c.a;da-=Math.round(da/TAU)*TAU;if(Math.hypot(da*c.rc,y-c.y)<.22)ok=false});
   bites.forEach(function(b){var da=a-b.a;da-=Math.round(da/TAU)*TAU;if(Math.hypot(da*b.rc,y-b.y)<b.r+.12)ok=false})}
 }
 var c={a:(a+TAU)%TAU,y:y,ph:ph,cs:cs,sn:sn,l:l,w:biteRnd(.03,.042),wg:.065,rc:rc,depth:.05,k:0,age:0,leak:0};
 cuts.push(c);
 var live=cuts.filter(function(q){return!q.heal});if(!flurry&&live.length>SLICE_MAX)live[0].heal=true;
 /* the blade sweeps along the cut, in either direction */
 var dir=Math.random()<.5?1:-1;
 biteWorld(a-dir*l*cs/rc,y-dir*l*sn);var p=biteP.clone();
 biteWorld(a+dir*l*cs/rc,y+dir*l*sn);var q=biteP.clone();
 if(flurry===1)sliceFlash(p,q,4.6,.3,.42);else if(flurry)sliceFlash(p,q,2.7,.17,.22);else sliceFlash(p,q,2.9,.2,.34);
 biteWorld(a,y);q.sub(p).normalize();
 var pick=isPickle(),i;
 sliceCrumbs(5,l*.6,pick);
 /* a cut pickle sprays juice the way the blade went */
 if(pick)for(i=0;i<9;i++){var u=biteRnd(-.9,.9)*l,d=dripSpawn(a+u*cs/rc,y+u*sn,biteRnd(.02,.12),0);
  if(d)d.kick.copy(biteN).multiplyScalar(biteRnd(.8,2.2)).addScaledVector(q,biteRnd(.4,2.6)).add(sliceV.set(biteRnd(-.5,.5),biteRnd(-.2,1.4),biteRnd(-.5,.5)))}
 biteSide=Math.sin(a)>=0?1:-1;
 if(flurry===2){biteKick=Math.max(biteKick,.4);S.roll.v+=biteSide*1.2;return}
 biteKick=.6;S.roll.v+=biteSide*2.2;S.pitch.v+=.8;
 if(!flurry&&v('biteName'))biteTagShow(who?who+' took a slice!':'SLICE!');
}

/* a critical slice: straight through, and the end past the cut falls off. A Dimension Slash
   names the end ('top' or 'bot') and is quiet: no "CRITICAL!" and no name. */
function sliceOff(who,end,quiet){
 if(puOn()){puMissOff(who,end,quiet);return}
 var ey=v('eyeY'),my=v('mouthY'),free={top:ey+.7<1.42&&!v('hat'),bot:true},i,n=vTh.length;
 /* the birthday hat sits on the top end, so that end stays on while the hat is worn */
 severs.forEach(function(e){if(!e.heal)free[e.top?'top':'bot']=false});
 /* above the eyes or below the mouth, whichever end is still on; mostly the bottom */
 var top=free.top&&(free.bot?Math.random()<.35:true);
 /* a Dimension Slash takes the top end even under the birthday hat, which comes off until the end grows back */
 if(end){top=end==='top';if(top&&ey+.7>=1.42)return}
 /* an end that is already off is put back first, so there is something to cut */
 for(i=severs.length-1;i>=0;i--)if(severs[i].top===top)severRemove(i);
 var P=sliceEnds[top?'top':'bot'],pick=isPickle();
 var e={top:top,y:top?biteRnd(ey+.7,1.42):biteRnd(-1.3,Math.min(-.7,my-.95)),m:biteRnd(.12,.3)*(Math.random()<.5?1:-1),
  mz:biteRnd(.4,.5)*(top?-1:1),hatOff:!!end&&top,k:1,age:0,leak:0,cy:0,rim:new Float32Array((SEG+1)*3),ry:new Float32Array(SEG+1)};
 severRim(e);

 /* the loose piece: the skin past the cut as it is right now, dents and swing included */
 var yend=top?L/2:-L/2,ym=(e.y+yend)/2,c0=lagPoint(new THREE.Vector3(bend(ym),ym,0)),pa=P.skin.geometry.attributes.position.array;
 for(i=0;i<n;i++){
  var col=(i/(N+1))|0,y0=origPos[i*3+1];
  if(top?y0>e.ry[col]:y0<e.ry[col]){var rad=vRad[i],f=rad>1e-4?Math.max(rad-woundDepth(vTh[i],y0),rad*.15)/rad:1,bx=bend(y0);
   sliceV.set(bx+(origPos[i*3]-bx)*f,y0,origPos[i*3+2]*f)}
  else sliceV.set(e.rim[col*3],e.rim[col*3+1],e.rim[col*3+2]);
  lagPoint(sliceV).sub(c0);pa[i*3]=sliceV.x;pa[i*3+1]=sliceV.y;pa[i*3+2]=sliceV.z}
 P.skin.geometry.attributes.position.needsUpdate=true;P.skin.geometry.computeVertexNormals();
 seamNormals(P.skin.geometry.attributes.normal.array);P.skin.geometry.attributes.normal.needsUpdate=true;
 P.skin.material=pick?pickleMat:cukeMat;P.pcap.material=capMats[pick?'pickle':'cucumber'];capSet(P.pcap,e,c0);
 P.g.position.copy(c0).applyMatrix4(head.matrixWorld);P.g.quaternion.copy(head.quaternion);P.g.scale.copy(head.scale);

 /* the blade goes right across the screen, along the slope of the cut */
 var qa=SEG/4,qb=SEG*3/4,dir=Math.random()<.5;if(dir){qa=qb;qb=SEG/4}
 var p=dripWorld(sliceV.set(e.rim[qa*3],e.rim[qa*3+1],e.rim[qa*3+2]),new THREE.Vector3());
 var q=dripWorld(sliceV.set(e.rim[qb*3],e.rim[qb*3+1],e.rim[qb*3+2]),new THREE.Vector3());
 sliceFlash(p,q,6.5,.32,.45);
 dripWorld(sliceV.set(bend(e.cy),e.cy,0),biteP);biteN.set(0,0,1);
 q.sub(p).setZ(0).normalize();
 /* the piece slides off the way the blade went; a top end is knocked up into the air first */
 P.v.copy(q).multiplyScalar(top?1.5:1).add(sliceV.set(0,top?2.6:-.2,.4));
 P.ax.set(biteRnd(-.4,.4),biteRnd(-.3,.3),q.x>=0?-1:1).normalize();P.w=biteRnd(2,4.5);
 P.on=true;P.age=0;P.acc=0;P.pick=pick;P.g.visible=true;

 severs.push(e);
 /* bites and cuts on the piece go with it, and drops that were clinging to it let go */
 for(i=bites.length-1;i>=0;i--)if(skinY(bites[i].a,bites[i].y)!==bites[i].y)bites.splice(i,1);
 for(i=cuts.length-1;i>=0;i--)if(skinY(cuts[i].a,cuts[i].y)!==cuts[i].y)cuts.splice(i,1);
 dripPool.forEach(function(d){if(d.m.visible&&d.age<d.hang&&skinY(d.th,d.y)!==d.y){d.life-=d.hang-d.age;d.hang=d.age}});
 woundMoved=true;

 sliceCrumbs(pick?8:22,.5,pick);
 /* a critical slice through a pickle lets out a lot of juice at once, all the way around the cut */
 if(pick)for(i=0;i<60;i++){var th=Math.random()*TAU,d=dripSpawn(th,skinY(th,top?9:-9),biteRnd(0,.14),0);
  if(d)d.kick.set(Math.sin(th),0,Math.cos(th)).multiplyScalar(biteRnd(1,3.2)).applyQuaternion(head.quaternion)
   .addScaledVector(q,biteRnd(0,2.6)).add(sliceV.set(0,top?biteRnd(.4,2.6):biteRnd(-.6,1.6),0))}
 biteKick=1.4;biteSide=q.x>=0?-1:1;S.roll.v+=biteSide*3.5;S.pitch.v+=2;
 /* "CRITICAL!" above the cut, the name under it */
 if(quiet)return;
 bigShow('crit',Math.max(-.7,Math.min(.7,biteP.x)),Math.max(-.9,Math.min(1.5,biteP.y+1)));
 if(who&&v('biteName')){biteP.y=Math.min(biteP.y,.5)-.45;biteTagShow(who+' landed a critical slice!')}
}

/* juice from a cut-off pickle: it pours out of a stump that faces down, and wells over the edge
   and runs down the skin of one that faces up */
function severLeak(e){
 var th=Math.random()*TAU,y=skinY(th,e.top?9:-9),d;
 if(e.top)dripSpawn(th,y-.01,biteRnd(.6,1.4),biteRnd(.2,.55));
 else{d=dripSpawn(th,y,biteRnd(.05,.5),0);if(d)d.loc.lerp(sliceV.set(bend(e.cy),e.cy,0),biteRnd(0,.85))}
}

/* runs every frame, before bitesUpdate (which reshapes and repaints the skin for both) */
function slicesUpdate(dt,pickle){
 var i,last=v('biteLast');
 if(dim)dimUpdate(dt);
 for(i=cuts.length-1;i>=0;i--){
  var c=cuts[i],k0=c.k;c.age+=dt;
  if(!c.heal&&c.age>last)c.heal=true;
  if(c.heal)c.k=Math.max(0,c.k-dt/1.1);else if(c.k<1)c.k=Math.min(1,c.k+dt/.07);
  if(c.k!==k0){woundMoved=true;var st=Math.round(c.k*10);if(st!==c.step||c.k===0||c.k===1){c.step=st;woundPaint=true}}
  /* a cut pickle weeps along the cut: more at first, then a slow dribble that runs down the skin */
  if(pickle&&c.k>.6){
   c.leak+=dt*(.7+3.5*Math.exp(-c.age/1.2));
   while(c.leak>=1){c.leak-=1;var u=biteRnd(-.9,.9)*c.l;dripSpawn(c.a+u*c.cs/c.rc,c.y+u*c.sn-.02,biteRnd(.5,1.3),biteRnd(.25,.6))}
  }
  if(c.k===0&&c.heal)cuts.splice(i,1);
 }
 for(i=severs.length-1;i>=0;i--){
  var e=severs[i];e.age+=dt;
  /* growing back: the stump lengthens until the end is whole again */
  /* a top end that is off grows back at once when the birthday hat is put on, so the hat has somewhere to sit */
  if(!e.heal&&(e.age>last||(e.top&&!e.hatOff&&v('hat')))){e.heal=true;woundPaint=true}
  if(e.heal){e.k=Math.max(0,e.k-dt/2.6);woundMoved=true}
  if(pickle&&e.k>.25){
   e.leak+=dt*(e.top?.6:1)*(3+16*Math.exp(-e.age/2.2))*e.k;
   while(e.leak>=1){e.leak-=1;severLeak(e)}
  }
  if(e.k===0)severRemove(i);
 }
 /* loose pieces tumble and fall out of the picture; a piece of pickle trails juice */
 ['top','bot'].forEach(function(n){
  var P=sliceEnds[n];if(!P.on)return;
  P.age+=dt;P.v.y-=6.5*dt;P.g.position.addScaledVector(P.v,dt);
  P.g.quaternion.premultiply(sliceQ.setFromAxisAngle(P.ax,P.w*dt));
  if(P.pick&&P.age<1.3){P.acc+=dt*34;
   while(P.acc>=1){P.acc-=1;var d=dripSpawn(0,0,0,0);if(!d)break;
    d.m.position.copy(P.g.position).add(sliceV.set(biteRnd(-.3,.3),biteRnd(-.3,.3),biteRnd(-.2,.2)));
    d.v.copy(P.v).multiplyScalar(.55).add(sliceV.set(biteRnd(-.8,.8),biteRnd(-.3,.9),biteRnd(-.5,.5)))}}
  if(P.g.position.y<-6||P.age>5){P.on=false;P.g.visible=false}
 });
 flashes.forEach(function(f){
  if(!f.m.visible)return;f.age+=dt;var a=f.age/f.dur;
  if(a>=1){f.m.visible=false;return}
  var fade=a<.22?1:1-(a-.22)/.78;
  f.m.scale.set(Math.max(.01,f.len*Math.min(1,a/.22)),f.wid*(.2+.8*fade),1);f.m.material.opacity=Math.min(1,fade*1.7)});
 if(critTag.visible){critAge+=dt;
  /* slams in oversized, shakes for a moment, then fades */
  var s=1+1.3*Math.exp(-critAge*16),sh=Math.max(0,.35-critAge)*.25;
  critTag.scale.set(3.3*s,.825*s,1);critTag.position.set(critAt.x+biteRnd(-sh,sh),critAt.y+biteRnd(-sh,sh)+critAge*.12,critAt.z);
  critTag.material.opacity=Math.max(0,Math.min(1,critAge/.05,(1.7-critAge)/.4));if(critAge>1.7)critTag.visible=false}
}
/* runs every frame after the body has been bent for this frame: the stump's cut face follows the skin */
function slicesAfter(pickle){
 severs.forEach(function(e){var m=sliceEnds[e.top?'top':'bot'].cap;m.material=capMats[pickle?'pickle':'cucumber'];m.visible=true;capSet(m,e)});
}
$('sliceTest').onclick=function(){slice('')};
$('critTest').onclick=function(){slice('','crit')};
$('dimTest').onclick=function(){slice('','dim')};
