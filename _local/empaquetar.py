"""Package the integrated local review copy."""
from zipfile import ZIP_DEFLATED, ZipFile

from site_builder import ROOT

TARGET = ROOT / "_local" / "SoftInfoTech-integracion.zip"

if __name__ == "__main__":
    files = [ROOT / name for name in ("index.html", "README.md", "Resultado-integracion.md")]
    for directory in ("catalogo", "demostracion", "media", "_local/capturas"):
        files.extend(path for path in (ROOT / directory).rglob("*") if path.is_file())
    files.extend(path for path in (ROOT / "_local").iterdir()
                 if path.suffix in (".py", ".js", ".json"))
    with ZipFile(TARGET, "w", ZIP_DEFLATED) as archive:
        for path in sorted(files):
            archive.write(path, "SoftInfoTech/" + path.relative_to(ROOT).as_posix())
    with ZipFile(TARGET) as archive:
        bad_entry = archive.testzip()
        if bad_entry:
            raise RuntimeError(f"Entrada ZIP dañada: {bad_entry}")
        print(f"{len(archive.namelist())} archivos · {TARGET}")
