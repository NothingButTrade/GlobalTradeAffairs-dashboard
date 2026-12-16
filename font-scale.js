/* ==========================================================================
   글로벌 철강통상 대시보드 - 공통 글자크기 조절 위젯 (font-scale.js)
   - 모든 대시보드 페이지 간 localStorage 설정 공유 (85% ~ 140%)
   - CSSStyleRule(px) 직접 스케일링으로 Chart.js 캔버스/지도 좌표 왜곡 없음
   ========================================================================== */
(function () {
  'use strict';
  if (window.__TRADE_FONT_SCALE_INIT__) return;
  window.__TRADE_FONT_SCALE_INIT__ = true;

  var STORAGE_KEY = 'trade_dashboard_font_scale_v1';
  var LEVELS = [0.85, 0.92, 1.0, 1.1, 1.2, 1.3, 1.4];
  var DEFAULT_SCALE = 1.0;
  var WIDGET_STYLE_ID = '__tradeFontScaleStyle';
  var FT_FONT_STYLE_ID = '__tradeFtTypographyStyle';
  var FT_FONT_LINK_ID = '__tradeFtGoogleFonts';
  var WIDGET_ID = '__tradeFontScaleWidget';

  function injectFtTypography() {
    if (!document.head) return;

    if (!document.getElementById(FT_FONT_LINK_ID)) {
      var pc1 = document.createElement('link');
      pc1.rel = 'preconnect';
      pc1.href = 'https://fonts.googleapis.com';
      document.head.appendChild(pc1);

      var pc2 = document.createElement('link');
      pc2.rel = 'preconnect';
      pc2.href = 'https://fonts.gstatic.com';
      pc2.crossOrigin = 'anonymous';
      document.head.appendChild(pc2);

      var fontLink = document.createElement('link');
      fontLink.id = FT_FONT_LINK_ID;
      fontLink.rel = 'stylesheet';
      fontLink.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;500;600;700;900&family=Playfair+Display:wght@400;600;700;800&display=swap';
      document.head.appendChild(fontLink);
    }

    if (!document.getElementById(FT_FONT_STYLE_ID)) {
      var ftStyle = document.createElement('style');
      ftStyle.id = FT_FONT_STYLE_ID;
      ftStyle.textContent =
        ':root{' +
          '--ft-font-serif:"Playfair Display","Noto Serif KR",Georgia,"Batang",serif;' +
          /* Financial Times Paper (#FFF1E5) + Slightly Deeper Box (#F3E2D1) + Nested Sand (#EAD7C4) */
          '--ft-paper:#fff1e5;' +
          '--ft-box:#f3e2d1;' +
          '--ft-box-deep:#ead7c4;' +
          '--ft-input:#fff8f2;' +
          '--ft-border:#d4c2b0;' +
          '--ft-border-strong:#bda995;' +
          '--ft-ink:#1a1817;' +
          '--ft-muted:#4d4845;' +
          '--ft-light:#6e6761;' +
          /* Global CSS variable overrides for all dashboards */
          '--bg:#fff1e5 !important;' +
          '--surface:#f3e2d1 !important;' +
          '--card:#f3e2d1 !important;' +
          '--surface-alt:#ead7c4 !important;' +
          '--border:#d4c2b0 !important;' +
          '--border-strong:#bda995 !important;' +
          '--text:#1a1817 !important;' +
          '--muted:#4d4845 !important;' +
          '--text-muted:#4d4845 !important;' +
          '--light:#6e6761 !important;' +
          '--text-light:#6e6761 !important;' +
          /* Harmonized FT accents (Navy, Deep Red, Deep Navy, Green - no purple) */
          '--primary:#163a5f !important;' +
          '--primary-dark:#102a4c !important;' +
          '--primary-light:#1e4a73 !important;' +
          '--primary-soft:#e1eaf2 !important;' +
          '--accent:#163a5f !important;' +
          '--blue:#163a5f !important;' +
          '--navy:#102a4c !important;' +
          '--emerald:#0d6e4e !important;' +
          '--emerald-soft:#dfeee7 !important;' +
          '--teal:#0d6e4e !important;' +
          '--teal-soft:#dfeee7 !important;' +
          '--danger:#990f3d !important;' +
          '--red:#990f3d !important;' +
          '--news-accent:#163a5f !important;' +
          '--news-soft:#e1eaf2 !important;' +
          '--remedy-accent:#990f3d !important;' +
          '--remedy-soft:#f3dce3 !important;' +
          '--quota-accent:#102a4c !important;' +
          '--quota-soft:#dce5ef !important;' +
          '--cbam-accent:#0d6e4e !important;' +
          '--cbam-soft:#dfeee7 !important;' +
        '}' +
        'html,body{' +
          'background-color:#fff1e5 !important;' +
          'background:#fff1e5 !important;' +
          'color:#1a1817 !important;' +
          '-webkit-font-smoothing:antialiased;' +
        '}' +
        'html,body,body *:not(code):not(pre):not(kbd):not(samp){' +
          'font-family:var(--ft-font-serif) !important;' +
        '}' +
        'h1,h2,h3,h4,.hero h1,.section-title h2,.card-info h3{' +
          'letter-spacing:-0.02em;' +
        '}' +
        'code,pre,kbd,samp{' +
          'font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace !important;' +
        '}' +
        'table,td,th,.hero-meta,.card-meta,.kpi-value,.stat-value{' +
          'font-variant-numeric:tabular-nums;' +
        '}' +
        /* Rectangular boxes & panels: slightly deeper than #FFF1E5 background */
        '.section-box,.card,.panel,.kpi-card,.stat-card,.kpi,.chart-card,.table-card,' +
        '.filter-bar,.summary-card,.summary-box,.box,.controls,.period-bar,.trq-meta-bar,.daily-picker-bar,' +
        '.cat-strip,.kw-panel,.tab-summary-box,.sub-tabs,' +
        '.bottom-nav,.mode-bar,.edition-note,.empty-box,.modal,.map-legend-bar{' +
          'background:#f3e2d1 !important;' +
          'background-color:#f3e2d1 !important;' +
          'border-color:#d4c2b0 !important;' +
        '}' +
        '.tab-summary-box,.summary-box{border-left:4px solid #163a5f !important;}' +
        /* 핵심요약 내 각 핵심내용 박스: light light beige */
        '.tab-summary-item,.summary-box .summary-item{' +
          'background:#faf3eb !important;' +
          'background-color:#faf3eb !important;' +
          'border:1px solid #dfd0c0 !important;' +
          'border-radius:8px;' +
          'padding:10px 12px;' +
        '}' +
        '.summary-toggle{background-color:#f6ece1 !important;color:#163a5f !important;border-color:#cbb9a6 !important;}' +
        /* Filter group container: clean warm light beige inside #f3e2d1 card */
        '.hier-filter-box{' +
          'background:#f8efe6 !important;' +
          'background-color:#f8efe6 !important;' +
          'border-color:#d4c2b0 !important;' +
        '}' +
        '.hier-child{border-left-color:#c5b3a0 !important;border-top-color:#d4c2b0 !important;}' +
        /* Gemini summary boxes: light light beige instead of light blue */
        '.ai-sum-box,.ai-summary-box,div[style*="background:#f8fbff"],div[style*="background: #f8fbff"]{' +
          'background:#faf3eb !important;' +
          'background-color:#faf3eb !important;' +
          'border-color:#dfd0c0 !important;' +
          'border-left:3.5px solid #163a5f !important;' +
        '}' +
        '.ai-sum-head,.ai-summary-head{color:#163a5f !important;}' +
        '.ai-sum-body,.ai-summary-text{color:#1a1817 !important;}' +
        '.btn-gemini{' +
          'background:#f6ece1 !important;' +
          'color:#163a5f !important;' +
          'border-color:#cbb9a6 !important;' +
        '}' +
        '.btn-gemini:hover,.btn-gemini:active{' +
          'background:#163a5f !important;' +
          'color:#fff8f2 !important;' +
          'border-color:#163a5f !important;' +
        '}' +
        /* World Map background: light light beige instead of light ocean blue */
        '.map-wrap{' +
          'background:#faf3eb !important;' +
          'background-color:#faf3eb !important;' +
          'border-color:#d4c2b0 !important;' +
        '}' +
        '.map-zoom button{' +
          'background:rgba(255,248,242,0.95) !important;' +
          'border-color:#c8b6a4 !important;' +
          'color:#1a1817 !important;' +
        '}' +
        '.map-zoom button:hover{background:#f3e2d1 !important;}' +
        /* Nested inner cards & sub-boxes: one subtle step deeper */
        '.menu-card,.sub-card,.sub-metrics,.duty-box,.info-grid,' +
        '.imp-reason,.dup-drawer,.finding-item,.disclaimer-box,footer.disclaimer-box{' +
          'background-color:#ead7c4 !important;' +
          'border-color:#cdb9a5 !important;' +
        '}' +
        /* 한국기업·포스코 그룹 영향 박스: light beige */
        '.ai-impact-box,.ai-impact-line,div[style*="background:#fffbeb"],div[style*="background: #fffbeb"]{' +
          'background:#f7ede2 !important;' +
          'background-color:#f7ede2 !important;' +
          'border-color:#d8c5b2 !important;' +
          'color:#4a2e19 !important;' +
        '}' +
        '.menu-card:hover,.sub-card:hover{' +
          'background-color:#fff6ed !important;' +
          'border-color:#163a5f !important;' +
        '}' +
        '.section-box.news-box{border-top-color:#163a5f !important;}' +
        '.section-box.remedy-box{border-top-color:#990f3d !important;}' +
        '.section-box.quota-box{border-top-color:#102a4c !important;}' +
        '.section-box.cbam-box{border-top-color:#0d6e4e !important;}' +
        '.remedy-box .menu-card:hover{border-color:#990f3d !important;}' +
        '.quota-box .menu-card:hover{border-color:#102a4c !important;}' +
        '.cbam-box .menu-card:hover{border-color:#0d6e4e !important;}' +
        '.menu-card.placeholder-card{background-color:#efe0d0 !important;border-color:#c6b4a2 !important;}' +
        /* Home section icons & card emojis: FT background mixed with white (softer cream-white) */
        '.section-box .section-icon,.news-box .section-icon,.remedy-box .section-icon,.quota-box .section-icon,.cbam-box .section-icon{' +
          'background-color:#fff8f2 !important;' +
          'border:1px solid #dfd0c2 !important;' +
        '}' +
        '.card-emoji{background-color:#fff8f2 !important;border-color:#d4c2b0 !important;}' +
        /* Daily News full-width tab bar (high contrast dark ink on light FT cream) */
        '.main-tabs:has(.main-tabs-inner){' +
          'background-color:#fff8f2 !important;' +
          'border-top:1px solid rgba(255,255,255,0.18) !important;' +
          'border-bottom:2px solid #d4c2b0 !important;' +
        '}' +
        '.main-tabs:has(.main-tabs-inner) .main-tab-btn{' +
          'color:#4d4845 !important;' +
          'background:transparent !important;' +
        '}' +
        '.main-tabs:has(.main-tabs-inner) .main-tab-btn:hover{' +
          'color:#1a1817 !important;' +
          'background:#f7ebe0 !important;' +
        '}' +
        '.main-tabs:has(.main-tabs-inner) .main-tab-btn.active{' +
          'color:#163a5f !important;' +
          'background:#f3e2d1 !important;' +
          'border-bottom-color:#990f3d !important;' +
        '}' +
        '.main-tabs:has(.main-tabs-inner) .main-tab-btn .t-cnt{' +
          'background:#e8d7c5 !important;' +
          'color:#33302e !important;' +
        '}' +
        '.main-tabs:has(.main-tabs-inner) .main-tab-btn.active .t-cnt{' +
          'background:#163a5f !important;' +
          'color:#fff8f2 !important;' +
        '}' +
        /* Authority / WTO Remedy dark-header pill switcher tabs */
        '.topbar > .main-tabs:not(:has(.main-tabs-inner)){' +
          'background-color:rgba(255,255,255,0.14) !important;' +
          'border:1px solid rgba(255,255,255,0.22) !important;' +
        '}' +
        '.topbar > .main-tabs:not(:has(.main-tabs-inner)) .main-tab-btn{' +
          'color:rgba(255,248,242,0.92) !important;' +
        '}' +
        '.topbar > .main-tabs:not(:has(.main-tabs-inner)) .main-tab-btn.active{' +
          'background-color:#fff8f2 !important;' +
          'color:#102a4c !important;' +
        '}' +
        /* Weekly News mode bar tabs */
        '.mode-btn{color:#4d4845 !important;}' +
        '.mode-btn.active{color:#163a5f !important;background:#fff8f2 !important;border-bottom-color:#990f3d !important;}' +
        /* Inputs & selects: warm crisp ivory for legibility */
        'input[type="text"],input[type="search"],select,.search,.select-box,.date-select,.table-select,.text-input{' +
          'background-color:#fff8f2 !important;' +
          'border-color:#c8b6a4 !important;' +
          'color:#1a1817 !important;' +
        '}' +
        /* Tables harmonized on FT wheat boxes */
        'table{border-color:#d4c2b0 !important;}' +
        'thead th{background-color:#e6d2be !important;color:#1a1817 !important;border-color:#c8b6a4 !important;}' +
        'tbody td{border-color:#dccab8 !important;}' +
        'tbody tr:hover{background-color:#faeede !important;}' +
        /* Secondary filter/tab buttons & chips (unselected: warm light beige, selected: FT accents) */
        '.chip,.filter-btn,.tab-btn,.pill-btn,.filter-toggle,.btn-origin,.btn-outline,.btn-link{' +
          'background-color:#fbf5ee !important;' +
          'border-color:#c9b7a5 !important;' +
          'color:#3d3835 !important;' +
        '}' +
        '.chip:hover,.filter-btn:hover,.tab-btn:hover,.pill-btn:hover,.filter-toggle:hover{' +
          'background-color:#f1e3d3 !important;' +
          'border-color:#163a5f !important;' +
          'color:#163a5f !important;' +
        '}' +
        '.pill-cnt{background-color:#eae0d5 !important;color:#4d4845 !important;}' +
        '.tab-btn.active,.chip.active,.pill-btn.active,.filter-btn.active,.filter-toggle.open{' +
          'background-color:#163a5f !important;' +
          'border-color:#163a5f !important;' +
          'color:#fff8f2 !important;' +
        '}' +
        '.pill-btn.active .pill-cnt,.tab-btn.active .tab-badge{' +
          'background-color:rgba(255,248,242,0.22) !important;' +
          'color:#fff8f2 !important;' +
        '}' +
        '.pill-btn.active.t-cvd{background-color:#0d6e4e !important;border-color:#0d6e4e !important;color:#fff8f2 !important;}' +
        '.pill-btn.active.s-mea{background-color:#102a4c !important;border-color:#102a4c !important;color:#fff8f2 !important;}' +
        '.pill-btn.active.s-inv{background-color:#990f3d !important;border-color:#990f3d !important;color:#fff8f2 !important;}' +
        '.pill-btn.kr-toggle{background-color:#f8e9ed !important;border-color:#d8a8b6 !important;color:#990f3d !important;}' +
        '.pill-btn.kr-toggle.active{background-color:#990f3d !important;border-color:#990f3d !important;color:#fff8f2 !important;}' +
        '.chip.active-red{background-color:#990f3d !important;border-color:#990f3d !important;color:#fff8f2 !important;}' +
        '.tab-summary-toggle,.btn-secondary{background-color:#f6ece1 !important;color:#163a5f !important;border-color:#cbb9a6 !important;}' +
        /* FT-harmonized pills */
        '.pill{background:#e2cfb9 !important;color:#2e2a27 !important;}' +
        '.pill.active{background:#163a5f !important;color:#fff8f2 !important;border-color:#163a5f !important;}' +
        '.pill-blue{background:#dce6f0 !important;color:#163a5f !important;}' +
        '.pill-teal{background:#f3dce3 !important;color:#990f3d !important;}' +
        '.pill-indigo{background:#d7e2ee !important;color:#102a4c !important;}' +
        '.pill-emerald{background:#d9ece3 !important;color:#0d6e4e !important;}' +
        '.pill-amber{background:#f3dce3 !important;color:#990f3d !important;}' +
        /* Remove any residual purple badge in CBAM */
        '.badge-region-DE{background:#dce5ef !important;color:#102a4c !important;}' +
        /* Hero & Topbar clean FT Claret hairline accent */
        '.hero,.topbar{border-bottom:3px solid #990f3d !important;}';
      document.head.appendChild(ftStyle);
    }

    if (window.Chart && window.Chart.defaults && window.Chart.defaults.font) {
      window.Chart.defaults.font.family = '"Playfair Display","Noto Serif KR",Georgia,"Batang",serif';
    }
  }

  var baseRuleSizes = new WeakMap();
  var currentScale = loadSavedScale();

  function loadSavedScale() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var n = parseFloat(raw);
      if (isFinite(n) && n >= 0.8 && n <= 1.5) return n;
    } catch (_) {}
    return DEFAULT_SCALE;
  }

  function saveScale(scale) {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(scale));
    } catch (_) {}
  }

  function walkRules(ruleList, scale) {
    if (!ruleList) return;
    for (var i = 0; i < ruleList.length; i++) {
      var rule = ruleList[i];
      if (rule.type === 1 && rule.style) {
        var fs = rule.style.fontSize;
        if (fs && fs.indexOf('px') !== -1) {
          var base = baseRuleSizes.get(rule);
          if (base === undefined) {
            var parsed = parseFloat(fs);
            if (!isFinite(parsed) || parsed <= 0) continue;
            base = parsed;
            baseRuleSizes.set(rule, base);
          }
          var prio = rule.style.getPropertyPriority('font-size');
          rule.style.setProperty('font-size', (base * scale).toFixed(2) + 'px', prio);
        }
      } else if (rule.cssRules) {
        walkRules(rule.cssRules, scale);
      }
    }
  }

  function applyScale(scale) {
    currentScale = scale;
    saveScale(scale);

    var sheets = document.styleSheets;
    for (var i = 0; i < sheets.length; i++) {
      var sheet = sheets[i];
      if (sheet.ownerNode && (sheet.ownerNode.id === WIDGET_STYLE_ID || sheet.ownerNode.id === FT_FONT_STYLE_ID)) continue;
      try {
        if (sheet.cssRules) walkRules(sheet.cssRules, scale);
      } catch (_) {
        // Cross-origin stylesheet: skip safely
      }
    }

    if (document.documentElement) {
      document.documentElement.style.fontSize = (16 * scale).toFixed(2) + 'px';
    }
    updateWidgetUI();
  }

  function nearestIndex(scale) {
    var bestIdx = 2;
    var bestDiff = 999;
    for (var i = 0; i < LEVELS.length; i++) {
      var d = Math.abs(LEVELS[i] - scale);
      if (d < bestDiff) {
        bestDiff = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function stepScale(delta) {
    var idx = nearestIndex(currentScale);
    var next = Math.max(0, Math.min(LEVELS.length - 1, idx + delta));
    applyScale(LEVELS[next]);
  }

  function updateWidgetUI() {
    var label = document.getElementById('__tfsLabel');
    var btnDown = document.getElementById('__tfsDown');
    var btnUp = document.getElementById('__tfsUp');
    if (!label) return;
    var pct = Math.round(currentScale * 100);
    label.textContent = pct + '%';
    label.title = '클릭하면 기본 크기(100%)로 복원합니다';
    var idx = nearestIndex(currentScale);
    if (btnDown) btnDown.disabled = idx <= 0;
    if (btnUp) btnUp.disabled = idx >= LEVELS.length - 1;
  }

  function mountWidget() {
    if (document.getElementById(WIDGET_ID)) return;

    var style = document.createElement('style');
    style.id = WIDGET_STYLE_ID;
    style.textContent =
      '#' + WIDGET_ID + '{' +
        'position:fixed;right:14px;bottom:14px;z-index:9999;' +
        'display:inline-flex;align-items:center;gap:2px;' +
        'padding:4px 6px;border-radius:999px;' +
        'background:rgba(16,42,76,0.94);color:#fff8f2;' +
        'border:1px solid rgba(255,255,255,0.22);' +
        'box-shadow:0 4px 14px rgba(15,23,42,0.25);' +
        'backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);' +
        'font-family:-apple-system,BlinkMacSystemFont,"Malgun Gothic","Apple SD Gothic Neo",sans-serif;' +
        'user-select:none;' +
      '}' +
      '#' + WIDGET_ID + ' button{' +
        'appearance:none;border:none;background:transparent;color:#fff;' +
        'font-size:12px;font-weight:700;line-height:1;cursor:pointer;' +
        'padding:6px 8px;border-radius:999px;transition:background .15s,opacity .15s;' +
      '}' +
      '#' + WIDGET_ID + ' button:hover:not(:disabled){background:rgba(255,255,255,0.18);}' +
      '#' + WIDGET_ID + ' button:disabled{opacity:0.35;cursor:default;}' +
      '#' + WIDGET_ID + ' #__tfsLabel{' +
        'min-width:44px;text-align:center;font-size:11.5px;font-weight:700;' +
        'color:#dbeafe;padding:6px 4px;' +
      '}' +
      '@media print{#' + WIDGET_ID + '{display:none !important;}}';
    document.head.appendChild(style);

    var wrap = document.createElement('div');
    wrap.id = WIDGET_ID;
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', '글자크기 조절');

    var btnDown = document.createElement('button');
    btnDown.id = '__tfsDown';
    btnDown.type = 'button';
    btnDown.textContent = '가-';
    btnDown.title = '글자 작게';
    btnDown.addEventListener('click', function () { stepScale(-1); });

    var btnReset = document.createElement('button');
    btnReset.id = '__tfsLabel';
    btnReset.type = 'button';
    btnReset.textContent = '100%';
    btnReset.addEventListener('click', function () { applyScale(DEFAULT_SCALE); });

    var btnUp = document.createElement('button');
    btnUp.id = '__tfsUp';
    btnUp.type = 'button';
    btnUp.textContent = '가+';
    btnUp.title = '글자 크게';
    btnUp.addEventListener('click', function () { stepScale(1); });

    wrap.appendChild(btnDown);
    wrap.appendChild(btnReset);
    wrap.appendChild(btnUp);
    document.body.appendChild(wrap);

    if (currentScale !== DEFAULT_SCALE) {
      applyScale(currentScale);
    } else {
      updateWidgetUI();
    }
  }

  window.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEY) {
      var next = loadSavedScale();
      if (next !== currentScale) applyScale(next);
    }
  });

  injectFtTypography();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      injectFtTypography();
      mountWidget();
    });
  } else {
    mountWidget();
  }
})();
