// test/ua.test.mjs —— 出站 UA：一个仓库一条常量，三个出站点共用
//
// 2026-11-04 真机：magpie 给插件宿主的 UA 是 `magpie/<version>`；插件不覆盖就透传，
// 上游网关按 `<产品名>/<版本>` 形态识别第三方客户端 ⇒
//   403 {"error_code":"TM.00000001","error_msg":"网络繁忙，请稍后重试"}
//
// 全部离线：fetch 全是桩，不碰网络。

import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync, readdirSync, statSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { join } from "node:path"

import { UA } from "../src/ua.mjs"
import { fetchBalance } from "../src/inkstone.mjs"
import { DuanYanAuth } from "../index.mjs"

const ROOT = fileURLToPath(new URL("..", import.meta.url)).replace(/\\/g, "/")

test("UA 是合法的完整 Chrome UA（不是被截断的 Mozilla 前缀）", () => {
  assert.match(UA, /^Mozilla\/5\.0 \(Windows NT 10\.0; Win64; x64\) AppleWebKit\/537\.36 \(KHTML, like Gecko\) Chrome\/\d+\.0\.0\.0 Safari\/537\.36$/)
  assert.doesNotMatch(UA, /magpie/i)
})

test("src/ 与入口里只有一条 UA 字面量", () => {
  const files = new Map()
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name)
      if (statSync(full).isDirectory()) walk(full)
      else if (name.endsWith(".mjs")) files.set(full.slice(ROOT.length).replace(/\\/g, "/"), readFileSync(full, "utf8"))
    }
  }
  walk(join(ROOT, "src"))
  files.set("index.mjs", readFileSync(join(ROOT, "index.mjs"), "utf8"))

  const offenders = []
  for (const [file, text] of files) {
    if (file === "src/ua.mjs") continue
    for (const line of text.split("\n")) {
      if (/"Mozilla\/5\.0[^"]*"/.test(line)) offenders.push(`${file}: ${line.trim()}`)
    }
  }
  assert.deepEqual(offenders, [], `这些地方又内联了一条 UA：\n${offenders.join("\n")}`)
})

test("额度 / 资料 / API key 那条（requestJson）带 UA", async () => {
  let seen
  globalThis.fetch = async (url, init) => {
    seen = new Headers(init?.headers)
    return new Response(JSON.stringify({ code: 0, data: { balance: 1 } }), {
      status: 200,
      headers: { "content-type": "application/json" },
    })
  }
  try {
    await fetchBalance("tok-test")
  } finally {
    delete globalThis.fetch
  }
  assert.equal(seen.get("user-agent"), UA)
})

test("loader.fetch 覆盖宿主的 UA（magpie/<version> 不许透传）", async () => {
  const plugin = await DuanYanAuth({}, {})
  const loader = await plugin.auth.loader(async () => ({ type: "api", key: "sk-test" }))
  assert.equal(typeof loader?.fetch, "function")
  let seen
  const real = globalThis.fetch
  globalThis.fetch = async (url, init) => {
    seen = new Headers(init?.headers)
    return new Response("{}", { status: 200, headers: { "content-type": "application/json" } })
  }
  try {
    await loader.fetch(`${loader.baseURL}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", "user-agent": "magpie/0.1.2901" },
      body: "{}",
    })
  } finally {
    globalThis.fetch = real
  }
  assert.equal(seen.get("user-agent"), UA, "宿主的 UA 透传出去了")
})
