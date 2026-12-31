/* Settings, saved slider values, panel and background.
   Part of the cucumber avatar. Plain scripts share one global scope,
   so the load order in index.html matters. */

var $=function(id){return document.getElementById(id)};
var inOBS=!!window.obsstudio;

/* settings */
var inputs=[].slice.call(document.querySelectorAll('[data-s]')),sv={};
try{sv=JSON.parse(localStorage.getItem('cukeSet')||'{}')}catch(e){}
inputs.forEach(function(e){if(e.id in sv){if(e.type==='checkbox')e.checked=sv[e.id];else e.value=sv[e.id]}});
if(inOBS&&!('bg' in sv))$('bg').value='transparent';
/* index.html?variant=pickle (or cucumber) picks the variant from the address */
var qv=/[?&]variant=(cucumber|pickle)\b/.exec(location.search);if(qv)$('variant').value=qv[1];
/* index.html?face=cartoon (or real) picks the face from the address */
var qf=/[?&]face=(real|cartoon)\b/.exec(location.search);if(qf)$('faceMode').value=qf[1];
function v(id){var e=$(id);return e.type==='checkbox'?e.checked:(e.tagName==='SELECT'?e.value:+e.value)}
function save(){try{var o={};inputs.forEach(function(e){o[e.id]=e.type==='checkbox'?e.checked:e.value});localStorage.setItem('cukeSet',JSON.stringify(o))}catch(e){}}
function applyBg(){var b=v('bg');document.body.classList.toggle('checker',b==='transparent'&&!inOBS);
 document.body.style.background=b==='magenta'?'#ff00ff':b==='green'?'#00b140':b==='dark'?'#0c0f0b':''}
inputs.forEach(function(e){e.addEventListener('input',function(){save();applyBg()})});applyBg();
var panel=$('panel');panel.hidden=inOBS;
function tog(){panel.hidden=!panel.hidden}
$('gear').onclick=tog;
addEventListener('keydown',function(e){if(e.ctrlKey||e.altKey||e.metaKey)return;
 /* typing in a text box is not a hotkey */
 if(e.target&&e.target.tagName==='INPUT'&&/^(text|password|number)$/.test(e.target.type))return;
 if(e.key==='b'||e.key==='B')bite('');
 if(e.key==='s'||e.key==='S')slice('');
 if(e.key==='d'||e.key==='D')slice('','dim');
 if(e.key==='x'||e.key==='X')throwObject('');
 if(e.key==='u'||e.key==='U'){if(puOn())powerStop();else powerUp('')}
 if(e.key==='h'||e.key==='H')tog();
 if(e.key==='f'||e.key==='F'){$('faceMode').value=$('faceMode').value==='cartoon'?'real':'cartoon';save()}
 if(e.key==='t'||e.key==='T'){$('hat').checked=!$('hat').checked;save()}
 /* P switches the avatar; while Pickle Mode is running it ends that and goes back to the cucumber */
 if(e.key==='p'||e.key==='P'){$('variant').value=isPickle()?'cucumber':'pickle';pickleModeStop();save()}});
function setStatus(s){$('status').textContent=s}

