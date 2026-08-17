#!/usr/bin/env node
/**
 * TrendSight — GitHub 趋势项目情报看板
 * ---------------------------------------------------------------
 * 零依赖的 Node.js 内置 HTTP 服务：
 *   · 静态托管 public/ 前端资源
 *   · /api/trending  聚合 GitHub Search API，返回趋势热榜（服务端缓存）
 *   · /api/repo/...  查询单个仓库详情
 *   · /api/health    健康检查
 *
 * 启动：node server.js
 * 环境变量：
 *   PORT           监听端口（默认 3000）
 *   GITHUB_TOKEN   GitHub PAT（可选，用于提升 API 速率限制）
 *   TRENDSIGHT_CACHE_TTL  缓存秒数（默认 60）
 *
 * 说明：为保证"开箱即用、零环境依赖陷阱"，本服务仅使用 Node 内置模块。
 * @license MIT
 */
'use strict';

const http = require('http');
const https = require('https');
const net = require('net');
const tls = require('tls');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT = Number(process.env.PORT || 3000);
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || '';
const CACHE_TTL = Number(process.env.TRENDSIGHT_CACHE_TTL || 60) * 1000;
const PUBLIC_DIR = path.join(__dirname, 'public');

const GITHUB_API = 'https://api.github.com';
const USER_AGENT = 'TrendSight/1.0 (github-trending-explorer)';
const RESULTS_PER_PAGE = 30;

/* ---------------- 简单内存缓存 ---------------- */
const cache = new Map();

function cacheGet(key) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.ts > CACHE_TTL) {
    cache.delete(key);
    return null;
  }
  return hit.value;
}

function cacheSet(key, value) {
  cache.set(key, { ts: Date.now(), value });
  // 防止缓存无限膨胀，超过 200 条时清理最早的 50 条
  if (cache.size > 200) {
    const oldest = [...cache.keys()].slice(0, cache.size - 150);
    oldest.forEach((k) => cache.delete(k));
  }
}

/* ---------------- 出网代理支持（可选，零依赖） ----------------
 * 常规网络下 Node 可直连 GitHub；在需要走 HTTP/HTTPS 代理出口的
 * 环境（如企业内网、云沙箱）中，读取 HTTPS_PROXY/ALL_PROXY 环境变量
 * 并结合内置 CONNECT 隧道建立 TLS 连接，从而"无环境依赖陷阱"。
 */
function resolveProxy() {
  const p = process.env.HTTPS_PROXY || process.env.https_proxy ||
            process.env.ALL_PROXY || process.env.all_proxy;
  if (!p) return null;
  // ALL_PROXY 形如 http://host:port
  const m = p.match(/^https?:\/\/([^:/?#]+):?(\d+)?/);
  if (!m) return null;
  return { host: m[1], port: Number(m[2] || 443) };
}

const OUTBOUND_PROXY = resolveProxy();

function buildAgent() {
  if (!OUTBOUND_PROXY) return new https.Agent({ keepAlive: true, maxSockets: 10 });

  const agent = new https.Agent({ keepAlive: false, maxSockets: 8 });
  agent.createConnection = (options, cb) => {
    const targetHost = options.host;
    const targetPort = options.port || 443;
    const socket = net.connect({ host: OUTBOUND_PROXY.host, port: OUTBOUND_PROXY.port });

    socket.once('connect', () => {
      socket.write(
        `CONNECT ${targetHost}:${targetPort} HTTP/1.1\r\n` +
        `Host: ${targetHost}:${targetPort}\r\nConnection: keep-alive\r\n\r\n`
      );
      let buf = '';
      const onData = (chunk) => {
        buf += chunk;
        const idx = buf.indexOf('\r\n\r\n');
        if (idx === -1) return;
        socket.removeListener('data', onData);
        const statusLine = buf.slice(0, buf.indexOf('\r\n'));
        if (/ 200\b/.test(statusLine)) {
          const tlsSocket = tls.connect({ socket, servername: targetHost }, () => cb(null, tlsSocket));
          tlsSocket.once('error', (e) => cb(e));
        } else {
          cb(new Error('代理 CONNECT 失败: ' + statusLine));
        }
      };
      socket.on('data', onData);
    });
    socket.once('error', (e) => cb(e));
  };
  return agent;
}

/* ---------------- GitHub API 请求 ---------------- */
const GH_AGENT = buildAgent();

function githubGet(pathname) {
  return new Promise((resolve, reject) => {
    const apiUrl = new URL(GITHUB_API + pathname);
    const options = {
      hostname: apiUrl.hostname,
      path: apiUrl.pathname + apiUrl.search,
      method: 'GET',
      agent: GH_AGENT,
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': USER_AGENT,
        'X-GitHub-Api-Version': '2022-11-28',
      },
    };
    if (GITHUB_TOKEN) options.headers.Authorization = `Bearer ${GITHUB_TOKEN}`;

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            resolve({ status: res.statusCode, json: JSON.parse(body || '{}') });
          } catch (e) {
            reject(new Error('GitHub 响应解析失败'));
          }
        } else {
          reject(new Error(`GitHub API ${res.statusCode}: ${body.slice(0, 300)}`));
        }
      });
    });
    req.on('error', reject);
    req.setTimeout(15000, () => {
      req.destroy(new Error('GitHub API 请求超时'));
    });
    req.end();
  });
}

