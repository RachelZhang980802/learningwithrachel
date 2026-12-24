import { execFileSync, spawn } from 'node:child_process';
import { readFile, stat, writeFile, rename } from 'node:fs/promises';
import { resolve, basename } from 'node:path';

const root = process.cwd();
const apply = process.argv.includes('--apply');
const resumeMedia = process.argv.includes('--resume-media');
const messageIndex = process.argv.indexOf('--message');
const message = messageIndex >= 0 ? process.argv[messageIndex + 1] : '';
const run = (command, args, options = {}) => execFileSync(command, args, { cwd: root, stdio: 'inherit', ...options });
const runAsync = (command, args) => new Promise((resolveRun, rejectRun) => {
  const child = spawn(command, args, { cwd: root, stdio: 'inherit' });
  child.on('error', rejectRun);
  child.on('exit', (code, signal) => {
    if (code === 0) resolveRun();
    else rejectRun(new Error(`${command} exited with ${code ?? signal}`));
  });
});
const runWithRetry = (command, args, attempts = 5) => {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try { return run(command, args); } catch (error) {
      lastError = error;
      if (attempt === attempts) throw error;
      console.warn(`Retrying ${command} (${attempt}/${attempts - 1}) after failure...`);
    }
  }
  throw lastError;
};
const runWithRetryAsync = async (command, args, attempts = 5) => {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try { return await runAsync(command, args); } catch (error) {
      lastError = error;
      if (attempt === attempts) throw error;
      console.warn(`Retrying ${command} (${attempt}/${attempts - 1}) after failure...`);
    }
  }
  throw lastError;
};
const capture = (command, args) => execFileSync(command, args, { cwd: root, encoding: 'utf8' }).trim();
const required = (name) => process.env[name] || (() => { throw new Error(`Missing ${name}`); })();

const branch = capture('git', ['branch', '--show-current']);
const remote = capture('git', ['remote', 'get-url', 'origin']);
const status = capture('git', ['status', '--short']);
console.log(JSON.stringify({ mode: apply ? 'apply' : 'plan', branch, remote, dirty: Boolean(status) }, null, 2));
if (!apply) {
  if (status) console.log('Uncommitted files:\n' + status);
  process.exit(0);
}
if (status && !message) throw new Error('Working tree has changes. Re-run with --message after reviewing the list.');
if (branch !== 'main') throw new Error(`Refusing to publish branch ${branch}`);

let commit = capture('git', ['rev-parse', 'HEAD']);
if (!resumeMedia) {
  run('npm', ['run', 'typecheck']);
  // The deployment artifact must be the Node-server build used by Aliyun.
  // `npm run build` is a bounded CI helper that requires GNU timeout on macOS.
  run('npm', ['run', 'build:aliyun']);
  run('node', ['scripts/media-manifest.mjs']);
  if (status) {
    run('git', ['add', '-A']);
    run('git', ['commit', '-m', message]);
    commit = capture('git', ['rev-parse', 'HEAD']);
  }
  run('git', ['push', 'origin', branch]);
  const remoteCommit = capture('git', ['ls-remote', 'origin', `refs/heads/${branch}`]).split(/\s+/)[0];
  if (commit !== remoteCommit) throw new Error(`GitHub SHA mismatch. local=${commit} remote=${remoteCommit}`);
}

