import { existsSync, readdirSync, openSync, closeSync } from 'node:fs';
import { spawn } from 'node:child_process';
import path from 'node:path';

// Only the local preview needs a worker while imported books are being prepared.
// Published books contain their translations in book.json and have no runtime dependency.
export async function startBookTranslations(root, previewPort) {
  if (![5173, 5175].includes(previewPort)) return;
  const work = path.join(root, '.local-preview/writing-library');
  const python = path.join(root, '.local-preview/translation-tools/bin/python');
  const model = path.join(root, '.local-preview/models/hy-mt2');
  if (!existsSync(work) || !existsSync(python) || !existsSync(path.join(model, 'model.safetensors'))) return;
  const priority = ['plot-twists', 'strong-verb-thesaurus', 'just-enough-grammar', 'writing-great-fiction', 'great-american-short-stories', 'descriptosaurus-grammar', 'dialogue-thesaurus'];
  const available = new Set(readdirSync(work).filter(name => name.endsWith('-source.json')).map(name => name.replace(/-source\.json$/, '')));
  const books = priority.filter(id => available.has(id));
  if (!books.some(id => !existsSync(path.join(root, 'public/narrative-course/books/library', id, 'book.json')))) return;
  try {
    const response = await fetch('http://127.0.0.1:5174/health', {
      headers: { Origin: `http://127.0.0.1:${previewPort}` }, signal: AbortSignal.timeout(1500),
    });
    if (response.ok && (await response.json()).service === 'writing-library') return;
  } catch { /* Start the preview's worker when no existing worker is running. */ }
  const log = openSync(path.join(root, '.local-preview/new-books-translation.log'), 'a');
  const args = [path.join(root, 'scripts/translate-writing-library.py'), '--book', books[0],
    ...books.slice(1).flatMap(id => ['--then', id]), '--root', root, '--model', model,
    '--engine', 'hy-mt2', '--batch-size', '16', '--serve'];
  const worker = spawn(python, args, {cwd: root, stdio: ['ignore', log, log]});
  closeSync(log);
  worker.on('error', error => console.error('本地书籍翻译服务：' + error.message));
  console.log('本地书籍翻译已启动，点击的句子会优先处理。');
  return worker;
}
