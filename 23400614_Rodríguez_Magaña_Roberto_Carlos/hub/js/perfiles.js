/* PW Hub · perfiles locales de preferencias, independientes de los datos académicos. */
(() => {
    "use strict";
    const CLAVE = "pw-hub-perfiles-v1", MAX = 12, LIMITE = 64 * 1024;
    const api = window.PWHubPreferencias;
    const exigir = (condicion, mensaje) => { if (!condicion) throw new Error(mensaje); };
    const exacto = (o, claves) => o && typeof o === "object" && !Array.isArray(o) && Object.keys(o).length === claves.length && claves.every(k => Object.hasOwn(o,k));
    const claveNombre = n => n.normalize("NFC").toLocaleLowerCase("es-MX");
    function nombreValido(valor) {
        exigir(typeof valor === "string", "Nombre no válido.");
        const n = valor.trim().normalize("NFC");
        exigir(n.length >= 1 && n.length <= 40 && !/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/.test(n), "Escribe un nombre de 1 a 40 caracteres válidos.");
        exigir(claveNombre(n) !== "predeterminado", "Predeterminado es un perfil integrado; elige otro nombre.");
        return n;
    }
    function leer() {
        const raw = localStorage.getItem(CLAVE);
        if (raw === null) return [];
        exigir(raw.length <= LIMITE, "Colección de perfiles demasiado grande.");
        const d = JSON.parse(raw);
        exigir(exacto(d,["version","perfiles"]) && d.version === 1 && Array.isArray(d.perfiles) && d.perfiles.length <= MAX, "Colección de perfiles no compatible.");
        const ids = new Set(), nombres = new Set();
        return d.perfiles.map(p => {
            exigir(exacto(p,["id","nombre","configuracion"]) && typeof p.id === "string" && /^[a-f0-9]{32}$/.test(p.id) && !ids.has(p.id), "Identificador de perfil no válido.");
            const nombre = nombreValido(p.nombre), k = claveNombre(nombre);
            exigir(!nombres.has(k), "Nombres de perfil duplicados.");
            ids.add(p.id); nombres.add(k);
            return {id:p.id,nombre,configuracion:api.validar(p.configuracion)};
        });
    }
    function guardar(lista) { localStorage.setItem(CLAVE, JSON.stringify({version:1,perfiles:lista})); }
    function idNuevo(lista) {
        let id;
        do { id = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2,"0")).join(""); } while (lista.some(p=>p.id===id));
        return id;
    }
    function comprobarNombre(lista,nombre,excepto) { exigir(!lista.some(p=>p.id!==excepto && claveNombre(p.nombre)===claveNombre(nombre)), "Ya existe un perfil con ese nombre."); }
    function agregar(lista,nombre,configuracion) {
        exigir(lista.length < MAX,"Has alcanzado el máximo de 12 perfiles.");
        comprobarNombre(lista,nombre);
        const p = {id:idNuevo(lista),nombre,configuracion:api.validar(configuracion)};
        lista.push(p); guardar(lista); return p;
    }
    function vigente(lista,p) {
        const item=lista.find(x=>x.id===p.id);
        exigir(item && JSON.stringify(item)===JSON.stringify(p),"Ese perfil cambió en otra ventana. Revisa la lista y vuelve a intentarlo.");
        return item;
    }
    document.addEventListener("DOMContentLoaded", () => {
        const $ = id => document.getElementById("pw-perfiles-"+id);
        const form=$("form"), nombre=$("nombre"), etiqueta=$("etiqueta"), botonGuardar=$("guardar"), importar=$("importar"), cancelar=$("cancelar"), archivo=$("archivo"), listaEl=$("lista"), contador=$("contador"), estado=$("estado"), confirmacion=$("confirmacion"), pregunta=$("pregunta"), confirmar=$("confirmar"), no=$("no"), base=$("base");
        if (!api || ![form,nombre,etiqueta,botonGuardar,importar,cancelar,archivo,listaEl,contador,estado,confirmacion,pregunta,confirmar,no,base].every(Boolean)) return;
        let modo=null, pendiente=null, seleccion=null, turno=0;
        const mensaje=t=>{estado.textContent=t;};
        const foco=(id,accion="aplicar")=>{const b=[...listaEl.querySelectorAll("button")].find(b=>b.dataset.id===id && b.dataset.accion===accion); (b||nombre).focus();};
        function limpiarEditor() { ++turno; modo=null; pendiente=null; seleccion=null; nombre.value=""; archivo.value=""; etiqueta.textContent="Nombre del nuevo perfil"; botonGuardar.textContent="Guardar actual"; importar.hidden=false; cancelar.hidden=true; confirmacion.hidden=true; pregunta.textContent=""; }
        const claveActivo=CLAVE+"-activo";
        let activo=null;try{activo=localStorage.getItem(claveActivo);}catch{}
        function seleccionar(id){activo=id;try{localStorage.setItem(claveActivo,id);}catch{} actualizarSeleccion();}
        function actualizarSeleccion(){
            try{
                const actual=JSON.stringify(api.capturar()), datos=leer();
                const coincide=p=>JSON.stringify(p)===actual;
                const baseIgual=coincide(api.predeterminada());
                const elegido=datos.find(p=>p.id===activo);
                const id=activo==="base"||elegido?activo:(baseIgual?"base":null);
                for(const b of [base,...listaEl.querySelectorAll('button[data-accion="aplicar"]')]){
                    const esBase=b===base, p=datos.find(x=>x.id===b.dataset.id);
                    const igual=esBase?baseIgual:!!p&&coincide(p.configuracion);
                    const seleccionado=id===(esBase?"base":b.dataset.id);
                    const tarjeta=b.closest(".pw-perfil-tarjeta");
                    tarjeta.dataset.estadoPerfil=seleccionado?(igual?"activo":"modificado"):(igual?"coincide":"");
                    b.setAttribute("aria-pressed",String(seleccionado&&igual));
                    let marca=tarjeta.querySelector(".pw-perfil-estado-visual");
                    if(!marca){marca=document.createElement("span");marca.className="pw-perfil-estado-visual";tarjeta.querySelector(".pw-perfil-cabecera").append(marca);}
                    marca.textContent=seleccionado?(igual?"✓ Aplicado":"Modificado"):(igual?"Coincide con actual":"");marca.hidden=!marca.textContent;
                }
            }catch{}
        }
        window.addEventListener("pw-preferencias-cambio",actualizarSeleccion);
        function render() {
            listaEl.replaceChildren();
            let lista;
            try { lista=leer(); } catch { contador.textContent="Perfiles no disponibles"; botonGuardar.disabled=true; importar.disabled=true; mensaje("No se pudo leer la colección de perfiles. Los datos guardados no se modificarán."); return; }
            botonGuardar.disabled=false; importar.disabled=false;
            contador.textContent=`${lista.length}/${MAX} perfiles guardados`;
            if (!lista.length) { const p=document.createElement("p");p.className="pw-perfiles-nota";p.textContent="Todavía no tienes perfiles personalizados.";listaEl.append(p);actualizarSeleccion();return; }
            for (const p of lista) {
                const tarjeta=document.createElement("article"); tarjeta.className="pw-perfil-tarjeta";
                const cab=document.createElement("div");cab.className="pw-perfil-cabecera";
                const h=document.createElement("h4");h.textContent=p.nombre;cab.append(h);
                const resumen=document.createElement("p");resumen.textContent=api.describir(p.configuracion);
                const acciones=document.createElement("div");acciones.className="pw-perfil-acciones";
                for (const [accion,texto] of [["aplicar","Aplicar"],["duplicar","Duplicar"],["renombrar","Renombrar"],["actualizar","Actualizar con actual"],["exportar","Exportar JSON"],["eliminar","Eliminar"]]) {
                    const b=document.createElement("button");b.type="button";b.className="pw-perfil-boton"+(accion==="aplicar"?" pw-perfil-principal":"");b.textContent=texto;b.dataset.id=p.id;b.dataset.accion=accion;b.setAttribute("aria-label",`${texto}: ${p.nombre}`);acciones.append(b);
                }
                tarjeta.append(cab,resumen,acciones);listaEl.append(tarjeta);
            }
            actualizarSeleccion();
        }
        function operar(fn) { try { fn(); } catch(e) { mensaje(e instanceof Error ? e.message : "No se pudo completar la operación."); } }
        function exportar(p) {
            let url;
            try {
                url=URL.createObjectURL(new Blob([JSON.stringify(p.configuracion,null,2)+"\n"],{type:"application/json"}));
                const a=document.createElement("a");a.href=url;a.download="PW-Hub-perfil-"+(p.nombre.replace(/[^\p{L}\p{N}_-]+/gu,"-").slice(0,40)||"guardado")+".json";document.body.append(a);a.click();a.remove();
                mensaje(`JSON de «${p.nombre}» generado. Revisa tus descargas.`);
            } finally { if(url)setTimeout(()=>URL.revokeObjectURL(url),1000); }
        }
        form.addEventListener("submit",e=>{e.preventDefault();operar(()=>{
            exigir(!seleccion,"Espera a que termine la importación o cancélala.");
            const n=nombreValido(nombre.value), datos=leer(); let p;
            if(modo?.accion==="renombrar") {p=vigente(datos,modo.perfil);comprobarNombre(datos,n,p.id);p.nombre=n;guardar(datos);}
            else if(modo?.accion==="duplicar") {const original=vigente(datos,modo.perfil);p=agregar(datos,n,original.configuracion);}
            else {p=agregar(datos,n,api.capturar());}
            const texto=modo?.accion==="renombrar"?"renombrado":modo?.accion==="duplicar"?"duplicado":"guardado";
            limpiarEditor();render();foco(p.id);mensaje(`Perfil «${p.nombre}» ${texto}.`);window.PWHubNotificaciones?.accion("Perfiles",`Perfil «${p.nombre}» ${texto}.`);
        });});
        listaEl.addEventListener("click",e=>{const b=e.target.closest("button[data-accion]");if(!b||!listaEl.contains(b))return;operar(()=>{
            const p=leer().find(p=>p.id===b.dataset.id);exigir(p,"El perfil ya no está disponible.");
            const a=b.dataset.accion;
            limpiarEditor();
            if(a==="aplicar") {api.aplicar(p.configuracion);seleccionar(p.id);mensaje(`Perfil «${p.nombre}» aplicado y guardado.`);window.PWHubNotificaciones?.accion("Perfiles",`Perfil «${p.nombre}» aplicado y guardado.`);return;}
            if(a==="exportar") {exportar(p);return;}
            if(a==="duplicar"||a==="renombrar") {
                modo={accion:a,perfil:p};etiqueta.textContent=a==="duplicar"?"Nombre de la copia":"Nuevo nombre del perfil";
                nombre.value=a==="duplicar"?p.nombre.slice(0,34)+" copia":p.nombre;botonGuardar.textContent=a==="duplicar"?"Guardar copia":"Renombrar";importar.hidden=true;cancelar.hidden=false;nombre.focus();nombre.select();mensaje("");return;
            }
            if(a==="actualizar"||a==="eliminar") {
                pendiente={accion:a,perfil:p,configuracion:a==="actualizar"?api.capturar():null};
                pregunta.textContent=a==="actualizar"?`¿Sustituir «${p.nombre}» por tus preferencias actuales? El contenido anterior de este perfil se reemplazará.`:`¿Eliminar «${p.nombre}»? Tus preferencias actuales y los otros perfiles no cambiarán.`;
                confirmacion.hidden=false;no.focus();mensaje("");
            }
        });});
        confirmar.addEventListener("click",()=>{if(!pendiente)return;operar(()=>{
            const {accion,perfil,configuracion}=pendiente, datos=leer(), p=vigente(datos,perfil);
            if(accion==="eliminar") guardar(datos.filter(x=>x.id!==p.id));else{p.configuracion=api.validar(configuracion);guardar(datos);}
            limpiarEditor();render();foco(accion==="eliminar"?null:p.id);mensaje(`Perfil «${p.nombre}» ${accion==="eliminar"?"eliminado":"actualizado"}.`);window.PWHubNotificaciones?.accion("Perfiles",`Perfil «${p.nombre}» ${accion==="eliminar"?"eliminado":"actualizado"}.`);
        });});
        function anular() {const p=modo||pendiente;limpiarEditor();if(p)foco(p.perfil.id,p.accion);else nombre.focus();mensaje("Operación cancelada. No se modificaron los perfiles.");}
        cancelar.addEventListener("click",anular);no.addEventListener("click",anular);
        base.addEventListener("click",()=>operar(()=>{api.aplicar(api.predeterminada());seleccionar("base");mensaje("Preferencias predeterminadas restauradas. Tus perfiles siguen guardados.");window.PWHubNotificaciones?.accion("Perfiles","Preferencias predeterminadas restauradas. Tus perfiles siguen guardados.");}));
        importar.addEventListener("click",()=>operar(()=>{
            const n=nombreValido(nombre.value), datos=leer();exigir(datos.length<MAX,"Has alcanzado el máximo de 12 perfiles.");comprobarNombre(datos,n);++turno;seleccion={nombre:n,turno};archivo.value="";archivo.click();
        }));
        archivo.addEventListener("cancel",()=>{seleccion=null;});
        archivo.addEventListener("change",async()=>{
            const elegido=archivo.files?.[0], s=seleccion; archivo.value="";
            if(!elegido||!s){seleccion=null;return;}
            mensaje("Validando archivo…");cancelar.hidden=false;
            try {
                exigir(/\.json$/i.test(elegido.name)&&elegido.size>0&&elegido.size<=LIMITE,"Selecciona un archivo JSON de hasta 64 KiB.");
                const texto=await elegido.text();if(turno!==s.turno||seleccion!==s)return;
                let d;try{d=JSON.parse(texto);}catch{throw new Error("El archivo no contiene JSON válido.");}
                const p=agregar(leer(),s.nombre,api.validar(d));limpiarEditor();render();foco(p.id);mensaje(`Perfil «${p.nombre}» importado. No se aplicó a tus preferencias actuales.`);
            }catch(e){if(turno===s.turno){seleccion=null;cancelar.hidden=true;mensaje(e instanceof Error?e.message:"No se pudo importar el perfil.");}}
        });
        // Cerrar el panel descarta propuestas y lecturas pendientes, nunca los perfiles guardados.
        const panel=document.getElementById("panel-personalizacion");
        if(panel)new MutationObserver(()=>{if(!panel.classList.contains("abierto")){limpiarEditor();mensaje("");render();}}).observe(panel,{attributes:true,attributeFilter:["class"]});
        window.addEventListener("storage",e=>{if(e.key===CLAVE||e.key===null){limpiarEditor();render();mensaje("Colección de perfiles actualizada desde otra ventana.");}});
        render();
    });
})();
