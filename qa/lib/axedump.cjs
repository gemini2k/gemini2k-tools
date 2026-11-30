// 디버그: 여러 페이지의 color-contrast 위반을 fg/bg 색으로 덤프 (node qa/lib/axedump.cjs a.html,b.html light|dark)
const { serve, launch, TOOLS_ROOT, EXTERNAL_BLOCK } = require('./common.cjs');
const path = require('path');
(async () => {
  const [list, scheme = 'light', rule = 'color-contrast'] = process.argv.slice(2);
  const s = await serve(path.join(TOOLS_ROOT, 'distQA'), 8897); const b = await launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: scheme }); await ctx.route(EXTERNAL_BLOCK, (r) => r.abort());
  for (const u of list.split(',')) {
    const pg = await ctx.newPage(); pg.on('dialog', (d) => d.dismiss());
    await pg.goto(s.base + '/' + u, { waitUntil: 'load' }); await pg.waitForTimeout(400);
    await pg.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    const v = await pg.evaluate(async (rule) => (await axe.run(document, { runOnly: { type: 'rule', values: [rule] } })).violations.flatMap((x) => x.nodes.map((n) => { const d = (n.any[0] || {}).data || {}; return n.target.join(' ').slice(0, 70) + ' | ' + d.fgColor + ' on ' + d.bgColor + ' = ' + d.contrastRatio; })), rule);
    for (const l of v) console.log(u + ' | ' + l);
    await pg.close();
  }
  await b.close(); s.srv.close();
})();
