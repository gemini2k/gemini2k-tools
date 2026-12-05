// 운영 서버 보안 헤더 점검(라이브 HTTPS 응답) — 네트워크 필요
'use strict';
const ORIGIN = process.env.QA_ORIGIN || 'https://gemini2k.co.kr';
const URLS = ['/', '/loan.html', '/en/', '/style.css', '/auth/me'];

const REQUIRED_HTML = [
  ['strict-transport-security', /max-age=\d{7,}/i, 'HSTS(1년 이상) 없음'],
  ['x-content-type-options', /nosniff/i, 'X-Content-Type-Options: nosniff 없음'],
  ['referrer-policy', /strict-origin|no-referrer|same-origin/i, 'Referrer-Policy 없음'],
  ['content-security-policy', /frame-ancestors|default-src/i, 'Content-Security-Policy 없음'],
  ['permissions-policy', /./, 'Permissions-Policy 없음', 'warn'],
];

module.exports = async function run() {
  const P = [];
  const add = (target, issue, severity = 'error') => P.push({ target, issue, severity });
  for (const u of URLS) {
    let r;
    try { r = await fetch(ORIGIN + u, { redirect: 'manual' }); } catch (e) { add(u, '접속 실패: ' + e.message); continue; }
    const h = (k) => r.headers.get(k) || '';
    const isHtml = /text\/html/.test(h('content-type'));
    if (/nginx\/\d|apache\/\d/i.test(h('server'))) add(u, '서버 버전 노출: ' + h('server'), 'warn');
    if (h('x-powered-by')) add(u, 'X-Powered-By 노출: ' + h('x-powered-by'), 'warn');
    if (isHtml) {
      for (const [k, re, msg, sev] of REQUIRED_HTML) if (!re.test(h(k))) add(u, msg, sev || 'error');
      const csp = h('content-security-policy');
      if (csp && !/object-src\s+'none'/.test(csp)) add(u, "CSP에 object-src 'none' 없음", 'warn');
      if (csp && !/base-uri/.test(csp)) add(u, 'CSP에 base-uri 없음', 'warn');
      // 2단계: 스크립트 출처 허용목록(강제 또는 Report-Only 관찰 중) — deploy/security-headers.conf 와 같아야 한다
      const want = require('../lib/common.cjs').scriptCsp();
      const live = { 'content-security-policy': csp, 'content-security-policy-report-only': h('content-security-policy-report-only') };
      for (const [k, v] of Object.entries(want)) if (!(live[k] || '').includes(v)) add(u, k + ' 의 script-src 가 저장소(deploy/security-headers.conf)와 다름 — 서버 snippet 미반영?');
      if (!/script-src/.test(csp + live['content-security-policy-report-only'])) add(u, 'CSP script-src 없음(2단계 미적용)', 'warn');
      if (!/charset=utf-8/i.test(h('content-type'))) add(u, 'Content-Type 에 charset 없음', 'warn');
    } else if (!/nosniff/i.test(h('x-content-type-options'))) add(u, 'X-Content-Type-Options: nosniff 없음', 'warn');
  }
  // http → https 리다이렉트
  try {
    const r = await fetch(ORIGIN.replace('https:', 'http:') + '/', { redirect: 'manual' });
    if (!(r.status === 301 || r.status === 308) || !/^https:/.test(r.headers.get('location') || '')) add('http://', 'HTTP→HTTPS 영구 리다이렉트 아님(' + r.status + ')');
  } catch (e) { add('http://', '접속 실패: ' + e.message, 'warn'); }
  return { total: URLS.length + 1, problems: P };
};
