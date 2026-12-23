# 三平台发布流程

## 适用范围

适用于 NegentropyLearning 网站的同一版本发布到 GitHub、阿里云 ECS 和 Cloudflare 媒体存储。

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
