/* Liquid Glass · lentes de borde por superficie. Sin dependencias externas. */
(() => {
    "use strict";
    const raiz = document.documentElement;
    const NS = 'http://www.w3.org/2000/svg';
    const escritorio = matchMedia('(min-width: 651px)');
    const opaco = matchMedia('(prefers-reduced-transparency: reduce)');
    const contraste = matchMedia('(forced-colors: active)');
    // CSS.supports verifica sintaxis, NO demuestra que el motor pinte la refracción.
    // Lista conservadora: motores Chromium de escritorio; otros usan CSS.
    const ua = navigator.userAgent;
    const chromium = /(?:Chrome|Chromium)\//.test(ua) && !/Android|Mobile|CriOS|FxiOS|iPad|iPhone/.test(ua);
    if (!chromium || !window.ResizeObserver || !CSS.supports('backdrop-filter', 'url("#pw-liquid-lente-nav")')) return;
    // Cada superficie necesita su propio mapa: reutilizar el de la barra lo estiraría.
    const selector = '.navegacion-hub, .nav-desplegable-menu, .configuracion-flotante, .pwhub-combobox-popover';
    const instancias = new Map();
    let serie = 0;
    function crear(barra) {
        const esNav = barra.matches('.navegacion-hub');
        const esBoton = barra.matches('.configuracion-flotante');
        const nombre = esNav ? 'pw-liquid-lente-nav' : `pw-liquid-lente-${++serie}`;
        barra.style.setProperty('--pw-lente-filtro', `url("#${nombre}")`);
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('class', 'filtros-visuales-pwhub');
        svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
        svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
        const defs = document.createElementNS(NS, 'defs'); svg.append(defs);
        const filtro = document.createElementNS(NS, 'filter'); defs.append(filtro);
        function atributos(el, valores) {
            for (const [k,v] of Object.entries(valores)) el.setAttribute(k, String(v));
            return el;
        }
        atributos(filtro, {id:nombre, filterUnits:'userSpaceOnUse', primitiveUnits:'userSpaceOnUse', x:0,y:0, 'color-interpolation-filters':'sRGB'});
        function paso(tipo, valores) {
            const el = atributos(document.createElementNS(NS,tipo), valores);
            filtro.append(el); return el;
        }
        const mapa = paso('feImage', {x:0,y:0,preserveAspectRatio:'none',result:'mapa'});
        // Tres muestras del MISMO fondo; dispersión pequeña, no un arco iris decorativo.
        const escalas = esBoton ? [12, 10, 8] : [20, 18, 16];
        ['R','G','B'].forEach((canal,i) => {
            paso('feDisplacementMap',{in:'SourceGraphic',in2:'mapa',scale:escalas[i],xChannelSelector:'R',yChannelSelector:'G',result:'d'+canal});
            const m = Array(20).fill(0); m[i*5+i]=1; m[18]=1;
            paso('feColorMatrix',{in:'d'+canal,type:'matrix',values:m.join(' '),result:'c'+canal});
        });
        paso('feComposite',{in:'cR',in2:'cG',operator:'arithmetic',k2:1,k3:1,result:'rg'});
        paso('feComposite',{in:'rg',in2:'cB',operator:'arithmetic',k2:1,k3:1,result:'rgb'});
        // Recupera la cobertura de la muestra verde en los límites transparentes.
        paso('feComposite',{in:'rgb',in2:'dG',operator:'in',result:'lente'});
        const brillo = paso('feImage',{x:0,y:0,preserveAspectRatio:'none',result:'especular'});
        paso('feBlend',{in:'lente',in2:'especular',mode:'screen',result:'iluminado'});
        paso('feGaussianBlur',{in:'iluminado',stdDeviation: esBoton ? '.85' : '1.25',edgeMode:'duplicate'});
        document.body.append(svg);

        // Distancia firmada de un rectángulo redondeado: negativa dentro.
        function distancia(x,y,w,h,r) {
            const qx = Math.abs(x-w/2)-(w/2-r), qy = Math.abs(y-h/2)-(h/2-r);
            return Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-r;
        }
        const clamp = (x,a,b) => Math.min(b,Math.max(a,x));
        function generar(w,h,r) {
            // Resolución acotada: coordenadas y desplazamientos permanecen en píxeles CSS.
            const factor = Math.min(1,2048/w,320/h,Math.sqrt(250000/(w*h)));
            const cw = Math.max(1,Math.round(w*factor)), ch = Math.max(1,Math.round(h*factor));
            const canvas = document.createElement('canvas'); canvas.width=cw; canvas.height=ch;
            const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('Canvas no disponible');
            const rg = ctx.createImageData(cw,ch), luz = ctx.createImageData(cw,ch);
            const bisel = Math.min(esBoton ? 8 : 16,h/3,w/3), n = 1.45;
            // Perfil circular: ángulo máximo de desviación aire -> vidrio.
            const maxAngulo = Math.PI/2-Math.asin(1/n);
            for(let j=0;j<ch;j++) for(let i=0;i<cw;i++) {
                const x=(i+.5)*w/cw,y=(j+.5)*h/ch, k=(j*cw+i)*4;
                const d=-distancia(x,y,w,h,r);
                rg.data[k]=128; rg.data[k+1]=128; rg.data[k+2]=128; rg.data[k+3]=255;
                if(d<0 || d>=bisel) continue; // centro neutro y sin especular
                // Gradiente de distancia = normal exterior. Se toma la muestra hacia dentro.
                let nx=distancia(x+.5,y,w,h,r)-distancia(x-.5,y,w,h,r);
                let ny=distancia(x,y+.5,w,h,r)-distancia(x,y-.5,w,h,r);
                const len=Math.hypot(nx,ny); if(len<.001) continue; nx/=len;ny/=len;
                const t=clamp(d/bisel,0,1);
                // Snell: n_aire sin(theta) = n_vidrio sin(theta_t).
                // Perfil de bisel convexo; es una aproximación 2D, no un trazado de rayos de Apple.
                const theta=Math.asin(1-t), transmitido=Math.asin(Math.sin(theta)/n);
                const fuerza=.92*(theta-transmitido)/maxAngulo;
                rg.data[k]=Math.round(127.5-127.5*nx*fuerza);
                rg.data[k+1]=Math.round(127.5-127.5*ny*fuerza);
                // Reflexión direccional: luz arriba-izquierda, más intensa cerca del borde.
                const incidencia=Math.max(0,-.65*nx-.76*ny);
                luz.data[k]=255; luz.data[k+1]=255; luz.data[k+2]=255;
                luz.data[k+3]=Math.round(95*incidencia**3*(1-t)**2);
            }
            ctx.putImageData(rg,0,0); const desplazamiento=canvas.toDataURL('image/png');
            ctx.putImageData(luz,0,0); return [desplazamiento,canvas.toDataURL('image/png')];
        }
        let previo='', frame=0, generacion=0;
        function permitido() {return raiz.dataset.estilo==='liquid' && escritorio.matches && !opaco.matches && !contraste.matches;}
        function actualizar() {
            frame=0;
            if (!permitido()) { delete barra.dataset.pwLente; previo=''; generacion++; return; }
            // Barra: ::before usa el padding box. Otras lentes: caja de borde.
            const w=esNav ? barra.clientWidth : barra.offsetWidth, h=esNav ? barra.clientHeight : barra.offsetHeight;
            if(w<4 || h<4) { delete barra.dataset.pwLente; previo=''; generacion++; return; }
            const radio = getComputedStyle(barra).borderTopLeftRadius;
            // Los botones circulares usan 50%; las demás superficies usan píxeles.
            const valor = parseFloat(radio)||0;
            const r=clamp(radio.includes('%') ? valor*Math.min(w,h)/100 : valor,0,Math.min(w,h)/2);
            const clave=`${w}/${h}/${r}`; if(clave===previo) return;
            previo=clave; const id=++generacion; delete barra.dataset.pwLente;
            try {
                const [rg,luz]=generar(w,h,r);
                // Cargar las imágenes antes de habilitar el filtro, con fallback si fallan.
                Promise.all([rg,luz].map(src=>new Promise((resolve,reject)=>{
                    const img=new Image(); img.onload=resolve; img.onerror=reject; img.src=src;
                }))).then(()=>{
                    if(id!==generacion || !permitido()) return;
                    atributos(filtro,{width:w,height:h});
                    atributos(mapa,{width:w,height:h,href:rg}); atributos(brillo,{width:w,height:h,href:luz});
                    barra.dataset.pwLente='lista';
                }).catch(()=>{if(id===generacion){previo='';delete barra.dataset.pwLente;}});
            } catch { previo=''; delete barra.dataset.pwLente; }
        }
        // Una regeneración por cuadro como máximo; no hay bucles de animación o scroll.
        function programar(){if(!frame) frame=requestAnimationFrame(actualizar);}
        const observador = new ResizeObserver(programar);
        observador.observe(barra);
        programar();
        return {programar, destruir(){
            generacion++; observador.disconnect(); if(frame) cancelAnimationFrame(frame);
            svg.remove(); barra.style.removeProperty('--pw-lente-filtro'); delete barra.dataset.pwLente;
        }};
    }
    // Los combobox se crean dinámicamente. No observar cambios de estilo ni scroll.
    function sincronizar() {
        for(const [el, instancia] of instancias) if(!el.isConnected){instancia.destruir(); instancias.delete(el);}
        document.querySelectorAll(selector).forEach(el=>{
            if(!instancias.has(el)) instancias.set(el,crear(el));
        });
    }
    function programarTodas(){instancias.forEach(i=>i.programar());}
    new MutationObserver(registros=>{
        if(registros.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1 && (n.matches(selector)||n.querySelector(selector))))) sincronizar();
    }).observe(document.body,{childList:true,subtree:true});
    new MutationObserver(programarTodas).observe(raiz,{attributes:true,attributeFilter:['data-estilo']});
    [escritorio,opaco,contraste].forEach(m=>m.addEventListener('change',programarTodas));
    sincronizar();
})();
