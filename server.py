#!/usr/bin/env python3
"""
KAF Portal Dev Server — serves static files with no-cache headers
so ES module changes are always picked up immediately.
"""
import http.server
import os

PORT = 8765
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        # Disable all caching so JS modules are always fresh
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        # Allow ES modules to be imported cross-origin in dev
        self.send_header('Access-Control-Allow-Origin', '*')
        super().end_headers()

    def log_message(self, format, *args):
        # Quieter logging — only show non-200 responses
        if args[1] != '200':
            super().log_message(format, *args)

if __name__ == '__main__':
    with http.server.HTTPServer(('', PORT), NoCacheHandler) as httpd:
        print(f'KAF Portal running at http://localhost:{PORT}')
        httpd.serve_forever()
