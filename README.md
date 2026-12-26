# DomeDuet — 官网

DomeDuet 的 GitHub Pages 静态站点位于 `DomeDuet/` 目录，包含 9 种语言的首页、下载页、使用指南与协议页。

纯 HTML + CSS + JS，无构建步骤、无第三方依赖，直接由 GitHub Pages 托管。

- 线上地址：<https://liu7pro.github.io/DomeDuet/>
- 项目仓库：<https://github.com/liu7pro/Dome-AI-Community>
- 旧地址：`/DomeAI/` 下的页面会通过兼容页跳转到 `/DomeDuet/` 对应页面。

## 目录结构

```
.
├── DomeDuet/             # DomeDuet 网站本体（9 种语言页面、样式、脚本与资源）
├── DomeAI/               # 旧 /DomeAI/ 地址的跳转兼容页
├── index.html            # DomeOS Team 主站首页
├── 404.html              # 主站自定义 404
├── en/ … zh-TW/          # 主站的其他语言版本
├── download.html         # 旧入口，跳转至 /DomeDuet/download.html
├── guide.html            # 旧入口，跳转至 /DomeDuet/guide.html
├── about.html            # 关于 DomeOS Team
├── legal.html            # 旧入口，跳转至 /DomeDuet/legal.html
├── DomeDuet/assets/
│   ├── css/style.css     # 全部样式（深色 / 浅色主题）
│   ├── js/config.js      # 链接、版本号、安装包地址（改这一处即可）
│   ├── js/main.js        # 主题切换、菜单、滚动动画、目录高亮、Release 同步
│   ├── js/glass.js       # 玻璃高光、导航跟随高光、3D 倾斜、背景视差
│   ├── data/release.json # 最新 GitHub Release 的原始数据（页面运行时读取）
│   └── img/              # logo.png、icon-32.png、app.ico
├── assets/               # 主站与根路径 404 使用的资源
├── .github/workflows/
│   └── release-sync.yml  # 每小时同步最新版本到 release.json
├── .nojekyll             # 跳过 Jekyll，确保静态资源原样发布
└── deploy.ps1            # 初始化并推送到 <用户名>.github.io
```

## 修改内容

- **链接与版本**：`DomeDuet/assets/js/config.js`
  - `githubUser` / `projectRepo`：GitHub 仓库位置
  - `version` / `codename` / `releaseDate` / `fileSize` / `fileSizeEn`：全站版本信息（中/英）
  - `downloadUrl`：安装包直链，留空则跳转 Releases
- **文案**：直接修改各 HTML 文件
- **配色与排版**：`DomeDuet/assets/css/style.css` 顶部的 CSS 变量
- **玻璃效果**：给元素加上 `class="glass"` 即可，模糊强度由 CSS 变量 `--glass-blur` 控制
- **入场动画**：每页顶部的 `.page-curtain` 在加载时淡出，配合首屏元素的延迟上浮
- **版本自动更新**：页面优先读取 `DomeDuet/assets/data/release.json`，自动同步最新版本号、下载直链、文件大小和中文更新说明；GitHub Actions 每小时自动刷新该文件。请求失败时回退到 `config.js` 的静态值

图标来自项目仓库 `Assets/logo.png`、`Assets/icon-32.png`、`Assets/app.ico`，替换时保持同名即可。

## 多语言

支持简体中文、English、日本語、한국어、Español、Français、Deutsch、Русский、繁體中文：

- 简体中文：`/DomeDuet/`
- English：`/DomeDuet/en/`
- 日本語：`/DomeDuet/ja/`
- 한국어：`/DomeDuet/ko/`
- Español：`/DomeDuet/es/`
- Français：`/DomeDuet/fr/`
- Deutsch：`/DomeDuet/de/`
- Русский：`/DomeDuet/ru/`
- 繁體中文：`/DomeDuet/zh-TW/`

页面通过 `hreflang` 标注对应版本，页脚提供语言切换器。新增语言时，复制 `DomeDuet/en/` 目录并翻译文案，然后更新各页的 `<html lang>`、`hreflang` 与顶栏切换链接即可；样式与脚本完全复用。

## 本地预览

从仓库根目录启动本地服务后，打开 `/DomeDuet/`：

```powershell
python -m http.server 8080
# http://localhost:8080
```

## 部署

仓库名必须是 `<用户名>.github.io`（Public）：

```powershell
.\deploy.ps1 -GitHubUser liu7pro
```

推送后进入 `Settings → Pages`：

- **Source**：`Deploy from a branch`
- **Branch**：`main`，目录 `/ (root)`
- 保存后等待 1–2 分钟，访问 `https://liu7pro.github.io/DomeDuet/`

> 若网页上传而不是用 Git：在仓库中选择 **Add file → Upload files**，把本目录所有文件拖入。`.nojekyll` 是隐藏文件，必要时在仓库中手动新建一个空文件。

## 自定义域名（可选）

1. 在 `Settings → Pages → Custom domain` 填入域名；
2. 在仓库根目录新建 `CNAME` 文件，内容为域名；
3. DNS 添加记录：根域名用 `A`，子域名用 `CNAME` 指向 `<用户名>.github.io`；
4. 开启 **Enforce HTTPS**。
