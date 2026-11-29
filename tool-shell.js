/* 도구 페이지 공용 셸 — 반복되는 body 크롬(헤더/뒤로가기/푸터/토스트)을 주입.
   SEO·AdSense 핵심(head 의 title·meta·canonical·og·stylesheet·ga.js·i18n.js·AdSense 로더)은
   각 페이지에 정적으로 둔다. 셸은 본문 바깥 크롬만 담당 → 헤더/푸터 전역 변경이 이 한 파일로.

   도구 페이지 사용법 (body):
     <div class="toolwrap"> <h1>..</h1> <p class="sub">..</p> <div class="card">..</div> </div>
     <script src="tool-shell.js"></script>      // ← 본문 뒤, 도구 로직 스크립트보다 먼저
     <script> ...도구 로직... </script>
   헤더/뒤로가기/푸터/토스트(#toast)는 이 셸이 자동 생성한다. */
(function(){
  var LOGO = '<svg class="mk" viewBox="0 0 32 32" width="30" height="30" role="img" aria-label="빛의여행" data-i18n-aria="shell.site">'
    + '<defs><linearGradient id="lg" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">'
    + '<stop stop-color="#15C39A"/><stop offset=".5" stop-color="#1AA3E0"/><stop offset="1" stop-color="#3D7BF0"/>'
    + '</linearGradient></defs><rect width="32" height="32" rx="9" fill="url(#lg)"/>'
    + '<path d="M25.5 3.6 L26.5 6.5 L29.4 7.5 L26.5 8.5 L25.5 11.4 L24.5 8.5 L21.6 7.5 L24.5 6.5 Z" fill="#fff"/>'
    + '<text x="15.5" y="22.2" text-anchor="middle" font-family="\'Pretendard Variable\',Pretendard,system-ui,sans-serif" font-size="12.5" font-weight="800" letter-spacing="-.5" fill="#fff">G2K</text></svg>';

  var HEADER = '<header class="top"><div class="top-in">'
    + '<a class="logo" href="index.html">' + LOGO + ' <span class="logo-t" data-i18n="shell.site">빛의여행(gemini2k) 도구</span></a>'
    + '<nav>'
    + '<button id="themeBtn" class="theme-btn" type="button" aria-label="theme">🌙</button>'
    + '<select id="langsel" aria-label="language" style="padding:.4rem .6rem;border:1px solid var(--border);border-radius:8px;background:var(--surface);font-family:inherit;font-size:.88rem;color:var(--text);">'
    + '<option value="ko">한국어</option><option value="en">English</option>'
    + '<option value="zh">中文</option><option value="ja">日本語</option></select>'
    + '<span class="nav-sep" aria-hidden="true"></span>'
    + '<a href="https://gemini2k.kr" target="_blank" rel="noopener" data-i18n="nav.blog">블로그</a>'
    + '</nav></div></header>';

  var BACK = '<a class="back" href="index.html" data-i18n="back">← 전체 도구</a>';

  // 카테고리 푸터 내비 — 전 페이지에서 카테고리 랜딩페이지로 연결(내부링크·크롤성). 레지스트리 카테고리와 동기.
  var CATNAV = [['text','텍스트'],['calc','계산기'],['convert','변환기'],['gen','생성기'],['image','이미지'],
    ['pdf','PDF'],['doc','문서'],['dev','개발자'],['data','데이터'],['viz','시각화'],['time','시간'],
    ['pii','개인정보'],['security','보안·진단'],['audit','감리·검증'],['gis','GIS'],['health','건강'],
    ['game','게임'],['fortune','심리·운세']];
  var CATNAV_HTML = '<nav class="footcats" aria-label="categories">'
    + CATNAV.map(function(c){ return '<a href="cat-'+c[0]+'.html" data-i18n="cat.'+c[1]+'">'+c[1]+'</a>'; }).join('')
    + '</nav>';

  var FOOTER = '<footer class="foot"><div class="foot-in">'
    + '<span>© <span data-i18n="shell.site">빛의여행(gemini2k) 도구</span></span><span data-i18n="foot.tail">· 모든 처리는 브라우저에서</span>'
    + '<a href="mailto:gemini2k@naver.com" data-i18n="foot.contact">· 문의 gemini2k@naver.com</a>'
    + '<a href="privacy.html" data-i18n="foot.policy">· 개인정보처리방침</a>'
    + '<a href="about.html" data-i18n="foot.about">· 소개</a><a href="terms.html" data-i18n="foot.terms">· 이용약관</a><a href="contact.html" data-i18n="foot.contactpage">· 문의하기</a>'
    + '<span class="sp"></span><a href="index.html" data-i18n="foot.more">다른 도구 보기 →</a>'
    + '</div>' + CATNAV_HTML + '</footer>';

  var TOAST = '<div class="toast" id="toast"></div>';

  // 관련 도구 섹션 — 레지스트리(window.TOOLS) 기반. related(선별) → 같은 카테고리 자동 보완.
  function relatedHtml(){
    var T = window.TOOLS; if (!T || !T.length) return '';
    var file = location.pathname.split('/').pop() || 'index.html';
    var cur = null; for (var i=0;i<T.length;i++){ if (T[i].h===file){ cur=T[i]; break; } }
    if (!cur) return '';
    var byKey = function(k){ for (var j=0;j<T.length;j++) if (T[j].key===k) return T[j]; return null; };
    var keys = [], add = function(k){ if (k && k!==cur.key && keys.indexOf(k)<0 && byKey(k)) keys.push(k); };
    var next = {}; (cur.related||[]).forEach(function(k){ next[k]=1; add(k); });
    for (var c=0;c<T.length;c++){ if (T[c].cat===cur.cat) add(T[c].key); }
    keys = keys.slice(0,6);
    if (!keys.length) return '';
    var cards = keys.map(function(k){ var t=byKey(k);
      return '<a class="relcard" href="'+t.h+'">'
        + '<span class="relic '+t.chip+'">'+t.ic+'</span>'
        + '<span class="reltxt"><b data-i18n="tool.'+t.key+'.t"></b><i data-i18n="tool.'+t.key+'.d"></i></span>'
        + (next[k] ? '<span class="relnext" data-i18n="rel.next">다음 단계</span>' : '')
        + '</a>';
    }).join('');
    return '<section class="relsec"><div class="relsec-h"><span aria-hidden="true">🔗</span>'
      + '<span data-i18n="rel.title">관련 도구</span></div><div class="relgrid">'+cards+'</div></section>';
  }

  // 도움말(.toolhelp) 고정 소제목을 i18n 키로 연결 — 외국어판에서 제목·소제목이 번역되도록.
  var HELP_H3 = {'무엇을 하는 도구인가':'th.what','언제 쓰나':'th.when','사용 방법':'th.how','결과 해석':'th.result','주의할 점':'th.caution','자주 묻는 질문':'th.faq'};
  function helpHeads(){
    var box = document.querySelector('.toolhelp'); if (!box) return;
    box.querySelectorAll('h3').forEach(function(h){ var k = HELP_H3[h.textContent.trim()]; if (k && !h.hasAttribute('data-i18n')) h.setAttribute('data-i18n', k); });
    var h2 = box.querySelector('h2'), T = window.TOOLS;
    if (h2 && T && !h2.querySelector('[data-i18n]') && / 사용 안내$/.test(h2.textContent.trim())){
      var file = location.pathname.split('/').pop() || 'index.html';
      for (var i=0;i<T.length;i++) if (T[i].h === file){
        var name = h2.textContent.trim().replace(/ 사용 안내$/, '');   // 한국어는 원래 제목 그대로 유지
        h2.innerHTML = '<span data-i18n="tool.'+T[i].key+'.t">'+name.replace(/</g,'&lt;')+'</span> <span data-i18n="th.guide">사용 안내</span>';
        break;
      }
    }
  }

  function build(){
    var body = document.body; if (!body) return;
    if (!document.querySelector('header.top'))
      body.insertAdjacentHTML('afterbegin', HEADER);
    var tw = document.querySelector('.toolwrap') || document.querySelector('.wrap');
    if (tw && !tw.querySelector('.back'))
      tw.insertAdjacentHTML('afterbegin', BACK);
    if (tw && !tw.querySelector('.relsec'))
      tw.insertAdjacentHTML('beforeend', relatedHtml());
    if (!document.querySelector('footer.foot'))
      body.insertAdjacentHTML('beforeend', FOOTER);
    if (!document.getElementById('toast'))
      body.insertAdjacentHTML('beforeend', TOAST);
    if (window.initThemeToggle) window.initThemeToggle(document.getElementById('themeBtn'));
    helpHeads();
    // 모바일/인앱 브라우저 파일 업로드 호환: 터치 기기에서 파일 input 을 드롭존 위 투명 오버레이로 만들어
    // 탭하면 '네이티브' 파일 선택창이 열리게 한다(인앱 브라우저는 JS input.click() 을 막는 경우가 많음).
    // 데스크톱은 기존 동작(드래그·JS클릭) 유지.
    try {
      if (('ontouchstart' in window) || (navigator.maxTouchPoints > 0)) {
        var fis = document.querySelectorAll('input[type="file"]');
        for (var fi = 0; fi < fis.length; fi++) {
          var inp = fis[fi];
          var zone = (inp.closest && inp.closest('.drop')) ||
            (inp.parentElement && inp.parentElement.querySelector && inp.parentElement.querySelector('.drop')) ||
            document.querySelector('.drop');
          if (!zone || zone === inp || inp.dataset.akOverlay) continue;
          if (zone.tagName === 'LABEL') continue; // label[for] 은 네이티브로 동작하므로 오버레이 불필요
          if (zone.querySelector('button, a, select')) continue; // 버튼 등 상호작용 요소가 있는 드롭존은 가리지 않도록 제외
          if (getComputedStyle(zone).position === 'static') zone.style.position = 'relative';
          inp.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;cursor:pointer;z-index:3;margin:0;padding:0;display:block;';
          inp.dataset.akOverlay = '1';
          if (inp.parentNode !== zone) zone.appendChild(inp);
          inp.addEventListener('click', function (e) { e.stopPropagation(); }); // .drop 의 JS click 핸들러 중복 방지
        }
      }
    } catch (e) {}
    // 이미 i18n apply 가 끝난 뒤(readyState!=='loading')라면 주입한 크롬을 다시 번역.
    // 아직 'loading' 이면 i18n 의 DOMContentLoaded apply 가 알아서 처리한다.
    if (document.readyState !== 'loading' && window.setLang && window.curLang) setLang(curLang());
  }

  if (document.body) build();
  else document.addEventListener('DOMContentLoaded', build);
})();

