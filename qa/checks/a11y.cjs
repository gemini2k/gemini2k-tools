// 접근성 정밀 점검(axe-core, WCAG 2.2 A/AA) — 한국어판 전 페이지, 라이트 + 다크(명암비만)
//   2026-12-05: 전체 실행이 30분+ 걸리는데 진행 표시가 없어 '멈춤'으로 보이던 문제 →
//   진행 표시 + 페이지별 시간 제한(axe 가 끝나지 않는 페이지가 있어도 전체가 멈추지 않음) + 병렬(QA_A11Y_CONC, 기본 4)
'use strict';
const { pageList, EXTERNAL_BLOCK, gotoRetry, withTimeout, progress, pool } = require('../lib/common.cjs');
const AXE = require.resolve('axe-core/axe.min.js');

const IMPACT_SEV = { critical: 'error', serious: 'error', moderate: 'warn', minor: 'warn' };
const CONC = Math.max(1, Number(process.env.QA_A11Y_CONC) || 4);
const AXE_TIMEOUT = 60000;   // 가장 느린 페이지 실측 ~15초(2048·plotly) — 4배 여유

async function pass(browser, base, list, scheme, rules, add) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: scheme });
  await ctx.route(EXTERNAL_BLOCK, (r) => r.abort());
  const pr = progress('a11y ' + scheme, list.length);
  const opt = rules ? { runOnly: { type: 'rule', values: rules } }
    : { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }, resultTypes: ['violations'] };
  await pool(list, CONC, async (u) => {
    const pg = await ctx.newPage();
    pg.on('dialog', (d) => d.dismiss().catch(() => {}));
    try {
      await gotoRetry(pg, base + u);
      await pg.waitForTimeout(250);
      await withTimeout(pg.addScriptTag({ path: AXE }), 30000, 'axe 주입');
      const v = await withTimeout(pg.evaluate(async (o) => {
        const r = await window.axe.run(document, o);
        return r.violations.map((x) => ({ id: x.id, impact: x.impact, n: x.nodes.length, t: x.nodes.slice(0, 2).map((nd) => nd.target.join(' ')).join(' ; ') }));
      }, opt), AXE_TIMEOUT, 'axe 실행');
      for (const x of v) add(u, `[${scheme}] ${x.id} ×${x.n} (${x.t.slice(0, 90)})`, IMPACT_SEV[x.impact] || 'warn', x.id);
    } catch (e) { add(u, `[${scheme}] axe 실행 실패: ` + String(e.message).slice(0, 80), 'warn'); }
    await withTimeout(pg.close(), 15000, '탭 닫기').catch(() => {});
    pr.tick();
  });
  pr.end();
  await ctx.close();
}

module.exports = async function run({ dist, base, browser }) {
  const P = [];
  const add = (target, issue, severity, rule) => P.push({ target, issue, severity, rule });
  const list = pageList(dist, { langs: [''] });
  await pass(browser, base, list, 'light', null, add);
  await pass(browser, base, list, 'dark', ['color-contrast'], add);
  P.sort((a, b) => (a.target < b.target ? -1 : a.target > b.target ? 1 : 0));   // 병렬이라 순서가 섞이므로 보고서 안정화
  return { total: list.length * 2, problems: P };
};
