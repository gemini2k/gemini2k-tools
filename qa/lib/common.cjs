// 품질 점검 공용: 정적 서버 · 브라우저 · 레지스트리 · 결과 기록
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm');

const TOOLS_ROOT = path.resolve(__dirname, '..', '..');
const QA_ROOT = path.resolve(__dirname, '..');

const MT = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.woff': 'font/woff', '.txt': 'text/plain', '.xml': 'application/xml',
};

/** dist 폴더를 정적으로 서빙. 404 요청은 missing 에 모은다(깨진 내부 자산 탐지용). */
function serve(root, port) {
  const missing = new Map();   // url -> count
  const srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    // /apps/(CyberChef·Excalidraw)는 빌드에서 빠지고 서버에 따로 올라가므로 저장소 apps/ 에서 서빙
    const f = p.startsWith('/apps/') && !fs.existsSync(path.join(root, p)) ? path.join(TOOLS_ROOT, p) : path.join(root, p);
    if (!f.startsWith(root) && !f.startsWith(path.join(TOOLS_ROOT, 'apps'))) { r.writeHead(403); return r.end(); }
    fs.readFile(f, (e, d) => {
      if (e) { missing.set(p, (missing.get(p) || 0) + 1); r.writeHead(404); return r.end(); }
      const ext = path.extname(f).toLowerCase(), hd = { 'content-type': MT[ext] || 'application/octet-stream' };
      // 운영 nginx 와 같은 스크립트 CSP(Report-Only/강제)를 붙여, 위반을 점검에서 잡는다(cspTrack)
      if (ext === '.html') Object.assign(hd, scriptCsp());
      r.writeHead(200, hd);
      r.end(d);
    });
  });
  return new Promise((res) => srv.listen(port, '127.0.0.1', () => res({ srv, missing, base: 'http://127.0.0.1:' + port })));
}

function chromePath() {
  const c = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean);
  for (const p of c) if (fs.existsSync(p)) return p;
  throw new Error('크롬을 찾을 수 없음 — CHROME_PATH 환경변수로 지정');
}

async function launch() {
  const { chromium } = require('playwright-core');
  return chromium.launch({
    executablePath: chromePath(),
    args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'],
  });
}

/** 외부 호출 차단(광고·분석·지도타일·CDN) — 점검은 로컬 자산만으로 */
const EXTERNAL_BLOCK = /googlesyndication|googletagmanager|google-analytics|doubleclick|tile\.|openstreetmap|vworld|cdn\.|unpkg|fonts\.googleapis|fonts\.gstatic/;

/** 페이지 열기 — 장시간 실행 중 일시 지연(타임아웃) 오탐을 막기 위해 1회 재시도 */
async function gotoRetry(pg, url, timeout = 25000) {
  try { return await pg.goto(url, { waitUntil: 'load', timeout }); }
  catch (e) { if (!/Timeout/.test(e.message)) throw e; return pg.goto(url, { waitUntil: 'load', timeout: timeout * 2 }); }
}

/** tools.js 레지스트리 로드(window.TOOLS) */
function registry() {
  const src = fs.readFileSync(path.join(TOOLS_ROOT, 'tools.js'), 'utf8');
  const ctx = { window: {} };
  vm.runInNewContext(src, ctx);
  return ctx.window.TOOLS;
}

