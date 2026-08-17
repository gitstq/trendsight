<div align="center">

# 🔭 TrendSight · GitHub トレンド情報ボード

**毎日、GitHub で光るプロジェクトをあなたに届けます。**

**すぐ使える・依存ゼロ・ローカル優先**のオープンソース GitHub トレンド探索ツール。GitHub Search API を集約し、**今日 / 今週 / 今月** の高成長オープンソースリポジトリをリアルタイムに表示します。登録不要・データ収集なし・驚くほど軽量。

[简体中文](../README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [Español](README.es.md)

![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)
![Node version](https://img.shields.io/badge/node-%3E%3D16-brightgreen.svg)
![dependencies](https://img.shields.io/badge/dependencies-0-important.svg)
![PRs welcome](https://img.shields.io/badge/PRs-welcome-ff69b4.svg)
![GitHub release](https://img.shields.io/github/v/release/gitstq/trendsight.svg?color=green)

[🚀 **v1.0.0 をダウンロード**](https://github.com/gitstq/trendsight/releases/latest)

</div>

---

## 🎉 プロジェクト紹介

GitHub には毎日何千もの新しいリポジトリが生まれていますが、**優れたプロジェクトの大半はノイズに埋もれてしまいます**。手動で Trending を確認し、スターを追い、コミュニティを回る——非効率で、見逃しも多く、体系性がありません。

**TrendSight** は「隠れた良質なオープンソース発見」を**検索・絞り込み・保存できる日常**に変えます。コマンドひとつで起動すれば、**今日 / 今週 / 今月** の高成長リポジトリを美しいダークボードで閲覧し、言語で絞り込み、人気順に並べ替え、気になるプロジェクトをスター登録できます。

> 💡 **着想**: GitHub Trending の痛点——言語での複数絞り込み不可、並び替え不可、保存不可——から生まれました。TrendSight はオープンな GitHub Search API 上にこれを全て再構築し、さらに**依存ゼロ・ローカル実行・プライバシー保護**を実現しました。

**自社開発の差別化ポイント:**

- 🔋 **依存ゼロ**: Node の組み込みモジュール（`http` / `https` / `net` / `tls`）のみ使用。`git clone` して**すぐ実行可**、`npm install` 不要。
- 🕵️ **プライバシー重視**: データはすべてブラウザのローカルに保存（お気に入りは `localStorage`）。計測・トラッキング・アップロードなし。
- 🌐 **プロキシ対応**: HTTP(S) 代理（社内ネット / クラウドサンドボックス）を自動検出し、組み込み CONNECT トンネルで動作。
- 🚀 **サーバーサイドキャッシュ**: 60 秒のスマートキャッシュ内蔵で API 枠を節約し、レート制限を回避。

---

## ✨ 主な機能

| 機能 | 説明 |
|:---|:---|
| 📈 **複数期間** | **今日 / 今週 / 今月** の高成長リポジトリを切替表示 |
| 🌐 **言語絞り込み** | 30+ の主要言語をタグクラウド / ドロップダウンで絞り込み |
| 🔀 **柔軟な並び替え** | **スター / Fork / 最近の更新** の 3 軸で並べ替え |
| ⭐ **ローカル保存** | 気になるプロジェクトを 1 クリックで保存 |
| 🔍 **詳細ドロワー** | どの行もクリックで Stars / Forks / Issues / 技術スタックを確認 |
| 📱 **全端末対応** | デスクトップ・モバイル対応、行ごとのアニメーション |
| 🛡️ **堅牢性** | パストラバーサル対策・非 root コンテナ・入力エスケープ |
| 🌍 **多言語ドキュメント** | 简体中文 / 繁體中文 / English / 日本語 / Español |

---

## 🚀 クイックスタート

### 📋 前提条件

- **Node.js ≥ 16**（18 / 20 / 22 推奨）
- サードパーティ依存なし・DB 不要・外部サービス不要

### ⚡ 方法 A — 直接実行

```bash
# 1. クローン
git clone https://github.com/gitstq/trendsight.git
cd trendsight

# 2. 起動（依存ゼロ——そのまま実行！）
node server.js
# または
npm start
```

ブラウザで **http://localhost:3000** を開きましょう 🎉

### 🐳 方法 B — Docker

```bash
docker build -t trendsight .
docker run -d -p 3000:3000 --name trendsight trendsight
# http://localhost:3000 を訪問
```

### ⚙️ 環境変数

| 変数 | デフォルト | 説明 |
|:---|:---|:---|
| `PORT` | `3000` | リッスンポート |
| `GITHUB_TOKEN` | 空 | GitHub PAT でレート制限を大幅アップ（推奨） |
| `TRENDSIGHT_CACHE_TTL` | `60` | サーバーキャッシュの TTL（秒） |

```bash
# トークン付きで実行（推奨）
GITHUB_TOKEN=ghp_xxx node server.js
```

---

## 📖 使い方ガイド

### 基本操作

1. 上部ナビの **今日 / 今週 / 今月** で期間を切替；
2. **言語ドロップダウン** や **タグクラウド** で技術スタックを絞り込み；
3. **並び替えドロップダウン** でスター / Fork / 最近の更新を切替；
4. リポジトリの行をクリックして**詳細ドロワー**を表示；
5. 名前の右の **☆** でローカル保存。

### お気に入り

- ナビの **⭐ お気に入り** で保存済みを確認；
- データはブラウザ `localStorage` に保存。キャッシュ削除で消えます。**データは常にあなたのもの**。

### データモード

TrendSight は自動で動作モードを判定します：

- **ローカルプロキシモード**（既定）: `/api/*` 経由でサーバーキャッシュ込みで集約——最良の体験；
- **GitHub 直接モード**: バックエンド利用不可時に GitHub 公開 API へフォールバック（匿名・低制限）。

> 💡 上限を上げるには `GITHUB_TOKEN=ghp_xxx` で起動し、ページ下部に「本地代理缓存」と表示されるのを確認しましょう。

### スクリーンショット

![TrendSight full page](assets/demo-full.png)

![TrendSight hero](assets/demo-hero.png)

<!-- TODO: アニメーション追加 -->

---

## 💡 設計とロードマップ

### 設計思想

- **実用第一**: データツールとして「プロジェクト発見」を最優先に、ボードを前面に配置。
- **依存ゼロ納品**: 実行時依存を拒否し、clone-and-run を既定の体験に。
- **ダーク・インテリジェンス風**: 近黒地にブランドグリーン1色。装飾を抑え、情報階層を強調。

### 技術スタック

| 層 | 選定 | 理由 |
|:---|:---|:---|
| バックエンド | Node 組み込み `http/https` | 依存ゼロ・クロスプラットフォーム・簡単デプロイ |
| 出網 | 組み込み `net/tls` CONNECT トンネル | プロキシ親和・ネットワークの罠なし |
| フロント | 素の HTML/CSS/JS | ビルド無し・即ロード |
| データ | シリアライズプロキシ + メモリ TTL キャッシュ | 枠節約・レート制限に強い |

### ロードマップ

- [x] v1.0 基本ボード: 期間 + 言語絞り込み + 並び替え + 保存 + 詳細
- [ ] トピック検索と購読
- [ ] お気に入りのエクスポート / インポート（JSON）
- [ ] RSS 購読配信
- [ ] ライトテーマ / システム連動
- [ ] PWA オフラインキャッシュ
- [ ] i18n フレームワーク統一

### 募集領域

**データ分析・可視化・購読配信・ローカライゼーション** へのアイデアとコードを歓迎します！

---

## 📦 パッケージングとデプロイ

TrendSight は**軽量 Web アプリ**です。ローカルバイナリ不要で、複数のデプロイ形式に対応します：

### Node（最も簡単）

```bash
node server.js   # または npm start
```

### Docker（本番推奨）

```bash
docker build -t trendsight .
docker run -d -p 3000:3000 --restart=unless-stopped trendsight
```

### PM2 デーモン

```bash
npm i -g pm2
pm2 start server.js --name trendsight
pm2 save
```

### 対応環境

| プラットフォーム | 対応 |
|:---|:---|
| Linux / macOS | ✅ ネイティブ（Node ≥16） |
| Windows | ✅ ネイティブ（Node ≥16） |
| クラウド VPS / ホスト | ✅ 直接 or Docker |
| 社内 / サンドボックス（プロキシ） | ✅ HTTPS_PROXY 自動検出 |

### セルフテストと CI

```bash
# ローカルセルフテスト（インストール不要）
node scripts/selftest.js

# CI 組込み：main への push で自動テスト実行
```

---

## 🤝 コントリビューション

どんな形の貢献も歓迎します——コメント、バグ修正、新機能など：

1. **Issues**: 重複を避けるため先に検索してください；
2. **PR**: フォーク → 独立ブランチで開発 → Pull Request を開く；
3. **コミット規約**: [Conventional Commits](https://www.conventionalcommits.org/ja/) に従う：
   - `feat:` / `fix:` / `docs:` / `refactor:` / `test:` / `chore:`
4. **テスト**: 関係するセルフテストを更新し、マージ前に `node scripts/selftest.js` が通過することを確認。

---

## 📄 ライセンス

**MIT License** で提供（[LICENSE](../LICENSE) 参照）。商用含め、使用・複製・変更・公開・頒布は自由です。著作権表示の保持のみ必要です。

------

<div align="center">

**Made with ❤️ for open source · TrendSight**

役に立ったら ⭐ Star をお願いします！

</div>