const bucket = required('CLOUDFLARE_R2_BUCKET');
const mediaBase = required('CLOUDFLARE_MEDIA_BASE_URL').replace(/\/$/, '');
const manifestPath = resolve(root, 'dist/media-manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const publishedManifestPath = resolve(root, 'dist/.published-media-manifest.json');
let previous = {};
try { previous = JSON.parse(await readFile(publishedManifestPath, 'utf8')).files || {}; } catch {}
const persistPublishedMedia = async () => {
  const temporaryPath = `${publishedManifestPath}.tmp`;
  await writeFile(temporaryPath, JSON.stringify({ files: previous }, null, 2) + '\n');
  await rename(temporaryPath, publishedManifestPath);
};
const pendingKeys = Object.keys(manifest.files).filter((key) => previous[key]?.sha256 !== manifest.files[key].sha256);
const concurrency = Math.max(1, Number(process.env.MEDIA_UPLOAD_CONCURRENCY || 6));
let nextKey = 0;
let persistQueue = Promise.resolve();
const persistSafely = () => {
  persistQueue = persistQueue.then(persistPublishedMedia);
  return persistQueue;
};
const uploadWorker = async () => {
  while (true) {
    const key = pendingKeys[nextKey++];
    if (!key) return;
    await runWithRetryAsync('npx', ['wrangler', 'r2', 'object', 'put', `${bucket}/${key}`, `--file=${resolve(root, 'public', key)}`, '--remote']);
    await runWithRetryAsync('curl', [
      '--fail', '--silent', '--show-error', '--head',
      '--connect-timeout', '15', '--max-time', '30',
      '--retry', '5', '--retry-delay', '2', '--retry-all-errors',
      `${mediaBase}/${key}`,
    ]);
    previous[key] = manifest.files[key];
    await persistSafely();
    console.log(`MEDIA_PROGRESS ${Object.keys(previous).length}/${Object.keys(manifest.files).length} ${key}`);
  }
};
await Promise.all(Array.from({ length: Math.min(concurrency, pendingKeys.length || 1) }, uploadWorker));
await persistPublishedMedia();

const baseManifest = process.env.ALIYUN_BASE_MANIFEST;
let archive;
let incrementalArchive;
if (baseManifest) {
  run('node', ['scripts/package-aliyun.mjs', '--base', baseManifest]);
  incrementalArchive = resolve(root, 'dist/aliyun/learningwithrachel-incremental.tar.gz');
  await stat(incrementalArchive);
}
run('node', ['scripts/package-aliyun.mjs']);
archive = resolve(root, 'dist/aliyun/learningwithrachel-aliyun.tar.gz');
await stat(archive);
if (incrementalArchive) {
  const fullHash = capture('shasum', ['-a', '256', archive]).split(/\s+/)[0];
  const deltaHash = capture('shasum', ['-a', '256', incrementalArchive]).split(/\s+/)[0];
  await writeFile(resolve(root, 'dist/aliyun/SHA256SUMS'), `${fullHash}  ${basename(archive)}\n${deltaHash}  ${basename(incrementalArchive)}\n`);
}
const target = required('ALIYUN_SSH_TARGET');
const remoteDir = process.env.ALIYUN_UPLOAD_DIR || '/root/lwr-upload';
const sshKey = process.env.ALIYUN_SSH_KEY;
const sshArgs = sshKey ? ['-i', sshKey] : [];
run('scp', [...sshArgs, archive, `${target}:${remoteDir}/`]);
run('scp', [...sshArgs, resolve(root, 'dist/aliyun/SHA256SUMS'), `${target}:${remoteDir}/`]);
if (incrementalArchive) {
  run('scp', [...sshArgs, incrementalArchive, `${target}:${remoteDir}/`]);
  run('ssh', [...sshArgs, target, `set -Eeuo pipefail; cd ${remoteDir}; sha256sum -c SHA256SUMS; rm -rf /tmp/lwr-incremental /tmp/lwr-full; mkdir -p /tmp/lwr-incremental /tmp/lwr-full; tar -xzf ${basename(incrementalArchive)} -C /tmp/lwr-incremental; tar -xzf ${basename(archive)} -C /tmp/lwr-full; if ! bash /tmp/lwr-incremental/learningwithrachel/update-release.sh; then bash /tmp/lwr-full/learningwithrachel/update-release.sh; fi; rm -f ${basename(archive)} ${basename(incrementalArchive)} SHA256SUMS`]);
} else {
  run('ssh', [...sshArgs, target, `set -Eeuo pipefail; cd ${remoteDir}; sha256sum -c SHA256SUMS; rm -rf /tmp/lwr-release-stage; mkdir -p /tmp/lwr-release-stage; tar -xzf ${basename(archive)} -C /tmp/lwr-release-stage; bash /tmp/lwr-release-stage/learningwithrachel/update-release.sh; rm -f ${basename(archive)} SHA256SUMS`]);
}
console.log(JSON.stringify({ published: true, commit, archive, target }));
