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
    ['pdf','PDF'],['doc','문서'],['dev','개발자'],['data','데이터'],['viz','시각화'],['time','시간'],['device','기기·미디어'],
    ['pii','개인정보'],['security','보안·진단'],['audit','감리·검증'],['gis','GIS'],['health','건강'],
    ['game','게임'],['fortune','심리·운세']];
  var CATNAV_HTML = '<nav class="footcats" aria-label="categories">'
    + CATNAV.map(function(c){ return '<a href="cat-'+c[0]+'.html" data-i18n="cat.'+c[1]+'">'+c[1]+'</a>'; }).join('')
    + '</nav>';

  var FOOTER = '<footer class="foot"><div class="foot-in">'
    + '<span>© <span data-i18n="shell.site">빛의여행(gemini2k) 도구</span></span><span data-i18n="foot.tail">· 모든 처리는 브라우저에서</span>'
    + '<a href="mailto:gemini2k@naver.com" data-i18n="foot.contact">· 문의 gemini2k@naver.com</a>'
    + '<a href="privacy.html" class="foot-policy" data-i18n="foot.policy">· 개인정보 처리방침</a>'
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

/* 통합 계정 스크립트(account.js) 지연 로드 — 머리말 로그인 버튼·작업 저장 바. 같은 ?v= 버전으로 불러온다. */
(function(){
  var me = document.currentScript; if (!me || !me.src || document.getElementById('g2kAccountJs')) return;
  var s = document.createElement('script');
  s.id = 'g2kAccountJs'; s.async = true; s.src = me.src.replace(/tool-shell\.js/, 'account.js');
  document.head.appendChild(s);
})();

/* 외부 위젯(Quill·JSONEditor·x-spreadsheet·Gantt 등) 접근성 보정 — 페이지가 위젯 생성 뒤 호출.
   이름 없는 버튼엔 title/클래스명으로 aria-label, 레이블 없는 입력칸엔 placeholder/title/종류로 aria-label,
   스크롤 영역엔 tabindex=0. observe:true 면 위젯이 다시 그려질 때도 계속 적용. */
window.g2kA11yFix = function (root, opt) {
  root = typeof root === 'string' ? document.querySelector(root) : root;
  if (!root) return;
  function nameOf(el) {
    return (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || '').trim()
      || (el.querySelector('img[alt],svg[aria-label]') ? 'x' : '');
  }
  function fromClass(el) {
    var c = (el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className) || '';
    var m = String(c).split(/\s+/).map(function (k) { return k.replace(/^(ql|jsoneditor|x-spreadsheet)-/, ''); }).filter(function (k) { return k && !/^(active|selected|on|btn|button|label|picker-label)$/.test(k); })[0];
    var v = el.getAttribute('value') || el.getAttribute('data-value') || '';
    if (!m && el.parentElement && el.parentElement !== root) return fromClass(el.parentElement);   // 예: Quill 선택상자 라벨 → 부모(ql-color 등)
    return ((m || 'button') + (v ? ' ' + v : '')).replace(/[-_]/g, ' ');
  }
  function fix() {
    root.querySelectorAll('button, [role=button], a[href]').forEach(function (el) { if (!nameOf(el)) el.setAttribute('aria-label', fromClass(el)); });
    root.querySelectorAll('input, select, textarea').forEach(function (el) {
      if (/^(hidden|button|submit|reset|image)$/i.test(el.type) || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.closest('label')) return;
      if (el.id && document.querySelector('label[for="' + el.id + '"]')) return;
      el.setAttribute('aria-label', el.getAttribute('placeholder') || el.title || fromClass(el) || el.type);
    });
    root.querySelectorAll('*').forEach(function (el) {
      if (el.hasAttribute('tabindex') || el.scrollHeight <= el.clientHeight + 2 && el.scrollWidth <= el.clientWidth + 2) return;
      var o = getComputedStyle(el); if (/(auto|scroll)/.test(o.overflow + o.overflowX + o.overflowY) && !el.querySelector('a,button,input,select,textarea,[tabindex]')) el.setAttribute('tabindex', '0');
    });
  }
  fix();
  if (opt && opt.observe && window.MutationObserver) {
    var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(fix, 120); }).observe(root, { childList: true, subtree: true });
  }
};
