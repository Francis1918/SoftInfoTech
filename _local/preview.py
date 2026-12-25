"""Serve the static site at its project path, optionally with local fixtures."""
import argparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path, PurePosixPath
from tempfile import TemporaryDirectory
from urllib.parse import unquote, urlsplit

from site_builder import ROOT, generate

PREFIX = "/SoftInfoTech/"
FIXTURES = {
    "pruebas": ("B", None),
    "pruebas-revision": ("A", None),
    "pruebas-bloqueo": ("B", "retail-bloqueada"),
    "pruebas-privacidad": ("A", "privacidad-pendiente"),
}


def handler(fixtures):
    class Preview(SimpleHTTPRequestHandler):
        def translate_path(self, path):
            decoded = unquote(urlsplit(path).path)
            if not decoded.startswith(PREFIX):
                return str(ROOT / "_local" / "__404__")
            parts = PurePosixPath(decoded[len(PREFIX):]).parts
            if any(part.startswith(".") or "\\" in part or ":" in part for part in parts):
                return str(ROOT / "_local" / "__404__")
            if parts and parts[0] in fixtures:
                folder = fixtures[parts[0]]
                parts = parts[1:]
            else:
                folder = ROOT
            if parts and parts[0] == "media":
                folder = ROOT
            elif parts and parts[0] not in ("index.html", "catalogo", "demostracion"):
                return str(ROOT / "_local" / "__404__")
            return str(folder.joinpath(*parts))

        def list_directory(self, path):
            self.send_error(404)

        def end_headers(self):
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Robots-Tag", "noindex, nofollow")
            super().end_headers()

        def log_message(self, _format, *_args):
            pass

    return Preview


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8766)
    parser.add_argument("--fixtures", action="store_true")
    args = parser.parse_args()
    with TemporaryDirectory(prefix="softinfotech-preview-") as temporary:
        fixtures = {}
        if args.fixtures:
            for name, (mode, case) in FIXTURES.items():
                folder = Path(temporary) / name
                generate(folder, mode, case)
                fixtures[name] = folder
        page = "pruebas-revision/catalogo/index.html" if args.fixtures else "index.html"
        print(f"http://127.0.0.1:{args.port}{PREFIX}{page}", flush=True)
        with ThreadingHTTPServer(("127.0.0.1", args.port), handler(fixtures)) as server:
            server.serve_forever()
