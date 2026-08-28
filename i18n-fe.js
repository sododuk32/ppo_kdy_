// ===== i18n overlay — 프론트엔드 지원(기업 맞춤) 버전 =====
// index-fe.html · print-fe.html 전용. 반드시 i18n.js 뒤에 로드한다.
//
// i18n.js 의 UI 사전은 클로저 안에 있어 밖에서 확장할 수 없다. 대신 i18n.js 가 공개하는
// I18N.lang 과 'langchange' 이벤트만 써서 문구를 "덮어쓰는" 방식으로 얹는다.
//   → i18n.js 는 한 글자도 수정하지 않는다. (원본 index.html · print.html 과 완전 분리)
//
// 이 변형은 국내 기업 지원용이라 한국어 단일이다. 언어 토글도 제거했고, 브라우저 언어가
// ja 로 감지된 경우에도 ko 로 고정한다 (데이터가 한국어 단일이라 UI만 일본어가 되면 어긋난다).
//
// 마크업 규약: 덮을 요소에는 data-i18n 대신 data-i18n-fe 를 쓴다.
(function(){
  'use strict';

  var P = (window.FE_PROFILES && (window.FE_PROFILES[window.FE_COMPANY] || window.FE_PROFILES.default)) || {};

  var FE = {
    doc_title:'프론트엔드 포트폴리오 · 곽대양',
    hero_role:P.role || '프론트엔드 소프트웨어 엔지니어',
    hero_tag:'만들고 · 배포하고 · 계측하고 · 다시 고치는 프론트엔드 엔지니어',
    hero_intro1:P.headline || '',
    hero_intro2:'화면을 만드는 일과 그 화면이 무엇을 근거로 무엇을 보여줄지 정하는 일을 같은 일로 봅니다. ' +
      '상태를 서버에 둘지 클라이언트에 둘지 판단하는 데서 설계를 시작하고, 만든 뒤에는 사용자가 실제로 어디서 멈추는지를 계측해 다시 고칩니다. ' +
      '지난해에는 컨텍스트 엔지니어링을, 올해에는 하네스 엔지니어링을 실무에 도입해 Claude Code 기반 개발 사이클을 직접 구성해 쓰고 있습니다.',
    sec5_en:'/* 프론트엔드 · 설계 → 개발 → 배포 → 계측 → 개선 */',
    // print-fe.html 전용
    p_summary:(P.headline || '') + ' ' +
      '상태를 서버에 둘지 클라이언트에 둘지 판단하는 데서 설계를 시작하고, 만든 뒤에는 사용자가 실제로 어디서 멈추는지를 계측해 다시 고칩니다.',
    p_cover_eyebrow:'FRONTEND PORTFOLIO',
  };

  function apply(root){
    root = root || document;
    root.querySelectorAll('[data-i18n-fe]').forEach(function(el){
      var k = el.getAttribute('data-i18n-fe');
      if(FE[k] != null) el.textContent = FE[k];
      else if(window.I18N) el.textContent = window.I18N.t(k);   // 없는 키는 공용 사전으로 폴백
    });
    root.querySelectorAll('[data-i18n-fe-html]').forEach(function(el){
      var k = el.getAttribute('data-i18n-fe-html');
      if(FE[k] != null) el.innerHTML = FE[k];
      else if(window.I18N) el.innerHTML = window.I18N.t(k);
    });
    // i18n.js 의 applyStatic() 이 매번 document.title 을 data-doc-title 로 덮으므로 여기서 다시 세팅한다.
    document.title = FE.doc_title;
  }

  // 공용 문구가 필요한 곳(print-fe.html 처럼 JS로 문자열을 조립하는 페이지)을 위한 조회 함수.
  function t(k){
    if(FE[k] != null) return FE[k];
    return window.I18N ? window.I18N.t(k) : k;
  }

  // 한국어 고정 — 브라우저가 ja 로 감지됐어도 ko 로 되돌린다.
  try{ if(window.I18N && window.I18N.lang !== 'ko') window.I18N.set('ko'); }catch(e){}

  window.I18N_FE = { t:t, apply:apply, dict:FE };

  apply();
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ apply(); });
  window.addEventListener('langchange', function(){ apply(); });
})();
