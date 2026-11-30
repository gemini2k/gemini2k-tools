// 계산 정확도: qa/vectors.json 의 시험값(공식·공식기관 기준으로 독립 계산한 기대값)과 도구 출력 비교
'use strict';
const fs = require('fs'), path = require('path');
const { QA_ROOT, EXTERNAL_BLOCK } = require('../lib/common.cjs');

const num = (s) => {
  const m = String(s).replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
  return m ? parseFloat(m[0]) : NaN;
};

module.exports = async function run({ base, browser }) {
  const P = [];
  const add = (target, issue, severity = 'error') => P.push({ target, issue, severity });
  const V = JSON.parse(fs.readFileSync(path.join(QA_ROOT, 'vectors.json'), 'utf8')).vectors;
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  await ctx.route(EXTERNAL_BLOCK, (r) => r.abort());
  let n = 0;
  for (const v of V) {
    const pg = await ctx.newPage();
    const errs = []; pg.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
    pg.on('dialog', (d) => d.dismiss().catch(() => {}));
    const tag = v.page + ' · ' + v.name;
    try {
      await pg.goto(base + '/' + v.page, { waitUntil: 'load', timeout: 25000 }); await pg.waitForTimeout(300);
      for (const st of v.steps) {
        if (st.click) await pg.click(st.click.startsWith('#') || st.click.includes('[') ? st.click : '#' + st.click);
        if (st.set) await pg.evaluate((o) => { for (const [id, val] of Object.entries(o)) { const el = document.getElementById(id); if (!el) throw new Error('입력칸 없음: ' + id);
          if (el.type === 'checkbox') el.checked = !!val; else el.value = val;
          el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } }, st.set);
        await pg.waitForTimeout(150);
      }
      for (const [id, exp] of Object.entries(v.expect)) {
        n++;
        const txt = await pg.evaluate((id) => { const el = document.getElementById(id); return el ? (('value' in el && el.tagName !== 'BUTTON') ? el.value : el.textContent) : null; }, id);
        if (txt === null) { add(tag, `출력 #${id} 없음`); continue; }
        if (typeof exp === 'number') {
          const got = num(txt), tol = v.tol ?? 0;
          if (!(Math.abs(got - exp) <= tol)) add(tag, `#${id} 기대 ${exp} ≠ 실제 ${got} (원문 "${String(txt).trim().slice(0, 40)}") — ${v.basis}`);
        } else if (!new RegExp(exp).test(txt)) add(tag, `#${id} 기대 /${exp}/ ≠ "${String(txt).trim().slice(0, 40)}" — ${v.basis}`);
      }
      if (errs.length) add(tag, 'JS 오류: ' + errs[0]);
    } catch (e) { add(tag, '실행 실패: ' + String(e.message).slice(0, 100)); }
    await pg.close();
  }
  await ctx.close();
  return { total: n, problems: P };
};
