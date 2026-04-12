#!/usr/bin/env python3
"""
Arttha Digital Bank — Dev Server
Threaded HTTP server: handles concurrent requests, no-cache headers,
and CORS enabled so ES modules always reload fresh.
"""
import http.server
import socketserver
import os

PORT = 3000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        self.send_header('Access-Control-Allow-Origin', '*')
        super().end_headers()

    def log_message(self, format, *args):
        # Only log errors, keep console clean during dev
        if args[1] not in ('200', '304'):
            super().log_message(format, *args)


class ThreadedHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    """Handle each request in a separate thread — prevents slow clients from blocking."""
    daemon_threads = True
    allow_reuse_address = True


if __name__ == '__main__':
    with ThreadedHTTPServer(('', PORT), NoCacheHandler) as httpd:
        print(f'Arttha Digital Bank running at http://localhost:{PORT}', flush=True)
        httpd.serve_forever()
