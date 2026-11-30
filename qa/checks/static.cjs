// 정적 점검(브라우저 없이): 레지스트리 정합 · 외부 의존 · 보안 마크업 · SEO 메타 · 라이선스 고지
'use strict';
const fs = require('fs'), path = require('path');
const { TOOLS_ROOT, registry, pageList } = require('../lib/common.cjs');

// 허용 외부 출처(광고·분석만). 그 밖의 스크립트·스타일은 자체 호스팅이 원칙(폐쇄망 호환·공급망 안전).
const ALLOWED_EXT = /^https:\/\/(pagead2\.googlesyndication\.com|www\.googletagmanager\.com|fundingchoicesmessages\.google\.com)\//;

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc); else if (e.name.endsWith('.html')) acc.push(p);
  }
  return acc;
}

module.exports = async function run({ dist }) {
  const P = [];
  const add = (target, issue, severity = 'error') => P.push({ target, issue, severity });
  const T = registry();
  const keys = new Set(T.map((t) => t.key));
  const srcFiles = walk(path.join(TOOLS_ROOT, 'src'));
  const srcByName = new Map(srcFiles.map((f) => [path.basename(f), f]));

  // 1) 레지스트리 정합
  const seenKey = new Set(), seenH = new Set();
  for (const t of T) {
    if (seenKey.has(t.key)) add('tools.js:' + t.key, '중복 key');
    if (seenH.has(t.h)) add('tools.js:' + t.key, '중복 href ' + t.h);
    seenKey.add(t.key); seenH.add(t.h);
    if (!srcByName.has(t.h)) add('tools.js:' + t.key, 'src 에 파일 없음: ' + t.h);
    for (const r of t.related || []) if (!keys.has(r)) add('tools.js:' + t.key, '없는 관련도구 key: ' + r);
    if (!t.cat) add('tools.js:' + t.key, 'cat 누락');
  }
  for (const [name, f] of srcByName) {
    if (f.includes(path.sep + '_site' + path.sep)) continue;
    if (!seenH.has(name)) add('src/' + path.relative(path.join(TOOLS_ROOT, 'src'), f).replace(/\\/g, '/'), '레지스트리에 없는 페이지(고아)', 'warn');
  }

  // 2) 소스 마크업: 외부 의존·혼합콘텐츠·새 창 링크
  for (const f of srcFiles) {
    const rel = 'src/' + path.relative(path.join(TOOLS_ROOT, 'src'), f).replace(/\\/g, '/');
    const h = fs.readFileSync(f, 'utf8');
    for (const m of h.matchAll(/<(script|link)\b[^>]*?\b(?:src|href)\s*=\s*["'](https?:\/\/[^"']+)["'][^>]*>/gi)) {
      const tag = m[0];
      if (m[1].toLowerCase() === 'link' && !/rel\s*=\s*["']?(stylesheet|preload|modulepreload)/i.test(tag)) continue;
      if (!ALLOWED_EXT.test(m[2])) add(rel, '외부 ' + m[1] + ' 로드(자체 호스팅 원칙 위반): ' + m[2]);
    }
    for (const m of h.matchAll(/\b(?:src|action)\s*=\s*["'](http:\/\/[^"']+)["']/gi)) add(rel, '혼합 콘텐츠(http): ' + m[1]);
    for (const m of h.matchAll(/<a\b[^>]*target\s*=\s*["']_blank["'][^>]*>/gi)) {
      if (!/rel\s*=\s*["'][^"']*noopener/i.test(m[0]) && !/rel\s*=\s*["'][^"']*noreferrer/i.test(m[0])) add(rel, 'target=_blank 에 rel=noopener 없음', 'warn');
    }
    if (/\beval\s*\(|new\s+Function\s*\(/.test([...h.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n'))) add(rel, '인라인 스크립트에 eval/new Function', 'warn');
  }

  // 3) 배포본(dist) SEO·기본 메타
  for (const u of pageList(dist)) {
    const h = fs.readFileSync(path.join(dist, u), 'utf8');
    const need = [
      [/<html[^>]*\blang=["'][a-z]{2}/i, 'html lang 없음'],
      [/<title>[^<]{3,}<\/title>/i, 'title 없음'],
      [/<meta[^>]+name=["']viewport["']/i, 'viewport 메타 없음'],
      [/<meta[^>]+name=["']description["'][^>]+content=["'][^"']{8,}/i, 'description 메타 없음'],
      [/<link[^>]+rel=["']canonical["']/i, 'canonical 없음'],
    ];
    for (const [re, msg] of need) if (!re.test(h)) add(u, msg, u.includes('privacy') || u.includes('terms') ? 'warn' : 'error');
    const tm = h.match(/<title>([^<]*)<\/title>/i);
    if (tm && tm[1].length > 70) add(u, 'title 70자 초과(' + tm[1].length + ')', 'warn');
    for (const m of h.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
      try { JSON.parse(m[1]); } catch (e) { add(u, 'JSON-LD 파싱 오류: ' + e.message.slice(0, 60)); }
    }
  }

  // 4) 라이선스 고지: vendor/ 각 폴더가 NOTICE 에 기재됐는지, 강한 카피레프트 금지
  const notice = fs.readFileSync(path.join(TOOLS_ROOT, 'NOTICE'), 'utf8');
  for (const d of fs.readdirSync(path.join(TOOLS_ROOT, 'vendor'))) {
    if (!notice.includes('vendor/' + d)) add('vendor/' + d, 'NOTICE 에 고지 없음');
  }
  // 번들 안에 숨은 강한 카피레프트(예: 전체 Turf 번들의 MarchingSquaresJS = AGPL) — 파일 본문까지 검사
  const vendorFiles = (d, acc = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) vendorFiles(p, acc); else if (/\.(m?js|css)$/.test(e.name)) acc.push(p); } return acc; };
  for (const f of vendorFiles(path.join(TOOLS_ROOT, 'vendor'))) {
    const s = fs.readFileSync(f, 'latin1');
    const m = s.match(/@license\s+(GNU Affero[^*\n]{0,40}|AGPL[^*\n]{0,20}|GPL-[23][^*\n]{0,20}|GNU General Public[^*\n]{0,30})/i);
    if (m && !/Lesser|LGPL|or\s+MIT|OR MIT/i.test(m[0])) add(path.relative(TOOLS_ROOT, f).replace(/\\/g, '/'), '번들에 강한 카피레프트 라이선스 코드: ' + m[1].trim());
  }
  for (const line of notice.split('\n')) {
    if (/라이선스:.*\bA?GPL/i.test(line) && !/LGPL|\bOR\b/.test(line)) add('NOTICE', '강한 카피레프트 라이선스 확인 필요: ' + line.trim().slice(0, 80), 'warn');
  }

  return { total: T.length + srcFiles.length, problems: P };
};
