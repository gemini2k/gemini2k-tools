// 전체 페이지 스윕(모바일 390px): JS 오류 · 가로 넘침 · 깨진 자산 · 셸 구성요소 · 접근성 기본
'use strict';
const { registry, pageList, EXTERNAL_BLOCK } = require('../lib/common.cjs');

// 페이지 안에서 실행: 접근성·구성 기본 점검
const PROBE = () => {
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const name = (el) => (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || '').trim()
    || (el.getAttribute('aria-labelledby') || '').split(/\s+/).map((id) => (document.getElementById(id) || {}).textContent || '').join('').trim()
    || [...el.querySelectorAll('img[alt],svg[aria-label]')].map((i) => i.getAttribute('alt') || i.getAttribute('aria-label')).join('').trim();
  const out = {};
  out.over = document.documentElement.scrollWidth > innerWidth + 1;
  out.acct = !!document.getElementById('acctBtn');
  out.save = !!document.querySelector('.savebar');
  out.h1 = document.querySelectorAll('h1').length;
  out.noNameBtn = [...document.querySelectorAll('button, a[href], [role=button]')].filter((el) => vis(el) && !name(el)).map((el) => el.id || el.className || el.tagName).slice(0, 5);
  out.noLabel = [...document.querySelectorAll('input, select, textarea')].filter((el) => {
    if (/^(hidden|button|submit|reset|image)$/i.test(el.type) || !vis(el)) return false;
    if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.title) return false;
    if (el.id && document.querySelector('label[for="' + CSS.escape(el.id) + '"]')) return false;
    if (el.closest('label')) return false;
    return true;
  }).map((el) => el.id || el.name || el.type).slice(0, 5);
  out.noAlt = [...document.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt')).map((i) => (i.src || '').split('/').pop()).slice(0, 5);
  const ids = {}; document.querySelectorAll('[id]').forEach((el) => { ids[el.id] = (ids[el.id] || 0) + 1; });
  out.dupIds = Object.keys(ids).filter((k) => ids[k] > 1).slice(0, 5);
  // 터치 대상 최소 크기(24px, WCAG 2.2 AA 2.5.8) — 보이는 버튼만
  out.tiny = [...document.querySelectorAll('button, [role=button], input[type=checkbox], input[type=radio], select')].filter((el) => {
    if (!vis(el)) return false; const r = el.getBoundingClientRect(); return r.width < 24 && r.height < 24;
  }).map((el) => el.id || el.className || el.tagName).slice(0, 5);
  return out;
};

module.exports = async function run({ dist, base, browser }) {
  const P = [];
  const add = (target, issue, severity = 'error') => P.push({ target, issue, severity });
  const T = registry();
  const saveSet = new Set(T.filter((t) => t.save).map((t) => t.h));
  const list = pageList(dist);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.route(EXTERNAL_BLOCK, (r) => r.abort());
  for (const u of list) {
    const pg = await ctx.newPage();
    const errs = [], cerrs = [], bad = [];
    pg.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
    pg.on('console', (m) => { if (m.type() === 'error' && !/net::ERR_FAILED|Failed to load resource/.test(m.text())) cerrs.push(m.text().slice(0, 120)); });
    pg.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(base)) bad.push(r.status() + ' ' + r.url().slice(base.length)); });
    pg.on('dialog', (d) => d.dismiss().catch(() => {}));
    try {
      await pg.goto(base + u, { waitUntil: 'load', timeout: 25000 });
      await pg.waitForTimeout(300);
      const i = await pg.evaluate(PROBE);
      const f = u.split('/').pop();
      const isLang = /^\/(en|zh|ja)\//.test(u);
      if (errs.length) add(u, 'JS 오류: ' + errs[0]);
      if (cerrs.length) add(u, '콘솔 오류: ' + cerrs[0], 'warn');
      if (bad.length) add(u, '깨진 자산: ' + [...new Set(bad)].slice(0, 3).join(', '));
      if (i.over) add(u, '모바일(390px) 가로 넘침');
      if (!i.acct) add(u, '로그인 버튼(#acctBtn) 없음');
      if (saveSet.has(f) && !isLang && !i.save) add(u, '작업 저장 바 없음(save:1 도구)');
      if (!saveSet.has(f) && i.save) add(u, '예상치 않은 작업 저장 바');
      if (i.h1 !== 1) add(u, 'h1 개수 ' + i.h1 + '(1이어야 함)', 'warn');
      if (i.noNameBtn.length) add(u, '이름 없는 버튼/링크: ' + i.noNameBtn.join(', '));
      if (i.noLabel.length) add(u, '레이블 없는 입력칸: ' + i.noLabel.join(', '));
      if (i.noAlt.length) add(u, 'alt 없는 이미지: ' + i.noAlt.join(', '));
      if (i.dupIds.length) add(u, '중복 id: ' + i.dupIds.join(', '), 'warn');
      if (i.tiny.length) add(u, '24px 미만 터치 대상: ' + i.tiny.join(', '), 'warn');
    } catch (e) { add(u, '로드 실패: ' + String(e.message).slice(0, 100)); }
    await pg.close();
  }
  await ctx.close();
  return { total: list.length, problems: P };
};
