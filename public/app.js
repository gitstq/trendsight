/* =========================================================
   TrendSight — 前端交互逻辑
   支持两种数据模式：
    · 代理模式：同源 /api/*（默认，含服务端缓存）
    · 直连模式：fetch 失败时回退到 GitHub 公开 API（CORS）
   ========================================================= */
'use strict';

const GH_API = 'https://api.github.com';
const LS_FAVS = 'trendsight.favorites.v1';
const TOP_LANGS = [
  'JavaScript', 'TypeScript', 'Python', 'Go', 'Rust', 'Java', 'C++', 'C',
  'C#', 'PHP', 'Ruby', 'Swift', 'Kotlin', 'Vue', 'React', 'Shell',
];

const state = {
  mode: 'proxy',           // 'proxy' | 'direct'
  since: 'weekly',
  lang: '',
  sort: 'stars',
  data: [],
  favorites: loadFavs(),
  detailSource: null,      // 当前抽屉数据
  dedup: new Set(),        // 语言去重
};

/* ---------------- DOM 引用 ---------------- */
const $ = (s) => document.querySelector(s);
const listEl = $('#repoList');
const listStatus = $('#listStatus');
const favListEl = $('#favoriteList');
const favStatus = $('#favoriteStatus');
const favCountEl = $('#favCount');
const trendingView = $('#trendingView');
const favoritesView = $('#favoritesView');

/* ---------------- 收藏存取 ---------------- */
function loadFavs() {
  try { return JSON.parse(localStorage.getItem(LS_FAVS) || '[]'); }
  catch { return []; }
}
function persistFavs() {
  localStorage.setItem(LS_FAVS, JSON.stringify(state.favorites));
  favCountEl.textContent = state.favorites.length;
}
function isFav(fullName) { return state.favorites.some((f) => f.full_name === fullName); }
function toggleFav(repo) {
  const full = repo.full_name;
  if (isFav(full)) {
    state.favorites = state.favorites.filter((f) => f.full_name !== full);
    toast('已取消收藏：' + full);
  } else {
    state.favorites.unshift({ full_name: full, name: repo.name, owner: repo.owner, owner_avatar_url: repo.owner_avatar_url || repo.ownerAvatar || '', description: repo.description, stargazers_count: repo.stars, language: repo.language, html_url: repo.url });
    toast('已收藏 ⭐ ' + full);
  }
  persistFavs();
  renderList(true);
}

/* ---------------- 数据获取 ---------------- */
async function detectMode() {
  try {
    const r = await fetch('/api/health', { cache: 'no-store' });
    state.mode = r.ok ? 'proxy' : 'direct';
  } catch { state.mode = 'direct'; }
  $('#footMode').textContent = state.mode === 'proxy'
    ? '数据模式：本地代理缓存'
    : '数据模式：GitHub 公开 API 直连';
}

function proxyTrending() {
  const q = new URLSearchParams({ since: state.since, lang: state.lang, sort: state.sort });
  return fetch('/api/trending?' + q.toString()).then((r) => (r.ok ? r.json() : Promise.reject()));
}
function directTrending() {
  const days = { daily: 1, weekly: 7, monthly: 30 }[state.since] || 7;
  const from = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
  let q = `created:>${from}`;
  if (state.lang) q += ` language:${state.lang}`;
  const sortField = state.sort === 'forks' ? 'forks' : 'stars';
  const url = `${GH_API}/search/repositories?q=${encodeURIComponent(q)}&sort=${sortField}&order=desc&per_page=30`;
  const headers = { Accept: 'application/vnd.github+json' };
  return fetch(url, { headers }).then((r) => (r.ok ? r.json() : Promise.reject()));
}

async function loadTrending({ silent = false } = {}) {
  if (!silent) setStatus(spinnerMarkup('正在聚合 GitHub 高成长仓库…'));
  listEl.innerHTML = '';
  try {
    const payload = state.mode === 'proxy' ? await proxyTrending() : await directTrending();
    state.data = (payload.items || payload.repos || []).map(normalize);
    renderList();
    $('#freshness').textContent = '自上次读取 · ' + new Date().toLocaleTimeString('zh-CN', { hour12: false });
    $('#listSummary').textContent = afterSummary(state.data.length);
    buildLangStrip();
  } catch (e) {
    state.data = [];
    setStatus(emptyMarkup('⚠️ 抓取失败', '可能触发了 GitHub 限流或网络异常。'));
  }
}

