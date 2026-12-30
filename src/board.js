// Online players with their rank, top right in the menu and in the game.
// Presence lives in online/<uid>, finished rescues in stats/<uid>; firebase-rules.json guards both.
// The label follows the Firebase account id, so nobody can get it by choosing a name.
const OPERATOR_UID='wM0uQWGVKrSA0QXOsG5fAeCR9843';
// Rank by number of successful rescues: [rescues needed, title].
const RANKS=[[0,'Watcher'],[1,'Scout'],[3,'Hunter'],[7,'Forest Kid'],[15,'Forest Military'],[30,'Chosen Duty']];
const boardLimit=()=>innerWidth<=680||innerHeight<=500?4:8;
const rankOf=(uid,wins)=>uid===OPERATOR_UID?'Operator':Number.isFinite(wins)?RANKS.findLast(r=>wins>=r[0])[1]:'';
// "Scout (1)": the rank with the number of rescues. The operator counts down from -1 with every rescue; the server keeps the normal count.
const rankLabel=(uid,wins)=>{const rank=rankOf(uid,wins);return rank&&rank+' ('+(uid===OPERATOR_UID?-1-(wins||0):wins)+')'};
// The host plays under the id "host"; everyone else in a code room plays under their account id.
const uidOf=id=>id==='host'?(isHost?account?.uid:room?.hostUid):id;
const isOperator=id=>uidOf(id)===OPERATOR_UID;
let board=null;

// The menu and the game each show a copy; in the game it heads one column with everything on the right side.
const sideColumn=document.createElement('div');sideColumn.id='side';
for(const place of [get('menu'),sideColumn]){const box=document.createElement('section');box.className='board';box.setAttribute('aria-label','Pemain online');place.append(box)}
sideColumn.append(...['reset','settings','radioInfo','netStatus'].map(get));document.body.append(sideColumn);
addEventListener('resize',()=>showBoard());

function boardRows(){
 if(board?.state==='on')return Object.entries(board.players).map(([uid,p])=>({uid,name:p.name,wins:p.wins}));
 // The server has no list (yet): show this player and the friends in the room.
 const rows=Object.values(session.players).filter(p=>p.name&&!p.offline).map(p=>({uid:uidOf(p.id),name:p.name}));
 if(!rows.some(r=>r.uid===account.uid))rows.push({uid:account.uid,name:account.name});
 return rows;
}
function showBoard(){
 let rows=[],text='';
 if(!onlineConfig)text='Akun online belum aktif';
 else if(!auth)text=onlineLoading?'Memuat...':'Server akun tidak tersambung';
 else if(!account?.name)text='Masuk akun untuk melihat pemain online';
 else rows=boardRows().sort((a,b)=>(b.uid===OPERATOR_UID)-(a.uid===OPERATOR_UID)||(b.wins||0)-(a.wins||0)||a.name.localeCompare(b.name));
 const mine=rows.findIndex(r=>r.uid===account?.uid),total=rows.length;
 // Always keep yourself in view.
 const limit=boardLimit();if(total>limit){const me=rows[mine];rows=rows.slice(0,limit);if(mine>=limit)rows[limit-1]=me}
 for(const box of document.querySelectorAll('.board')){
  const head=document.createElement('h3');head.textContent='PEMAIN ONLINE'+(total?' · '+total:'')+(board?.state==='on'&&!board.connected?' · terputus':'');
  box.replaceChildren(head);
  if(text){const p=document.createElement('p');p.textContent=text;box.append(p);continue}
  const list=document.createElement('ol');
  for(const r of rows){
   const li=document.createElement('li'),name=document.createElement('span'),rank=document.createElement('em');
   name.textContent=r.name;rank.textContent=rankLabel(r.uid,r.wins);
   li.classList.toggle('me',r.uid===account.uid);li.classList.toggle('operator',r.uid===OPERATOR_UID);
   li.append(name,rank);list.append(li);
  }
  box.append(list);
  if(total>rows.length){const p=document.createElement('p');p.textContent='+'+(total-rows.length)+' lainnya';box.append(p)}
 }
}
// Follows the account: called whenever the account or room changes.
function syncBoard(){
 const uid=account?.name?account.uid:null;
 if(board&&board.uid!==uid){for(const stop of board.stops)stop();board=null}
 if(uid&&!board)joinBoard(uid,account.name);
 showBoard();
}
function joinBoard(uid,name){
 const b=board={uid,name,state:'wait',players:{},wins:null,connected:false,listed:false,writing:false,stops:[]};
 // Until the new rules are published the server refuses these paths; the game goes on without the list.
 const refused=()=>{if(board===b){b.state='off';showBoard()}};
 const watch=(path,seen)=>b.stops.push(fb.onValue(at(path),s=>{if(board===b){seen(s.val());showBoard()}},refused));
 watch('stats/'+uid+'/wins',v=>{b.wins=v||0;if(!b.listed)enlist(b)});
 watch('.info/connected',v=>{b.connected=!!v;if(v)enlist(b);else b.listed=false});
 // Closing a second tab of the same account removes the shared entry: put it back.
 watch('online',v=>{b.state='on';b.players=v||{};if(b.listed&&!b.players[uid]){b.listed=false;enlist(b)}});
}
async function enlist(b){
 if(b.writing||!b.connected||b.wins===null||b.state==='off')return;
 b.writing=true;const mine=at('online/'+b.uid);
 try{await fb.onDisconnect(mine).remove();if(board===b){await fb.set(mine,{name:b.name,wins:b.wins});b.listed=true}}catch{}finally{b.writing=false}
}
// Must run before signing out, while the server still accepts this account.
async function leaveBoard(){
 const b=board;if(!b)return;for(const stop of b.stops)stop();board=null;
 if(b.state==='on')await deadline(fb.remove(at('online/'+b.uid)),3000,'').catch(()=>{});
}
// One rescue counts once per round, also when a guest reloads and rejoins the finished round.
async function recordWin(){
 const b=board,round=String(session.seed);if(!b||b.state!=='on'||b.wins===null)return;
 const key='taigaWin_'+b.uid;try{if(localStorage.getItem(key)===round)return}catch{}
 const wins=b.wins+1,before=rankOf(b.uid,b.wins),rank=rankOf(b.uid,wins);
 try{
  await fb.update(at('/'),{['stats/'+b.uid]:{wins,at:fb.serverTimestamp()},['online/'+b.uid]:{name:b.name,wins}});
  try{localStorage.setItem(key,round)}catch{}
  if(roundFinished)get('endText').textContent+=(rank!==before?' Rank naik: ':' Rank: ')+rankLabel(b.uid,wins)+'.';
 }catch(e){console.warn('Evakuasi tidak tercatat',e)}
}
