"""Serve only application assets over HTTPS on an explicitly selected private address."""
import argparse
import http.server
import ipaddress
import pathlib
import ssl
from urllib.parse import urlsplit

ROOT = pathlib.Path(__file__).resolve().parent.parent
ASSETS = {'/': ('index.html', 'text/html; charset=utf-8'), '/index.html': ('index.html', 'text/html; charset=utf-8'), '/app.js': ('app.js', 'text/javascript; charset=utf-8'), '/core.js': ('core.js', 'text/javascript; charset=utf-8'), '/recording.js': ('recording.js', 'text/javascript; charset=utf-8'), '/sound-lab.js': ('sound-lab.js', 'text/javascript; charset=utf-8'), '/perception.js': ('perception.js', 'text/javascript; charset=utf-8'), '/style.css': ('style.css', 'text/css; charset=utf-8'), '/marker-worker.js': ('marker-worker.js', 'text/javascript; charset=utf-8'), '/detector-worker.js': ('detector-worker.js', 'text/javascript; charset=utf-8'), '/face-worker.js': ('face-worker.js', 'text/javascript; charset=utf-8'), '/face-controller.js': ('face-controller.js', 'text/javascript; charset=utf-8'), '/models/blaze_face_short_range.tflite': ('models/blaze_face_short_range.tflite', 'application/octet-stream'), '/vendor/mediapipe/vision_bundle.mjs': ('vendor/mediapipe/vision_bundle.mjs', 'text/javascript; charset=utf-8'), '/vendor/mediapipe/wasm/vision_wasm_module_internal.js': ('vendor/mediapipe/wasm/vision_wasm_module_internal.js', 'text/javascript; charset=utf-8'), '/vendor/mediapipe/wasm/vision_wasm_module_internal.wasm': ('vendor/mediapipe/wasm/vision_wasm_module_internal.wasm', 'application/wasm'), '/models/efficientdet_lite0_float16.tflite': ('models/efficientdet_lite0_float16.tflite', 'application/octet-stream'), '/vendor/jsqr/jsQR.js': ('vendor/jsqr/jsQR.js', 'text/javascript; charset=utf-8'), '/marker-demo.png': ('marker-demo.png', 'image/png')}

class Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        entry = ASSETS.get(urlsplit(self.path).path)
        if not entry:
            self.send_error(404)
            return
        data = (ROOT / entry[0]).read_bytes()
        self.send_response(200)
        self.send_header('Content-Type', entry[1])
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.end_headers()
        self.wfile.write(data)

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--bind', required=True, help='Specific private IPv4 address or 127.0.0.1')
    parser.add_argument('--port', type=int, default=8443)
    parser.add_argument('--cert', required=True, help='Certificate chain PEM file')
    parser.add_argument('--key', required=True, help='Private key PEM file')
    args = parser.parse_args()
    try:
        address = ipaddress.ip_address(args.bind)
    except ValueError:
        parser.error('bind must be a numeric IPv4 address')
    if address.version != 4 or not (address.is_loopback or address in ipaddress.ip_network('10.0.0.0/8') or address in ipaddress.ip_network('172.16.0.0/12') or address in ipaddress.ip_network('192.168.0.0/16')):
        parser.error('bind must be loopback or an RFC1918 private IPv4 address')
    context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    context.load_cert_chain(args.cert, args.key)
    server = http.server.ThreadingHTTPServer((args.bind, args.port), Handler)
    server.socket = context.wrap_socket(server.socket, server_side=True)
    print(f'Private test server: https://{args.bind}:{args.port}/ (Ctrl+C to stop)', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
