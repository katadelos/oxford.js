"""Serve the local viewer without mixing source modules from different edits."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from sys import argv

from paths import ROOT


class ViewerHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", int(argv[1])), ViewerHandler) as server:
        server.serve_forever()
