"""Translate requested Western Culture passages with the workspace's local model."""
from concurrent.futures import Future, TimeoutError
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from importlib import import_module
import json
from pathlib import Path
from queue import Full, Queue
from threading import Thread
from types import SimpleNamespace

ROOT = Path(__file__).resolve().parents[1]
PORT = 5176
ORIGINS = {f'http://{host}:{port}' for host in ('127.0.0.1', 'localhost') for port in (5173, 5175)}
requests = Queue(maxsize=8)
library = import_module('translate-writing-library')


class Handler(BaseHTTPRequestHandler):
    def finish_request(self, code, value):
        body = json.dumps(value, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        if self.headers.get('Origin') in ORIGINS:
            self.send_header('Access-Control-Allow-Origin', self.headers['Origin'])
            self.send_header('Vary', 'Origin')
        self.end_headers()
        try:
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def do_POST(self):
        if (self.path != '/sentence' or self.headers.get('Origin') not in ORIGINS
                or self.headers.get('Host') != f'127.0.0.1:{PORT}'):
            return self.finish_request(403, {'error': 'Local reader only'})
        try:
            length = int(self.headers.get('Content-Length', 0))
            if not 0 < length <= 8192:
                raise ValueError
            sentence = self.rfile.read(length).decode('utf-8').strip()
            if not sentence or len(sentence) > 2000:
                raise ValueError
        except ValueError:
            return self.finish_request(400, {'error': 'Invalid sentence'})
        reply = Future()
        try:
            requests.put_nowait((sentence, reply))
            answer = reply.result(timeout=40)
            return self.finish_request(200, {'zh': answer})
        except (Full, TimeoutError, RuntimeError):
            return self.finish_request(503, {'error': 'Translation temporarily unavailable'})


def run():
    options = SimpleNamespace(model=ROOT / '.local-preview/models/hy-mt2', fp16=False, batch_size=2)
    model = library.Model(options)
    print('Western Culture translation ready', flush=True)
    while True:
        sentence, reply = requests.get()
        try:
            model.insert([('light-and-darkness', sentence, 0)])
            tokens = []
            while True:
                _, responses = model.generator.next()
                if not responses:
                    continue
                result = responses[0]
                if result.finish_reason != 'stop':
                    tokens.append(result.token)
                if result.finish_reason is not None:
                    break
            answer = library.clean_translation(model.tokenizer.decode(tokens), sentence, 'light-and-darkness')
            if result.finish_reason == 'length' or not answer or answer == sentence:
                raise RuntimeError('Incomplete translation')
            reply.set_result(answer)
        except Exception as error:
            print(f'Translation error: {error}', flush=True)
            reply.set_exception(RuntimeError('Translation failed'))


if __name__ == '__main__':
    server = ThreadingHTTPServer(('127.0.0.1', PORT), Handler)
    Thread(target=run, daemon=True).start()
    server.serve_forever()
