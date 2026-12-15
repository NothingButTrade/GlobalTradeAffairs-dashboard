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
          '--ft-paper:#fff1e5;' +
          '--ft-surface:#fff8f2;' +
          '--ft-wheat:#f6eadf;' +
          '--ft-wheat-deep:#f2dfce;' +
          '--ft-border:#d9ccc0;' +
          '--ft-border-strong:#c2b3a6;' +
          '--ft-ink:#1a1817;' +
          '--ft-muted:#4d4845;' +
          '--ft-light:#736c66;' +
          '--ft-navy:#163a5f;' +
          '--ft-deep-navy:#102a4c;' +
          '--ft-navy-soft:#e4ecf4;' +
          '--ft-green:#0d6e4e;' +
          '--ft-green-soft:#e3f0ea;' +
          '--ft-claret:#990f3d;' +
          '--ft-claret-soft:#f6e2e8;' +
          /* Global CSS variable overrides for all dashboards */
          '--bg:#fff1e5 !important;' +
          '--surface:#fff8f2 !important;' +
          '--card:#fff8f2 !important;' +
          '--surface-alt:#f6eadf !important;' +
          '--border:#d9ccc0 !important;' +
          '--border-strong:#c2b3a6 !important;' +
          '--text:#1a1817 !important;' +
          '--muted:#4d4845 !important;' +
          '--text-muted:#4d4845 !important;' +
          '--light:#736c66 !important;' +
          '--text-light:#736c66 !important;' +
          '--primary:#163a5f !important;' +
          '--primary-dark:#102a4c !important;' +
          '--primary-light:#1e4a73 !important;' +
          '--primary-soft:#e4ecf4 !important;' +
          '--accent:#163a5f !important;' +
          '--blue:#163a5f !important;' +
          '--navy:#102a4c !important;' +
          '--emerald:#0d6e4e !important;' +
          '--emerald-soft:#e3f0ea !important;' +
          '--teal:#0d6e4e !important;' +
          '--teal-soft:#e3f0ea !important;' +
          '--danger:#990f3d !important;' +
          '--red:#990f3d !important;' +
          '--news-accent:#163a5f !important;' +
          '--news-soft:#e4ecf4 !important;' +
          '--remedy-accent:#990f3d !important;' +
          '--remedy-soft:#f6e2e8 !important;' +
          '--quota-accent:#102a4c !important;' +
          '--quota-soft:#dce6f0 !important;' +
          '--cbam-accent:#0d6e4e !important;' +
          '--cbam-soft:#e3f0ea !important;' +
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
        /* Harmonize surfaces & cards on FT salmon paper */
        '.section-box,.card,.panel,.kpi-card,.chart-card,.table-card,.filter-bar,.summary-card,.box{' +
          'background-color:#fff8f2 !important;' +
          'border-color:#d9ccc0 !important;' +
        '}' +
        '.section-box.news-box{border-top-color:#163a5f !important;}' +
        '.section-box.remedy-box{border-top-color:#990f3d !important;}' +
        '.section-box.quota-box{border-top-color:#102a4c !important;}' +
        '.section-box.cbam-box{border-top-color:#0d6e4e !important;}' +
        '.menu-card{' +
          'background:#f6eadf !important;' +
          'border-color:#d9ccc0 !important;' +
        '}' +
        '.menu-card:hover{' +
          'background:#fffdfb !important;' +
          'border-color:#163a5f !important;' +
        '}' +
        '.remedy-box .menu-card:hover{border-color:#990f3d !important;}' +
        '.quota-box .menu-card:hover{border-color:#102a4c !important;}' +
        '.cbam-box .menu-card:hover{border-color:#0d6e4e !important;}' +
        '.menu-card.placeholder-card{background:#f5ebe1 !important;border-color:#c9bbb0 !important;}' +
        '.card-emoji{background:#fffdfb !important;border-color:#d9ccc0 !important;}' +
        '.disclaimer-box,footer.disclaimer-box{' +
          'background:#f2dfce !important;' +
          'border-color:#d9ccc0 !important;' +
          'color:#4d4845 !important;' +
        '}' +
        'thead th{background-color:#f2dfce !important;color:#1a1817 !important;border-color:#d9ccc0 !important;}' +
        'tbody tr:hover{background-color:#faf0e6 !important;}' +
        /* FT-harmonized pills (Green, Navy, Deep Red, Deep Navy) */
        '.pill{background:#eadcd0 !important;color:#3d3835 !important;}' +
        '.pill-blue{background:#e4ecf4 !important;color:#163a5f !important;}' +
        '.pill-teal{background:#f6e2e8 !important;color:#990f3d !important;}' +
        '.pill-indigo{background:#dce6f0 !important;color:#102a4c !important;}' +
        '.pill-emerald{background:#e3f0ea !important;color:#0d6e4e !important;}' +
        '.pill-amber{background:#f6e2e8 !important;color:#990f3d !important;}' +
        /* Hero & Topbar subtle FT Claret accent underline */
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
