// 접근성 정밀 점검(axe-core, WCAG 2.2 A/AA) — 한국어판 전 페이지, 라이트 + 다크(명암비만)
'use strict';
const path = require('path');
const { pageList, EXTERNAL_BLOCK } = require('../lib/common.cjs');
const AXE = require.resolve('axe-core/axe.min.js');

const IMPACT_SEV = { critical: 'error', serious: 'error', moderate: 'warn', minor: 'warn' };

async function pass(browser, base, list, scheme, rules, add) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: scheme });
  await ctx.route(EXTERNAL_BLOCK, (r) => r.abort());
  for (const u of list) {
    const pg = await ctx.newPage();
    pg.on('dialog', (d) => d.dismiss().catch(() => {}));
    try {
      await pg.goto(base + u, { waitUntil: 'load', timeout: 25000 });
      await pg.waitForTimeout(250);
      await pg.addScriptTag({ path: AXE });
      const v = await pg.evaluate(async (opt) => {
        const r = await window.axe.run(document, opt);
        return r.violations.map((x) => ({ id: x.id, impact: x.impact, n: x.nodes.length, t: x.nodes.slice(0, 2).map((nd) => nd.target.join(' ')).join(' ; ') }));
      }, rules ? { runOnly: { type: 'rule', values: rules } } : { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }, resultTypes: ['violations'] });
      for (const x of v) add(u, `[${scheme}] ${x.id} ×${x.n} (${x.t.slice(0, 90)})`, IMPACT_SEV[x.impact] || 'warn', x.id);
    } catch (e) { add(u, `[${scheme}] axe 실행 실패: ` + String(e.message).slice(0, 80), 'warn'); }
    await pg.close();
  }
  await ctx.close();
}

module.exports = async function run({ dist, base, browser }) {
  const P = [];
  const add = (target, issue, severity, rule) => P.push({ target, issue, severity, rule });
  const list = pageList(dist, { langs: [''] });
  await pass(browser, base, list, 'light', null, add);
  await pass(browser, base, list, 'dark', ['color-contrast'], add);
  return { total: list.length * 2, problems: P };
};
