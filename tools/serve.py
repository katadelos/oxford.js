"""Serve the packaged viewer locally or on a trusted LAN."""
from argparse import ArgumentParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import re
from urllib.parse import parse_qs, urlsplit

from paths import ROOT


class PreviewHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT / "dist/pages", **kwargs)

    def translate_path(self, path):
        published = super().translate_path(path)
        # Only the loopback workshop reads uncompiled modules. Keep the
        # LAN server confined to the published viewer and its assets.
        if self.server.server_address[0] == "127.0.0.1":
            url = urlsplit(path)
            if url.path == "/landscape.wasm":
                return str(ROOT / ".cache/oxford/cargo-target/wasm32-unknown-unknown/release/oxford_bridge.wasm")
            if url.path in ("/", "/index.html") and parse_qs(url.query).get("lint") == ["pavements"]:
                return str(ROOT / "index.html")
            if re.fullmatch(r"/(?:tools/[\w-]+\.js|(?:src|lib)/[\w./-]+)", url.path):
                source = (ROOT / url.path[1:]).resolve()
                if source.is_relative_to(ROOT / url.path.split("/")[1]) and source.is_file():
                    return str(source)
        return published

    def send_response(self, code, message=None):
        super().send_response(code, message)
        # Only published packets and bundles have content-addressed URLs.
        path = urlsplit(getattr(self, "path", "")).path
        immutable = code in (200, 304) and re.fullmatch(r"/(?:objects/)?[0-9a-f]{24}\.bin", path)
        self.send_header("Cache-Control", "private, max-age=31536000, immutable" if immutable else "no-cache")


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("port", type=int)
    parser.add_argument("--lan", metavar="IP")
    args = parser.parse_args()
    if args.lan:
        from http.server import ThreadingHTTPSServer
        cert = ROOT / ".cache/oxford/https/lan"
        server = ThreadingHTTPSServer((args.lan, args.port), PreviewHandler,
                                     certfile=cert.with_suffix(".crt"), keyfile=cert.with_suffix(".key"))
    else:
        server = ThreadingHTTPServer(("127.0.0.1", args.port), PreviewHandler)
    with server:
        server.serve_forever()
