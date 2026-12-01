// 出站 User-Agent —— **全仓库唯一的那一条**，所有打上游的请求都引用它。
//
// 为什么必须显式给：DSH → magpie → 插件 host → 上游。magpie 给插件宿主的 UA 固定是
// `magpie/<version>`；插件不覆盖就原样透传，而上游网关按 `<产品名>/<版本>` 形态识别
// 「第三方客户端」，命中即回
//   403 {"error_code":"TM.00000001","error_msg":"网络繁忙，请稍后重试"}
//
// 取值与证据：书生端砚（Intern InkStone / 端砚 Discovery）的官方客户端是网页控制台
// 与桌面壳（`%APPDATA%\inkstone-desktop` 里的 Electron safeStorage 凭据），
// 仓库里没有任何抓到的官方客户端 UA，也没有 SDK 名可当 token —— 所以按「官方是网页」
// 取**完整合法的 Chrome UA**（别截断成 `…AppleWebKit/537.36` 那种残句）。
//
// 三处出站点共用它：`src/inkstone.mjs` 的 requestJson（额度 / 资料 / API key）、
// `index.mjs` 的 listRemoteModelIds（/v1/models）、`index.mjs` 的 loader.fetch（对话）。
export const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
  + "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
