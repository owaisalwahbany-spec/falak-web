"""Serve Falak on the loopback interface for a local course presentation."""
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser

os.chdir(Path(__file__).resolve().parent)
with ThreadingHTTPServer(("127.0.0.1", 8080), SimpleHTTPRequestHandler) as server:
    print("Falak: http://127.0.0.1:8080/   |   Ctrl+C to stop")
    webbrowser.open("http://127.0.0.1:8080/")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
