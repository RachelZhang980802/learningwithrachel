import { cp, mkdir, readFile, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const [bundle, previous, destination] = process.argv.slice(2);
if (!bundle || !previous || !destination) {
  throw new Error('Usage: force-incremental-release.mjs BUNDLE PREVIOUS DESTINATION');
}

await rm(destination, { recursive: true, force: true });
await mkdir(destination, { recursive: true });

// Preserve the active release and overlay only files carried by this package.
await cp(previous, destination, { recursive: true, preserveTimestamps: true });
const payload = resolve(bundle, 'payload');
await cp(payload, destination, { recursive: true, preserveTimestamps: true });
await cp(resolve(bundle, 'deployment.json'), join(destination, 'deployment.json'));

// The package is deliberately accepted even when its historical manifest base
// differs. The active release remains intact because files are overlaid above it.
const deployment = JSON.parse(await readFile(resolve(destination, 'deployment.json'), 'utf8'));
if (!deployment.sourceCommit) throw new Error('deployment.json has no sourceCommit');