/* 숫자 입력 범위 가드 — 페이지마다 따로 막지 않고 input[type=number] 의 min/max 속성을 공통 적용.
   - 입력 중(input): min 이 0 이상인 칸에 음수가 들어오면 부호를 뗀다(붙여넣기 포함). 도구 로직보다 먼저(캡처) 실행.
   - 입력 완료(change): min/max 밖이면 범위 끝값으로 맞추고 input 이벤트를 다시 보내 재계산.
     (입력 중에는 하한을 강제하지 않는다 — "15"를 치려고 "1"을 친 순간 min=10 으로 바뀌면 안 되므로) */
(function(){
  function num(el){ return el && el.tagName === 'INPUT' && el.type === 'number' && !el.readOnly; }
  document.addEventListener('input', function(e){
    var el = e.target; if (!num(el) || el.min === '' || +el.min < 0) return;
    var v = parseFloat(el.value); if (v < 0) el.value = String(-v);
  }, true);
  document.addEventListener('change', function(e){
    var el = e.target; if (!num(el) || el.value === '') return;
    var v = parseFloat(el.value); if (isNaN(v)) return;
    var c = v;
    if (el.min !== '' && !isNaN(+el.min) && c < +el.min) c = +el.min;
    if (el.max !== '' && !isNaN(+el.max) && c > +el.max) c = +el.max;
    if (c !== v){ el.value = String(c); el.dispatchEvent(new Event('input', { bubbles:true })); }
  }, true);
})();

