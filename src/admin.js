// Operator panel. Buttons only ask: the host checks the account id and changes the shared world (core.admin).
// A guest's id in a code room is its Firebase account id, which the database rules verify, so nobody else can pass this check.
// The host's own browser runs the round, so a host with a modified game can still ignore the operator.
const kicked=new Set(),adminOn=()=>account?.uid===OPERATOR_UID&&isOperator(localId);
let adminOpen=false,kickAsk='';
function followWarp(){const p=lp();x=p.x;z=p.z;watchY=p.level||0;air=0;fly=null}
// Closest place to stand around a point, so nobody lands inside a wall or a tree.
function spotNear(u,v){
 const keep=watchY,limit=q=>max(-1490,min(1490,q));let spot={x:limit(u),z:limit(v),level:0};
 search:for(let r=0;r<=16;r+=.5)for(let i=0,n=r?12:1;i<n;i++){const a=limit(u+r*sin(i*Math.PI/6)),b=limit(v+r*cos(i*Math.PI/6));watchY=0;if(clearAt(a,b)){spot={x:a,z:b,level:watchY};break search}}
 watchY=keep;return spot;
}
const spotOf=p=>p.flying?spotNear(p.x,p.z):{x:p.x,z:p.z,level:p.level||0};
// Runs on the host, for its own operator or for a guest whose id was checked in network.js.
function adminAction(id,key,arg){
 const me=session.players[id],target=session.players[arg?.id];if(!me||roundFinished&&['won','lost'].includes(session.phase))return;
 if(key==='kick'){if(target&&target.id!=='host'&&target.id!==id)kickPlayer(target.id);return}
 if(key==='place'){if(![arg?.x,arg?.z].every(Number.isFinite))return;key='warp';arg={id,to:spotNear(arg.x,arg.z)}}
 else if(key==='goto'){if(!target||target===me)return;key='warp';arg={id,to:spotOf(target)}}
 else if(key==='bring'){if(!target||target===me)return;key='warp';arg={id:target.id,to:spotOf(me)}}
 else if(key==='warp')return;
 else if(key==='fly'&&!arg?.on)arg={on:false,to:spotNear(me.x,me.z)};
 const own=lp(),before=own.warp||0;core.admin(session,id,key,arg);
 if((own.warp||0)!==before)followWarp();
}
function kickPlayer(id){
 const peer=peers.get(id);kicked.add(id);core.admin(session,id,'leave');
 if(peer){send(peer.c,{type:'kicked'});setTimeout(()=>{const c=peer.c;peer.p.close();if(peers.get(id)===peer)c.onclose?.()},400)}
}
function admin(key,arg){
 if(!adminOn()||!gameStarted||roundFinished)return;
 syncLocal();if(isHost)adminAction(localId,key,arg);else send(hostChannel,{type:'admin',key,arg});
 uiTimer=0;showAdmin();
}
// Free flight: Space up, C down, straight through trees and walls. Returns true while it replaces walking.
let riseHeld=0;
function flyStep(dt,u,v,fast){
 const p=lp();if(!p.flying||p.status!=='alive')return false;
 const pace=p.speed||(fast?60:22),l=max(1,hypot(u,v)),s=dt*pace/l;
 fly=null;air=0;askJump=running=tired=false;stamina=100;
 x=max(-1490,min(1490,x+s*(u*cos(yaw)+v*sin(yaw))));z=max(-1490,min(1490,z+s*(v*cos(yaw)-u*sin(yaw))));
 watchY=max(0,min(100,watchY+((keys.Space||0)-(keys.KeyC||0)+riseHeld)*dt*min(40,max(8,pace*.6))));return true;
}
// Set speed replaces walking and running pace; the loop still checks every 32 cm of the way for walls.
function paceStep(dt,a,b){const p=lp(),l=hypot(a,b);if(!p.speed||!l)return [a,b];stamina=100;tired=false;const k=p.speed*dt/l;return [a*k,b*k]}

