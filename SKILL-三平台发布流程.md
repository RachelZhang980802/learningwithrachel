# 三平台发布 Skill

## 目标

把同一份网站版本安全发布到三个位置。

- GitHub 保存源码、提交历史和发布基线
- Cloudflare R2 保存媒体资源
- 阿里云 ECS 运行网站服务和必须本地提供的静态文件

发布完成的判断标准是三个版本号一致，图片和页面都通过线上检查，旧版本仍可回滚。

## 资源归属规则

| 资源 | 唯一归属 | 阿里云包 | Cloudflare |
|---|---|---:|---:|
| 源码、组件、样式、脚本 | GitHub | 构建后需要的文件 | 不上传 |
| 大型媒体、共享图片、音频、视频 | Cloudflare R2 | 不上传 | 上传一次 |
| 必须由阿里云直接服务的页面图片 | 阿里云 | 上传 | 不重复上传 |
| 构建缓存、旧压缩包、备份目录、日志 | 不发布 | 不上传 | 不上传 |

同一个文件只能选择一个媒体归属。代码中的 URL 必须和归属一致。不要让代码引用 Cloudflare URL，却只把文件放进阿里云，也不要让阿里云路由把本地文件重定向到不存在的 Cloudflare 对象。

## 发布前的固定顺序

每次发布严格按照这个顺序执行。

1. 整理源码并提交 GitHub
2. 建立媒体清单并同步 Cloudflare
3. 读取阿里云当前版本
4. 根据当前版本生成唯一增量包
5. 上传包和校验文件到阿里云同一目录
6. 校验、发布、检查图片和服务
7. 清理重复文件和旧 release
8. 记录三个平台的版本号

任何一步失败都停止后续发布。不要重复执行一个已经报错的旧包。

## 1. GitHub

进入唯一源码目录：

```bash
cd "/Users/mac/Downloads/20261219/01-最新网站/github-latest"
git status --short
git diff --stat
```

只提交确认过的源码和必要静态资源。不要提交 `node_modules`、`.output`、缓存、密钥、旧压缩包和临时目录。

```bash
git add <confirmed-files>
git commit -m "Describe the release"
git rev-parse HEAD
```

推送：

```bash
git push origin main
```

确认远程确实收到当前提交：

```bash
git rev-parse HEAD
git ls-remote origin refs/heads/main
```

两个 SHA 必须一致。GitHub Desktop 的登录状态不一定会被终端 Git 复用。终端出现 `could not read Username` 时，用 GitHub Desktop 的 **Push origin**，然后重新执行上面的 SHA 检查。

## 2. Cloudflare R2 媒体

先列出本次新增或变更的媒体。只上传这些文件，不上传整个 `public` 目录。

每个媒体必须记录以下三项：

```text
本地路径
R2 对象路径
代码中使用的公开 URL
```

上传后逐个检查：

```bash
curl -I "https://assets.negentropylearning.com.cn/<object-path>"
```

需要看到正确的状态码和 MIME 类型，例如图片是 `Content-Type: image/png`。

Cloudflare 侧常见错误：

- 代码使用了 `/narrative-writing/...` 本地路径，但文件实际只在 R2
- 代码使用了 `assets.negentropylearning.com.cn`，但对象没有上传
- 对象路径改名，导致旧页面 404
- 把整个网站或历史备份误上传到 R2

解决方法是先决定资源归属，再统一代码 URL、Vercel 路由和阿里云打包规则。

## 3. 构建和本地验证

```bash
cd "/Users/mac/Downloads/20261219/01-最新网站/github-latest"
NITRO_PRESET=node-server bash scripts/sites-env.sh -- node_modules/.bin/vinext build
node scripts/verify-narrative-package.mjs
```

对本次修改的页面逐一检查。图片入口必须实际点击测试，不只检查 HTML 是否存在。

## 4. 读取阿里云线上基线

登录 ECS 后执行：

```bash
cat /opt/learningwithrachel/current/deployment.json
readlink -f /opt/learningwithrachel/current
```

记录 `sourceCommit`。在本地确认对应 manifest 存在：

```bash
test -f "dist/aliyun-manifests/<sourceCommit>.json" \
  && echo "BASELINE_EXISTS" \
  || echo "BASELINE_MISSING"
```

必须使用当前 `sourceCommit` 生成增量包。不要使用上一次本地生成的包。

## 5. 生成唯一增量包

```bash
node scripts/package-aliyun.mjs \
  --base "dist/aliyun-manifests/<sourceCommit>.json"
```

检查包名、大小、校验值和内容：

```bash
ls -lh dist/aliyun/learningwithrachel-incremental.tar.gz
grep -F "learningwithrachel-incremental.tar.gz" dist/aliyun/SHA256SUMS
tar -tzf dist/aliyun/learningwithrachel-incremental.tar.gz | \
  grep -E 'payload/public/.*(png|jpg|jpeg|webp|svg|mp3|mp4)$'
```

发布包必须只包含当前差异和必要运行文件。完整包可能超过 1 GB，不能当作普通增量包上传。

对页面必须本地提供的图片，发布前强制检查：

```bash
tar -tzf dist/aliyun/learningwithrachel-incremental.tar.gz | \
  grep -E 'final-exam|song-03-high-res'
```

## 6. 上传到阿里云

Workbench 上传任务完成不代表文件在 `/root`。上传后先定位：