function normalize(r) {
  return {
    full_name: r.full_name || r.name,
    name: (r.name || r.full_name || '').split('/').pop(),
    owner: r.owner || (r.full_name || '').split('/')[0],
    owner_avatar_url: r.owner_avatar_url || r.ownerAvatar || '',
    description: r.description || '暂无描述',
    language: r.language || '',
    topics: r.topics || [],
    stargazers_count: r.stars ?? r.stargazers_count ?? 0,
    forks_count: r.forks ?? r.forks_count ?? 0,
    open_issues_count: r.openIssues ?? r.open_issues_count ?? 0,
    pushed_at: r.pushedAt || r.pushed_at || '',
    created_at: r.createdAt || r.created_at || '',
    homepage: r.homepage || null,
    html_url: r.url || r.html_url || '',
    size: r.size || 0,
  };
}

/* ---------------- 渲染 ---------------- */
function renderList(reset = false) {
  const targetEl = trendingView.classList.contains('is-hidden') ? favListEl : listEl;
  const statusEl = trendingView.classList.contains('is-hidden') ? favStatus : listStatus;
  const list = currentList();

  if (!list.length) {
    setStatus(emptyMarkup('🕳️ 空空如也', '没有符合条件的项目，换个范围试试。'), statusEl);
    return;
  }
  clearStatus(statusEl);
  targetEl.innerHTML = '';

  // 逐行带入场动画
  list.forEach((r, i) => {
    const li = document.createElement('li');
    li.className = 'repo-row';
    li.dataset.fullname = r.full_name;
    li.innerHTML = rowMarkup(r, i + 1, isFav(r.full_name), currentListIsFavorites());
    targetEl.appendChild(li);
    requestAnimationFrame(() => setTimeout(() => li.classList.add('show'), i * 40));
  });
}

function currentList() {
  return favoritesView.classList.contains('is-hidden') ? state.data : state.favorites;
}
function currentListIsFavorites() {
  return !favoritesView.classList.contains('is-hidden');
}

function rowMarkup(r, rank, fav, isFavList) {
  const lang = r.language ? `<span class="dot-lang"></span><span class="lang-name">${esc(r.language)}</span>` : '';
  const topics = (r.topics || []).slice(0, 4).map((t) => `<span class="topic">${esc(t)}</span>`).join('');
  return `
    <div class="rank ${rank <= 3 ? 'is-top' : ''}">${rank}</div>
    <div class="row-main">
      <div class="row-top">
        ${r.owner_avatar_url ? `<img class="repo-avatar" src="${esc(r.owner_avatar_url)}" alt="" loading="lazy"/>` : ''}
        ${isFavList ? '' : `<a class="repo-name" href="${esc(r.html_url)}" target="_blank" rel="noreferrer" onclick="event.stopPropagation()">${esc(r.full_name)}</a>`}
      </div>
      <p class="row-desc">${esc(r.description)}</p>
      ${topics ? `<div class="row-topics">${topics}</div>` : ''}
      <div class="row-meta">
        ${lang ? `<span class="meta-item">${lang}</span>` : ''}
        <span class="meta-item"><b>★ ${fmt(r.stargazers_count)}</b></span>
        <span class="meta-item">⑂ ${fmt(r.forks_count)}</span>
        <span class="meta-item"><b>${fmt(r.open_issues_count)}</b> issues</span>
        ${r.pushed_at ? `<span class="meta-time">更新 ${timeAgo(r.pushed_at)}</span>` : ''}
      </div>
    </div>
    <div class="row-side">
      ${isFavList ? `<a class="external-link" href="${esc(r.html_url || r.full_name)}" target="_blank" rel="noreferrer" title="打开仓库">↗</a>` : ''}
      <button class="fav-btn ${fav ? 'is-fav' : ''}" data-fav title="${fav ? '取消收藏' : '收藏'}">${fav ? '★' : '☆'}</button>
    </div>`;
}

/* ---------------- 标签与控件 ---------------- */
function buildLangStrip() {
  const strip = $('#langStrip');
  const langs = new Set(TOP_LANGS);
  state.data.forEach((r) => r.language && langs.add(r.language));
  const chips = [{ label: '✨ 全部', value: '' }].concat(
    [...langs].filter(Boolean).sort().map((l) => ({ label: l, value: l }))
  );
  strip.innerHTML = chips.map((c) =>
    `<button class="lang-chip ${state.lang === c.value ? 'is-active' : ''}" data-lang="${esc(c.value)}">${esc(c.label)}</button>`
  ).join('');
}