/* 무거운 라이브러리 비동기 로드 — 셸·본문이 먼저 뜨고, 라이브러리는 뒤에서 받는다.
   loadVendor('/vendor/x/x.js', onReady, statusEl[, '2.8MB'])
   - statusEl: 불러오는 동안 안내 문구를 보여줄 요소(결과 영역 등). 완료되면 비우고 onReady 호출.
   - 같은 src 를 여러 번 불러도 한 번만 받는다. 실패 시 statusEl 에 안내. */
(function(){
  var MSG = {
    ko:['라이브러리를 불러오는 중…','라이브러리를 불러오지 못했습니다. 네트워크를 확인하고 새로고침하세요.'],
    en:['Loading library…','Could not load the library. Check your connection and reload.'],
    zh:['正在加载库…','无法加载库。请检查网络后刷新页面。'],
    ja:['ライブラリを読み込み中…','ライブラリを読み込めませんでした。接続を確認して再読み込みしてください。']
  };
  function msg(i){ var l = (window.curLang && window.curLang()) || 'ko'; return (MSG[l] || MSG.ko)[i]; }
  var pending = {};
  window.loadVendor = function(src, onReady, statusEl, size){
    var shown = false;
    if (statusEl){ statusEl.textContent = msg(0) + (size ? ' (' + size + ')' : ''); statusEl.setAttribute('aria-busy','true'); shown = true; }
    function done(){ if (shown){ statusEl.textContent = ''; statusEl.removeAttribute('aria-busy'); } if (onReady) onReady(); }
    function fail(){ if (statusEl){ statusEl.textContent = '⚠️ ' + msg(1); statusEl.removeAttribute('aria-busy'); } }
    var p = pending[src];
    if (!p){
      p = pending[src] = { state:0, ok:[], ng:[] };
      var s = document.createElement('script'); s.src = src; s.async = true;
      s.onload = function(){ p.state = 1; p.ok.forEach(function(f){ f(); }); };
      s.onerror = function(){ p.state = 2; delete pending[src]; p.ng.forEach(function(f){ f(); }); };
      document.head.appendChild(s);
    }
    if (p.state === 1) done(); else { p.ok.push(done); p.ng.push(fail); }
  };
})();

