// Robot: búsqueda completa con la lógica de la web y partida del reto publicado con clics de verdad.
// Uso: NODE_PATH=C:/Proyectos/_herramientas/pw/node_modules node probar.js [url]
const {chromium}=require("playwright");
const URL=(process.argv[2]||"http://127.0.0.1:8801/")+"?rapido";
(async()=>{
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1100,height:1000}});
 const errores=[];p.on("pageerror",e=>errores.push(e.message));p.on("console",m=>{if(m.type()==="error")errores.push(m.text());});
 await p.goto(URL);await p.waitForTimeout(800);
 let ok=true;const ver=(c,txt)=>{ok=ok&&c;console.log(" ",c?"✔":"✘",txt);};
 // 1) búsqueda en anchura de cada reto de la página, con mover() de la web
 const res=await p.evaluate(()=>NIV.map(l=>{
  const k=e=>e.join(","),i0=l.ini||[0,0,0],dist=new Map([[k(i0),0]]),cola=[i0.slice()];
  while(cola.length){const e=cola.shift(),d=dist.get(k(e));for(const [a,c] of PARES){const f=mover(e,a,c,l.q);if(!dist.has(k(f))){dist.set(k(f),d+1);cola.push(f);}}}
  const max=Math.max(...dist.values());
  return {id:l.id,q:l.q,min:l.min,alc:dist.size,total:l.q**3,max,hayMeta:!!l.meta,dMeta:l.meta?(dist.get(k(l.meta))??null):null,
   lej:[...dist].filter(([,v])=>v===max).map(([s])=>s).sort(),decl:(l.lejanas||[]).map(x=>x.join(",")).sort()};
 }));
 for(const r of res){
  console.log(`reto ${r.id}: ${r.q} estados, alcanzables ${r.alc}/${r.total}, máximo ${r.max}, meta a ${r.dMeta}, declarado ${r.min}`);
  if(!r.hayMeta)ver(r.max===r.min&&JSON.stringify(r.lej)===JSON.stringify(r.decl),`reto ${r.id}: las más lejanas son las declaradas`);
  else if(r.min===null)ver(r.dMeta===null,`reto ${r.id}: meta imposible`);
  else ver(r.dMeta===r.min,`reto ${r.id}: mínimo ${r.min}`);
 }
 const r4=res.find(r=>r.id==="4");
 if(r4)ver(r4.dMeta===r4.max,"reto de diez colores: la meta es de las que más turnos exigen");
 // 2) partida con clics (reto publicado)
 const punto=async q=>p.evaluate(q=>{const t=q.par!==undefined?posPar(q.par):posB(q.b),r=cv.getBoundingClientRect();return {x:r.left+t.x*r.width/300,y:r.top+t.y*r.height/300};},q);
 const clic=async q=>{const t=await punto(q);await p.mouse.click(t.x,t.y);};
 const par=async(k,n=1)=>{for(let i=0;i<n;i++)await clic({par:k});};      // k: 0=AB 1=AC 2=BC
 const dos=async(a,c)=>{await clic({b:a});await clic({b:c});};
 const msg=()=>p.$eval("#msg",e=>e.textContent);
 const nivel=async id=>{await p.waitForTimeout(700);await p.evaluate(id=>empezar(NIV.findIndex(l=>l.id===id)),id);};
 const espera=async(c,txt)=>{const m=await msg();ver(c(m),txt+" → "+m);};
 if(r4){
  ver(await p.$eval("#niv",e=>e.hidden),"un solo reto: sin botones de retos");
  ver(await p.$eval("#bEsta",e=>e.hidden),"sin botón «¡Esta es!»");
  await nivel("4");ver(JSON.stringify(await p.evaluate(()=>est))==="[1,5,7]","empieza en roja, verde, azul");
  await par(0,2);await p.click("#bRei");ver(JSON.stringify(await p.evaluate(()=>est))==="[1,5,7]","«Empezar de nuevo» vuelve a roja, verde, azul");
  // AB 9, AC 4 (dos con el interruptor y dos tocando bombillas), BC 4
  await nivel("4");await par(0,9);await par(1,2);await dos(0,2);await dos(2,0);await par(2,4);
  await espera(m=>m.includes("No se puede hacer con menos"),"en 17 turnos");
  await nivel("4");await par(2,10);await par(0,9);await par(1,4);await par(2,4);
  await espera(m=>m.includes("se puede con menos"),"con 10 turnos de más");
  await nivel("4");await par(0,4);await par(1,9);await par(2,9);   // la otra forma: 22 turnos
  await espera(m=>m.includes("se puede con menos"),"la otra forma (22 turnos)");
  await nivel("4");await clic({b:1});await clic({b:1});ver(await p.$eval("#turnos",e=>e.textContent)==="0","tocar dos veces la misma bombilla no gasta turno");
  await par(0,3);await p.click("#bDes");ver(await p.$eval("#turnos",e=>e.textContent)==="2","deshacer");
  await p.click("#bImp");await espera(m=>m.includes("Sí se puede"),"«Es imposible» es un error");
 }
 const marcas=await p.$$eval("#niv button",bs=>bs.map(x=>x.textContent));console.log("  botones:",marcas.join(" | "));
 if(errores.length){ok=false;console.log("ERRORES:",errores);}
 console.log(ok?"TODO BIEN":"HAY FALLOS");await b.close();process.exit(ok?0:1);
})();
