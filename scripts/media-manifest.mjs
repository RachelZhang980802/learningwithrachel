import { createHash } from 'node:crypto';
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';

const root = process.cwd();
const source = resolve(root, process.argv[2] || 'public');
const output = resolve(root, process.argv[3] || 'dist/media-manifest.json');
const extensions = new Set(['.avif', '.gif', '.jpeg', '.jpg', '.m4a', '.mp3', '.mp4', '.ogg', '.png', '.svg', '.wav', '.webm', '.webp']);
const files = {};

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await walk(path);
    else if (extensions.has(entry.name.slice(entry.name.lastIndexOf('.')).toLowerCase())) {
      const bytes = await readFile(path);
      const key = relative(source, path).replaceAll('\\', '/');
      files[key] = { bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') };
    }
  }
}

await walk(source);
const manifest = { format: 1, generatedAt: new Date().toISOString(), files };
await writeFile(output, JSON.stringify(manifest, null, 2) + '\n');
console.log(JSON.stringify({ output, count: Object.keys(files).length }));
