# dsh-skin-family · DSH 皮肤全家桶

为 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) Web GUI 打造的一套**多皮肤全家桶**:8 个皮肤家族 × 15 套明暗主题,内置**设置 → 皮肤中心**一键切换,全部基于官方 `--dsw-*` token 机制,零源码改动、卸载即还原。

A family of skins for DeepSeek Harness Web — 8 families × 15 light/dark themes with a built-in skin-center switcher. Official `--dsw-*` token overrides only; no source patches; uninstall restores stock.

![预览](docs/glass-dark.png)

## ✨ 特性

- **8 个皮肤家族,15 套主题**:玻光 Glass / 暖黑 Claude / 极光 Nord / 咖啡 Coffee / 矩阵 Matrix / 深海 Ocean / 墨水 Mono / 樱花 Sakura
- **设置 → 皮肤中心**:色卡预览 + 浅色/深色一键切换 + 恢复系统默认,切换即时生效
- **官方机制**:`theme.register()` 注册主题,覆盖 `--dsw-static-*` 色阶与关键别名 token,随 `theme/change` 自动折叠明暗色板
- **细节打磨**:字体(Claude 衬线 / Matrix 等宽)走 `--dsw-font-family` token 体系;Matrix 带 shiki 代码高亮绿配色;思考行渐变由气泡色自动派生
- **无障碍**:全部 15 套主题经 WCAG AA 审计(正文/次要文字 ≥4.5:1,按钮填充与文字自适应对比 ≥4.5:1,品牌色 chrome ≥3:1)
- **无侵入**:不读不改会话/请求/工作区数据,卸载后界面完整恢复默认

## 🎨 皮肤一览

| 玻光 Glass | 暖黑 Claude | 极光 Nord |
| --- | --- | --- |
| ![glass-light](docs/glass-light.png) | ![claude-light](docs/claude-light.png) | ![nord-dark](docs/nord-dark.png) |

| 咖啡 Coffee | 矩阵 Matrix | 深海 Ocean |
| --- | --- | --- |
| ![coffee-light](docs/coffee-light.png) | ![matrix-dark](docs/matrix-dark.png) | ![ocean-dark](docs/ocean-dark.png) |

| 墨水 Mono | 樱花 Sakura |
| --- | --- |
| ![mono-light](docs/mono-light.png) | ![sakura-light](docs/sakura-light.png) |

## 📦 安装

```sh
dsh plugin --profile web add github:<owner>/dsh-skin-family
# 或本地路径
dsh plugin --profile web add /path/to/dsh-skin-family
```

安装后重启 `dsh web`,刷新页面。

## 🕹️ 使用

打开 **设置 → 皮肤中心**,点任意皮肤的「浅色 / 深色」即刻换肤;点「恢复系统默认」回到跟随系统。皮肤选择保存在当前浏览器,不影响会话数据。

> 同一时刻只启用一个皮肤插件。若已启用其它皮肤,请先在 `~/.dsh/cordis.patch.yml` 中将其 `disabled: true`,避免 token 覆盖互相打架。

## 🗑️ 卸载

```sh
dsh plugin --profile web remove dsh-skin-family
```

删除 `~/.dsh/cordis.patch.yml` 中对应的 insert 行后重启。

## ⚙️ 原理

DSH 官方主题服务(`@deepseek-ai/dsh-client-ui-theme`)把界面颜色全部收敛为 `--dsw-static-*`(静态色阶)+ `--dsw-alias-*`(语义别名)+ `--dsw-specific-*`(特定表面)。本插件为每个皮肤家族生成整套 token 覆盖表,通过 `theme.register()` 注册为主题定义;呈现器将活动主题的 token 以内联变量套到 `body` 上,切换即生效、还原即移除,与官方主题按钮同一套状态机。

兼容性:已验证 `@deepseek-ai/dsh@0.1.0-rc.6`(web profile)。

## 📄 许可

MIT
