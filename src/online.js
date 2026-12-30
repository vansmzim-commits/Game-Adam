// Accounts and room codes. Firebase stores the account and introduces the two browsers;
// the game itself still travels directly between players through network.js.
const onlineConfig=window.TAIGA_FIREBASE||null,MAX_GUESTS=2,ROOM_LETTERS='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
let fb=null,auth=null,db=null,account=null,room=null,onlineBusy=false,signingUp=false;
const joining=new Map();
// Players use a name and password. Firebase wants an email, so the name becomes an address on a reserved domain that can never receive mail.
// Accounts made earlier with a real email still log in by typing that email.
const NAME_DOMAIN='@pemain.taiga.invalid',VALID_NAME=/^[A-Za-z0-9_]{3,16}$/;
const loginEmail=text=>text.includes('@')?text:text.toLowerCase()+NAME_DOMAIN;
const accountMessage=(t,bad=false)=>{get('accountMessage').textContent=t;get('accountMessage').classList.toggle('bad',bad)};
const AUTH_ERRORS={'auth/email-already-in-use':'Nama itu sudah dipakai. Pilih nama lain, atau tekan Masuk kalau itu akunmu.','auth/invalid-email':'Nama pemain tidak benar.','auth/weak-password':'Password terlalu lemah. Pakai minimal 8 karakter.','auth/password-does-not-meet-requirements':'Password belum memenuhi syarat. Coba yang lebih panjang dengan huruf dan angka.','auth/invalid-credential':'Nama atau password salah.','auth/user-not-found':'Nama atau password salah.','auth/wrong-password':'Nama atau password salah.','auth/user-disabled':'Akun ini dinonaktifkan.','auth/too-many-requests':'Terlalu banyak percobaan. Tunggu sebentar.','auth/network-request-failed':'Tidak ada koneksi internet.'};
const errorText=e=>AUTH_ERRORS[e?.code]||(e instanceof OnlineError?e.message:'Terjadi masalah: '+(e?.code||e?.message||e));
class OnlineError extends Error{}
const at=path=>fb.ref(db,path);
function deadline(promise,ms,text){let timer;return Promise.race([promise,new Promise((_,no)=>timer=setTimeout(()=>no(new OnlineError(text)),ms))]).finally(()=>clearTimeout(timer))}
const cloud=promise=>deadline(promise,15000,'Server akun tidak menjawab. Periksa internet lalu coba lagi.');

