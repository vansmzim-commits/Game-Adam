const get=id=>document.getElementById(id),sens=get('sense')
try{sens.value=localStorage.taigaSense||50}catch{}
sens.oninput=()=>{get('rate').textContent=sens.value+'%';try{localStorage.taigaSense=sens.value}catch{}};sens.oninput()
get('sprint').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);keys.ShiftLeft=1}
get('sprint').onlostpointercapture=()=>keys.ShiftLeft=0
get('hop').onpointerdown=()=>askJump=true
function energy(){document.querySelector('meter').value=stamina;get('pct').textContent=Math.round(stamina)+'%'+(tired?' · Pulih':'')}
