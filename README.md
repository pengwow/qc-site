# QuantCell 项目展示网站

QuantCell 官网静态站点。当前首页采用暗色量化终端风格（石墨黑 + 信号橙），桌面端下载区在浏览器中直接读取 GitHub Releases。

## 页面

| 路径 | 说明 |
| --- | --- |
| `/`（`index.html`） | 正式首页：Hero、产品短片、策略闭环、能力 Bento、产品界面截图、五层架构、三步快速开始、下载区、CTA、页脚 |
| `demo.html` | 旧预览地址的兼容跳转页；保留 query 与 hash 后跳到 `index.html` |
| `download.html` | 独立的桌面端下载页，沿用旧站样式，数据同样来自 GitHub Releases |
| `row-expansion-demo.html` | 回测中心 / 因子分析的表格行展开交互原型 |

首页产品截图来自 `assets/images/screenshots/`；终端与图表中的示意数据标注为 `DEMO DATA` 或 `DEMO SHAPE`，不代表实盘结果。

## 技术栈

- 原生 HTML、CSS、JavaScript，无构建步骤。
- 新首页与共享下载区使用手写 CSS；旧下载页继续使用站内的 Tailwind 运行时、Lucide、字体与 i18n/主题模块。
- 下载数据来自 GitHub REST API，无需服务端代码、Token 或站点镜像。
- 旧预览地址 `demo.html` 仅做前端跳转。

## 目录结构

```text
qc-site/
├── index.html                  # 正式首页
├── demo.html                   # 旧预览地址 → index.html
├── download.html               # 独立下载页（旧站样式）
├── row-expansion-demo.html     # 行展开交互原型
├── README.md
└── assets/
    ├── css/
    │   ├── demo.css            # 首页样式
    │   ├── downloads.css       # 首页下载区样式
    │   ├── row-demo.css        # 行展开原型样式
    │   └── fonts.css / tailwindcss.min.js  # 旧下载页依赖
    ├── js/
    │   ├── demo.js             # 首页交互（菜单、截图轮播、代码 Tab、reveal 等）
    │   ├── releases.js         # GitHub Releases 数据层（识别、过滤、缓存、降级）
    │   ├── downloads.js        # 首页下载区渲染与交互
    │   ├── row-demo.js         # 行展开原型交互
    │   └── main.js / i18n.js / theme.js / … # 旧下载页依赖
    ├── images/                 # Logo、产品截图
    ├── video/                  # 首页宣传片（MP4）与封面
    ├── fonts/                  # 站内字体
    └── i18n/                   # 旧下载页翻译表
```

## 下载数据

`assets/js/releases.js` 是首页下载区与 `download.html` 共用的数据层：

- 读取 `https://api.github.com/repos/pengwow/QuantCell/releases?per_page=5`，选取最新公开的非草稿发布；预发布版本会展示并标记 `PRE-RELEASE`。
- 按 Release 资产文件名识别安装包：Windows x64 `.exe` / `.msi`、Linux x64 `.AppImage` / `.deb` / `.rpm`、macOS `.dmg`（按 `aarch64` / `x64` 区分芯片）。
- 忽略 `.sig`、发布清单 JSON、`linuxdeploy` 等非安装文件；下载地址只接受该仓库 `github.com/.../releases/download/` 下的资产地址。
- 浏览器匿名调用 GitHub API 的限额为 60 次/小时/IP。页面用 `localStorage` 缓存 5 分钟，命中缓存时不重复请求；API 不可用时会显示最多 7 天内的旧缓存并明确标注，没有缓存时显示重试与 GitHub Releases 入口。
- 新增平台或安装格式时，需要同步扩展 `releases.js` 的资产识别规则与下载区的格式标签。

## 首页宣传片

首页在 Hero 与「01 策略闭环」之间嵌入 30 秒产品短片（`#film`）：