const adminButton=document.createElement('button');adminButton.id='adminButton';adminButton.textContent='Admin · O';adminButton.hidden=true;
const rise=document.createElement('div');rise.id='adminRise';rise.hidden=true;rise.innerHTML='<button data-rise="1">▲ Naik</button><button data-rise="-1">▼ Turun</button>';
get('reset').after(adminButton,rise);
for(const b of rise.children){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);riseHeld=Number(b.dataset.rise)};b.onlostpointercapture=()=>riseHeld=0}
{
 const places=get('adPlace'),items=get('adItem'),option=(value,text)=>{const o=document.createElement('option');o.value=value;o.textContent=text;return o};
 const count={};for(const s of sites){if(s.type==='false')continue;const t=TaigaCabins.label[s.type]||s.type;count[t]=(count[t]||0)+1;places.append(option(s[0]+','+s[1],s.type==='main'?'Tower':t+(count[t]>1?' '+count[t]:'')))}
 for(const [kind,text] of Object.entries({living:'SCP-002',doorway:'SCP-1983',taco:'SCP-3943 · Taco',chocolate:'SCP-643 · Coklat',sheriff:'SCP-352',mimic:'SCP-953'}))places.append(option('false:'+kind,'False Cabin terdekat · '+text));
 places.append(option('evac','Kendaraan evakuasi'),option('wendigo','Dekat Wendigo (20 m)'));
 for(const [type,text] of Object.entries(core.LABEL))items.append(option(type,text));
 for(const [type,text] of Object.entries(TaigaBeasts.TITLE))get("adScp").append(option(type,text));
 for(const [type,text] of Object.entries(core.EVENTS))get("adEvent").append(option(type,text));
}
function openAdmin(){if(!adminOn()||!gameStarted||roundFinished||netOpen||dialogOpen)return;adminOpen=dialogOpen=true;keys={};dx=dz=0;kickAsk='';document.exitPointerLock?.();get('adminPanel').hidden=false;showAdmin()}
function closeAdmin(relock=true){if(!adminOpen)return;adminOpen=dialogOpen=false;get('adminPanel').hidden=true;document.activeElement?.blur?.();if(relock&&gameStarted&&!roundFinished)lock()}
const adTarget=()=>({id:get('adPlayer').value});
function showAdmin(){
 const on=adminOn();adminButton.hidden=!on;rise.hidden=!(on&&lp().flying);
 if(adminOpen&&(!on||roundFinished))closeAdmin(false);
 if(!adminOpen)return;
 const p=lp(),select=get('adPlayer'),list=Object.values(session.players).filter(a=>!a.offline),keep=select.value||localId;
 const state={alive:'',down:' · tumbang',dead:' · mati',escaped:' · sudah kabur'},key=JSON.stringify(list.map(a=>[a.id,a.name,a.status]));
 if(select.dataset.key!==key){select.dataset.key=key;select.replaceChildren(...list.map(a=>{const o=document.createElement('option');o.value=a.id;o.textContent=(a.id===localId?'Kamu':a.name||'Pemain tanpa akun')+state[a.status];return o}));select.value=list.some(a=>a.id===keep)?keep:localId}
 const target=session.players[select.value]||p,self=target.id===localId;
 get('adGod').textContent='Kebal: '+(p.god?'ON':'OFF');get('adGod').classList.toggle('on',!!p.god);
 get('adFly').textContent='Terbang: '+(p.flying?'ON':'OFF');get('adFly').classList.toggle('on',!!p.flying);
 get('adHealth').textContent='Health '+Math.ceil(target.health)+' · Speed '+(target.speed?target.speed+' blok/detik':'normal');
 for(const id of ['adGoto','adBring','adKick'])get(id).disabled=self;if(target.id==='host')get('adKick').disabled=true;
 get('adKick').textContent=kickAsk===target.id?'Tekan lagi: Kick':'Kick';
 get('adWendigo').textContent=session.enemies.length?'Wendigo hidup · '+Math.round(core.dist(session.enemies[0],p))+' m':'Wendigo mati';get('adKillWendigo').disabled=!session.enemies.length;
 const scps=(session.beasts||[]).filter(e=>e.type===get('adScp').value).sort((a,b)=>core.dist(a,p)-core.dist(b,p)),scp=scps[0];get('adScpState').textContent=!scp?'Tidak ada di ronde ini':scp.mode==='hidden'?'Belum muncul':(scps.length>1?scps.length+' orang, terdekat ':'')+Math.round(core.dist(scp,p))+' m';get('adScpSlay').disabled=!scp;
 for(const o of get('adPlace').options)if(o.value==='evac')o.disabled=session.phase!=='evac';else if(o.value==='wendigo')o.disabled=!session.enemies.length;
 const ev=core.eventActive(session);get('adEventState').textContent=ev?core.EVENTS[ev.type]+' · '+Math.ceil(ev.left)+' dtk · Intensitas '+ev.intensity:'Tidak ada event aktif.';get('adEventStop').disabled=!ev;
 get('adNote').textContent=p.notice||'';
}
adminButton.onclick=openAdmin;get('adClose').onclick=()=>closeAdmin();
get('adGod').onclick=()=>admin('god',{on:!lp().god});get('adFly').onclick=()=>admin('fly',{on:!lp().flying});
get('adHeal').onclick=()=>admin('heal',adTarget());get('adDamage').onclick=()=>admin('damage',adTarget());get('adKill').onclick=()=>admin('kill',adTarget());
get('adGoto').onclick=()=>admin('goto',adTarget());get('adBring').onclick=()=>admin('bring',adTarget());
get('adKick').onclick=()=>{const {id}=adTarget();if(kickAsk!==id){kickAsk=id;showAdmin();return}kickAsk='';admin('kick',{id})};
get('adPlayer').onchange=()=>{kickAsk='';showAdmin()};
get('adSpeedRange').oninput=e=>get('adSpeed').value=e.target.value;get('adSpeed').oninput=e=>get('adSpeedRange').value=e.target.value;
get('adSpeedSet').onclick=()=>{const speed=max(1,min(1000,Math.round(Number(get('adSpeed').value)||1)));get('adSpeed').value=get('adSpeedRange').value=speed;admin('speed',{...adTarget(),speed})};
get('adSpeedOff').onclick=()=>admin('speed',adTarget());
get('adPlaceGo').onclick=()=>{
 const v=get('adPlace').value,e=session.enemies[0];
 if(v==='evac'){if(session.phase==='evac')admin('place',{x:session.evac.x+3,z:session.evac.z})}
 else if(v==='wendigo'){if(e)admin('place',{x:e.x+(e.x>0?-20:20),z:e.z})}
 else if(v.startsWith('false:')){const p=lp(),s=(session.falseCabins||[]).filter(f=>f.kind===v.slice(6)).map(f=>TaigaCabins.site(f.id)).sort((a,b)=>hypot(a[0]-p.x,a[1]-p.z)-hypot(b[0]-p.x,b[1]-p.z))[0];if(s){const [a,b]=TaigaCabins.toWorld(s,-.75,8);admin('place',{x:a,z:b})}}
 else{const [u,w]=v.split(',').map(Number);admin('place',{x:u,z:w})}
};
get('adItemGive').onclick=()=>admin('item',{type:get('adItem').value});
get('adEventStart').onclick=()=>admin('eventStart',{type:get('adEvent').value,duration:Number(get('adEventDuration').value),intensity:Number(get('adEventIntensity').value)});get('adEventStop').onclick=()=>admin('eventStop');
get('adScp').onchange=()=>showAdmin();get('adScpSummon').onclick=()=>admin('summon',{type:get('adScp').value});get('adScpSlay').onclick=()=>admin('slay',{type:get('adScp').value});
get('adSummon').onclick=()=>admin('summon');get('adKillWendigo').onclick=()=>admin('slay');
addEventListener('keydown',e=>{if(e.code!=='KeyO'||e.repeat||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;if(adminOpen)closeAdmin();else if(menu.hidden)openAdmin()});
setInterval(showAdmin,250);

