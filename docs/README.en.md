<div align="center">

# 🔭 TrendSight · GitHub Trending Intelligence Board

**Salvage the shiniest open-source projects on GitHub, every day.**

A **ready-to-run, zero-dependency, local-first** open-source GitHub trending explorer. It aggregates the GitHub Search API to surface high-growth repositories **daily / weekly / monthly** — no signup, no tracking, astonishingly lightweight.

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [Español](README.es.md)

![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)
![Node version](https://img.shields.io/badge/node-%3E%3D16-brightgreen.svg)
![dependencies](https://img.shields.io/badge/dependencies-0-important.svg)
![PRs welcome](https://img.shields.io/badge/PRs-welcome-ff69b4.svg)
![GitHub release](https://img.shields.io/github/v/release/gitstq/trendsight.svg?color=green)

[🚀 **Download v1.0.0 now**](https://github.com/gitstq/trendsight/releases/latest)

</div>

---

## 🎉 About

Thousands of new repositories are born on GitHub every day, yet **most great projects drown in the noise**. Manually refreshing Trending, watching stars, hunting communities — it's slow, unsystematic, and easy to miss things.

**TrendSight** turns "discovering hidden open-source gems" into something **searchable, filterable, and persistable**. With a single command you get a beautiful dark dashboard to scan high-growth repos across **today / this week / this month**, filter by language, sort by heat, and star the ones you love.

> 💡 **Inspiration**: born from the pain points of the GitHub Trending page — no multi-language filtering, no sorting, no favorites. TrendSight rebuilds all of that on top of the open GitHub Search API and goes further: **zero dependencies, runs locally, zero data leakage**.

**What makes it different:**

- 🔋 **Zero dependency**: uses only Node built-ins (`http` / `https` / `net` / `tls`). `git clone`, then run — **no `npm install` needed**.
- 🕵️ **Privacy first**: all data lives in your own browser (`localStorage` for favorites). No analytics, no tracking, no upload.
- 🌐 **Proxy-aware**: auto-detects and works through HTTP(S) proxy egress (corporate intranet / cloud sandbox) via a built-in CONNECT tunnel.
- 🚀 **Server-side caching**: built-in 60s smart cache saves API quota and shrugs off rate limits.

---

## ✨ Features

| Feature | Description |
|:---|:---|
| 📈 **Multiple timeframes** | Switch between **Today / This Week / This Month** high-growth repos |
| 🌐 **Language filter** | 30+ mainstream languages via tag cloud and dropdown |
| 🔀 **Flexible sorting** | Sort by **Stars / Forks / Recently pushed** |
| ⭐ **Local favorites** | One-click star, persisted in your browser |
| 🔍 **Detail drawer** | Click any repo for full intel: Stars / Forks / Issues / stack |
| 📱 **Fully responsive** | Desktop & mobile, staggered entrance animations |
| 🛡️ **Hardened** | Path-traversal guard, non-root container, input escaping |
| 🌍 **Multilingual docs** | 简体中文 / 繁體中文 / English / 日本語 / Español |

---

## 🚀 Quick Start

### 📋 Requirements

- **Node.js ≥ 16** (18 / 20 / 22 recommended)
- No third-party deps, no database, no external service required

### ⚡ Option A — Run directly

```bash
# 1. Clone
git clone https://github.com/gitstq/trendsight.git
cd trendsight

# 2. Start (zero deps — just run!)
node server.js
# or
npm start
```

Open **http://localhost:3000** 🎉 and start exploring.

### 🐳 Option B — Docker

```bash
docker build -t trendsight .
docker run -d -p 3000:3000 --name trendsight trendsight
# visit http://localhost:3000
```

### ⚙️ Environment variables

| Var | Default | Description |
|:---|:---|:---|
| `PORT` | `3000` | listen port |
| `GITHUB_TOKEN` | empty | provide a GitHub PAT to raise rate limits (recommended) |
| `TRENDSIGHT_CACHE_TTL` | `60` | server-side cache TTL (seconds) |

```bash
# Run with a token (recommended)
GITHUB_TOKEN=ghp_xxx node server.js
```

---

## 📖 Usage Guide

### Basic browsing

1. Tap **Today / This Week / This Month** in the top nav to switch timeframe;
2. Filter by language via the **dropdown** or the **tag cloud**;
3. Switch order with the **sort dropdown** (Stars / Forks / Recently pushed);
4. Click any repo row to open the **detail drawer** with full intel;
5. Hit the **☆** next to a repo name to star it locally.

### Favorites

- Open **⭐ Favorites** in the nav to review saved projects;
- Favorites live in browser `localStorage` — cleared when you clear your cache; **always your own data**.

### Data modes

TrendSight auto-detects its mode:

- **Local proxy mode** (default): aggregates via `/api/*` with server-side caching — best experience;
- **GitHub direct mode**: falls back to the public GitHub API when the backend is unavailable (anonymous, lower limits).

> 💡 Want a higher quota? Start the server with `GITHUB_TOKEN=ghp_xxx` and confirm the footer shows "本地代理缓存".

### Screenshots

![TrendSight full page](assets/demo-full.png)

![TrendSight hero](assets/demo-hero.png)

<!-- TODO: add more animated demos -->

---

## 💡 Design & Roadmap

### Design philosophy

- **Utility first**: the core job is making "finding projects" frictionless — a data tool, so the board comes first.
- **Zero-dependency delivery**: refusing runtime dependencies makes clone-and-run the default; the lowest possible barrier.
- **Dark intel style**: one brand green on near-black, restrained and focused, hierarchy over decoration.

### Stack

| Layer | Choice | Why |
|:---|:---|:---|
| Backend | Node built-in `http/https` | zero deps, cross-platform, easy to deploy |
| Egress | built-in `net/tls` CONNECT tunnel | proxy-friendly, no network pitfalls |
| Frontend | vanilla HTML/CSS/JS | no build chain, no shipping node_modules |
| Data | serialized proxy + in-memory TTL cache | saves quota, resists rate limits |

### Roadmap

- [x] v1.0 basic board: timeframes + language filter + sorting + favorites + detail
- [ ] topic search & subscription
- [ ] favorites export / import (JSON)
- [ ] RSS subscription feed
- [ ] light theme / follow-system
- [ ] PWA offline cache
- [ ] unified i18n framework

### Contribution directions

Ideas & code around **data analysis, visualization, subscription push, and localization** are all welcome!

---

## 📦 Packaging & Deployment

TrendSight is a **lightweight web app** — no local binaries needed. Multiple deployment shapes:

### Node (simplest)

```bash
node server.js   # or npm start
```

### Docker (recommended for production)

```bash
docker build -t trendsight .
docker run -d -p 3000:3000 --restart=unless-stopped trendsight
```

### PM2 daemon

```bash
npm i -g pm2
pm2 start server.js --name trendsight
pm2 save
```

### Compatible environments

| Platform | Support |
|:---|:---|
| Linux / macOS | ✅ native (Node ≥16) |
| Windows | ✅ native (Node ≥16) |
| Cloud VPS / hosts | ✅ direct or Docker |
| Intranet / sandbox (proxy egress) | ✅ auto-detects HTTPS_PROXY |

### Self-test & CI

```bash
# Local self-test (installs nothing)
node scripts/selftest.js

# CI is built in: pushing to main runs the self-test automatically
```

---

## 🤝 Contributing

All contributions are welcome—a comment, a bug fix, or a whole new feature:

1. **Issues**: search first to avoid duplicates;
2. **PRs**: fork the repo, work on a separate branch, open a pull request;
3. **Commit style**: follow [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat:` feature / `fix:` fix / `docs:` docs / `refactor:` refactor / `test:` tests / `chore:` chores
4. **Testing**: update relevant self-tests; `node scripts/selftest.js` must pass before merge.

---

## 📄 License

Licensed under the **MIT License** (see [LICENSE](../LICENSE)). You are free to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies, including for commercial use, provided the copyright notice is retained.

------

<div align="center">

**Made with ❤️ for open source · TrendSight**

If this project helps you, drop a ⭐ Star so more developers can find it!

</div>