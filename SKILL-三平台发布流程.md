# 三平台发布流程

## 适用范围

适用于 NegentropyLearning 网站的同一版本发布到 GitHub、阿里云 ECS 和 Cloudflare 媒体存储。

## 之前遇到的问题与规避方法

### 把完整包当成增量包

完整包包含整个网站的历史资源，通常超过 1 GB。增量包只包含基线之后变化的文件。

规避方式是先读取线上版本：

```bash
cat /opt/learningwithrachel/current/deployment.json
```

使用其中的 `sourceCommit` 对应的本地 manifest 生成增量包。不要用完整包的文件名去执行增量包命令。

### 增量包基线不匹配

服务器的 `sourceCommit` 相同，也可能因为服务器文件被手动修改、旧发布包来自不同构建环境或本地 manifest 不完整而拒绝增量更新。

出现下面的错误时停止重复执行：

```text
The active release does not match the incremental base
```

先核对线上文件和 manifest。无法确认基线时，生成完整包，或者生成经过验证的强制增量包。强制增量包必须保留服务器现有文件，只覆盖明确列出的 payload 文件。

### 校验文件不在 `/root`

Workbench 上传完成只代表任务完成，文件可能被放到 `/` 或其他目录。执行发布前确认：

```bash
find / -maxdepth 3 -type f \( -name 'SHA256SUMS*' -o -name 'learningwithrachel-*.tar.gz' \) 2>/dev/null
```

将匹配的文件复制到同一个目录，再运行 `sha256sum -c`。校验清单中的文件名必须和压缩包文件名完全一致。

### macOS 压缩包扩展属性警告

下面的警告来自 macOS 压缩包扩展属性，不代表解压失败：

```text
Ignoring unknown extended header keyword 'LIBARCHIVE.xattr.com.apple.provenance'
```

以校验结果、发布脚本最后的 `UPDATE_READY` 和服务健康检查为准。

### 图片显示破损

旧的 `/narrative-writing/*` 路由会把图片重定向到 Cloudflare。新增图片如果没有上传到 Cloudflare，就会出现 404。新增媒体必须选择一种方式：

- 上传到 Cloudflare，并确认代码使用对应媒体 URL
- 在阿里云打包规则中保留文件，并确认路由不会把它重定向出去

每次发布前检查增量包是否真的包含图片：

```bash
tar -tzf dist/aliyun/learningwithrachel-incremental.tar.gz | grep 'final-exam'
```

### 只更新 GitHub 没有更新阿里云

GitHub push 只更新代码仓库。阿里云仍然需要上传发布包并执行 `update-release.sh`。Cloudflare 对象也需要单独同步，除非资源由阿里云本地提供。

## 优化后的发布顺序

### 1. 固定发布版本

```bash
cd "/Users/mac/Downloads/20261219/01-最新网站/github-latest"
git status --short
git rev-parse HEAD
```

处理未提交改动，只保留本次确认过的文件。

### 2. 构建和本地验证

```bash
NITRO_PRESET=node-server bash scripts/sites-env.sh -- node_modules/.bin/vinext build
node scripts/verify-narrative-package.mjs
```

打开本地预览，检查文字、图片、媒体链接和移动端布局。

### 3. 推送 GitHub

```bash
git add <confirmed-files>
git commit -m "Describe the release"
git push origin main
git rev-parse HEAD
git ls-remote origin refs/heads/main
```

本地 SHA 和远程 SHA 一致后再继续部署。

### 4. 同步 Cloudflare 媒体

只上传新增或变更的媒体文件。记录对象路径和公开 URL。检查每个 URL 的状态码和 MIME 类型。不要上传整个 `public` 目录。

### 5. 读取阿里云线上基线

```bash
cat /opt/learningwithrachel/current/deployment.json
```

找到 `sourceCommit` 后，在本地确认对应 manifest 存在：

```bash
test -f "dist/aliyun-manifests/<sourceCommit>.json"
```

### 6. 生成并检查增量包

```bash
node scripts/package-aliyun.mjs \
  --base "dist/aliyun-manifests/<sourceCommit>.json"

ls -lh dist/aliyun/learningwithrachel-incremental.tar.gz
cat dist/aliyun/SHA256SUMS
tar -tzf dist/aliyun/learningwithrachel-incremental.tar.gz | grep -E 'payload/(server|public)/' | head
```

如果图片是本地托管，确认它们出现在 payload 中。

### 7. 上传到阿里云

将压缩包和对应的 `SHA256SUMS` 上传到同一个服务器目录。上传完成后先执行 `find` 确认实际位置，再执行校验。

### 8. 执行发布和验证

```bash
cd /root
sha256sum -c SHA256SUMS
stage=$(mktemp -d /tmp/rachel-release.XXXXXX)
tar -xzf learningwithrachel-incremental.tar.gz -C "$stage"
bash "$stage/learningwithrachel/update-release.sh"
```

只有看到下面两项才算完成：

