<div align="center">

# 🔭 TrendSight · GitHub 趨勢情報看板

**每天，為你打撈 GitHub 上發光的專案。**

一個**開箱即用、零依賴、本機優先**的開源 GitHub 趨勢專案探索工具。彙整 GitHub Search API，即時呈現每日 / 每週 / 每月的高成長開源專案——不需註冊、不蒐集資料、輕到驚人。

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [Español](README.es.md)

![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)
![Node version](https://img.shields.io/badge/node-%3E%3D16-brightgreen.svg)
![dependencies](https://img.shields.io/badge/dependencies-0-important.svg)
![PRs welcome](https://img.shields.io/badge/PRs-welcome-ff69b4.svg)
![GitHub release](https://img.shields.io/github/v/release/gitstq/trendsight.svg?color=green)

[🚀 **立即下載 v1.0.0**](https://github.com/gitstq/trendsight/releases/latest)

</div>

---

## 🎉 專案介紹

每天都有成千上萬個新倉庫誕生在 GitHub 上，但**絕大多數好專案都淹沒在海量資訊裡**。手動刷 Trending、盯星標、逛社群——效率低、容易錯過、毫無系統性。

**TrendSight** 應運而生：它把「發現寶藏開源專案」變成一件**可檢索、可篩選、可沉澱**的日常。你只需一行指令啟動，就能在漂亮的深色看板中瀏覽 **今日 / 本週 / 本月** 的高成長倉庫，依照語言篩選、依熱度排序、隨手收藏心儀的專案。

> 💡 **靈感來源**：源自對 GitHub Trending 頁面的痛感——它不支援多語言篩選、不支援排序、不留收藏。TrendSight 用開放的 GitHub Search API 重構這一切，並做到**零依賴、本機執行、隱私零外洩**。

**自研差異化亮點：**

- 🔋 **零依賴**：僅用 Node 內建模組（`http` / `https` / `net` / `tls`），`git clone` 下來**直接就能跑**，無需 `npm install`。
- 🕵️ **隱私安全**：所有資料只存在你自己的瀏覽器本機（收藏用 `localStorage`），不蒐集、不埋點、不上傳。
- 🌐 **代理自適應**：自動識別並相容 HTTP(S) 代理出口（企業內網 / 雲沙箱），內建 CONNECT 隧道，無網路環境陷阱。
- 🚀 **伺服器端快取**：內建 60s 智慧快取，節省 API 配額、告別頻繁限流。

---

## ✨ 核心特性

| 特性 | 說明 |
|:---|:---|
| 📈 **多時間維度** | 一鍵切換 **今日 / 本週 / 本月** 高成長倉庫熱榜 |
| 🌐 **語言篩選** | 30+ 主流語言一鍵過濾，標籤雲 + 下拉雙重入口 |
| 🔀 **彈性排序** | 依 **星標數 / Fork 數 / 最近更新** 三種維度排序 |
| ⭐ **本機收藏** | 一鍵收藏心儀專案，持久化保存在瀏覽器本機 |
| 🔍 **倉庫詳情抽屜** | 點選任一倉庫，側滑查看 Stars / Forks / Issues / 技術棧等完整情報 |
| 📱 **全端適配** | 桌面與行動端自適應，榜單逐行入場動畫 |
| 🛡️ **安全加固** | 路徑穿越防護、非 root 容器執行、輸入跳脫 |
| 🌍 **多語言文件** | 簡體中文 / 繁體中文 / English / 日本語 / Español |

---

## 🚀 快速開始

### 📋 環境需求

- **Node.js ≥ 16**（建議 18 / 20 / 22）
- 不需要任何第三方依賴、不需要資料庫、不需要線上服務

### ⚡ 一鍵啟動（方式一：直接執行）

```bash
# 1. 克隆倉庫
git clone https://github.com/gitstq/trendsight.git
cd trendsight

# 2. 啟動（零依賴，直接跑！）
node server.js
# 或
npm start
```

開啟瀏覽器造訪 **http://localhost:3000** 🎉 即可開始探索。

### 🐳 一鍵啟動（方式二：Docker）

```bash
docker build -t trendsight .
docker run -d -p 3000:3000 --name trendsight trendsight
# 造訪 http://localhost:3000
```

### ⚙️ 環境變數

| 變數 | 預設 | 說明 |
|:---|:---|:---|
| `PORT` | `3000` | 服務監聽埠 |
| `GITHUB_TOKEN` | 空 | 填入 GitHub PAT 可大幅提升 API 速率限額（強烈建議） |
| `TRENDSIGHT_CACHE_TTL` | `60` | 伺服器端快取時長（秒） |

```bash
# 帶上 Token 執行（建議）
GITHUB_TOKEN=ghp_xxx node server.js
```

---

## 📖 詳細使用指引

### 基礎瀏覽

1. 頂部導覽點選 **今日 / 本週 / 本月** 切換趨勢時間維度；
2. 透過 **語言下拉** 或 **語言標籤雲** 快速篩選特定技術棧；
3. 使用 **排序下拉** 在星標數、Fork 數、最近更新之間切換；
4. 點選任一倉庫列，右側彈出**詳情抽屜**查看完整情報；
5. 點選倉庫名右側的 **☆**，即可收藏到本機。

### 收藏管理

- 點選導覽 **⭐ 收藏** 查看已收藏專案；
- 收藏資料存在瀏覽器 `localStorage`，清除快取即清空，**隨時可匯出 / 自管**。

### 資料模式

TrendSight 自動偵測執行模式：

- **本機代理模式**（預設）：經由 `/api/*` 彙整 GitHub 資料，帶伺服器端快取，體驗最佳；
- **GitHub 直連模式**：若後端不可用，前端自動回退到 GitHub 公開 API（匿名，限額較低）。

> 💡 想要更高配額？執行服務時設定 `GITHUB_TOKEN=ghp_xxx`，並在頁面頁尾確認顯示「本機代理快取」。

### 執行截圖

![TrendSight 整頁演示](assets/demo-full.png)

![TrendSight 首屏演示](assets/demo-hero.png)

<!-- TODO: 補充更多動圖演示 -->

---

## 💡 設計思路與迭代規劃

### 設計理念

- **先用起來，再談好看**：核心是把「發現專案」這個動作做到最順滑——這裡是資料處理類工具，因此一切以榜單資料優先。
- **零依賴即交付**：拒絕引入任何執行時依賴，讓克隆即執行成為預設體驗。
- **深色情報站風格**：單一品牌綠 + 近黑底色，克制、專注，強化資訊層級。

### 技術選型

| 層 | 選型 | 理由 |
|:---|:---|:---|
| 後端 | Node 內建 `http/https` | 零第三方依賴、跨平台、易部署 |
| 出網 | 內建 `net/tls` CONNECT 隧道 | 相容代理出口，無網路陷阱 |
| 前端 | 原生 HTML/CSS/JS | 無建置鏈、無 node_modules、秒級載入 |
| 資料 | 代理時序化 + 記憶體 TTL 快取 | 省 API 配額、抗限流 |

### 迭代計畫（Roadmap）

- [x] v1.0 基礎熱榜：多時間維度 + 語言篩選 + 排序 + 收藏 + 詳情
- [ ] 話題標籤（topic）檢索與訂閱
- [ ] 收藏匯出 / 匯入（JSON）
- [ ] RSS 訂閱推播
- [ ] 多主題（淺色 / 跟隨系統）
- [ ] PWA 離線快取
- [ ] 中文介面 i18n 框架統一

### 社群貢獻方向

歡迎圍繞 **資料分析、視覺化、訂閱推播、多語言** 等領域貢獻想法與程式碼！

---

## 📦 打包與部署指引

TrendSight 屬於**輕量 Web 應用**，無需本機打包產物，提供多種部署形態：

### 方式一：Node 直啟（最簡單）

```bash
node server.js   # 或 npm start
```

### 方式二：Docker（建議生產）

```bash
docker build -t trendsight .
docker run -d -p 3000:3000 --restart=unless-stopped trendsight
```

### 方式三：PM2 守護

```bash
npm i -g pm2
pm2 start server.js --name trendsight
pm2 save
```

### 相容環境

| 平台 | 支援 |
|:---|:---|
| Linux / macOS | ✅ 原生支援（Node ≥16） |
| Windows | ✅ 原生支援（Node ≥16） |
| 各類雲主機 / VPS | ✅ 直啟或 Docker |
| 內網 / 沙箱（需代理出網） | ✅ 自動識別 HTTPS_PROXY |

### 自測與 CI

```bash
# 本機自測（無需安裝任何依賴）
node scripts/selftest.js

# GitHub Actions 已內建 CI：push 到 main 自動執行自測
```

---

## 🤝 貢獻指引

歡迎任何形式的貢獻！無論是一行註解、一個 bug 修復，還是一項新特性：

1. **提 Issues**：發現 bug、索要功能，請先搜尋是否已有相同 Issue；
2. **提 PR**：請先 Fork 本專案，在獨立分支開發，完成後發起 Pull Request；
3. **提交規範**：使用 [Angular Commit Message Convention](https://www.conventionalcommits.org/zh-hant/)：
   - `feat:` 新功能 / `fix:` 修復 / `docs:` 文件 / `refactor:` 重構 / `test:` 測試 / `chore:` 雜項
4. **測試要求**：改動請盡量附帶 / 更新對應自測，合併前 `node scripts/selftest.js` 必須通過。

---

## 📄 開源協議說明

本專案基於 **MIT License** 開源（見 [LICENSE](../LICENSE)）。你可以自由地使用、複製、修改、合併、發布、散佈本軟體，甚至用於商業用途，只需保留版權聲明即可。

------

<div align="center">

**Made with ❤️ for open source · TrendSight**

如果這個專案對你有幫助，歡迎留下 ⭐ Star，讓更多開發者看見它！

</div>