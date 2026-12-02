import http.client
import importlib.util
import pathlib
import socket
import ssl
import subprocess
import tempfile
import time
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
OPENSSL = pathlib.Path('C:/Program Files/Git/usr/bin/openssl.exe')

class PrivateServerTest(unittest.TestCase):
    def test_https_and_allowlist(self):
        if not OPENSSL.exists():
            self.skipTest('Git for Windows OpenSSL unavailable')
        with tempfile.TemporaryDirectory() as directory:
            cert, key = pathlib.Path(directory)/'cert.pem', pathlib.Path(directory)/'key.pem'
            subprocess.run([str(OPENSSL), 'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', str(key), '-out', str(cert), '-days', '1', '-subj', '/CN=localhost', '-addext', 'subjectAltName=IP:127.0.0.1'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            with socket.socket() as sock:
                sock.bind(('127.0.0.1', 0))
                port = sock.getsockname()[1]
            process = subprocess.Popen(['python', str(ROOT/'scripts/https_server.py'), '--bind', '127.0.0.1', '--port', str(port), '--cert', str(cert), '--key', str(key)], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
            try:
                line = process.stdout.readline()
                self.assertIn('Private test server', line)
                context = ssl.create_default_context(cafile=str(cert))
                for path, status in [('/', 200), ('/app.js', 200), ('/perception.js', 200), ('/recording.js', 200), ('/sound-lab.js', 200), ('/marker-worker.js', 200), ('/detector-worker.js', 200), ('/face-worker.js', 200), ('/face-controller.js', 200), ('/models/blaze_face_short_range.tflite', 200), ('/vendor/mediapipe/vision_bundle.mjs', 200), ('/vendor/mediapipe/wasm/vision_wasm_module_internal.js', 200), ('/vendor/mediapipe/wasm/vision_wasm_module_internal.wasm', 200), ('/models/efficientdet_lite0_float16.tflite', 200), ('/vendor/jsqr/jsQR.js', 200), ('/marker-demo.png', 200), ('/README.md', 404), ('/baseline.zip', 404), ('/cert.pem', 404)]:
                    connection = http.client.HTTPSConnection('127.0.0.1', port, context=context, timeout=5)
                    connection.request('GET', path)
                    response = connection.getresponse()
                    self.assertEqual(response.status, status, path)
                    response.read()
                    connection.close()
            finally:
                process.terminate()
                process.communicate(timeout=5)
    def test_dev_server_module_and_wasm_types(self):
        spec = importlib.util.spec_from_file_location('dev_server', ROOT/'scripts/dev_server.py')
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        self.assertEqual(module.Handler.extensions_map['.mjs'], 'text/javascript')
        self.assertEqual(module.Handler.extensions_map['.wasm'], 'application/wasm')
    def test_public_bind_rejected(self):
        result = subprocess.run(['python', str(ROOT/'scripts/https_server.py'), '--bind', '0.0.0.0', '--cert', 'unused', '--key', 'unused'], capture_output=True, text=True)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('private IPv4', result.stderr)

if __name__ == '__main__':
    unittest.main()
