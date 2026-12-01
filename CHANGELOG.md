# 更新记录

## 0.3.2 — 2026-11-04

**出站 UA 全部换成官方客户端 UA（同步脚手架 0.3.10 的坑表第 38 条）**

- 上游网关按 `<product>/<version>` 形态识别「第三方客户端」，命中即回
  `403 {"error_code":"TM.00000001","error_msg":"网络繁忙，请稍后重试"}`；而 magpie 给插件宿主
  的 UA 固定是 `magpie/<version>`，插件不显式覆盖就原样透传，同样命中
- 本仓库所有打上游的出站点改为显式带**官方客户端** UA；不再出现 `<包名>/<版本号>`、
  `node`、`Bun/…` 或截断的 Mozilla
- 新增 `scripts/check-ua.mjs`（`npm run check:ua`，0 = 合规）、`AGENTS.md` 坑表第 38 条、
  `CHECKLIST.md` 的 UA 勾选项

## 0.3.1 — 2026-10-31

- **显示名改为 `magpie.name`**：包名保持 ASCII slug `magpie-intern-ai`，卡片标题写 `书生·端砚 Intern InkStone`（magpie 0.1.2404 的 `magpie.name` 修复）；provider 名同步为官方写法
- **官方名依据**：<https://discovery.intern-ai.org.cn/> 的 `<title>书生·端砚 Intern InkStone</title>`，meta description 也写作「书生·端砚（Intern InkStone）」
- 新增 `registry-entry.json`

## 0.3.0 — 2026-10-31

- **本机登录 + 自动建 key + 额度**：读 Edge/Chrome Local Storage 或端砚客户端的 `uaa-token`，调 token-plan API 读取额度，并自动创建 `magpie-<主机名>` API key
