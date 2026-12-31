/* Streamer.bot link: listens on Streamer.bot's WebSocket Server. When the bite, Pickle Mode,
   slice, throw or power-up action runs (or the channel point reward of the same name is redeemed),
   it takes a bite, starts Pickle Mode, takes a slice, throws something or powers the avatar up.
   Part of the cucumber avatar. Plain scripts share one global scope,
   so the load order in index.html matters. */

var sb={ws:null,timer:0,seen:{}};
/* what chat can set off: the settings box holding the action or reward name, and what to do */
var SB_HOOKS=[{id:'sbName',run:function(who){bite(who)}},{id:'sbPickle',run:function(who){pickleMode(who)}},
 {id:'sbSlice',run:function(who){slice(who)}},{id:'sbThrow',run:function(who){throwObject(who)}},
 {id:'sbPower',run:function(who){powerUp(who)}}];
function sbNames(){return SB_HOOKS.map(function(h){return $(h.id).value.trim()}).filter(Boolean).map(function(n){return'"'+n+'"'}).join(', ')}
function sbStatus(s){$('sbStatus').textContent='Streamer.bot: '+s}
function sbSend(o){try{sb.ws.send(JSON.stringify(o))}catch(e){}}
async function sbHash(s){
 var b=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),o='';
 for(var i=0;i<b.length;i++)o+=String.fromCharCode(b[i]);return btoa(o);
}
function sbSubscribe(){sbSend({request:'Subscribe',id:'cuke-sub',events:{Raw:['Action'],Twitch:['RewardRedemption']}})}
function sbConnect(){
 clearTimeout(sb.timer);
 if(sb.ws){sb.ws.onclose=sb.ws.onmessage=sb.ws.onerror=null;try{sb.ws.close()}catch(e){}sb.ws=null}
 var addr=$('sbAddr').value.trim();
 if(!v('sbOn')||!addr){sbStatus('off');return}
 if(!/^wss?:\/\//i.test(addr))addr='ws://'+addr;
 var ws;try{ws=new WebSocket(addr)}catch(e){sbStatus('that address does not look right');return}
 sb.ws=ws;sbStatus('connecting…');
 ws.onmessage=async function(e){
  var m;try{m=JSON.parse(e.data)}catch(x){return}
  if(m.request==='Hello'){
   /* Streamer.bot greets first; it only asks for a password when one is set up there */
   var au=m.authentication,pw=$('sbPass').value;
   if(au&&pw){
    if(!window.crypto||!crypto.subtle){sbStatus('this browser cannot send the password');return}
    var secret=await sbHash(pw+au.salt);sbSend({request:'Authenticate',id:'cuke-auth',authentication:await sbHash(secret+au.challenge)});
   }
   sbSubscribe();return;
  }
  if(m.id==='cuke-auth'&&m.status&&m.status!=='ok'){sbStatus('wrong password');return}
  if(m.id==='cuke-sub'){sbStatus(m.status==='ok'?'connected, waiting for '+sbNames():'connected, but it refused to send events (check the password)');return}
  if(m.event)sbEvent(m.event,m.data||{});
 };
 ws.onclose=function(){sbStatus('not connected, trying again every few seconds');sb.timer=setTimeout(sbConnect,5000)};
}
/* The same redemption can arrive twice: once as the action running and once as the reward itself.
   Whichever comes second within two seconds is dropped, so one redemption is one bite. */
function sbEvent(ev,d){
 var name='',who='',src=ev.source,now=performance.now();
 if(src==='Raw'&&ev.type==='Action'){
  var u=d.user||{},ar=d.arguments||{};name=d.name;who=u.display||u.name||ar.user||ar.userName||'';
 }else if(src==='Twitch'&&ev.type==='RewardRedemption'){
  name=d.reward&&d.reward.title;who=(d.user&&(d.user.name||d.user.login))||'';
 }else return;
 name=(name||'').trim().toLowerCase();
 SB_HOOKS.forEach(function(h){
  var want=$(h.id).value.trim().toLowerCase();if(!want||name!==want)return;
  var seen=sb.seen[h.id]||(sb.seen[h.id]={Raw:[],Twitch:[]}),other=seen[src==='Raw'?'Twitch':'Raw'],mine=seen[src];
  while(other.length&&now-other[0]>2000)other.shift();
  while(mine.length&&now-mine[0]>2000)mine.shift();
  if(other.length){other.shift();return}
  mine.push(now);h.run(who);
 });
}
['sbOn','sbAddr','sbPass'].forEach(function(id){$(id).addEventListener('change',sbConnect)});
SB_HOOKS.forEach(function(h){$(h.id).addEventListener('change',function(){if(sb.ws&&sb.ws.readyState===1)sbSubscribe()})});
$('biteTest').onclick=function(){bite('')};
sbConnect();