/* ---------------- 业务逻辑 ---------------- */
/**
 * since: daily | weekly | monthly
 * lang:  语言（可选，留空为全部）
 * sort:  stars | forks | pushed | updated
 */
function buildTrendingQuery(since, lang, sort) {
  const now = Date.now();
  const days = { daily: 1, weekly: 7, monthly: 30 }[since] || 7;
  const from = new Date(now - days * 24 * 3600 * 1000).toISOString().slice(0, 10);

  const q = [`created:>${from}`];
  if (lang) q.push(`language:${encodeURIComponent(lang)}`);

  const sortField = { stars: 'stars', forks: 'forks', pushed: 'pushed' }[sort] || 'stars';
  const urlSafeSort = sortField === 'pushed' ? 'pushed' : 'stars';

  return {
    pathname: `/search/repositories?q=${q.join('+')}&sort=${urlSafeSort}&order=desc&per_page=${RESULTS_PER_PAGE}`,
    days,
  };
}

function pickRepoFields(item) {
  return {
    id: item.id,
    name: item.full_name,
    owner: (item.owner && item.owner.login) || '',
    ownerAvatar: (item.owner && item.owner.avatar_url) || '',
    description: item.description || '',
    language: item.language || '',
    topics: item.topics || [],
    stars: item.stargazers_count || 0,
    forks: item.forks_count || 0,
    openIssues: item.open_issues_count || 0,
    pushedAt: item.pushed_at || '',
    createdAt: item.created_at || '',
    updatedAt: item.updated_at || '',
    homepage: item.homepage || null,
    url: item.html_url || '',
    defaultBranch: item.default_branch || 'main',
    size: item.size || 0,
  };
}

/* ---------------- HTTP 路由 ---------------- */
function sendJSON(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(JSON.stringify(payload));
}

function sendError(res, status, message) {
  sendJSON(res, status, { ok: false, error: message });
}

function serveStatic(req, res, pathname) {
  let rel = decodeURIComponent(pathname === '/' ? '/index.html' : pathname);
  // 路径穿越防护
  const resolved = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!resolved.startsWith(PUBLIC_DIR)) {
    sendError(res, 403, 'Forbidden');
    return;
  }
  fs.readFile(resolved, (err, data) => {
    if (err) {
      sendError(res, 404, 'Not Found');
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    const mime = {
      '.html': 'text/html; charset=utf-8',
      '.js': 'text/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.json': 'application/json; charset=utf-8',
      '.svg': 'image/svg+xml',
      '.png': 'image/png',
      '.ico': 'image/x-icon',
      '.txt': 'text/plain; charset=utf-8',
    }[ext] || 'application/octet-stream';
    // 开发友好：html/css/js 不强制缓存，避免旧资源占用；图片等仍可短期缓存
    const cacheControl = ['.html', '.css', '.js'].includes(ext) ? 'no-cache' : 'public, max-age=300';
    res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': cacheControl });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const { pathname, searchParams } = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  // 健康检查
  if (pathname === '/api/health') {
    sendJSON(res, 200, { ok: true, service: 'TrendSight', time: new Date().toISOString() });
    return;
  }

  // 趋势热榜
  if (pathname === '/api/trending' && req.method === 'GET') {
    const since = searchParams.get('since') || 'weekly';
    const lang = searchParams.get('lang') || '';
    const sort = searchParams.get('sort') || 'stars';

    const key = `trending:${since}:${lang}:${sort}`;
    const cached = cacheGet(key);
    if (cached) {
      sendJSON(res, 200, { ok: true, cached: true, since, repos: cached });
      return;
    }

    try {
      const { pathname: ghPath, days } = buildTrendingQuery(since, lang, sort);
      const { json } = await githubGet(ghPath);
      const repos = (json.items || []).map(pickRepoFields);
      cacheSet(key, repos);
      sendJSON(res, 200, {
        ok: true,
        cached: false,
        since,
        days,
        total: json.total_count || 0,
        repos,
      });
    } catch (e) {
      sendError(res, 502, `GitHub 数据拉取失败: ${e.message}`);
    }
    return;
  }

  // 仓库详情
  const repoMatch = pathname.match(/^\/api\/repo\/([^/]+)\/([^/]+)\/?$/);
  if (repoMatch && req.method === 'GET') {
    const owner = repoMatch[1];
    const repo = repoMatch[2];
    const key = `repo:${owner}/${repo}`;
    const cached = cacheGet(key);
    if (cached) {
      sendJSON(res, 200, { ok: true, cached: true, repo: cached });
      return;
    }
    try {
      const { json } = await githubGet(`/repos/${owner}/${repo}`);
      const picked = pickRepoFields(json);
      cached ? null : cacheSet(key, picked);
      sendJSON(res, 200, { ok: true, cached: false, repo: picked });
    } catch (e) {
      sendError(res, 404, `仓库不存在或读取失败: ${e.message}`);
    }
    return;
  }

  // 静态资源
  serveStatic(req, res, pathname);
});

server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`\n  TrendSight 已启动  🚀`);
  console.log(`  本地访问:   http://localhost:${PORT}`);
  console.log(`  健康检查:   http://localhost:${PORT}/api/health`);
  console.log(`  每日热榜:   http://localhost:${PORT}/api/trending?since=daily\n`);
  if (GITHUB_TOKEN) console.log(`  已使用 GitHub Token 提升速率限制 ✓`);
  else console.log(`  未配置 GITHUB_TOKEN，将使用匿名限额（可能触发限流）`);
});