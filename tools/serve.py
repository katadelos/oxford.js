"""Serve local source edits or the packaged viewer on a trusted LAN."""
from argparse import ArgumentParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import re
from urllib.parse import urlsplit

from paths import ROOT


class ViewerHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


class PreviewHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT / "dist/pages", **kwargs)

    def send_response(self, code, message=None):
        super().send_response(code, message)
        # Only published packets and bundles have content-addressed URLs.
        path = urlsplit(getattr(self, "path", "")).path
        immutable = code in (200, 304) and re.fullmatch(r"/(?:world/)?[0-9a-f]{24}\.bin", path)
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
        server = ThreadingHTTPServer(("127.0.0.1", args.port), ViewerHandler)
    with server:
        server.serve_forever()
