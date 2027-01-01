# dsh-step-meter

给 DeepSeek Harness 输入框下方统计条加一个常驻药丸：**`步数 N / 1500`**。

- `N` = 本会话已结束的模型步数（每次模型请求算一步，完成 / 失败 / 取消都算）。
- 到 **80%（1200）变黄**、到 **100%（1500）变红**，看到快满就换会话。
- 数据来自 DSH 原生 `sessionStats` 投影，随整个会话累计，**刷新页面、压缩上下文都不会清零**。
- 纯客户端插件：不调模型、不联网、不写文件。

## 长什么样

```
（输入框下方统计条）
活动 893 tok/s   缓存命中 97%   步数 812 / 1500   上下文 23%
```

药丸顺序：官方「活动」「用量」→ **步数** → 「上下文」。颜色：< 1200 跟随主题灰（opacity .78）；≥ 1200 `#fbbf24`（黄）；≥ 1500 `#f87171`（红）。

## 原理

- 注册 `conversation.composer.dock` slot（id `step-meter`，order 2），与官方活动 / 用量药丸同一行。
- 组件里读 `useProjection('sessionStats')` 的 `.steps`——即 `step/end` 事件数（定义见 `@deepseek-ai/dsh-session-stats` 的 `types.ts`：completed / failed / cancelled 都计入）。
- 正在执行的那一步要等结束后才 +1，所以最多比后台账本慢 1。

## 文件

| 文件 | 作用 |
|---|---|
| `package.json` | 插件 manifest：`dsh.client.platform = "web"`、`immediately`、`inject: ["@deepseek-ai/dsh-client-ui-chat"]` |
| `index.js` | host 侧空 `apply()`（no-op） |
| `client.js` | 全部逻辑：`window.__ModuleLoader__.load` → `StepPill` |

## 安装（手动，Windows）

把本仓库放到一个稳定目录（示例 `D:\plugins\dsh-step-meter`）：

```powershell
$profileDir = Join-Path $env:USERPROFILE '.dsh\profiles\desktop'
$src = 'D:\plugins\dsh-step-meter'
New-Item -ItemType Directory -Force (Join-Path $profileDir 'node_modules\@local') | Out-Null
New-Item -ItemType Junction -Path (Join-Path $profileDir 'node_modules\@local\dsh-step-meter') -Target $src
```

在 profile 的 `cordis.patch.yml` 末尾追加：

```yaml
# === dsh-step-meter BEGIN ===
- insert:
    - id: step-meter
      name: '@local/dsh-step-meter'
# === dsh-step-meter END ===
```

保存后 DSH 的 HMR 会重组配置并热加载；界面没出现就按 **Ctrl+R** 刷新页面。

## 卸载

删掉 `cordis.patch.yml` 里上面那段 BEGIN/END（HMR 即撤下药丸），再删 junction：

```powershell
(Get-Item (Join-Path $profileDir 'node_modules\@local\dsh-step-meter')).Delete()
```

Junction 只删链接，不动源码目录。

## 改阈值

`client.js` 顶部：

```js
const LIMIT = 1500;
const WARN_RATIO = 0.8;
```

保存后刷新页面。

## 兼容性

- 实测：**DSH Desktop 0.2.2-rc.3**（Windows，Web UI）。Boot graph 能解析到模块、slot 注册成功、数字随步数变化。
- 依赖 DSH 客户端的 `conversation.composer.dock` slot 与 `sessionStats` 投影（0.2.2-rc.3 的 `@deepseek-ai/dsh-client-ui-chat` / `@deepseek-ai/dsh-session-stats` 已验证存在）。旧版本未测。

## 已知限制

- 步数 = 已结束的步；执行中的那一步结束后才 +1。
- 与账本（usage ledger）的 calls 口径可能有个位数差异（这里按 `step/end` 计，含失败 / 取消）。
- 包名 `@local/dsh-step-meter` 与本地 profile 挂载名一致，改名需同步 `client.js` 的 loader id、junction 名与 patch 里的 `name`。

## License

MIT
