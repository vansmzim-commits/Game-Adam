// Peer-to-peer cooperative mode; host owns simulation, manual invite/answer.
const peers=new Map();let pending=null,hostChannel=null,netClock=0,motionClock=0;
const netMessage=t=>get('netMessage').textContent=t;
function openNet(){netOpen=true;keys={};dx=dz=0;document.exitPointerLock?.();get('netPanel').hidden=false}
get('coop').onclick=openNet;get('closeNet').onclick=()=>{netOpen=false;get('netPanel').hidden=true;if(gameStarted)lock()};
function netStatus(){get('netStatus').textContent=isHost?(peers.size?'HOST · '+(peers.size+1)+' pemain':'SOLO'):'CO-OP · tamu'}
function pc(){return new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]})}
async function gather(p){if(p.iceGatheringState==='complete')return;await new Promise(resolve=>{let timer=setTimeout(done,10000);function done(){clearTimeout(timer);p.removeEventListener('icegatheringstatechange',check);resolve()}function check(){if(p.iceGatheringState==='complete')done()}p.addEventListener('icegatheringstatechange',check)})}
function send(c,obj){if(c?.readyState==='open'&&c.bufferedAmount<500000)c.send(JSON.stringify(obj))}
function hostWire(c,id,p){
 c.onopen=()=>{peers.set(id,{c,p});if(!session.players[id])core.addPlayer(session,id);pending=null;send(c,{type:'state',world:session,started:gameStarted});netMessage('Teman tersambung.');netStatus()};
 c.onmessage=e=>{try{let msg=JSON.parse(e.data),a=session.players[id];if(!a)return;if(msg.type==='motion'&&a.status==='alive'){if([msg.x,msg.z,msg.yaw].every(Number.isFinite)&&Math.abs(msg.x)<=1500&&Math.abs(msg.z)<=1500&&Math.hypot(msg.x-a.x,msg.z-a.z)<40){a.x=msg.x;a.z=msg.z;a.yaw=msg.yaw;a.run=!!msg.run;a.moving=!!msg.moving}}else if(msg.type==='action'&&['select','radio','uv','hide','drop','dialog','sleep','install','interact','use'].includes(msg.key))core.action(session,id,msg.key,msg.arg,sites)}catch{}};
 c.onclose=()=>{peers.delete(id);if(session.players[id])session.players[id].status='dead';netStatus();netMessage('Teman terputus.')};
}
function guestWire(c){hostChannel=c;c.onopen=()=>{netMessage('Terhubung ke host. Tutup panel lalu masuk hutan.');netStatus()};c.onmessage=e=>{try{let msg=JSON.parse(e.data);if(msg.type!=='state'||!msg.world?.players?.[localId])return;let before=lp(),previousSeed=session.seed;session=msg.world;let after=lp();if(previousSeed!==session.seed||before.status!==after.status){x=after.x;z=after.z;if(previousSeed!==session.seed){roundFinished=false;get('endScreen').hidden=true}}if(msg.started&&!gameStarted){menu.hidden=true;startSurvival()}}catch{}};c.onclose=()=>{netMessage('Host terputus. Muat ulang untuk kembali ke mode solo.');openNet()}}
get('makeOffer').onclick=async()=>{try{if(!isHost||peers.size>=2||pending)throw Error('Maksimal dua undangan aktif; selesaikan undangan sebelumnya.');let p=pc(),id='p'+Math.random().toString(36).slice(2,9),c=p.createDataChannel('taiga');pending={p,id};hostWire(c,id,p);netMessage('Menyiapkan kode undangan...');await p.setLocalDescription(await p.createOffer());await gather(p);get('netOutput').value=JSON.stringify({id,description:p.localDescription});netMessage('Kirim kode keluar ke teman.')}catch(e){netMessage(e.message)}};
get('makeAnswer').onclick=async()=>{try{if(gameStarted||peers.size||pending)throw Error('Bergabung lewat menu awal.');let o=JSON.parse(get('netInput').value),p=pc();localId=o.id;isHost=false;p.ondatachannel=e=>guestWire(e.channel);await p.setRemoteDescription(o.description);await p.setLocalDescription(await p.createAnswer());await gather(p);get('netOutput').value=JSON.stringify({id:o.id,description:p.localDescription});netMessage('Kirim kode jawaban ke host.')}catch(e){isHost=true;localId='host';netMessage(e.message)}};
get('acceptAnswer').onclick=async()=>{try{let o=JSON.parse(get('netInput').value);if(!pending||o.id!==pending.id)throw Error('Kode tidak cocok dengan undangan aktif.');await pending.p.setRemoteDescription(o.description);netMessage('Menunggu koneksi...')}catch(e){netMessage(e.message)}};
get('copyCode').onclick=async()=>{try{await navigator.clipboard.writeText(get('netOutput').value);netMessage('Kode disalin.')}catch{get('netOutput').select();netMessage('Tekan Ctrl+C untuk menyalin.')}};
function sendAction(key,arg){send(hostChannel,{type:'action',key,arg})}
function netSendMotion(p,dt){motionClock+=dt;if(motionClock<.1)return;motionClock=0;send(hostChannel,{type:'motion',x:p.x,z:p.z,yaw:p.yaw,run:p.run,moving:p.moving})}
function netBroadcast(dt){netClock+=dt;if(netClock<.2)return;netClock=0;for(let {c} of peers.values())send(c,{type:'state',world:session,started:gameStarted})}
netStatus();
