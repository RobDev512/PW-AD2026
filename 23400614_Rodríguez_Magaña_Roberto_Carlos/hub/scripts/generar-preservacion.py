"""Genera el manifiesto desde los archivos académicos registrados en Git."""
import hashlib, json, subprocess
from pathlib import Path
from datetime import datetime, timezone

root = Path(__file__).resolve().parents[2]
paths = subprocess.check_output(["git", "ls-files", "-z", "--", "U1", "U2", "U3", "U4", "U5", "Perfil.md", "Comandos_Git.md"], cwd=root).decode("utf-8").split("\0")
entries = []
for name in sorted(set(filter(None, paths))):
    if any(part.lower() in {"complementos", "node_modules", ".git"} for part in Path(name).parts) or Path(name).name.lower() == "5_cinepass.mp4":
        continue
    path = root / name
    if not path.is_file() or path.is_symlink() or not path.resolve().is_relative_to(root):
        raise SystemExit(f"Archivo ausente o no compatible: {name}")
    h = hashlib.sha256()
    size = 0
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            h.update(block)
            size += len(block)
    entries.append({"ruta": name, "bytes": size, "sha256": h.hexdigest()})
if not entries:
    raise SystemExit("No se encontraron evidencias registradas en Git.")
manifest = {"esquema": 1, "algoritmo": "SHA-256", "generado": datetime.now(timezone.utc).isoformat(), "archivos": entries}
output = root / "hub/data/preservacion.json"
output.parent.mkdir(exist_ok=True)
tmp = output.with_suffix(".tmp")
tmp.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
tmp.replace(output)
print(f"Manifiesto generado: {len(entries)} archivos, {sum(e['bytes'] for e in entries)} bytes.")
