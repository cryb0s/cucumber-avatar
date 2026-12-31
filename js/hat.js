/* Birthday hat: a party hat that sits on the top of the avatar. Works on the cucumber and the pickle,
   because it is attached to the head, and the top of the body moves rigidly with the head.
   Toggle it with the "Birthday hat" checkbox or the T key. It pops on with a bounce and swings
   a little behind the head when the head moves.
   Part of the cucumber avatar. Plain scripts share one global scope,
   so the load order in index.html matters. */

/* hatCam is 0 with no hat and 1 with it; main.js zooms the camera out a little by that much,
   so the tip of the hat stays inside the window. */
var hatCam=0;
var hatPop={x:0,v:0},hatLagZ={x:0,v:0},hatLagX={x:0,v:0},hatLagY={x:0,v:0};
var hatBaseY=L/2-.2,hatTilt=-Math.atan(.14*hatBaseY)-.05;
/* The hat swings about a point this far below its rim, inside the body. Tipping about the rim itself
   would push the low edge into the cucumber, which gets wider just under the hat; tipping about a point
   lower down carries that edge outward as it dips, so it stays clear. */
var hatPivot=.3,hatMaxSwing=.3;

var hat=(function(){
 var outer=new THREE.Group(),g=new THREE.Group();g.position.y=hatPivot;outer.add(g);

 /* party paper: pink with spiral yellow stripes and teal and white dots */
 var c=document.createElement('canvas');c.width=c.height=512;var x=c.getContext('2d');
 x.fillStyle='#ff4f8b';x.fillRect(0,0,512,512);
 x.strokeStyle='#ffd23f';x.lineWidth=34;
 for(var i=-3;i<9;i++){x.beginPath();x.moveTo(i*64,512);x.lineTo(i*64+256,0);x.stroke()}
 var dots=[['#2ec4b6',16],['#ffffff',9]];
 for(var j=0;j<70;j++){var d=dots[j%2];x.fillStyle=d[0];x.beginPath();
  x.arc(Math.random()*512,40+Math.random()*440,d[1],0,7);x.fill()}
 var tex=new THREE.CanvasTexture(c);tex.encoding=THREE.sRGBEncoding;tex.wrapS=THREE.RepeatWrapping;tex.anisotropy=8;

 var H=.78,r0=radiusAt(hatBaseY)*1.12+.045;
 var cone=new THREE.Mesh(new THREE.ConeGeometry(r0,H,48,1,true),
  new THREE.MeshStandardMaterial({map:tex,roughness:.6,side:THREE.DoubleSide}));
 cone.position.y=H/2;g.add(cone);

 var gold=new THREE.MeshStandardMaterial({color:0xffc933,roughness:.35,metalness:.35});
 var rim=new THREE.Mesh(new THREE.TorusGeometry(r0,.024,10,48),gold);rim.rotation.x=Math.PI/2;g.add(rim);

 /* pom-pom on the tip, fuzzy because it is rough and made of a few overlapping balls */
 var fluff=new THREE.MeshStandardMaterial({color:0x2ec4b6,roughness:1});
 var pom=new THREE.Group();pom.position.y=H+.03;
 pom.add(new THREE.Mesh(new THREE.SphereGeometry(.085,16,12),fluff));
 for(var k=0;k<8;k++){var a=k/8*Math.PI*2,b=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),fluff);
  b.position.set(Math.cos(a)*.07,Math.sin(k*2.3)*.05,Math.sin(a)*.07);pom.add(b)}
 g.add(pom);

 outer.visible=false;head.add(outer);
 return outer;
})();

/* called every frame from main.js, after the head has been placed */
function hatUpdate(dt){
 /* a Dimension Slash that cuts the top end off knocks the hat off with it, until the end has grown back;
    a power-up blows it off for as long as the hair is there */
 var on=v('hat')&&!puHair&&!severs.some(function(e){return e.hatOff});
 hatCam+=((on?1:0)-hatCam)*Math.min(1,dt*4);
 var s=sp(hatPop,on?1:0,dt,170,11);
 if(!on&&s<.01){hat.visible=false;return}
 hat.visible=true;
 /* the hat lags the head a little: how far behind the head's tilt, nod and bounce it is */
 var cl=function(a){return Math.max(-hatMaxSwing,Math.min(hatMaxSwing,a))};
 var lz=cl(sp(hatLagZ,head.rotation.z,dt,120,5)-head.rotation.z);
 var lx=cl(sp(hatLagX,head.rotation.x,dt,120,5)-head.rotation.x);
 var ly=sp(hatLagY,head.position.y,dt,120,5)-head.position.y;
 var sc=Math.max(s,.001);
 hat.scale.set(sc,sc,sc);
 /* the pivot sits below the rim, along the hat's own leaning axis */
 hat.position.set(bend(hatBaseY)+hatPivot*Math.sin(hatTilt),hatBaseY-hatPivot*Math.cos(hatTilt)+ly*.9,0);
 hat.rotation.set(lx,0,hatTilt+lz);
}
