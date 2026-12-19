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
          /* Harmonized accents on original clean white/light-slate backgrounds (no purple) */
          '--primary:#163a5f !important;' +
          '--primary-dark:#102a4c !important;' +
          '--primary-light:#1e4a73 !important;' +
          '--primary-soft:#e8eff6 !important;' +
          '--accent:#163a5f !important;' +
          '--blue:#163a5f !important;' +
          '--navy:#102a4c !important;' +
          '--emerald:#0d6e4e !important;' +
          '--emerald-soft:#e6f4ee !important;' +
          '--teal:#0d6e4e !important;' +
          '--teal-soft:#e6f4ee !important;' +
          '--danger:#990f3d !important;' +
          '--red:#990f3d !important;' +
          '--news-accent:#163a5f !important;' +
          '--news-soft:#f8fafc !important;' +
          '--remedy-accent:#990f3d !important;' +
          '--remedy-soft:#f8fafc !important;' +
          '--quota-accent:#2c6e7f !important;' +
          '--quota-soft:#f8fafc !important;' +
          '--cbam-accent:#0d6e4e !important;' +
          '--cbam-soft:#f8fafc !important;' +
        '}' +
        'html,body,body *:not(code):not(pre):not(kbd):not(samp){' +
          'font-family:var(--ft-font-serif) !important;' +
        '}' +
        'body{' +
          '-webkit-font-smoothing:antialiased;' +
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
        '.section-box.news-box{border-top-color:#163a5f !important;}' +
        '.section-box.remedy-box{border-top-color:#990f3d !important;}' +
        '.section-box.quota-box{border-top-color:#2c6e7f !important;}' +
        '.section-box.cbam-box{border-top-color:#0d6e4e !important;}' +
        '.section-box .section-icon{background-color:#e8f1fa !important;border:1px solid #cfe0f2 !important;}' +
        '.menu-card:hover{border-color:#163a5f !important;}' +
        '.remedy-box .menu-card:hover{border-color:#990f3d !important;}' +
        '.quota-box .menu-card:hover{border-color:#2c6e7f !important;}' +
        '.cbam-box .menu-card:hover{border-color:#0d6e4e !important;}' +
        /* 핵심요약 내 각 핵심내용 박스 & 제미니 요약 & 포스코 영향 & 지도 바탕: light beige */
        '.tab-summary-box,.summary-box{border-left:4px solid #163a5f !important;}' +
        '.tab-summary-item,.summary-box .summary-item{' +
          'background:#faf3eb !important;' +
          'background-color:#faf3eb !important;' +
          'border:1px solid #e5d8c8 !important;' +
          'border-radius:8px;' +
          'padding:10px 12px;' +
        '}' +
        '.ai-sum-box,.ai-summary-box,div[style*="background:#f8fbff"],div[style*="background: #f8fbff"]{' +
          'background:#faf3eb !important;' +
          'background-color:#faf3eb !important;' +
          'border-color:#e5d8c8 !important;' +
          'border-left:3.5px solid #163a5f !important;' +
        '}' +
        '.ai-sum-head,.ai-summary-head{color:#163a5f !important;}' +
        '.ai-impact-box,.ai-impact-line,div[style*="background:#fffbeb"],div[style*="background: #fffbeb"]{' +
          'background:#f7ede2 !important;' +
          'background-color:#f7ede2 !important;' +
          'border-color:#dfd0c0 !important;' +
          'color:#4a2e19 !important;' +
        '}' +
        /* 중요도 바 및 필터 그룹 배경: light light blue */
        '.imp-bar,.kw-group-row,.hier-filter-box{' +
          'background:#f3f8fe !important;' +
          'background-color:#f3f8fe !important;' +
          'border-color:#d4e4f7 !important;' +
        '}' +
        '.kw-group-label{' +
          'background:#e5f0fc !important;' +
          'background-color:#e5f0fc !important;' +
          'color:#163a5f !important;' +
        '}' +
        /* Daily News 5-tab bar: crisp white background with clear dark text */
        '.main-tabs:has(.main-tabs-inner){background-color:#ffffff !important;border-bottom:2px solid #e2e8f0 !important;}' +
        '.main-tabs:has(.main-tabs-inner) .main-tab-btn{color:#475569 !important;background:transparent !important;}' +
        '.main-tabs:has(.main-tabs-inner) .main-tab-btn.active{color:#163a5f !important;background:#f8fafc !important;border-bottom-color:#990f3d !important;}' +
        '.main-tabs:has(.main-tabs-inner) .main-tab-btn.active .t-cnt{background:#163a5f !important;color:#ffffff !important;}' +
        /* Weekly News mode-bar tabs: match Daily News tab underline (#990f3d) */
        '.mode-bar{background-color:#ffffff !important;border-bottom:2px solid #e2e8f0 !important;}' +
        '.mode-bar .mode-btn{color:#475569 !important;background:transparent !important;}' +
        '.mode-bar .mode-btn.active{color:#163a5f !important;background:#f8fafc !important;border-bottom-color:#990f3d !important;}' +
        '.mode-bar .mode-btn.active .mode-badge{background:#163a5f !important;color:#ffffff !important;}' +
        /* 일간·주간 통상뉴스, 주간 조사기관 공고 필터 키워드 박스: light gray */
        '.kw-panel .pill,.cat-strip .pill,.tab-filter-row .pill,.controls .pill{' +
          'background:#f1f5f9 !important;background-color:#f1f5f9 !important;' +
          'border-color:#d1d5db !important;color:#1f2937 !important;' +
        '}' +
        '.kw-panel .pill:hover,.cat-strip .pill:hover,.tab-filter-row .pill:hover,.controls .pill:hover{' +
          'background:#e5e7eb !important;border-color:#163a5f !important;color:#163a5f !important;' +
        '}' +
        '.kw-panel .pill.zero,.kw-panel .pill:disabled,.tab-filter-row .pill.zero,.controls .pill.zero{' +
          'background:#f3f4f6 !important;border-color:#e5e7eb !important;color:#9ca3af !important;' +
        '}' +
        '.controls .pill.kr-toggle{background:#f8e7ec !important;border-color:#d8a8b6 !important;color:#990f3d !important;}' +
        '.controls .pill.kr-toggle.active{background:#990f3d !important;border-color:#990f3d !important;color:#ffffff !important;}' +
        /* Harmonized pills & active filter states (no purple) */
        '.pill.active,.tab-btn.active,.chip.active,.pill-btn.active,.filter-btn.active,.filter-toggle.open{' +
          'background-color:#163a5f !important;border-color:#163a5f !important;color:#ffffff !important;' +
        '}' +
        '.pill-btn.active.t-cvd{background-color:#0d6e4e !important;border-color:#0d6e4e !important;color:#ffffff !important;}' +
        '.pill-btn.active.s-mea{background-color:#102a4c !important;border-color:#102a4c !important;color:#ffffff !important;}' +
        '.pill-btn.active.s-inv,.pill-btn.kr-toggle.active,.chip.active-red{background-color:#990f3d !important;border-color:#990f3d !important;color:#ffffff !important;}' +
        '.pill-blue{background:#e8eff6 !important;color:#163a5f !important;}' +
        '.pill-teal{background:#f8e7ec !important;color:#990f3d !important;}' +
        '.pill-indigo{background:#e2ebf4 !important;color:#102a4c !important;}' +
        '.pill-emerald{background:#e6f4ee !important;color:#0d6e4e !important;}' +
        '.pill-amber{background:#f8e7ec !important;color:#990f3d !important;}' +
        '.badge-region-DE{background:#e2ebf4 !important;color:#102a4c !important;}' +
        /* 일간/주간 통상뉴스 타일 보기 토글 스위치 & 그리드 레이아웃 */
        '.__news-tile-toggle{' +
          'display:inline-flex;align-items:center;gap:8px;padding:7px 12px;' +
          'border:1px solid #cbd5e1;border-radius:10px;background:#ffffff;' +
          'color:#163a5f;font-size:12.5px;font-weight:700;cursor:pointer;' +
          'white-space:nowrap;user-select:none;flex-shrink:0;transition:border-color .15s,background .15s;' +
        '}' +
        '.__news-tile-toggle:hover{border-color:#163a5f;background:#f8fafc;}' +
        '.__news-tile-toggle input{position:absolute;opacity:0;width:0;height:0;pointer-events:none;}' +
        '.__news-tile-track{' +
          'position:relative;width:36px;height:20px;border-radius:999px;' +
          'background:#cbd5e1;transition:background .18s;flex-shrink:0;' +
        '}' +
        '.__news-tile-track::after{' +
          'content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;' +
          'border-radius:50%;background:#ffffff;box-shadow:0 1px 3px rgba(15,23,42,.25);' +
          'transition:transform .18s;' +
        '}' +
        '.__news-tile-toggle input:checked + .__news-tile-track{background:#163a5f;}' +
        '.__news-tile-toggle input:checked + .__news-tile-track::after{transform:translateX(16px);}' +
        'body.__news-tile-mode #cards.cards{' +
          'display:grid !important;' +
          'grid-template-columns:repeat(6,minmax(0,1fr)) !important;' +
          'gap:14px !important;align-items:stretch !important;' +
        '}' +
        'body.__news-tile-mode #cards.cards > .card{' +
          'display:flex !important;flex-direction:column !important;height:100% !important;margin:0 !important;' +
          'grid-column:span 2 !important;min-width:0 !important;' +
        '}' +
        'body.__news-tile-mode #cards.cards > .card[data-tile-cols="1"]{grid-column:span 6 !important;}' +
        'body.__news-tile-mode #cards.cards > .card[data-tile-cols="2"]{grid-column:span 3 !important;}' +
        'body.__news-tile-mode #cards.cards > .card[data-tile-cols="3"]{grid-column:span 2 !important;}' +
        'body.__news-tile-mode #cards.cards > .card .actions{' +
          'margin-top:auto !important;padding-top:8px !important;flex-wrap:wrap !important;' +
        '}' +
        'body.__news-tile-mode #cards.cards > .group-divider{' +
          'grid-column:1 / -1 !important;width:100% !important;box-sizing:border-box !important;' +
          'margin:6px 0 0 !important;' +
        '}' +
        'body.__news-tile-mode #cards.cards > .group-divider:first-child{margin-top:0 !important;}' +
        'body.__news-tile-mode #cards.cards > .empty,body.__news-tile-mode #cards.cards > .empty-box{' +
          'grid-column:1 / -1 !important;' +
        '}' +
        '@media (max-width:760px){' +
          'body.__news-tile-mode #cards.cards{grid-template-columns:1fr !important;}' +
          'body.__news-tile-mode #cards.cards > .card,' +
          'body.__news-tile-mode #cards.cards > .card[data-tile-cols="1"],' +
          'body.__news-tile-mode #cards.cards > .card[data-tile-cols="2"],' +
          'body.__news-tile-mode #cards.cards > .card[data-tile-cols="3"]{grid-column:1 / -1 !important;}' +
        '}' +
        '@media print{.__news-tile-toggle{display:none !important;}}';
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

  var TILE_STORAGE_KEY = 'trade_news_tile_mode_v1';

  function loadTileMode() {
    try {
      return window.localStorage.getItem(TILE_STORAGE_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  function updateNewsTileSpans(cardsEl) {
    if (!cardsEl) return;
    var groups = [];
    var current = [];
    var children = cardsEl.children;
    for (var i = 0; i < children.length; i++) {
      var el = children[i];
      if (el.classList.contains('group-divider')) {
        if (current.length) {
          groups.push(current);
          current = [];
        }
      } else if (el.classList.contains('card')) {
        current.push(el);
      }
    }
    if (current.length) groups.push(current);

    for (var g = 0; g < groups.length; g++) {
      var grp = groups[g];
      var cols = grp.length === 1 ? '1' : (grp.length === 2 ? '2' : '3');
      for (var c = 0; c < grp.length; c++) {
        grp[c].setAttribute('data-tile-cols', cols);
      }
    }
  }

  function applyTileMode(enabled) {
    if (!document.body) return;
    document.body.classList.toggle('__news-tile-mode', !!enabled);
    try {
      window.localStorage.setItem(TILE_STORAGE_KEY, enabled ? '1' : '0');
    } catch (_) {}
    var chk = document.getElementById('__newsTileSwitch');
    if (chk) chk.checked = !!enabled;
    if (enabled) updateNewsTileSpans(document.getElementById('cards'));
  }

  function mountNewsTileToggle() {
    var cardsEl = document.getElementById('cards');
    var toolbarEl = document.querySelector('.toolbar');
    if (!cardsEl || !toolbarEl || document.getElementById('__newsTileToggleWrap')) return;

    if (typeof MutationObserver !== 'undefined' && !cardsEl.__tileSpanObserver) {
      var obs = new MutationObserver(function () {
        updateNewsTileSpans(cardsEl);
      });
      obs.observe(cardsEl, { childList: true });
      cardsEl.__tileSpanObserver = obs;
    }

    var label = document.createElement('label');
    label.id = '__newsTileToggleWrap';
    label.className = '__news-tile-toggle';
    label.title = '리스트 보기 / 타일 보기 전환';

    var input = document.createElement('input');
    input.id = '__newsTileSwitch';
    input.type = 'checkbox';
    input.setAttribute('aria-label', '타일 보기 전환');

    var track = document.createElement('span');
    track.className = '__news-tile-track';

    var text = document.createElement('span');
    text.textContent = '타일 보기';

    input.addEventListener('change', function () {
      applyTileMode(input.checked);
    });

    label.appendChild(input);
    label.appendChild(track);
    label.appendChild(text);
    toolbarEl.appendChild(label);

    updateNewsTileSpans(cardsEl);
    applyTileMode(loadTileMode());
  }

  window.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEY) {
      var next = loadSavedScale();
      if (next !== currentScale) applyScale(next);
    } else if (e.key === TILE_STORAGE_KEY) {
      applyTileMode(loadTileMode());
    }
  });

  injectFtTypography();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      injectFtTypography();
      mountWidget();
      mountNewsTileToggle();
    });
  } else {
    mountWidget();
    mountNewsTileToggle();
  }
})();
