#!/usr/bin/env bash
set -Eeuo pipefail

base=/opt/learningwithrachel
current=$(readlink -f "$base/current")
previous=$(readlink -f "$base/current.rollback" 2>/dev/null || true)

printf 'Current release: %s\n' "$current"
printf 'Rollback release: %s\n' "${previous:-none}"
printf '\nReleases that would be removed:\n'
for release in "$base"/releases/*; do
  [ -d "$release" ] || continue
  [ "$release" = "$current" ] && continue
  [ -n "$previous" ] && [ "$release" = "$previous" ] && continue
  printf '%s\n' "$release"
done

read -r -p 'Type CLEAN to remove these releases and temporary upload files: ' confirmation
[ "$confirmation" = CLEAN ] || { echo 'Cleanup cancelled.'; exit 0; }

for release in "$base"/releases/*; do
  [ -d "$release" ] || continue
  [ "$release" = "$current" ] && continue
  [ -n "$previous" ] && [ "$release" = "$previous" ] && continue
  rm -rf -- "$release"
done
find /tmp -maxdepth 1 -type d -name 'rachel-release.*' -exec rm -rf -- {} +
rm -f /learningwithrachel-incremental*.tar.gz /SHA256SUMS*
rm -f /root/learningwithrachel-incremental*.tar.gz /root/SHA256SUMS*
echo 'Cleanup complete.'