/* 통합 계정(/auth) — 머리말 로그인 버튼 + 작업 저장 바.
   - 로그인 힌트 쿠키(g2k_li)가 있을 때만 /auth/api/me 호출(비회원은 추가 요청 0).
   - 작업 저장: 레지스트리 항목에 save:1 인 도구만. .toolwrap 안의 id 가 있는 입력칸 값을 계정에 저장·복원. */
(function(){
  var ON = /^https?:$/.test(location.protocol);
  function L(k, ko){ var v = window.t ? t(k) : ''; return (v && v !== k) ? v : ko; }
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return ESC[c]; }); }
  function here(){ return location.pathname + location.search; }
  function hasHint(){ return /(?:^|;\s*)g2k_li=1/.test(document.cookie); }
  function api(path, opt){
    opt = opt || {}; opt.credentials = 'same-origin';
    opt.headers = Object.assign({ accept: 'application/json' }, opt.headers || {});
    return fetch('/auth' + path, opt).then(function(r){
      return r.json().catch(function(){ return {}; }).then(function(j){
        if (!r.ok) { var e = new Error(j.error || r.status); e.status = r.status; throw e; }
        return j;
      });
    });
  }
  var meP = null;
  function me(){
    if (!meP) meP = (ON && hasHint()) ? api('/api/me').then(function(j){ return j.user; }).catch(function(){ return null; }) : Promise.resolve(null);
    return meP;
  }
  function curTool(){
    var T = window.TOOLS || [], f = location.pathname.split('/').pop() || 'index.html';
    for (var i = 0; i < T.length; i++) if (T[i].h === f) return T[i];
    return null;
  }
  function relang(){ if (window.setLang && window.curLang) setLang(curLang()); }

  // ── 머리말 버튼 ──
  function headerBtn(){
    var nav = document.querySelector('header.top nav');
    if (!nav || document.getElementById('acctBtn')) return;
    var a = document.createElement('a');
    a.id = 'acctBtn'; a.className = 'acct-btn';
    a.href = '/auth/login?return=' + encodeURIComponent(here());
    a.setAttribute('data-i18n', 'acct.login'); a.textContent = L('acct.login', '로그인');
    var sep = nav.querySelector('.nav-sep'); nav.insertBefore(a, sep || null);
    me().then(function(u){
      if (!u) return;
      a.removeAttribute('data-i18n'); a.href = '/auth/account';
      a.textContent = '👤 ' + u.nickname; a.title = L('acct.my', '내 계정');
    });
  }

  // ── 작업 저장 바 ──
  var SKIP = /^(file|password|hidden|button|submit|reset|image)$/i;
  function fields(root){
    var out = [], els = root.querySelectorAll('input[id], textarea[id], select[id]');
    for (var i = 0; i < els.length; i++){
      var el = els[i];
      if (el.closest('.savebar, .toolhelp, .relsec, header, footer')) continue;
      if (el.tagName === 'INPUT' && SKIP.test(el.type)) continue;
      out.push(el);
    }
    return out;
  }
  function snapshot(root){
    var o = {};
    fields(root).forEach(function(el){
      if (el.type === 'checkbox' || el.type === 'radio') o[el.id] = { c: el.checked };
      else if (el.multiple) o[el.id] = { m: [].map.call(el.selectedOptions, function(x){ return x.value; }) };
      else o[el.id] = el.value;
    });
    return o;
  }
  function restore(o){
    Object.keys(o || {}).forEach(function(id){
      var el = document.getElementById(id); if (!el) return;
      var v = o[id];
      if (v && typeof v === 'object' && 'c' in v) el.checked = !!v.c;
      else if (v && typeof v === 'object' && v.m) [].forEach.call(el.options, function(op){ op.selected = v.m.indexOf(op.value) >= 0; });
      else el.value = v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }
  function stamp(){
    var d = new Date(), p = function(n){ return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  // 저장 이름 → 서버 키(영숫자·._- 64자 이내). 이름 원문은 값 안에 함께 저장.
  function keyOf(nm){ return encodeURIComponent(nm).replace(/%/g, '.').slice(0, 64); }

  function saveBar(){
    var tool = curTool(), tw = document.querySelector('.toolwrap');
    if (!tool || !tool.save || !tw || tw.querySelector('.savebar')) return;
    var box = document.createElement('section');
    box.className = 'savebar';
    box.setAttribute('aria-label', L('save.title', '작업 저장'));
    var anchor = tw.querySelector('.toolhelp') || tw.querySelector('.relsec');
    tw.insertBefore(box, anchor || null);
    var ns = tool.key, names = {};

    function guest(){
      box.innerHTML = '<span class="sv-ic" aria-hidden="true">☁</span>'
        + '<span class="sv-t" data-i18n="save.guest">로그인하면 이 도구의 입력 내용을 저장해 다른 기기에서도 불러올 수 있습니다.</span>'
        + '<a class="sv-btn" href="/auth/login?return=' + encodeURIComponent(here()) + '" data-i18n="save.loginbtn">로그인하고 저장</a>';
      relang();
    }
    function member(){
      box.innerHTML = '<span class="sv-ic" aria-hidden="true">☁</span>'
        + '<input class="sv-name" id="svName" maxlength="40" aria-label="' + esc(L('save.name', '저장 이름')) + '" placeholder="' + esc(L('save.name', '저장 이름')) + '">'
        + '<button type="button" class="sv-btn" id="svSave">' + esc(L('save.save', '저장')) + '</button>'
        + '<select class="sv-list" id="svList" aria-label="' + esc(L('save.list', '저장한 작업')) + '"></select>'
        + '<button type="button" class="sv-btn g" id="svLoad">' + esc(L('save.load', '불러오기')) + '</button>'
        + '<button type="button" class="sv-btn g" id="svDel">' + esc(L('save.del', '삭제')) + '</button>'
        + '<span class="sv-st" id="svSt" role="status" aria-live="polite"></span>';
      var name = box.querySelector('#svName'), list = box.querySelector('#svList'), st = box.querySelector('#svSt');
      function msg(m, bad){ st.textContent = m; st.className = 'sv-st' + (bad ? ' bad' : ''); }
      function err(e){
        var s = e && e.status;
        msg(s === 413 ? L('save.toolarge', '저장 한도를 넘었습니다(건당 256KB·전체 5MB·500건).')
          : s === 401 ? L('save.relogin', '다시 로그인해 주세요.')
          : L('save.fail', '처리하지 못했습니다. 잠시 후 다시 시도하세요.'), true);
      }
      function label(k){ try { return names[k] || decodeURIComponent(k.replace(/\./g, '%')); } catch (x) { return k; } }
      function refresh(sel){
        return api('/api/data/' + encodeURIComponent(ns)).then(function(j){
          var items = j.items || [];
          list.innerHTML = items.length
            ? items.map(function(it){ return '<option value="' + esc(it.k) + '">' + esc(label(it.k)) + '</option>'; }).join('')
            : '<option value="">' + esc(L('save.empty', '저장한 작업 없음')) + '</option>';
          if (sel) list.value = sel;
        }).catch(err);
      }
      name.value = stamp();
      box.querySelector('#svSave').onclick = function(){
        var nm = (name.value || '').trim() || stamp(), key = keyOf(nm);
        var data = JSON.stringify({ v: 1, name: nm, at: Date.now(), fields: snapshot(tw) });
        names[key] = nm; msg('…');
        api('/api/data/' + encodeURIComponent(ns) + '/' + encodeURIComponent(key), {
          method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ v: data }),
        }).then(function(){ msg(L('save.saved', '저장했습니다.')); return refresh(key); }).catch(err);
      };
      box.querySelector('#svLoad').onclick = function(){
        var k = list.value; if (!k) return;
        api('/api/data/' + encodeURIComponent(ns) + '/' + encodeURIComponent(k)).then(function(j){
          var o = JSON.parse(j.v); restore(o.fields); name.value = o.name || ''; msg(L('save.loaded', '불러왔습니다.'));
        }).catch(err);
      };
      box.querySelector('#svDel').onclick = function(){
        var k = list.value; if (!k) return;
        if (!confirm(L('save.confirmdel', '선택한 저장 작업을 삭제할까요?'))) return;
        api('/api/data/' + encodeURIComponent(ns) + '/' + encodeURIComponent(k), { method: 'DELETE' })
          .then(function(){ msg(L('save.deleted', '삭제했습니다.')); return refresh(); }).catch(err);
      };
      refresh();
    }
    guest();
    me().then(function(u){ if (u) member(); });
  }

  function init(){ headerBtn(); saveBar(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
