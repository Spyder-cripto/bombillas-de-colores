// Robot: búsqueda completa con la lógica de la web y partida de los tres retos con clics de verdad.
// Uso: NODE_PATH=C:/Proyectos/_herramientas/pw/node_modules node probar.js [url]
const {chromium}=require("playwright");
const URL=(process.argv[2]||"http://127.0.0.1:8801/")+"?rapido";
(async()=>{
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1100,height:1000}});
 const errores=[];p.on("pageerror",e=>errores.push(e.message));p.on("console",m=>{if(m.type()==="error")errores.push(m.text());});
 await p.goto(URL);await p.waitForTimeout(800);
 let ok=true;const ver=(b,txt)=>{ok=ok&&b;console.log(" ",b?"✔":"✘",txt);};
 // 1) búsqueda en anchura sobre los 216 estados con mover() de la web
 const r=await p.evaluate(()=>{
  const k=e=>e.join(""),dist=new Map([["000",0]]),cola=[[0,0,0]];
  while(cola.length){const e=cola.shift(),d=dist.get(k(e));for(const [a,b] of PARES){const f=mover(e,a,b);if(!dist.has(k(f))){dist.set(k(f),d+1);cola.push(f);}}}
  const max=Math.max(...dist.values()),lej=[...dist].filter(([,v])=>v===max).map(([s])=>s).sort();
  return {alc:dist.size,r1:dist.get("100"),r2:dist.get("200"),max,lej,decl:NIV.find(l=>l.lejanas).lejanas.map(l=>l.join("")).sort(),min3:NIV.find(l=>l.lejanas).min,min2:(NIV.find(l=>l.id==="2")||{min:7}).min,ids:NIV.map(l=>l.id)};
 });
 console.log("búsqueda:",JSON.stringify(r));
 ver(r.alc===108,"108 combinaciones alcanzables de 216");
 ver(r.r1===undefined,"reto 1 (solo A roja) imposible");
 ver(r.r2===r.min2&&r.min2===7,"reto 2: mínimo 7");
 ver(r.max===r.min3&&r.max===9&&JSON.stringify(r.lej)===JSON.stringify(r.decl),"reto 3: las más lejanas, a 9 turnos, son las declaradas");
 // 2) partidas con clics
 const punto=async q=>p.evaluate(q=>{const t=q.par!==undefined?posPar(q.par):posB(q.b),r=cv.getBoundingClientRect();return {x:r.left+t.x*r.width/300,y:r.top+t.y*r.height/300};},q);
 const clic=async q=>{const t=await punto(q);await p.mouse.click(t.x,t.y);};
 const par=async(k,n=1)=>{for(let i=0;i<n;i++)await clic({par:k});};               // k: 0=AB 1=AC 2=BC
 const dos=async(a,b2)=>{await clic({b:a});await clic({b:b2});};                    // una bombilla y luego otra
 const msg=()=>p.$eval("#msg",e=>e.textContent);
 const nivel=async i=>{await p.waitForTimeout(700);await p.evaluate(id=>empezar(NIV.findIndex(l=>l.id===id)),String(i+1));};
 const hay=i=>r.ids.includes(String(i+1));
 const espera=async(c,txt)=>{const m=await msg();ver(c(m),txt+" → "+m);};
 if(hay(1)){
 // reto 2: AB 1, AC 1 (tocando A y luego C), BC 5
 await nivel(1);await par(0);await dos(0,2);await par(2,5);
 await espera(m=>m.includes("No se puede hacer con menos"),"reto 2 en 7 turnos");
 await nivel(1);await par(0,6);await par(0);await dos(2,0);await par(2,5);
 await espera(m=>m.includes("se puede con menos"),"reto 2 con 6 turnos de más");
 await nivel(1);await p.click("#bImp");await espera(m=>m.includes("Sí se puede"),"reto 2: «Es imposible» es un error");
 // elegir y deseleccionar
 await nivel(1);await clic({b:1});await clic({b:1});const t0=await p.$eval("#turnos",e=>e.textContent);ver(t0==="0","tocar dos veces la misma bombilla no gasta turno");
 // reto 1
 await nivel(0);await par(0,3);await p.click("#bDes");const t1=await p.$eval("#turnos",e=>e.textContent);ver(t1==="2","deshacer");
 await p.click("#bImp");await espera(m=>m.includes("es imposible"),"reto 1: «Es imposible» acierta");
 }
 // reto 3
 ver(r.ids.length===1?await p.$eval("#niv",e=>e.hidden):true,"con un solo reto no salen botones de retos");
 await nivel(2);const vis=await p.$eval("#bEsta",e=>!e.hidden);ver(vis,"reto 3: botón «¡Esta es!» visible");
 await par(0,7);await par(1,2);await p.click("#bEsta");await espera(m=>m.includes("hay combinaciones que exigen más"),"reto 3: combinación equivocada");
 await nivel(2);await par(0,5);await par(1,2);await par(2,2);await p.click("#bEsta");
 await espera(m=>m.includes("el mínimo"),"reto 3: A roja, B roja, C verde en 9");
 await nivel(2);await par(1,2);await dos(0,1);await dos(1,0);await par(2,5);await p.click("#bEsta");   // A verde, B roja, C roja (AB 2, AC 2, BC 5) = 9
 await espera(m=>m.includes("el mínimo"),"reto 3: A verde, B roja, C roja en 9");
 await nivel(2);await par(2,6);await par(0,5);await par(1,2);await par(2,2);await p.click("#bEsta");
 await espera(m=>m.includes("se puede conseguir con menos"),"reto 3: la buena con turnos de más");
 await nivel(2);await p.click("#bImp");await espera(m=>m.includes("no hay nada imposible"),"reto 3: «Es imposible» es un error");
 for(const i of [0,1].filter(hay)){await nivel(i);ver(await p.$eval("#bEsta",e=>e.hidden),`reto ${i+1}: sin botón «¡Esta es!»`);}
 const marcas=await p.$$eval("#niv button",bs=>bs.map(b=>b.textContent));console.log("  botones:",marcas.join(" | "));
 if(errores.length){ok=false;console.log("ERRORES:",errores);}
 console.log(ok?"TODO BIEN":"HAY FALLOS");await b.close();process.exit(ok?0:1);
})();
