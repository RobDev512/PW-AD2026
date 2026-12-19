(() => {"use strict";
 document.addEventListener("DOMContentLoaded",()=>{
 const $=id=>document.getElementById("pw-pdf-"+id); if(!$("form"))return;
 let resultados=[], consulta="";
 const normal=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
 $("form").addEventListener("submit",async e=>{e.preventDefault(); const q=$("query").value.trim(); if(!q)return; const boton=e.submitter; if(boton)boton.disabled=true; $("export").disabled=true; $("resultados").replaceChildren(); resultados=[]; consulta=q; $("estado").textContent="Consultando índice…";
 try{const r=await fetch(new URL("data/indice-pdf.json",document.baseURI)); if(!r.ok)throw Error(`HTTP ${r.status}`); const data=await r.json(); if(data.esquema!==1||!Array.isArray(data.documentos))throw Error("Índice incompatible"); let total=0;
 for(const d of data.documentos){if(!/^U[1-5]\//.test(d.ruta)||d.ruta.split("/").some(x=>x===".."||x==="."||x.includes("\\")))continue;
 for(const p of d.paginas){const pos=normal(p.texto).indexOf(normal(q)); if(pos<0)continue; total++; if(resultados.length>=100)continue; const fragmento=p.texto.slice(Math.max(0,pos-70),pos+q.length+110); resultados.push({ruta:d.ruta,pagina:p.numero,fragmento}); const li=document.createElement("li"),a=document.createElement("a"),t=document.createElement("p"); a.href=new URL("../"+d.ruta.split("/").map(encodeURIComponent).join("/"),document.baseURI).href+"#page="+p.numero; a.target="_blank";a.rel="noopener";a.textContent=d.ruta+" · Página "+p.numero;t.textContent=fragmento;li.append(a,t);$("resultados").append(li);}}
 $("estado").textContent=`${total} páginas coincidentes · ${resultados.length} mostradas · ${data.documentos.length} PDF indexados · ${data.documentos.filter(d=>d.estado!=="ok").length} con limitaciones`; $("export").disabled=!resultados.length;
 }catch(err){$("estado").textContent="No se pudo consultar el índice: "+err.message;}finally{if(boton)boton.disabled=false;}});
 $("export").onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify({consulta,resultados},null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=u;a.download="PW-Hub-busqueda-pdf.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 });})();