function showAccount(){
 const state=!onlineConfig?'off':!auth?'loading':!account?'login':!account.name?'name':'ready';
 for(const el of document.querySelectorAll('[data-online]'))el.hidden=!el.dataset.online.split(' ').includes(state);
 if(state==='ready'){
  get('accountName').textContent=account.name;session.players[localId]&&isHost&&(session.players[localId].name=account.name);
  get('roomIdle').hidden=!!room;get('roomActive').hidden=!room;
  if(room){get('roomCode').textContent=room.code;get('roomRole').textContent=room.host?'Bagikan kode ini ke teman, lalu tutup panel dan masuk hutan. Teman juga bisa menyusul di tengah ronde.':room.connected?'Tersambung ke room '+room.hostName+'. Kamu masuk otomatis saat host mulai.':'Menyambung ke '+(room.hostName||'host')+'...';get('copyRoom').hidden=get('closeRoom').hidden=!room.host;get('leaveRoom').hidden=room.host;}
  get('logout').hidden=!!room;
  const list=get('roomPlayers');list.replaceChildren();
  if(room)for(const p of Object.values(session.players)){const li=document.createElement('li');li.textContent=(p.name||'Pemain')+(isOperator(p.id)?' · Operator':'')+(p.id==='host'?' · host':'')+(p.offline?' · terputus':'');list.append(li)}
 }
 for(const b of document.querySelectorAll('#onlineBox button'))b.disabled=onlineBusy;
 netStatus();syncBoard();
}
function loadSDK(){return new Promise((yes,no)=>{const s=document.createElement('script');s.src='firebase-sdk.js';s.onload=yes;s.onerror=()=>{s.remove();no(new OnlineError('Layanan akun gagal dimuat. Tutup panel lalu coba lagi.'))};document.head.append(s)})}
let onlineLoading=null;
function startOnline(){
 showAccount();if(!onlineConfig)return;
 return onlineLoading??=(async()=>{
  await loadSDK();fb=window.TaigaFirebase;
  const app=fb.initializeApp(onlineConfig);db=fb.getDatabase(app);const a=fb.getAuth(app),emulator=onlineConfig.emulator;
  if(emulator){fb.connectAuthEmulator(a,'http://127.0.0.1:'+emulator.auth,{disableWarnings:true});fb.connectDatabaseEmulator(db,'127.0.0.1',emulator.db)}
  fb.onAuthStateChanged(a,async user=>{
   auth=a;
   if(!user){account=null;showAccount();return}
   if(signingUp)return;
   try{await loadProfile(user)}catch(e){accountMessage(errorText(e),true)}
  });
 })().catch(e=>{onlineLoading=null;accountMessage(errorText(e),true);showBoard()});
}
async function loadProfile(user){
 let name=(await cloud(fb.get(at('users/'+user.uid+'/name')))).val();
 // Sign-up was cut off before the name was saved: finish it now.
 if(!name&&user.email?.endsWith(NAME_DOMAIN))try{const own=user.email.slice(0,-NAME_DOMAIN.length);await claimName(user,own);name=own}catch{}
 if(auth.currentUser?.uid!==user.uid)return;account={uid:user.uid,name};accountMessage(name?'':'Pilih nama pemain dulu.');showAccount();
}
// The name and its owner are written together, so two players can never hold the same name.
async function claimName(user,name){
 if(!VALID_NAME.test(name))throw new OnlineError('Nama pemain 3–16 karakter: huruf, angka, atau garis bawah.');
 try{await cloud(fb.update(at('/'),{['users/'+user.uid]:{name,createdAt:fb.serverTimestamp()},['names/'+name.toLowerCase()]:user.uid}))}
 catch(e){throw /permission/i.test(e?.code||e?.message)?new OnlineError('Nama "'+name+'" sudah dipakai. Pilih nama lain.'):e}
 account={uid:user.uid,name};
}
async function busy(work){
 if(onlineBusy)return;onlineBusy=true;showAccount();
 try{await work()}catch(e){accountMessage(errorText(e),true)}finally{onlineBusy=false;showAccount()}
}
get('accountForm').onsubmit=e=>{e.preventDefault();const mode=e.submitter?.value||'login';busy(async()=>{
 const name=get('accName').value.trim(),password=get('accPassword').value;
 if(!name||!password)throw new OnlineError('Isi nama pemain dan password.');
 accountMessage(mode==='signup'?'Membuat akun...':'Masuk...');
 if(mode==='signup'){
  if(!VALID_NAME.test(name))throw new OnlineError('Isi nama pemain 3–16 karakter: huruf, angka, atau garis bawah.');
  if(password.length<8)throw new OnlineError('Password minimal 8 karakter.');
  signingUp=true;
  try{const {user}=await fb.createUserWithEmailAndPassword(auth,loginEmail(name),password);
   // The name may belong to an older email account; do not leave a nameless account behind.
   try{await claimName(user,name)}catch(e){await fb.deleteUser(user).catch(()=>{});account=null;throw e}}finally{signingUp=false}
  accountMessage('Akun dibuat. Selamat datang, '+name+'.');
 }else await fb.signInWithEmailAndPassword(auth,loginEmail(name),password);
 get('accPassword').value='';
})};
get('nameForm').onsubmit=e=>{e.preventDefault();busy(async()=>{await claimName(auth.currentUser,get('newName').value.trim());accountMessage('Nama tersimpan.')})};
get('forgot').onclick=()=>busy(async()=>{const email=get('accName').value.trim();if(!email.includes('@'))throw new OnlineError('Akun tanpa email tidak bisa mengganti password yang lupa. Buat akun baru dengan nama lain.');await fb.sendPasswordResetEmail(auth,email);accountMessage('Jika email itu terdaftar, tautan ganti password sudah dikirim. Periksa juga folder spam.')});
get('showPassword').onchange=e=>get('accPassword').type=e.target.checked?'text':'password';
for(const b of document.querySelectorAll('.logout'))b.onclick=()=>busy(async()=>{await leaveBoard();await fb.signOut(auth);accountMessage('Kamu sudah keluar.')});