/* ---------------- 详情抽屉 ---------------- */
async function openDetail(repo) {
  $('#drawerTitle').textContent = repo.full_name;
  $('#drawerBody').innerHTML = '  <div class="list-status">加载仓库详情…</div>';
  openDrawer();
  let data = repo;
  const full = repo.full_name || repo.name;
  try {
    if (state.mode === 'proxy') {
      const [owner, name] = full.split('/');
      const r = await fetch(`/api/repo/${owner}/${name}`);
      if (r.ok) { const j = await r.json(); data = normalize(j.repo); }
    } else {
      const r = await fetch(`${GH_API}/repos/${full}`, { headers: { Accept: 'application/vnd.github+json' } });
      if (r.ok) { const j = await r.json(); data = normalize(j); }
    }
  } catch { /* 保留列表数据兜底 */ }
  state.detailSource = data;
  $('#drawerBody').innerHTML = detailMarkup(data, isFav(data.full_name || full));
}

function detailMarkup(r, fav) {
  const lang = r.language ? `<span class="chips"><span class="chip-mini">● ${esc(r.language)}</span></span>` : '';
  const topics = (r.topics || []).slice(0, 6).map((t) => `<span class="chip-mini">#${esc(t)}</span>`).join('');
  const home = r.homepage ? `<div class="detail-row"><span>官网</span><span><a href="${esc(r.homepage)}" target="_blank" rel="noreferrer">${esc(r.homepage)}</a></span></div>` : '';
  return `
    <div class="detail-head">
      ${r.owner_avatar_url ? `<img class="detail-avatar" src="${esc(r.owner_avatar_url)}" alt=""/>` : '<div class="detail-avatar"></div>'}
      <div>
        <div class="detail-full"><a href="${esc(r.html_url)}" target="_blank" rel="noreferrer">${esc(r.full_name)}</a></div>
        <div class="detail-owner">@${esc(r.owner)}</div>
      </div>
    </div>
    <p class="detail-desc">${esc(r.description)}</p>
    <div class="detail-stats">
      <div class="dstat"><div class="v">★ ${fmt(r.stargazers_count)}</div><div class="k">Stars</div></div>
      <div class="dstat"><div class="v">⑂ ${fmt(r.forks_count)}</div><div class="k">Forks</div></div>
      <div class="dstat"><div class="v">⚑ ${fmt(r.open_issues_count)}</div><div class="k">Issues</div></div>
    </div>
    ${lang}
    ${topics ? `<div class="chips">${topics}</div>` : ''}
    <div class="detail-row"><span>默认分支</span><span class="mono">${esc(r.default_branch || 'main')}</span></div>
    <div class="detail-row"><span>代码体积</span><span>${fmtKB(r.size)}</span></div>
    <div class="detail-row"><span>创建于</span><span>${esc((r.created_at || '').slice(0, 10))}</span></div>
    <div class="detail-row"><span>最近更新</span><span>${timeAgo(r.pushed_at)}</span></div>
    ${home}
    <div class="detail-actions">
      <a class="btn-primary" href="${esc(r.html_url)}" target="_blank" rel="noreferrer">在 GitHub 打开 ↗</a>
    </div>`;
}

/* ---------------- 视图切换 ---------------- */
function switchView(view) {
  const isFav = view === 'favorites';
  trendingView.classList.toggle('is-hidden', isFav);
  favoritesView.classList.toggle('is-hidden', !isFav);
  document.querySelectorAll('.nav-chip[data-view]').forEach((c) => c.classList.toggle('is-active', c.dataset.view === view));
  if (isFav) renderFavorites(); else renderList();
}

function renderFavorites() {
  if (!state.favorites.length) {
    setStatus(emptyMarkup('🤍 还没有收藏', '在榜单中点 ☆ 即可把项目收藏到这里，数据只保存在本地。'), favStatus);
    favListEl.innerHTML = '';
    return;
  }
  favListEl.innerHTML = '';
  state.favorites.forEach((r, i) => {
    const li = document.createElement('li');
    li.className = 'repo-row';
    li.innerHTML = rowMarkup(r, i + 1, true, true);
    favListEl.appendChild(li);
    requestAnimationFrame(() => setTimeout(() => li.classList.add('show'), i * 40));
  });
}