- 播放文件：`assets/video/quantcell-promo.mp4`（约 10.2MB，29.99 秒，1920×1080，30fps，H.264 High / yuv420p / BT.709，AAC 立体声 48kHz，`moov` 已前置）。
- 封面：`assets/video/quantcell-promo-poster.jpg`（取自第 2 秒品牌标题画面，1280×720，约 52KB）。
- 使用原生 `<video controls playsinline preload="metadata">`，不自动播放；`preload` 只是给浏览器的预加载提示，实际缓冲量由浏览器与服务器决定（本地 `python3 -m http.server` 不支持 Range，可能一次拉取整个文件）。
- 目前只提供这一份 1080p H.264/AAC MP4，未提供 WebM 或字幕轨。替换视频时保持文件名，或同步更新 `index.html` 的 `<source>` 与 `poster`，并在转码时保留 `-movflags +faststart`。

## 工作台截图轮播

「03 工作台」的 5 张产品截图每 5 秒自动切换：

- 鼠标悬停或键盘聚焦到 Tab 时暂停自动切换；鼠标移到图片上会显示左右切换按钮，左侧 Tab 与方向键仍可手动切换。
- 标题栏右侧的「自动 / 已暂停」按钮可显式暂停或恢复轮播；工作台滚出视口或浏览器标签页切到后台时计时暂停。
- 系统开启“减少动态效果”（`prefers-reduced-motion: reduce`）时默认不自动轮播，仍可手动切换或点击按钮开启。
- 逻辑位于 `assets/js/demo.js` 的 Workspace screenshot tabs / carousel 段；样式位于 `assets/css/demo.css` 的 03 Showcase 段；控制按钮为 `index.html` 中的 `#stagePrev`、`#stageNext`、`#stageAutoplay`。

## 本地预览

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

- 首页：<http://127.0.0.1:4173/>
- 独立下载页：<http://127.0.0.1:4173/download.html>
- 行展开原型：<http://127.0.0.1:4173/row-expansion-demo.html>

请通过 HTTP 服务访问，不要直接双击 HTML 文件（ES Module 与 GitHub API 请求需要正常来源）。

## 修改指南

- 首页结构与文案：改 `index.html`；不要只改 `demo.html`，它只是跳转页。
- 首页样式与交互：`assets/css/demo.css`、`assets/js/demo.js`。
- 下载来源、平台识别与缓存策略：`assets/js/releases.js`；下载区样式：`assets/css/downloads.css`。
- 独立下载页：`download.html` 与旧站 i18n 资源；它和首页共享 `releases.js`。
- 行展开原型：`row-expansion-demo.html`、`assets/css/row-demo.css`、`assets/js/row-demo.js`。
- 修改静态资源后，可在引用处更新查询参数（例如 `?v=20261228`）避免浏览器缓存旧文件。
 - 首页宣传片：视频与封面在 `assets/video/`，区块结构在 `index.html` 的 `#film`，样式在 `assets/css/demo.css` 的 Product film 段。

## 访问统计

站点使用 GoatCounter，统计脚本与上报端点为 `https://stats.quantcell.top/`：

- `index.html`、`download.html`、`row-expansion-demo.html` 的 `<head>` 已加载 GoatCounter 的 `count.js`，脚本在页面加载后自动上报，无需额外初始化。
- `demo.html` 只是跳转到 `index.html` 的兼容页，不加载统计脚本，避免一次访问被记成两次。
- 页面没有前端路由（`row-expansion-demo.html` 的 hash 仅切换视图，不更换页面），当前不需要 SPA 路由补报钩子。
- GoatCounter 的 `count.js` 会跳过 `localhost`、`127.0.0.1` 与 `file:`，本地预览不会计入线上统计；要排除自己的访问，可在页面 URL 后加 `#toggle-goatcounter` 关闭当前浏览器的统计。

## 当前范围

- 新首页目前只有中文与暗色主题；旧下载页保留原有中英切换与主题脚本。
- 首页下载区依赖访问者浏览器能访问 GitHub API；内网拦截或无网络时会进入错误/重试状态。
- 仓库当前没有构建脚本、包管理器配置或自动化测试命令。
 - 访问统计使用 GoatCounter（`stats.quantcell.top`）；接入页面与排除规则见「访问统计」。

## 相关链接

- 源码仓库：<https://github.com/pengwow/quantcell>
- 文档站：<https://pengwow.github.io/QuantCell/>
- GitHub Releases：<https://github.com/pengwow/QuantCell/releases>
- Issues：<https://github.com/pengwow/quantcell/issues>

页面与 QuantCell 项目按 Apache License 2.0 提供（以仓库声明为准）。
