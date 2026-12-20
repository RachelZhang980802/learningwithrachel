# 精读原文与回归检查

- 在项目根目录执行 `npm run verify:reading`。固定基准保存在 `tests/fixtures/reading-original.json`。校验器独立读取页面段落、课程句子及句法文本，逐句比对 SHA-256、句序、段落起止位置和音频。构建前后都会运行。构建及测试均不会重写基准。遇到原文不一致，先定位文章和句号，不要重新生成基准覆盖差异。
- 教学数据的指纹单独保存在 `reading-teaching.json`。获准调整教学内容后，只复核对应句的改写、改写思路、仿写、翻译、说明和讲义条目，并单独审核这些指纹的变化。练习合并规则另有独立检查。
- `npm run test:all` 运行全部 Node 测试。HTML 测试默认使用已构建的 Worker。无 Worker 时需启动本地 5175，也可以设置 `READING_PREVIEW=5175` 强制验证本地响应。运行 `npm run typecheck` 检查网页和 Worker 类型。
- `reading-workbook.json` 来自两组归档词表、词典索引及两组讲义核对表。`reading-media.json` 使用归档哈希与现行媒体键的交集。第 01 篇词音频 28、29、32 只有归档副本。设置 `READING_ARCHIVE` 为含 audio 目录的历史副本根目录后会逐字节校验这三项，否则只查键名和历史指纹并明确输出提示。
- 用 `npm run build:local` 构建并在 5175 重启本地预览。使用可从 Node 加载的 Playwright 和本机 Chrome 执行 `npm run test:browser`。可通过 NODE_PATH 指向已有的 Playwright 所在 node_modules。浏览器仅允许本机 5175 请求，覆盖逐句高亮、弹窗、句法结构、翻译、改写、仿写答案展开和收起，以及两处词族辨析。此步骤不验证远端媒体。
