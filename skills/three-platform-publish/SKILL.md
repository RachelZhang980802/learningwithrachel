---
name: three-platform-publish
description: Publish Learning with Rachel across GitHub, Cloudflare R2, and Alibaba Cloud ECS with media verification, immutable releases, health checks, and rollback handling.
---

# Three-Platform Website Publishing

Use this workflow for every production update of Learning with Rachel.

## Ownership

- GitHub is the source of truth for application code, page content, styles, routes, configuration, deployment scripts, and small source assets.
- Cloudflare R2 and its public CDN URL are the source of truth for images, audio, video, and other large media.
- Alibaba Cloud ECS runs one immutable release and one rollback release. It is not an archive for source trees or upload packages.

## Required release record

Every successful release must record the Git commit, the Aliyun release directory, the Cloudflare media manifest, the media fingerprint, and the previous rollback release in `deployment.json`.

## Preconditions

1. Run from the repository root.
2. Confirm the intended branch and remote.
3. Check `git status --short`. Uncommitted changes must be reviewed and included in a commit before packaging.
4. Run `npm run typecheck`, `npm run build`, and the relevant test suite.
5. Generate a media manifest and compare hashes with the last published manifest.
6. Upload changed media to Cloudflare and verify every uploaded URL returns HTTP 200.
7. Build the Aliyun package only after the media check passes.

## GitHub step

The publish script may create a commit only when the user has supplied a commit message. It must show the changed-file list before committing. It must push the exact commit that was used to build the release and verify that `origin/main` resolves to the same SHA.

## Cloudflare media step

Only files with media extensions are eligible. Upload by content hash and skip an object when the same hash already exists in the local manifest. Use the stable CDN URL in application code. Do not copy large media into the Aliyun release unless a page explicitly requires a self-contained local asset and the exception is documented.

## Aliyun step

1. Prefer an incremental package when its `baseCommit` matches the active release.
2. If the active release does not match the incremental base, discard that attempt and deploy a newly generated full package automatically.
3. Stage a new timestamped release directory.
4. Normalize ownership and permissions before switching `current`.
5. Test Nginx and the application health endpoint.
6. Verify representative HTML routes and representative media URLs.
7. Switch `current` atomically.
8. Keep the new release and the immediately previous release only.
9. Remove duplicate archives and temporary upload directories after verification.

## Post-release checks

Check the production homepage, search navigation, one reading route, one writing route, one culture route, one image, one audio or video asset when present, and the release metadata endpoint. A 200 response for an image is insufficient when the browser still references a different URL. Verify the exact URL emitted by the built HTML.

## Failure handling

- A failed media upload stops the release before Aliyun deployment.
- A failed Git push stops the release before packaging.
- A base mismatch triggers full-package fallback.
- A failed health check restores the previous `current` link.
- Cleanup runs only after the new release passes all checks.

## Commands

Plan the release:

```bash
node scripts/publish-three-platforms.mjs
```

Apply the release after reviewing the plan:

```bash
node scripts/publish-three-platforms.mjs --apply --message "Update website content"
```

Required environment variables for apply mode are `CLOUDFLARE_R2_BUCKET`, `CLOUDFLARE_MEDIA_BASE_URL`, and `ALIYUN_SSH_TARGET`. Wrangler must already be authenticated. The script never embeds credentials in the repository.