```bash
find / /root -maxdepth 3 -type f \
  \( -name 'SHA256SUMS' -o -name 'learningwithrachel-incremental.tar.gz' \) \
  2>/dev/null
```

把两个文件放在同一个目录，并清除同名旧包后再运行。文件名必须完全一致，不能把 `SHA256SUMS-force` 和普通包混用。

```bash
cd /root
sha256sum -c SHA256SUMS
```

必须看到：

```text
learningwithrachel-incremental.tar.gz: OK
```

## 7. 发布阿里云

```bash
cd /root
stage=$(mktemp -d /tmp/rachel-release.XXXXXX)
tar -xzf learningwithrachel-incremental.tar.gz -C "$stage"
bash "$stage/learningwithrachel/update-release.sh"
```

成功的唯一标志是同时出现：

```text
UPDATE_READY: /opt/learningwithrachel/releases/...
ROLLBACK_RELEASE: /opt/learningwithrachel/releases/...
```

`nginx.conf syntax is ok` 只代表配置语法正确，不代表发布成功。

`curl: (7) Failed to connect to 127.0.0.1 port 3000` 可能是服务重启中的瞬时探测失败。最终仍以 `UPDATE_READY` 和后续健康检查为准。

## 8. 图片和权限验证

先确认当前 release 的文件存在：

```bash
for f in \
final-exam-01.png \
final-exam-character.png \
final-exam-setting.png \
final-exam-point-of-view.png \
final-exam-picture-sequence.png \
song-03-high-res.png
do
  test -f "/opt/learningwithrachel/current/public/narrative-writing/$f" \
    && echo "FOUND $f" \
    || echo "MISSING $f"
done
```

检查权限。Nginx 读取图片至少需要目录可进入、文件可读：

```bash
namei -l /opt/learningwithrachel/current/public/narrative-writing/final-exam-character.png
ls -l /opt/learningwithrachel/current/public/narrative-writing/final-exam-character.png
```

macOS 压缩包可能带入 `501 staff` 和 `600` 权限。发布后统一规范化：

```bash
chown -R root:root /opt/learningwithrachel/current
chmod -R u=rwX,go=rX /opt/learningwithrachel/current
nginx -t
systemctl reload nginx
```

检查本机静态服务：

```bash
curl -I http://127.0.0.1:8080/narrative-writing/final-exam-character.png
curl -I http://127.0.0.1:8080/narrative-writing/song-03-high-res.png
```

图片必须返回 `200 OK` 和正确的 `Content-Type`。`403` 通常是权限问题，`404` 通常是包内容或路径问题，浏览器显示 alt 文字通常表示图片请求失败。

## 9. 清理阿里云重复文件

清理前保留两项：

- `/opt/learningwithrachel/current` 指向的当前 release
- `ROLLBACK_RELEASE` 指向的上一版本

先预览，不要直接删除：

```bash
bash /root/cleanup-old-releases.sh
```

确认列表无误后才输入：

```text
CLEAN
```

清理范围只包括旧 release、临时解压目录和已完成上传的旧包。不要删除当前 release、回滚 release、运行日志、Nginx 配置和 Cloudflare 对象。

## 10. 三平台最终记录

发布结束必须保存以下记录：

```text
GitHub commit: <sha>
Aliyun sourceCommit: <sha>
Aliyun current release: <path>
Cloudflare objects: <paths and URLs>
Image checks: 200 OK
```

GitHub SHA 和阿里云 `sourceCommit` 应该一致。Cloudflare URL 必须逐个可访问。页面和图片都通过检查后，才可以宣布发布完成。

## 之前踩过的坑

### 增量基线不匹配

错误：`The active release does not match the incremental base`。

原因是包基于旧版本生成，或者线上文件被手动修改。这个错误是保护机制，重复运行同一个包没有意义。重新读取线上 `sourceCommit`，使用对应 manifest 生成新包。

### 上传到了错误目录

包曾经被传到 `/`，命令却在 `/root` 执行。始终用 `find` 定位并把两个文件放在同一目录。

### 上传了旧包

同名文件容易让 Workbench 保留旧内容。上传前删除旧包，上传后检查 SHA256，再执行发布。

### 1.93 GB 完整包

完整包包含历史资源和全部构建产物。正常改动应生成增量包。只有没有可靠基线时才使用完整包。

### 图片被路由到 Cloudflare

页面使用本地 URL，但旧重定向规则将其发送到 R2，或者 R2 没有对应对象。每张新增图片都要在包清单、路由和线上 URL 三处核对。

### 图片文件存在但返回 403

压缩包保留了 macOS 的 `0600` 权限。发布脚本必须在切换 release 前执行 `chown` 和 `chmod`。

### 只看到 Nginx 成功

`nginx -t` 只是配置检查。必须继续看到 `UPDATE_READY`，并完成图片 `200 OK` 检查。

### GitHub Desktop 和终端登录不一致

Desktop 已登录不代表终端 Git 有凭据。终端推送失败时用 Desktop 的 **Push origin**，然后用 `git ls-remote` 验证远程 SHA。

### macOS tar 扩展属性警告

```text
Ignoring unknown extended header keyword LIBARCHIVE.xattr.com.apple.provenance
```

这是压缩包扩展属性提示。只要 SHA256 校验通过、发布脚本完成，就可以忽略。
