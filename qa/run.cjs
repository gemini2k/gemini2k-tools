#!/usr/bin/env node
// 품질 자동점검 실행기 — 기준은 qa/QUALITY.md
//   node qa/run.cjs                 전체(빌드 → static·sweep·a11y·save·vectors·headers)
//   node qa/run.cjs --only=sweep,vectors
//   node qa/run.cjs --no-build      기존 distQA 재사용
//   node qa/run.cjs --dist=dist2    다른 빌드 산출물 점검
//   QA_PAGES=bmi.html,vat.html node qa/run.cjs --only=sweep,a11y   특정 페이지만 재점검
//   QA_LANGS=ko node qa/run.cjs --only=sweep                       특정 언어판만(ko,en,zh,ja)
// 결과: qa/reports/<시각>.md·.json, 오류(error)가 1건이라도 있으면 종료코드 1
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { TOOLS_ROOT, QA_ROOT, serve, launch } = require('./lib/common.cjs');

const ALL = ['static', 'sweep', 'a11y', 'save', 'vectors', 'headers'];
const NEEDS_BROWSER = new Set(['sweep', 'a11y', 'save', 'vectors']);
const arg = (k) => { const a = process.argv.find((x) => x.startsWith('--' + k)); return a ? (a.split('=')[1] ?? true) : undefined; };
const only = arg('only') ? String(arg('only')).split(',') : ALL;
const distName = arg('dist') || 'distQA';
const dist = path.join(TOOLS_ROOT, distName);

function loadAllow() {
  const p = path.join(QA_ROOT, 'allow.json');
  if (!fs.existsSync(p)) return [];
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  return JSON.parse(fs.readFileSync(p, 'utf8')).allow
    .filter((a) => a.reason && (!a.until || a.until >= today))   // 사유 없거나 기한 지난 예외는 무효
    .map((a) => ({ ...a, t: new RegExp(a.target), i: new RegExp(a.issue || '.') }));
}

(async () => {
  const t0 = Date.now();
  const needDist = only.some((c) => c !== 'headers');
  if (needDist && !arg('dist') && !arg('no-build')) {
    process.stdout.write('▶ 빌드(' + distName + ') ... ');
    execFileSync(process.execPath, ['build.mjs'], { cwd: TOOLS_ROOT, env: { ...process.env, DIST_DIR: distName }, stdio: ['ignore', 'ignore', 'inherit'] });
    console.log('완료');
  }
  if (needDist && !fs.existsSync(dist)) { console.error('dist 없음: ' + dist); process.exit(2); }

  let server, browser;
  if (only.some((c) => NEEDS_BROWSER.has(c))) {
    server = await serve(dist, 8900 + Math.floor(Math.random() * 90));
    browser = await launch();
  }
  const allowList = loadAllow();
  const results = {};
  for (const c of ALL.filter((x) => only.includes(x))) {
    const s = Date.now();
    process.stdout.write('▶ ' + c.padEnd(8) + ' ... ');
    try {
      const r = await require('./checks/' + c + '.cjs')({ dist, base: server && server.base, browser });
      for (const p of r.problems) {
        const a = allowList.find((x) => x.check === c && x.t.test(p.target) && x.i.test(p.issue));
        if (a) { p.allowed = a.reason; }
      }
      results[c] = { ...r, sec: Math.round((Date.now() - s) / 1000) };
    } catch (e) {
      results[c] = { total: 0, problems: [{ target: c, issue: '점검기 자체 오류: ' + e.message, severity: 'error' }], sec: 0 };
    }
    const pr = results[c].problems.filter((p) => !p.allowed);
    console.log(`대상 ${results[c].total} · 오류 ${pr.filter((p) => p.severity === 'error').length} · 경고 ${pr.filter((p) => p.severity !== 'error').length} (${results[c].sec}s)`);
  }
  if (browser) await browser.close();
  if (server) server.srv.close();

  // 보고서
  const stamp = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 19).replace(/[-:T]/g, '').replace(/^(\d{8})/, '$1-');
  fs.mkdirSync(path.join(QA_ROOT, 'reports'), { recursive: true });
  const md = ['# 품질 점검 보고서 ' + stamp, '', '| 점검 | 대상 | 오류 | 경고 | 예외 | 시간 |', '|---|---:|---:|---:|---:|---:|'];
  let errors = 0;
  for (const [c, r] of Object.entries(results)) {
    const pr = r.problems.filter((p) => !p.allowed), e = pr.filter((p) => p.severity === 'error').length;
    errors += e;
    md.push(`| ${c} | ${r.total} | ${e} | ${pr.length - e} | ${r.problems.length - pr.length} | ${r.sec}s |`);
  }
  for (const [c, r] of Object.entries(results)) {
    const pr = r.problems.filter((p) => !p.allowed);
    if (!pr.length) continue;
    md.push('', '## ' + c);
    const byIssue = {};
    for (const p of pr) { const k = p.severity + ' · ' + (p.rule || p.issue.replace(/[:(][\s\S]*$/, '').trim()); (byIssue[k] = byIssue[k] || []).push(p); }
    for (const [k, ps] of Object.entries(byIssue).sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
      md.push('', `### ${k} — ${ps.length}건`);
      for (const p of ps.slice(0, 40)) md.push(`- \`${p.target}\` ${p.issue}`);
      if (ps.length > 40) md.push(`- … 외 ${ps.length - 40}건 (JSON 참고)`);
    }
  }
  const base = path.join(QA_ROOT, 'reports', stamp);
  fs.writeFileSync(base + '.md', md.join('\n') + '\n');
  fs.writeFileSync(base + '.json', JSON.stringify({ stamp, results }, null, 1));
  console.log(`\n${errors ? '✗' : '✓'} 오류 ${errors}건 · 보고서 ${path.relative(TOOLS_ROOT, base)}.md · ${Math.round((Date.now() - t0) / 1000)}s`);
  process.exit(errors ? 1 : 0);
})();