/* ---------------- 工具 ---------------- */
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function fmt(n) {
  n = Number(n) || 0;
  return n >= 1e6 ? (n / 1e6).toFixed(1) + 'm' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(n);
}
function fmtKB(kb) { return kb >= 1024 ? (kb / 1024).toFixed(1) + ' MB' : (kb || 0) + ' KB'; }
function timeAgo(iso) {
  if (!iso) return '—';
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 3600) return Math.max(1, Math.floor(s / 60)) + ' 分钟前';
  if (s < 86400) return Math.floor(s / 3600) + ' 小时前';
  if (s < 2592000) return Math.floor(s / 86400) + ' 天前';
  return Math.floor(s / 2592000) + ' 个月前';
}
function afterSummary(n) { return n + ' 个近期高成长仓库 · 已缓存 60s'; }
function setStatus(html, el = listStatus) { clearStatus(el); el.innerHTML = html; }
function clearStatus(el = listStatus) { el.innerHTML = ''; }
function spinnerMarkup(label) { return `<div class="spinner-wrap"><div class="spinner"></div><span>${esc(label)}</span></div>`; }
function emptyMarkup(icon, text) { return `<div class="empty-state"><span class="big">${icon}</span><div>${esc(text)}</div></div>`; }

function openDrawer() { $('#drawer').hidden = false; $('#drawerMask').hidden = false; requestAnimationFrame(() => $('#drawer').classList.add('open')); $('#drawer').setAttribute('aria-hidden', 'false'); }
function closeDrawer() { $('#drawer').classList.remove('open'); setTimeout(() => { $('#drawer').hidden = true; $('#drawerMask').hidden = true; }, 280); $('#drawer').setAttribute('aria-hidden', 'true'); }

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 2200);
}

/* ---------------- 事件绑定 ---------------- */
function bindEvents() {
  document.querySelectorAll('.seg-btn').forEach((b) =>
    b.addEventListener('click', () => {
      document.querySelectorAll('.seg-btn').forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      state.since = b.dataset.since;
      state.lang = '';
      syncSelects();
      loadTrending();
    })
  );

  $('#langSelect').addEventListener('change', (e) => {
    state.lang = e.target.value;
    loadTrending();
  });
  $('#sortSelect').addEventListener('change', (e) => {
    state.sort = e.target.value;
    loadTrending();
  });
  $('#refreshBtn').addEventListener('click', () => loadTrending());

  document.addEventListener('click', (e) => {
    const langChip = e.target.closest('.lang-chip');
    if (langChip) {
      document.querySelectorAll('.lang-chip').forEach((c) => c.classList.remove('is-active'));
      langChip.classList.add('is-active');
      state.lang = langChip.dataset.lang;
      $('#langSelect').value = state.lang;
      loadTrending();
      return;
    }
    const fav = e.target.closest('[data-fav]');
    if (fav) {
      const row = fav.closest('.repo-row');
      const full = row.dataset.fullname;
      const base = currentList();
      const repo = base.find((r) => (r.full_name || r.name) === full);
      if (repo) toggleFav(repo);
      return;
    }
    const chip = e.target.closest('[data-view]');
    if (chip) { e.preventDefault(); switchView(chip.dataset.view); return; }
    const row = e.target.closest('.repo-row');
    if (row && !e.target.closest('a')) {
      const full = row.dataset.fullname;
      const repo = (state.data.concat(state.favorites)).find((r) => (r.full_name || r.name) === full);
      if (repo) openDetail(repo);
    }
  });

  $('#drawerClose').addEventListener('click', closeDrawer);
  $('#drawerMask').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });
}

function syncSelects() {
  const sel = $('#langSelect');
  const opts = { '': '🌐 全部语言' };
  Object.keys(opts).forEach((k) => { if (![...sel.options].some((o) => o.value === k)) { const o = new Option(opts[k], k); sel.add(o); } });
  TOP_LANGS.forEach((l) => { if (![...sel.options].some((o) => o.value === l)) sel.add(new Option(l, l)); });
  sel.value = state.lang;
  $('#sortSelect').value = state.sort;
}

/* ---------------- 初始化 ---------------- */
(async function init() {
  syncSelects();
  await detectMode();
  bindEvents();
  persistFavs();
  $('#freshness').textContent = '模式：' + (state.mode === 'proxy' ? '本地代理' : 'GitHub 直连');
  loadTrending();
})();