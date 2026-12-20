// ===== i18n overlay — 웹 풀스택 편성 =====
// index-fs.html · print-fs.html 전용. 반드시 i18n.js 뒤에 로드한다.
// (프론트 편성 overlay는 i18n-fe.js. 전역 이름 I18N_FE는 마크업 규약이 같아 그대로 쓴다.)
//
// i18n.js의 UI 사전은 클로저 안에 있어 밖에서 확장할 수 없다. 대신 i18n.js가 공개하는
// I18N.lang과 'langchange' 이벤트만 써서 문구를 "덮어쓰는" 방식으로 얹는다.
//   → i18n.js는 한 글자도 수정하지 않는다. (원본 index.html · print.html과 완전 분리)
//
// 이 편성은 국내 기업 지원용이라 한국어 단일이다. 언어 토글도 제거했고, 브라우저 언어가
// ja로 감지된 경우에도 ko로 고정한다 (데이터가 한국어 단일이라 UI만 일본어가 되면 어긋난다).
//
// 마크업 규약: 덮을 요소에는 data-i18n 대신 data-i18n-fe를 쓴다.
(function(){
  'use strict';

  var P = (window.FE_PROFILES && (window.FE_PROFILES[window.FE_COMPANY] || window.FE_PROFILES.default)) || {};

  var FE = {
    doc_title:'웹 풀스택 포트폴리오 · 곽대양',
    hero_role:P.role || '웹 풀스택 엔지니어',
    hero_tag:'현업의 일을 조사해 시스템으로 옮기고, 운영 전환까지 끝내는 풀스택 엔지니어',
    hero_intro1:P.headline || '',
    hero_intro2:'사람이 지켜보지 않고 도는 배치·연동·AI 에이전트는, 실패했을 때 데이터가 어떤 상태로 남고 그 사실을 누가 언제 알게 되는지까지 정해 두고 만듭니다. ' +
      '운영 DB를 바꾸는 일은 사람이 실행하는 생성문과 리허설로만 하고, AI 코딩 세션은 병렬로 쓰되 규칙과 훅으로 할 수 있는 일을 막아 둡니다. ' +
      '모호한 요구를 모호한 채로 진행하지 않고, 이해하지 못한 것은 만들지 않습니다.',
    sec5_en:'/* 풀스택 · 조사 → 설계 → 개발 → 운영 전환 */',
    // print-fs.html 전용
    p_summary:(P.headline || '') + ' ' +
      '현업 인터뷰로 요구사항을 뽑고, 데이터가 어디서 와서 어떤 계층을 거쳐 기록되는지를 먼저 그린 뒤, 실패했을 때 무엇이 남는지까지 설계합니다.',
    p_cover_eyebrow:'FULLSTACK PORTFOLIO',
    /* PAAR — 배경(P) · 해결(A) · 분석(A) · 결과(R). 공용 i18n.js 사전에 없는 키라 여기서 준다. */
    f_ana:'분석',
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
    // i18n.js의 applyStatic()이 매번 document.title을 data-doc-title로 덮으므로 여기서 다시 세팅한다.
    document.title = FE.doc_title;
  }

  // 공용 문구가 필요한 곳(print-fs.html처럼 JS로 문자열을 조립하는 페이지)을 위한 조회 함수.
  function t(k){
    if(FE[k] != null) return FE[k];
    return window.I18N ? window.I18N.t(k) : k;
  }

  // 한국어 고정 — 브라우저가 ja로 감지됐어도 ko로 되돌린다.
  try{ if(window.I18N && window.I18N.lang !== 'ko') window.I18N.set('ko'); }catch(e){}

  window.I18N_FE = { t:t, apply:apply, dict:FE };

  apply();
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ apply(); });
  window.addEventListener('langchange', function(){ apply(); });
})();
