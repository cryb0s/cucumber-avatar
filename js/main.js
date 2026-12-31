/* Render loop and startup.
   Part of the cucumber avatar. Plain scripts share one global scope,
   so the load order in index.html matters. */

/* render loop */
function resize(){var w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
var clock=new THREE.Clock(),last=0;
function loop(){
 requestAnimationFrame(loop);
 var t=clock.getElapsedTime(),dt=Math.min(t-last,.05);last=t;
 if(lm&&cam.readyState>=2&&cam.currentTime!==lastVT){lastVT=cam.currentTime;track()}
 var yaw,pitch,roll,px=0,py=0;
 if(tracked){yaw=T.y;pitch=T.p;roll=T.r;px=T.x;py=T.u}
 else{yaw=Math.sin(t*.8)*.3;pitch=Math.sin(t*1.2)*.1;roll=Math.sin(t*.6)*.08;py=Math.sin(t*2)*.03}
 var wantSleep=forceSleep||(v('sleepOn')&&tracked&&t-lastSeen>v('sleepAfter'));
 if(wantSleep&&!asleep)asleep=true;
 if(!wantSleep&&asleep){asleep=false;wakeT=t}
 sleepAmt+=((asleep?1:0)-sleepAmt)*Math.min(1,dt*2.5);
 var sa=sleepAmt;
 yaw*=1-sa;px*=1-sa;pitch=pitch*(1-sa)+.5*sa;roll=roll*(1-sa)+.12*sa;py=py*(1-sa)-.1*sa;
 var wh=t-wakeT;if(wh<.4)py+=Math.sin(wh/.4*Math.PI)*.18;
 var tgt=0;
 if(micAnal&&v('voice')){micAnal.getFloatTimeDomainData(micBuf);var sq=0;
  for(var mi=0;mi<micBuf.length;mi++)sq+=micBuf[mi]*micBuf[mi];
  tgt=Math.max(0,Math.min(1,Math.sqrt(sq/micBuf.length)*v('micGain')*10-.15))}
 micLvl+=(tgt-micLvl)*(tgt>micLvl?.5:.12);$('meter').style.width=(micLvl*100)+'%';
 var vs=v('voiceAmt')*micLvl*(1-sa),br=Math.sin(t*1.6)*.02*sa;
 py+=vs*.05;
 /* flinch away from a fresh bite or slice */
 roll+=biteKick*biteSide*.16;py-=biteKick*.07;
 /* power-up: hovering, sidestepping an attack, and slouching when it is worn out */
 powerUpdate(dt,t);
 yaw*=1-.5*pu.weak;pitch+=puPose.p;roll+=puPose.r;px+=puPose.x;py+=puPose.y;
 head.rotation.set(pitch,yaw,roll,'YXZ');head.position.set(px,py,0);
 head.scale.set(1-vs*.05+br*.5,1+vs*.1+br,1-vs*.05+br*.5);
 var pickle=isPickle();cuke.material=pickle?pickleMat:cukeMat;
 drips(dt,pickle?v('drip'):0);
 slicesUpdate(dt,pickle);
 bitesUpdate(dt,pickle);
 if(asleep)drawSleep(t);
 faceUpdate(dt,t);
 zzz(t,sa);
 camera.position.z=v('size')*(1+.1*hatCam+.16*pu.cam);camera.position.y=.2+.12*hatCam+.2*pu.cam;
 eyeL.mesh.scale.set(v('eyeS'),v('eyeS'),1);eyeR.mesh.scale.set(v('eyeS'),v('eyeS'),1);
 mouthP.mesh.scale.set(v('mouthS'),v('mouthS'),1);
 setPos(eyeL,-v('eyeX'),v('eyeY'));setPos(eyeR,v('eyeX'),v('eyeY'));setPos(mouthP,0,v('mouthY'));
 var Z=45,D=6-v('bounce')*4.8,K=1.4,cl=function(x){return Math.max(-.6,Math.min(.6,x*K))};
 deform(cl(sp(S.yaw,yaw,dt,Z,D)-yaw),cl(sp(S.pitch,pitch,dt,Z,D)-pitch),cl(sp(S.roll,roll,dt,Z,D)-roll));
 slicesAfter(pickle);
 pickleModeUpdate();
 hatUpdate(dt);
 throwsUpdate(dt);
 renderer.render(scene,camera);
}
loop();

/* index.html?preview shows the cucumber alone: no camera, microphone or face tracker.
   Handy for working on the look, or on a machine without a webcam. */
var preview=/[?&]preview\b/.test(location.search);
(async function(){
 if(preview){panel.hidden=true;setStatus('Preview mode: camera and face tracking are off.');return}
 var id='';try{id=localStorage.getItem('cukeCam')||''}catch(e){}
 try{await startCam(id)}catch(e){setStatus('Camera problem: '+e.message+'. Close other apps or OBS sources using the webcam.');return}
 if(v('voice')){var mid='';try{mid=localStorage.getItem('cukeMic')||''}catch(e){}
  startMic(mid).catch(function(e){setStatus('Microphone problem: '+e.message)})}
 try{await initTracker()}catch(e){setStatus('Tracker failed to load ('+e.message+'). Check your internet connection.')}
})();