/** QA_LANGS=ko,en 이면 그 언어판만. QA_PAGES=a.html,b.html 이면 그 페이지만(모든 언어판) — 재점검용 */
const ONLY_PAGES = process.env.QA_PAGES ? new Set(process.env.QA_PAGES.split(',').map((x) => x.trim().replace(/^\//, ''))) : null;

/** 배포 dist 의 점검 대상 페이지 목록(언어판 포함) */
const ONLY_LANGS = process.env.QA_LANGS ? process.env.QA_LANGS.split(',').map((x) => (x.trim() === 'ko' ? '' : x.trim())) : null;
function pageList(dist, { langs = ONLY_LANGS || ['', 'en', 'zh', 'ja'] } = {}) {
  const out = [];
  for (const lg of langs) {
    const dir = path.join(dist, lg);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith('.html') || f === 'offline.html') continue;
      if (ONLY_PAGES && !ONLY_PAGES.has(f)) continue;
      out.push((lg ? '/' + lg : '') + '/' + f);
    }
  }
  return out;
}

/** 예외 목록(qa/allow.json): { "<check>": { "<대상>": "사유" } } */
function allow() {
  const p = path.join(QA_ROOT, 'allow.json');
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : {};
}

/** 약속에 시간 제한 — 페이지 하나가 끝나지 않아 점검 전체가 무한정 멈추는 것을 막는다(2026-12-05) */
function withTimeout(p, ms, what) {
  let t;
  return Promise.race([p, new Promise((_, rej) => { t = setTimeout(() => rej(new Error('시간초과(' + Math.round(ms / 1000) + 's): ' + what)), ms); })])
    .finally(() => clearTimeout(t));
}

/** 진행 표시 — 오래 걸리는 단계가 '멈춘 것'처럼 보이지 않게 stderr 로 주기 출력.
 *  TTY 면 한 줄 갱신, 아니면(로그 파일 등) QA_PROGRESS_SEC(기본 30초)마다 한 줄. QA_PROGRESS=0 이면 끔. */
function progress(label, total) {
  const t0 = Date.now(), tty = process.stderr.isTTY, every = (Number(process.env.QA_PROGRESS_SEC) || 30) * 1000;
  let done = 0, last = 0;
  const fmt = () => { const s = Math.round((Date.now() - t0) / 1000); return `    · ${label} ${done}/${total} (${Math.floor(s / 60)}분${s % 60}초)`; };
  const out = (force) => {
    if (process.env.QA_PROGRESS === '0') return;
    const now = Date.now();
    if (tty) { if (force || now - last > 500) { process.stderr.write('\r' + fmt() + '   '); last = now; } }
    else if (force || now - last >= every) { process.stderr.write(fmt() + '\n'); last = now; }
  };
  last = tty ? 0 : t0;
  return { tick() { done++; out(false); }, end() { out(true); if (tty && process.env.QA_PROGRESS !== '0') process.stderr.write('\n'); } };
}

/** 운영 보안 헤더(deploy/security-headers.conf)에서 스크립트 CSP 줄을 읽어 { 헤더이름: 값 } 으로 — 정책의 출처는 그 파일 하나 */
let _csp;
function scriptCsp() {
  if (_csp) return _csp;
  _csp = {};
  const conf = fs.readFileSync(path.join(TOOLS_ROOT, 'deploy', 'security-headers.conf'), 'utf8');
  for (const m of conf.matchAll(/^add_header (Content-Security-Policy(?:-Report-Only)?) "([^"]*script-src[^"]*)"/gm)) _csp[m[1].toLowerCase()] = m[2];
  return _csp;
}

/** 브라우저 컨텍스트에 CSP 위반 감지 심기 — 위반 시 콘솔에 '[CSPV] 지시어 차단대상' 경고. 점검기는 콘솔에서 '[CSPV]'를 모은다 */
async function cspTrack(ctx) {
  await ctx.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (e) => {
      console.warn('[CSPV] ' + (e.effectiveDirective || e.violatedDirective) + ' ' + (e.blockedURI || '(inline)') + (e.disposition === 'report' ? ' (report-only)' : ''));
    });
  });
}

/** 목록을 n개씩 동시에 처리(작업 순서·결과 순서는 보장하지 않음) */
async function pool(list, n, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: Math.max(1, Math.min(n, list.length)) }, async () => {
    while (i < list.length) { const k = i++; await fn(list[k], k); }
  }));
}

module.exports = { TOOLS_ROOT, QA_ROOT, serve, launch, registry, pageList, allow, EXTERNAL_BLOCK, gotoRetry, withTimeout, progress, pool, scriptCsp, cspTrack };
