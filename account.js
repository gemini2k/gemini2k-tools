/* 통합 계정(/auth) — 머리말 로그인 버튼 + 작업 저장 바.
   - 로그인 힌트 쿠키(g2k_li)가 있을 때만 /auth/api/me 호출(비회원은 추가 요청 0).
   - 작업 저장: 레지스트리 항목에 save:1 인 도구만. .toolwrap 안의 id 가 있는 입력칸 값을 계정에 저장·복원. */
(function(){
  var ON = /^https?:$/.test(location.protocol);
  function L(k, ko){ var f = window.i18nT || (typeof window.t === 'function' ? window.t : null); var v = f ? f(k) : ''; return (v && v !== k) ? v : ko; }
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
        + '<span class="sv-st" id="svSt" role="status" aria-live="polite"></span>'
        + '<span class="sv-note">' + esc(L('save.note', '저장하면 이 입력 내용이 내 계정(서버)에 보관됩니다. 다른 사람의 개인정보나 비밀번호·키 같은 비밀값은 저장하지 마세요.')) + '</span>';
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
