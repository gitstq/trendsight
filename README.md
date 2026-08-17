<div align="center">

# 🔭 TrendSight · GitHub 趋势情报看板

**每天，为你打捞 GitHub 上发光的项目。**

一个**开箱即用、零依赖、本地优先**的开源 GitHub 趋势项目探索工具。聚合 GitHub Search API，实时呈现每日 / 每周 / 每月的高成长开源仓库——无需注册、无数据采集、轻到惊人。

[简体中文](README.md) · [繁體中文](docs/README.zh-TW.md) · [English](docs/README.en.md) · [日本語](docs/README.ja.md) · [Español](docs/README.es.md)

![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)
![Node version](https://img.shields.io/badge/node-%3E%3D16-brightgreen.svg)
![dependencies](https://img.shields.io/badge/dependencies-0-important.svg)
![PRs welcome](https://img.shields.io/badge/PRs-welcome-ff69b4.svg)
![GitHub release](https://img.shields.io/github/v/release/gitstq/trendsight.svg?color=green)

[🚀 **立即下载 v1.0.0**](https://github.com/gitstq/trendsight/releases/latest)

</div>

---

## 🎉 项目介绍

每天都有成千上万个新仓库诞生在 GitHub 上，但**绝大多数好项目都淹没在海量信息里**。手动刷 Trending、盯星标、逛社区——效率低、容易错过、毫无系统性。

**TrendSight** 应运而生：它把"发现宝藏开源项目"变成一件**可检索、可筛选、可沉淀**的日常。你只需一条命令启动，即可在漂亮的深色看板里浏览 **今日 / 本周 / 本月** 的高成长仓库，按语言过滤、按热度排序、随手收藏心仪的项目。

> 💡 **灵感来源**：源自对 GitHub Trending 页面的痛感——它不支持按语言多选、不支持排序、不留收藏。TrendSight 用开放的 GitHub Search API 重构了这一切，并做到**零依赖、本地运行、隐私零外泄**。

**自研差异化亮点：**

- 🔋 **零依赖**：仅用 Node 内置模块（`http` / `https` / `net` / `tls`），`git clone` 下来**直接就能跑**，无需 `npm install`。
- 🕵️ **隐私安全**：所有数据只保存在你自己的浏览器本地（收藏用 `localStorage`），不采集、不埋点、不上传。
- 🌐 **代理自适应**：自动识别并兼容 HTTP(S) 代理出口（企业内网 / 云沙箱），内置 CONNECT 隧道，无网络环境陷阱。
- 🚀 **服务端缓存**：内置 60s 智能缓存，节省 API 配额、告别频繁限流。

---

## ✨ 核心特性

| 特性 | 说明 |
|:---|:---|
| 📈 **多时间维度** | 一键切换 **今日 / 本周 / 本月** 高成长仓库热榜 |
| 🌐 **语言筛选** | 30+ 主流语言一键过滤，标签云 + 下拉双重入口 |
| 🔀 **灵活排序** | 按 **星标数 / Fork 数 / 最近更新** 三种维度排序 |
| ⭐ **本地收藏** | 一键收藏心仪项目，持久化保存在浏览器本地 |
| 🔍 **仓库详情抽屉** | 点击任意仓库，侧滑查看 Stars / Forks / Issues / 技术栈等完整情报 |
| 📱 **全端适配** | 桌面与移动端自适应，榜单逐行入场动画，观感流畅 |
| 🛡️ **安全加固** | 路径穿越防护、非 root 容器运行、输入转义，杜绝常见漏洞 |
| 🌍 **多语言文档** | 简体中文 / 繁體中文 / English / 日本語 / Español 五语说明 |

---

## 🚀 快速开始

### 📋 环境要求

- **Node.js ≥ 16**（推荐 18 / 20 / 22）
- 无需任何第三方依赖、无需数据库、无需在线服务

### ⚡ 一键启动（方式一：直接运行）

```bash
# 1. 克隆仓库
git clone https://github.com/gitstq/trendsight.git
cd trendsight

# 2. 启动（零依赖，直接跑！）
node server.js
# 或
npm start
```

打开浏览器访问 **http://localhost:3000** 🎉 即可开始探索。

### 🐳 一键启动（方式二：Docker）

```bash
docker build -t trendsight .
docker run -d -p 3000:3000 --name trendsight trendsight
# 访问 http://localhost:3000
```

### ⚙️ 环境变量

| 变量 | 默认值 | 说明 |
|:---|:---|:---|
| `PORT` | `3000` | 服务监听端口 |
| `GITHUB_TOKEN` | 空 | 填入 GitHub PAT 可大幅提升 API 速率限额（强烈建议） |
| `TRENDSIGHT_CACHE_TTL` | `60` | 服务端缓存时长（秒） |

```bash
# 带上 Token 运行（推荐）
GITHUB_TOKEN=ghp_xxx node server.js
```

---

## 📖 详细使用指南

### 基础浏览

1. 顶部导航点击 **今日 / 本周 / 本月**，切换趋势时间维度；
2. 通过 **语言下拉** 或 **语言标签云** 快速筛选特定技术栈；
3. 使用 **排序下拉** 在星标数、Fork 数、最近更新之间切换；
4. 点击任意仓库行，右侧弹出**详情抽屉**查看完整情报；
5. 点击仓库名右侧的 **☆**，即可收藏到本地。

### 收藏管理

- 点击导航 **⭐ 收藏** 查看已收藏项目；
- 收藏数据保存在浏览器 `localStorage`，清除缓存即清空，**随时可导出/自管**。

### 数据模式

TrendSight 自动探测运行模式：

- **本地代理模式**（默认）：经由 `/api/*` 聚合 GitHub 数据，带服务端缓存，体验最佳；
- **GitHub 直连模式**：若后端不可用，前端自动回退到 GitHub 公开 API（匿名，限额较低）。

> 💡 想获得更高配额？运行服务时配置 `GITHUB_TOKEN=ghp_xxx`，并在页面顶部确认显示"本地代理缓存"。

### 运行截图

![TrendSight 整页演示](docs/assets/demo-full.png)

![TrendSight 首屏演示](docs/assets/demo-hero.png)

<!-- TODO: 补充更多动图演示 -->

---

## 💡 设计思路与迭代规划

### 设计理念

- **先用起来，再谈好看**：核心是把"发现项目"这个动作做到最顺滑——这里是数据处理类工具，因此一切以榜单数据优先。
- **零依赖即交付**：选型上拒绝引入任何运行时依赖，让克隆即运行成为默认体验，极大降低使用门槛。
- **深色情报站风格**：单一品牌绿 + 近黑底色，克制、专注，弱化装饰、强化信息层级。

### 技术选型

| 层 | 选型 | 理由 |
|:---|:---|:---|
| 后端 | Node 内置 `http/https` | 零第三方依赖，跨平台、易部署 |
| 出网 | 内置 `net/tls` CONNECT 隧道 | 兼容代理出口，无网络陷阱 |
| 前端 | 原生 HTML/CSS/JS | 无构建链、无 node_modules、秒级加载 |
| 数据 | 代理时序化 + 内存 TTL 缓存 | 省 API 配额，抗限流 |

### 迭代计划（Roadmap）

- [x] v1.0 基础热榜：多时间维度 + 语言筛选 + 排序 + 收藏 + 详情
- [ ] 话题标签（topic）检索与订阅
- [ ] 收藏导出 / 导入（JSON）
- [ ] RSS 订阅推送
- [ ] 多主题（浅色 / 跟随系统）
- [ ] PWA 离线缓存
- [ ] 中文界面 i18n 框架统一

### 社区贡献方向

欢迎围绕 **数据分析、可视化、订阅推送、多语言** 等领域贡献想法与代码！

---

## 📦 打包与部署指南

TrendSight 属于**轻量 Web 应用**，无需本地打包产物，提供多种部署形态：

### 方式一：Node 直启（最简单）

```bash
node server.js   # 或 npm start
```

### 方式二：Docker（推荐生产）

```bash
docker build -t trendsight .
docker run -d -p 3000:3000 --restart=unless-stopped trendsight
```

### 方式三：PM2 守护

```bash
npm i -g pm2
pm2 start server.js --name trendsight
pm2 save
```

### 兼容环境

| 平台 | 支持 |
|:---|:---|
| Linux / macOS | ✅ 原生支持（Node ≥16） |
| Windows | ✅ 原生支持（Node ≥16） |
| 各类云主机 / VPS | ✅ 直启或 Docker |
| 内网 / 沙箱（需代理出网） | ✅ 自动识别 HTTPS_PROXY |

### 自测与 CI

```bash
# 本地自测（无需安装任何依赖）
node scripts/selftest.js

# GitHub Actions 已内置 CI：push 到 main 自动运行自测
```

---

## 🤝 贡献指南

欢迎任何形式的贡献！无论是一行注释、一个 bug 修复，还是一项新特性：

1. **提 Issues**：发现 bug、索要功能，请先搜索是否已存在相同 Issue；
2. **提 PR**：请先 Fork 本项目，在独立分支开发，完成后发起 Pull Request；
3. **提交规范**：使用 [Angular Commit Message Convention](https://www.conventionalcommits.org/zh-hans/)：
   - `feat:` 新功能 / `fix:` 修复 / `docs:` 文档 / `refactor:` 重构 / `test:` 测试 / `chore:` 杂项
4. **测试要求**：改动请尽量附带/更新对应自测，合并前 `node scripts/selftest.js` 必须通过。

> 💡 所有志愿者均以友好、共建为原则，code review 不及格者婉拒合并。

---

## 📄 开源协议说明

本项目基于 **MIT License** 开源（见 [LICENSE](LICENSE)）。你可以自由地使用、复制、修改、合并、发布、分发本软件，甚至用于商业用途，只需保留版权声明即可。

------

<div align="center">

**Made with ❤️ for open source · TrendSight**

如果这个项目对你有帮助，欢迎留下 ⭐ Star，让更多开发者看见它！

</div>