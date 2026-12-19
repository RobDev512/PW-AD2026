"""Índice de texto por página; requiere pypdf. No realiza OCR."""
import json, hashlib
from pathlib import Path
from pypdf import PdfReader
root = Path(__file__).resolve().parents[2]
manifest = json.loads((root / "hub/data/preservacion.json").read_text(encoding="utf-8"))
docs = []
for a in manifest["archivos"]:
    if not a["ruta"].lower().endswith(".pdf"): continue
    d = {"ruta": a["ruta"], "sha256": a["sha256"], "paginas": [], "estado": "ok"}
    try:
        p = root / a["ruta"]
        if not p.resolve().is_relative_to(root) or p.stat().st_size > 32*1024*1024: raise ValueError("Ruta o tamaño no compatible")
        if hashlib.sha256(p.read_bytes()).hexdigest() != a["sha256"]: raise ValueError("Hash distinto del manifiesto")
        reader = PdfReader(p)
        if len(reader.pages) > 500: raise ValueError("Supera 500 páginas")
        for i, page in enumerate(reader.pages, 1):
            t = " ".join((page.extract_text() or "").split())
            if len(t)>50000: d["estado"]="parcial"
            if t: d["paginas"].append({"numero":i,"texto":t[:50000]})
        if not d["paginas"]: d["estado"]="sin texto"
    except Exception as e:
        d["estado"]="error: " + type(e).__name__; d["paginas"]=[]
    docs.append(d)
out=root/"hub/data/indice-pdf.json"
tmp=out.with_suffix(".tmp"); tmp.write_text(json.dumps({"esquema":1,"documentos":docs},ensure_ascii=False),encoding="utf-8"); tmp.replace(out)
print(f"Índice PDF: {len(docs)} documentos, {sum(len(d['paginas']) for d in docs)} páginas con texto.")
