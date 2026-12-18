// Monta index.html: plantilla + sonido, papelillos y fanfarrias de 8 bits de «Ni una suma».
const fs=require("fs"),path=require("path");
const lee=f=>fs.readFileSync(path.join(__dirname,f),"utf8").replace(/\r\n/g,"\n");
const src=lee("../ni-una-suma/index.html");
const tramo=(de,a,incluirA)=>{const i=src.indexOf(de),j=src.indexOf(a,i);if(i<0||j<0)throw new Error("no encuentro "+de+" / "+a);return src.slice(i,incluirA?j+a.length:j);};
let fiesta=tramo('const papel=document.createElement("canvas")',"\nconst COFRES=");
fiesta+="\nfunction detener(){detenerFanfarria(.15);lluviaHasta=0;trozos.length=0;}\n";
fiesta+=tramo("/* Fanfarrias de 8 bits","const FANFARRIAS=",false)+"\n";
fiesta=fiesta.replace(/ni-una-suma:/g,"bombillas-de-colores:");
const html=lee("plantilla.html").replace("/*FIESTA*/",()=>fiesta).replace("/*SOLO*/null",'"4"');   // Fali: publicar SOLO el reto de diez colores (antes, solo el reto 3)
fs.writeFileSync(path.join(__dirname,"index.html"),html);
console.log("index.html",html.length);