function newCode(){return [...crypto.getRandomValues(new Uint8Array(6))].map(n=>ROOM_LETTERS[n%ROOM_LETTERS.length]).join('')}
get('makeRoom').onclick=()=>busy(async()=>{
 if(!isHost)throw new OnlineError('Kamu sedang menjadi tamu. Muat ulang halaman dulu.');
 accountMessage('Membuat room...');
 const code=newCode(),room_={host:account.uid,hostName:account.name,createdAt:fb.serverTimestamp()};
 await cloud(fb.set(at('rooms/'+code),room_));
 room={code,host:true,stops:[]};kicked.clear();
 // The server removes the room when this browser disappears.
 const guard=()=>fb.onDisconnect(at('rooms/'+code)).remove();
 await cloud(guard());
 room.stops.push(fb.onChildAdded(at('signals/'+code),s=>answerGuest(code,s.key,s.val())));
 // After a dropped connection the server has removed the room; put it back under the same code.
 let first=true;room.stops.push(fb.onValue(at('.info/connected'),async s=>{if(!s.val())return;if(first){first=false;return}if(room?.code!==code)return;try{await fb.set(at('rooms/'+code),room_);await guard()}catch(e){accountMessage(errorText(e),true)}}));
 accountMessage('Room siap.');
});
async function answerGuest(code,uid,ask){
 const slot=at('signals/'+code+'/'+uid),refuse=text=>fb.set(fb.ref(db,'signals/'+code+'/'+uid+'/refused'),text).catch(()=>{});
 if(!ask?.offer||ask.answer||ask.refused||room?.code!==code)return;
 if(uid===account.uid)return refuse('Kamu tidak bisa bergabung ke room sendiri dengan akun yang sama.');
 if(kicked.has(uid))return refuse('Operator mengeluarkan kamu dari room ini.');
 const taken=new Set([...peers.keys(),...joining.keys()]);taken.delete(uid);
 if(taken.size>=MAX_GUESTS||pending)return refuse('Room sudah penuh (maksimal 3 pemain).');
 joining.get(uid)?.close();
 const p=pc();joining.set(uid,p);
 const done=()=>{if(joining.get(uid)===p)joining.delete(uid)};
 const timer=setTimeout(()=>{if(joining.get(uid)===p){done();p.close();fb.remove(slot).catch(()=>{});accountMessage(ask.name+' gagal tersambung.',true)}},40000);
 p.ondatachannel=e=>{hostWire(e.channel,uid,p,ask.name);const opened=e.channel.onopen;const ready=()=>{clearTimeout(timer);if(p.signalingState==='closed')return;opened();done();fb.remove(slot).catch(()=>{});accountMessage(ask.name+' bergabung.');showAccount()};e.channel.onopen=null;if(e.channel.readyState==='open')ready();else e.channel.onopen=ready};
 try{await p.setRemoteDescription(JSON.parse(ask.offer));await p.setLocalDescription(await p.createAnswer());await gather(p);await fb.set(fb.ref(db,'signals/'+code+'/'+uid+'/answer'),JSON.stringify(p.localDescription))}
 catch(e){clearTimeout(timer);done();p.close();refuse('Host tidak bisa menerima sambungan ini.')}
}
get('joinForm').onsubmit=e=>{e.preventDefault();busy(async()=>{
 const code=get('joinCode').value.toUpperCase().replace(/[^A-Z0-9]/g,'');
 if(!/^[A-HJ-NP-Z2-9]{6}$/.test(code))throw new OnlineError('Kode room berisi 6 huruf atau angka.');
 if(gameStarted||peers.size||pending)throw new OnlineError('Bergabung hanya bisa dari menu awal. Muat ulang halaman lalu coba lagi.');
 accountMessage('Mencari room...');
 const found=(await cloud(fb.get(at('rooms/'+code)))).val();if(!found)throw new OnlineError('Room '+code+' tidak ada atau sudah ditutup.');
 if(found.host===account.uid)throw new OnlineError('Ini room kamu sendiri. Teman harus memakai akun lain.');
 const slot=at('signals/'+code+'/'+account.uid),p=pc(),channel=p.createDataChannel('taiga');let stop=()=>{};
 const oldId=localId;localId=account.uid;isHost=false;room={code,host:false,hostName:found.hostName,hostUid:found.host,connected:false};showAccount();
 try{
  const opened=new Promise((yes,no)=>{
   guestWire(channel,p);const wired=channel.onopen,lost=channel.onclose;
   channel.onopen=()=>{wired();room.connected=true;yes()};channel.onclose=()=>{if(room?.connected){room=null;showAccount();accountMessage(kicked.has(localId)?'Operator mengeluarkan kamu dari room. Muat ulang halaman untuk bermain lagi.':'Sambungan ke host terputus. Muat ulang halaman, lalu masuk lagi dengan kode yang sama.',true);lost()}};
   stop=fb.onValue(slot,async s=>{const v=s.val();if(v?.refused)no(new OnlineError(v.refused));else if(v?.answer&&p.signalingState==='have-local-offer')try{await p.setRemoteDescription(JSON.parse(v.answer))}catch(e){no(e)}},no);
  });
  opened.catch(()=>{});
  await p.setLocalDescription(await p.createOffer());await gather(p);
  await cloud(fb.remove(slot));await cloud(fb.onDisconnect(slot).remove());
  await cloud(fb.set(slot,{name:account.name,offer:JSON.stringify(p.localDescription)}));
  accountMessage('Menunggu host...');
  await deadline(opened,35000,'Tidak bisa tersambung langsung ke host. Coba jaringan lain, misalnya Wi-Fi yang sama atau hotspot.');
  accountMessage('Tersambung.');stop();
 }catch(e){stop();room=null;isHost=true;localId=oldId;p.close();fb.remove(slot).catch(()=>{});throw e}
})};
get('copyRoom').onclick=async()=>{try{await navigator.clipboard.writeText(room.code);accountMessage('Kode disalin.')}catch{accountMessage('Salin kode ini: '+room.code)}};
get('closeRoom').onclick=()=>busy(async()=>{const old=room;room=null;for(const stop of old.stops)stop();for(const p of joining.values())p.close();joining.clear();await cloud(fb.remove(at('signals/'+old.code)));await cloud(fb.remove(at('rooms/'+old.code)));accountMessage(peers.size?'Kode room ditutup. Teman yang sudah masuk tetap bermain.':'Room ditutup.')});
get('leaveRoom').onclick=()=>location.reload();
// Players who logged in before appear online without opening the panel.
startOnline();
