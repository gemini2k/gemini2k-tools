// 작업 저장 왕복: save:1 도구마다 입력칸 값을 바꿔 스냅샷 → 새로고침 → 복원 → 값이 그대로이고 오류가 없는지
// (account.js 의 수집 규칙과 같게 유지할 것)
'use strict';
const { registry, EXTERNAL_BLOCK } = require('../lib/common.cjs');

const COLLECT = `(() => {
  const SKIP = /^(file|password|hidden|button|submit|reset|image)$/i;
  const tw = document.querySelector('.toolwrap'); if (!tw) return null;
  return [...tw.querySelectorAll('input[id], textarea[id], select[id]')].filter(el =>
    !el.closest('.savebar, .toolhelp, .relsec, header, footer') && !(el.tagName === 'INPUT' && SKIP.test(el.type)));
})()`;
const READ = `(() => { const els = ${COLLECT}; if (!els) return null; const o = {}; for (const el of els) o[el.id] = (el.type === 'checkbox' || el.type === 'radio') ? { c: el.checked } : el.value; return o; })()`;
const MUTATE = `(() => { const els = ${COLLECT}; if (!els) return 0; let i = 0;
  for (const el of els) { i++;
    if (el.disabled || el.readOnly) continue;
    if (el.type === 'checkbox') el.checked = !el.checked;
    else if (el.type === 'radio') continue;
    else if (el.tagName === 'SELECT') { if (el.options.length > 1) el.selectedIndex = el.options.length - 1; }
    else if (el.type === 'number') { const mn = el.min !== '' ? +el.min : 0, mx = el.max !== '' ? +el.max : mn + 100; el.value = String(Math.min(mx, Math.max(mn, Math.round((mn + mx) / 2) || 7))); }
    else if (el.type === 'date') el.value = '2026-03-15';
    else if (el.type === 'time') el.value = '09:30';
    else if (el.type === 'datetime-local') el.value = '2026-03-15T09:30';
    else if (el.type === 'month') el.value = '2026-03';
    else if (el.type === 'color') el.value = '#336699';
    else if (el.type === 'range') { el.value = el.max || '50'; }
    else if (el.type === 'email') el.value = 'test' + i + '@example.com';
    else if (el.type === 'url') el.value = 'https://example.com/' + i;
    else el.value = (el.tagName === 'TEXTAREA' ? 'G2K 저장시험 ' + i + '\\n둘째 줄' : 'G2K' + i);
    el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
  } return i; })()`;

module.exports = async function run({ base, browser }) {
  const P = [];
  const add = (target, issue, severity = 'error') => P.push({ target, issue, severity });
  const list = registry().filter((t) => t.save).map((t) => t.h);
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  await ctx.route(EXTERNAL_BLOCK, (r) => r.abort());
  for (const h of list) {
    const pg = await ctx.newPage();
    const errs = []; pg.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
    pg.on('dialog', (d) => d.dismiss().catch(() => {}));
    try {
      await pg.goto(base + '/' + h, { waitUntil: 'load', timeout: 25000 }); await pg.waitForTimeout(400);
      const n = await pg.evaluate(MUTATE);
      if (!n) { add(h, '저장 대상 입력칸 없음(.toolwrap 안 id 입력칸)'); await pg.close(); continue; }
      await pg.waitForTimeout(250);
      const snap = await pg.evaluate(READ);
      await pg.reload({ waitUntil: 'load' }); await pg.waitForTimeout(400);
      await pg.evaluate((o) => { for (const id of Object.keys(o)) { const el = document.getElementById(id); if (!el) continue; const v = o[id];
        if (v && typeof v === 'object' && 'c' in v) el.checked = !!v.c; else el.value = v;
        el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } }, snap);
      await pg.waitForTimeout(400);
      const after = await pg.evaluate(READ);
      const diff = Object.keys(snap).filter((k) => JSON.stringify(snap[k]) !== JSON.stringify(after[k]));
      if (errs.length) add(h, 'JS 오류: ' + errs[0]);
      else if (diff.length) add(h, '복원 불일치: ' + diff.slice(0, 4).join(',') + ` (${diff.length}/${Object.keys(snap).length})`);
    } catch (e) { add(h, '실행 실패: ' + String(e.message).slice(0, 100)); }
    await pg.close();
  }
  await ctx.close();
  return { total: list.length, problems: P };
};
