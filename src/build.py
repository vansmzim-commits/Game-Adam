from pathlib import Path
read=lambda f:Path('src/'+f).read_text()
s=read('old.html').split('let last=performance')[0].replace('UJI MEDAN 02','UJI MEDAN 05').replace('3 blok per detik — Shift · 6 blok per detik','5 blok/detik · Shift · 11 blok/detik<br>Spasi · Lompat').replace('<script>',read('controls')+'<div id="coord" style="position:fixed;left:4%;top:24%;background:#102636cc;padding:8px;font:13px monospace"></div><script>'+read('move.js')+read('ctrl.js')).replace('if(e.repeat)return;',"""if(e.code==='Space'){e.preventDefault();if(!topView&&!e.repeat)askJump=true}if(e.repeat)return;""").replace('*.0025','*.0025*sens.value/100').replace('*.006','*.006*sens.value/100').replace('*.005','*.005*sens.value/100').replace('-1.7','-(1.7+air)').replace('TINGGI MATA  1,7 M','UJI MEDAN 05').replace('WASD · Shift lari · M peta','Spasi lompat · Shift lari · M peta')
Path('dist/index.html').write_text(s+"""
let last=performance.now();function loop(t){requestAnimationFrame(loop);let dt=Math.max(0,Math.min(.2,(t-last)/1000));last=t;if(topView)return;
let [a,b]=move(dt,dx+(keys.KeyD||0)-(keys.KeyA||0),dz+(keys.KeyS||0)-(keys.KeyW||0),keys.ShiftLeft||keys.ShiftRight)
x=Math.max(-500,Math.min(500,x+a));z=Math.max(-500,Math.min(500,z+b));energy();get("coord").textContent="X "+x.toFixed(1)+"   Y "+air.toFixed(1)+"   Z "+z.toFixed(1);update()}requestAnimationFrame(loop)
</script>""")