```text
UPDATE_READY: ...
ROLLBACK_RELEASE: ...
```

### 9. 清理旧文件

先运行仓库中的清理脚本预览当前版本、回滚版本和待删除目录：

```bash
bash /root/cleanup-old-releases.sh
```

确认列表后输入 `CLEAN`。清理后再次检查：

```bash
systemctl is-active learningwithrachel
systemctl is-active nginx
readlink -f /opt/learningwithrachel/current
```

### 10. 三平台最终核对

记录 GitHub commit、阿里云 `deployment.json` 的 `sourceCommit`、Cloudflare 媒体 URL 以及线上页面检查结果。四项记录指向同一份发布版本后，发布流程结束。

## 发布前检查

1. 只在 `01-最新网站/github-latest` 修改源码。
2. 确认本地预览通过，并检查用户要求的页面入口。
3. 运行构建和发布包校验。

```bash
cd "/Users/mac/Downloads/20261219/01-最新网站/github-latest"
NITRO_PRESET=node-server bash scripts/sites-env.sh -- node_modules/.bin/vinext build
node scripts/verify-narrative-package.mjs
```

4. 检查 Git 工作区，确认没有把缓存、密钥、备份目录或无关文件加入发布。

```bash
git status --short
git diff --stat
```

## GitHub

1. 提交本次确认过的源码和需要随网站发布的静态资源。
2. 推送 `main`。
3. 记录提交 SHA。
4. 用远程分支确认 SHA 与本地一致。

```bash
git add <confirmed-files>
git commit -m "Describe the release"
git push origin main
git rev-parse HEAD
git ls-remote origin refs/heads/main
```

## Cloudflare 媒体资源

1. 只上传代码中实际引用且尚未存在于媒体桶的文件。
2. 保留原有对象路径，避免修改旧文章的媒体地址。
3. 上传后用媒体域名检查 HTTP 状态和 MIME 类型。
4. 不上传整个 `public` 目录，也不上传密钥、历史备份或构建缓存。
5. 如果新资源随阿里云包本地提供，就不重复上传到 Cloudflare。只有代码改成 Cloudflare 媒体 URL 时才需要同步对象。

## 阿里云 ECS

### 生成完整包

```bash
node scripts/package-aliyun.mjs
```

### 生成增量包

使用当前线上版本保存的 manifest。

```bash
node scripts/package-aliyun.mjs \
  --base dist/aliyun-manifests/<active-source-commit>.json
```

上传增量包和对应的 `SHA256SUMS` 到 ECS。服务器端执行：

```bash
cd /root
sha256sum -c SHA256SUMS
stage=$(mktemp -d /tmp/rachel-release.XXXXXX)
tar -xzf learningwithrachel-incremental.tar.gz -C "$stage"
bash "$stage/learningwithrachel/update-release.sh"
```

如果出现 `active release does not match the incremental base`，停止继续重试。读取：

```bash
cat /opt/learningwithrachel/current/deployment.json
```

核对线上 `sourceCommit` 和本地 manifest。文件内容存在漂移时，重新生成基线或使用完整包。

### 发布验证

确认输出包含 `UPDATE_READY` 和 `ROLLBACK_RELEASE`，再检查：

```bash
systemctl is-active learningwithrachel
systemctl is-active nginx
curl --noproxy '*' -I http://127.0.0.1:8080/
cat /opt/learningwithrachel/current/deployment.json
```

## 清理 ECS 旧文件

先保留当前版本和一个可回滚版本。执行清理前确认 `current` 指向正确版本。

```bash
base=/opt/learningwithrachel
current=$(readlink -f "$base/current")
previous=$(readlink -f "$base/current.rollback" 2>/dev/null || true)
printf 'current=%s\nprevious=%s\n' "$current" "$previous"
find "$base/releases" -mindepth 1 -maxdepth 1 -type d -print | sort
```

确认列表后，再删除其余旧 release：

```bash
for release in "$base"/releases/*; do
  [ -d "$release" ] || continue
  [ "$release" = "$current" ] && continue
  [ -n "$previous" ] && [ "$release" = "$previous" ] && continue
  rm -rf -- "$release"
done
find /tmp -maxdepth 1 -type d -name 'rachel-release.*' -exec rm -rf -- {} +
```

删除上传到系统根目录的临时包前，确认网站已发布成功：

```bash
rm -f /learningwithrachel-incremental*.tar.gz /SHA256SUMS*
rm -f /root/learningwithrachel-incremental*.tar.gz /root/SHA256SUMS*
```

不要删除 `$base/current`、当前 release、保留的回滚 release、Cloudflare 对象或 Nginx 配置。

## 三个平台最终核对

记录以下四项：

- GitHub `main` 的 commit SHA
- 阿里云 `deployment.json` 的 `sourceCommit`
- Cloudflare 新增对象的 URL 和 HTTP 状态
- 线上页面的版本检查结果

三项平台发布必须指向同一份确认过的源码版本。发现版本不一致时先停止清理，再按回滚流程恢复。
