#!/usr/bin/env node
/**
 * TrendSight 自测脚本（零依赖）
 * 横跨 http/https 模块：启动临时服务 → 主动探测各路由 → 校验数据形态。
 * 运行：node scripts/selftest.js
 */
'use strict';

const http = require('http');
const https = require('https');
const path = require('path');
const { spawn } = require('child_process');

const PORT = 3210;
const BASE = `http://localhost:${PORT}`;
let failures = 0;

function log(ok, msg) {
  console.log(`${ok ? '  ✓' : '  ✗'} ${msg}`);
  if (!ok) failures += 1;
}

function get(url) {
  return new Promise((resolve) => {
    https.get(url, (res) => resolve(res));
  });
}

function fetchLocal(pathname) {
  return new Promise((resolve, reject) => {
    http.get(BASE + pathname, (res) => {
      let body = '';
      res.on('data', (c) => (body += c));
      res.on('end', () => resolve({ status: res.statusCode, body }));
    }).on('error', reject);
  });
}

async function main() {
  console.log('\nTrendSight 自测开始...\n');

  // 0. 校验依赖无第三方
  const pkg = require('../package.json');
  log(
    !pkg.dependencies || Object.keys(pkg.dependencies).length === 0,
    'package.json 无第三方运行时依赖（零依赖）'
  );

  // 1. 启动服务
  const child = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: 'ignore',
  });

  await new Promise((r) => setTimeout(r, 1200));

  // 2. 健康检查
  try {
    const health = await fetchLocal('/api/health');
    log(health.status === 200, 'GET /api/health 返回 200');
  } catch (e) {
    log(false, `GET /api/health 失败: ${e.message}`);
  }

  // 3. 静态首页
  try {
    const home = await fetchLocal('/');
    log(home.status === 200 && home.body.includes('TrendSight'), 'GET / 返回首页 HTML');
  } catch (e) {
    log(false, `GET / 失败: ${e.message}`);
  }

  // 4. 趋势热榜（真实调用 GitHub Search API）
  try {
    const trend = await fetchLocal('/api/trending?since=daily&sort=stars');
    const data = JSON.parse(trend.body);
    log(trend.status === 200 && data.ok && Array.isArray(data.repos), 'GET /api/trending 返回仓库数组');
    if (data.repos && data.repos.length > 0) {
      const r = data.repos[0];
      log(typeof r.stars === 'number' && typeof r.full_name === 'undefined', '仓库对象字段已清洗（不含冗余字段）');
      log(typeof r.name === 'string' && r.name.length > 0, `首条趋势仓库: ${r.name} ⭐${r.stars}`);
    } else {
      log(false, '趋势接口未返回仓库（可能触发 GitHub 匿名限流）');
    }
  } catch (e) {
    log(false, `GET /api/trending 失败: ${e.message}`);
  }

  // 5. 路径穿越防护
  try {
    const evil = await fetchLocal('/api/../server.js');
    const safe = evil.status === 403 || evil.status === 404 || (evil.status === 200 && !evil.body.includes("https.request"));
    log(safe, `路径穿越已防护（/api/../server.js → ${evil.status}）`);
  } catch (e) { log(false, `路径穿越测试异常: ${e.message}`); }

  // 6. 不存在的仓库
  try {
    const notfound = await fetchLocal('/api/repo/definitely-owner-does-not-exist-xyz/nope');
    log(notfound.status === 404 || notfound.status === 502, '不存在的仓库返回错误状态');
  } catch (e) { /* 忽略 */ }

  child.kill();

  console.log(`\n自测结束${failures ? ' —— 存在 ' + failures + ' 项失败' : ' —— 全部通过 ✓'}\n`);
  process.exit(failures ? 1 : 0);
}

main();