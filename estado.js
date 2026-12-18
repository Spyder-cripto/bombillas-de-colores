// Imagen de estado 1080×1920 (sin pistas ni cifras; todo el texto acaba antes de y=1500).
// El tablero sale de la propia web, con unas lámparas encendidas que no son la meta de ningún nivel.
// Uso: NODE_PATH=C:\Proyectos\_herramientas\pw\node_modules node estado.js [url]
const fs=require("fs");
const {chromium}=require("playwright");
const URL=process.argv[2]||"http://localhost:8801/";
const DIBUJO=[5,3,2];   // con diez colores: verde, amarilla, naranja (no es la meta)
(async()=>{
 const b=await chromium.launch();
 const w=await b.newPage({viewport:{width:900,height:900}});
 await w.goto(URL+"?rapido");await w.evaluate(()=>document.fonts.ready);await w.waitForTimeout(600);
 const metas=await w.evaluate(()=>NIV.flatMap(l=>(l.lejanas||[]).concat(l.meta?[l.meta]:[])).map(m=>m.join("")));
 if(metas.includes(DIBUJO.join("")))throw new Error("el dibujo es una meta: sería pista");
 const tablero=await w.evaluate(async d=>{AUD.mudo=true;empezar(0);est=d.slice();hover=null;sel=-1;chispas=[];destellos=[];
  await new Promise(r=>setTimeout(r,300));
  const c=document.createElement("canvas");c.width=c.height=280;c.getContext("2d").drawImage(cv,10,10,280,280,0,0,280,280);return c.toDataURL();},DIBUJO);
 const html=`<!DOCTYPE html><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Nunito:wght@800;900&display=swap">
<style>
*{box-sizing:border-box;margin:0;font-variant-ligatures:none}
body{width:1080px;height:1920px;overflow:hidden;position:relative;color:#1d1147;font-family:Nunito,sans-serif;background:linear-gradient(160deg,#5aa0ff,#52e0b5 26%,#fff06a 50%,#ffb84d 74%,#ff5fa2)}
body:before{content:"";position:absolute;inset:0;opacity:.22;background-image:linear-gradient(#fff 4px,transparent 4px),linear-gradient(90deg,#fff 4px,transparent 4px);background-size:72px 72px}
div,img,h1{position:absolute}
h1{left:0;width:1080px;text-align:center;font-family:'Press Start 2P';font-size:92px;line-height:1.35;-webkit-text-stroke:18px #1d1147;paint-order:stroke fill}
h1 span{white-space:pre}
img{image-rendering:pixelated}
.m{box-shadow:0 -10px 0 #1d1147,0 10px 0 #1d1147,-10px 0 0 #1d1147,10px 0 0 #1d1147}
.t{left:70px;width:940px;text-align:center;padding:24px 20px;font-weight:900}
</style>
<h1 style="top:40px" id="t1"></h1>
<img class="m" src="${tablero}" style="left:120px;top:305px;width:840px;height:840px">
<div class="t m" style="top:1168px;background:#fff;font-size:54px;line-height:1.2">¿Sabrás encender cada<br>bombilla de su color?</div>
<div class="t m" style="top:1360px;background:#ffd400;font-size:54px;left:130px;width:820px;padding:18px">👇 Enlace para jugar 👇</div>
<script>
const cols=["#ff3d81","#ffd400","#00d1b2","#3d7bff","#ff8a00","#9b5cff","#7be04a"];let k=0;
[["BOMBILLAS"],["DE COLORES"]].forEach(([p],j)=>{if(j)t1.append(document.createElement("br"));[...p].forEach(l=>{const s=document.createElement("span");s.textContent=l;if(l!==" ")s.style.color=cols[k++%cols.length];t1.append(s);});});
</script>`;
 const p=await b.newPage({viewport:{width:1080,height:1920}});
 await p.setContent(html,{waitUntil:"networkidle"});await p.evaluate(()=>document.fonts.ready);
 const fin=await p.evaluate(()=>Math.max(...[...document.querySelectorAll(".t")].map(e=>e.getBoundingClientRect().bottom)));
 if(fin>1490)throw new Error("el texto baja hasta y="+fin);
 const destinos=["C:/Proyectos/hub-estados/bombillas-de-colores.png","C:/Users/usuario/Contacts/Downloads/CLAUDE/estado_whatsapp_bombillas_de_colores.png","C:/Users/usuario/Contacts/Downloads/CLAUDE/PUZZLES/estado_whatsapp_bombillas_de_colores.png"];
 await p.screenshot({path:destinos[0]});
 for(const d of destinos.slice(1))fs.copyFileSync(destinos[0],d);
 await b.close();console.log("texto hasta y="+Math.round(fin));console.log(destinos.join("\n"));
})();
