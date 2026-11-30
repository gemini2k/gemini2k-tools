// 디버그: 한 페이지의 axe 위반 상세(node qa/lib/axe1.cjs /bmi.html [dark] [rule])
const { serve, launch, TOOLS_ROOT, EXTERNAL_BLOCK } = require('./common.cjs');
const path = require('path');
(async () => {
  const [u, scheme = 'light', rule] = process.argv.slice(2);
  const s = await serve(path.join(TOOLS_ROOT, 'distQA'), 8899); const b = await launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: scheme }); await ctx.route(EXTERNAL_BLOCK, (r) => r.abort());
  const pg = await ctx.newPage(); await pg.goto(s.base + '/' + u.replace(/^\//, ''), { waitUntil: 'load' }); await pg.waitForTimeout(300);
  await pg.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const v = await pg.evaluate(async (rule) => (await axe.run(document, rule ? { runOnly: { type: 'rule', values: [rule] } } : {})).violations.map((x) => ({ id: x.id, nodes: x.nodes.slice(0, 6).map((n) => n.target.join(' ') + ' :: ' + (n.any[0] || n.all[0] || {}).message) })), rule);
  console.log(JSON.stringify(v, null, 1)); await b.close(); s.srv.close();
})();
