/* ==========================================================================
   글로벌 통상규제 통합 대시보드 - 공통 글로벌 내비게이션 & 글자크기 위젯 (font-scale.js)
   - 전 페이지 공통 상단 글로벌 바 (홈 + 4대 도메인/관제 1클릭 이동 + 글자크기 조절 도킹)
   - 모든 대시보드 페이지 간 localStorage 설정 공유 (85% ~ 140%)
   - CSSStyleRule(px) 직접 스케일링으로 Chart.js 캔버스/지도 좌표 왜곡 없음
   - GitHub Pages PWA 및 사내 공유용 단일 HTML(srcdoc iframe) 100% 호환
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
  var GLOBAL_BAR_ID = '__tradeGlobalBar';

  var FLAG_EU_SVG =
    '<svg class="gnav-flag" viewBox="0 0 36 24" width="18" height="12" aria-hidden="true">' +
      '<rect width="36" height="24" rx="2" fill="#003399"/>' +
      '<g fill="#FFCC00">' +
        '<circle cx="18" cy="4.2" r="1.15"/><circle cx="21.9" cy="5.25" r="1.15"/>' +
        '<circle cx="24.75" cy="8.1" r="1.15"/><circle cx="25.8" cy="12" r="1.15"/>' +
        '<circle cx="24.75" cy="15.9" r="1.15"/><circle cx="21.9" cy="18.75" r="1.15"/>' +
        '<circle cx="18" cy="19.8" r="1.15"/><circle cx="14.1" cy="18.75" r="1.15"/>' +
        '<circle cx="11.25" cy="15.9" r="1.15"/><circle cx="10.2" cy="12" r="1.15"/>' +
        '<circle cx="11.25" cy="8.1" r="1.15"/><circle cx="14.1" cy="5.25" r="1.15"/>' +
      '</g>' +
    '</svg>';

  var FLAG_UK_SVG =
    '<svg class="gnav-flag" viewBox="0 0 60 40" width="18" height="12" aria-hidden="true">' +
      '<rect width="60" height="40" fill="#012169"/>' +
      '<path d="M0,0 L60,40 M60,0 L0,40" stroke="#FFFFFF" stroke-width="8"/>' +
      '<path d="M0,0 L60,40 M60,0 L0,40" stroke="#C8102E" stroke-width="4.5"/>' +
      '<path d="M30,0 V40 M0,20 H60" stroke="#FFFFFF" stroke-width="12"/>' +
      '<path d="M30,0 V40 M0,20 H60" stroke="#C8102E" stroke-width="7"/>' +
    '</svg>';

  var NAV_GROUPS = [
    {
      id: 'news',
      label: '뉴스',
      icon: { type: 'emoji', value: '📰' },
      accent: '#3b82f6',
      items: [
        { page: 'daily-news.html', label: '일간 통상 뉴스', icon: { type: 'emoji', value: '📰' } },
        { page: 'weekly-news.html', label: '주간 통상 뉴스', icon: { type: 'img', file: 'weekly-mag-icon.png' } },
        { page: 'weekly-remedy.html', label: '주간 조사기관 공고', icon: { type: 'img', file: 'scroll-icon.png' } }
      ]
    },
    {
      id: 'remedy',
      label: '무역구제',
      icon: { type: 'emoji', value: '⚖️' },
      accent: '#990f3d',
      items: [
        { page: 'authority-remedy.html', label: '조사기관 무역구제 현황', icon: { type: 'emoji', value: '🏛️' } },
        { page: 'wto-remedy.html', label: 'WTO 무역구제 현황', icon: { type: 'img', file: 'wto-icon.png', lightBgOnDark: true } }
      ]
    },
    {
      id: 'quota',
      label: '쿼터',
      icon: { type: 'img', file: 'quota-calc-icon.png' },
      accent: '#0f766e',
      items: [
        { page: 'eu-trq.html', label: 'EU TRQ 소진 정보', icon: { type: 'svg', html: FLAG_EU_SVG } },
        { page: 'uk-trq.html', label: 'UK TRQ 소진 정보', icon: { type: 'svg', html: FLAG_UK_SVG } }
      ]
    },
    {
      id: 'cbam',
      label: 'CBAM',
      icon: { type: 'img', file: 'cbam-icon.png' },
      accent: '#10b981',
      items: [
        { page: 'eu-cbam.html', label: 'EU CBAM 정보', icon: { type: 'svg', html: FLAG_EU_SVG } },
        { page: 'uk-cbam.html', label: 'UK CBAM 정보', icon: { type: 'svg', html: FLAG_UK_SVG } }
      ]
    }
  ];

  function renderNavIcon(icon, prefix, onDark) {
    if (!icon) return '';
    if (icon.type === 'emoji') {
      return '<span class="gnav-ico-emoji" aria-hidden="true">' + icon.value + '</span>';
    }
    if (icon.type === 'svg') {
      return '<span class="gnav-ico-wrap" aria-hidden="true">' + icon.html + '</span>';
    }
    if (icon.type === 'img') {
      var src = (window.__VFS_ICONS__ && window.__VFS_ICONS__[icon.file])
        ? window.__VFS_ICONS__[icon.file]
        : (prefix + icon.file);
      var cls = 'gnav-ico-img' + (onDark && icon.lightBgOnDark ? ' gnav-ico-lightbg' : '');
      return '<img class="' + cls + '" src="' + src + '" alt="" width="17" height="17" />';
    }
    return '';
  }

  function detectLinkPrefix() {
    var scripts = document.getElementsByTagName('script');
    for (var i = 0; i < scripts.length; i++) {
      var src = scripts[i].getAttribute('src') || '';
      if (src.indexOf('pwa_app/font-scale.js') !== -1) {
        return './pwa_app/';
      }
    }
    return './';
  }

  function detectCurrentPage() {
    if (document.body) {
      var dp = document.body.getAttribute('data-page');
      if (dp) return dp.trim();
    }
    try {
      var p = (window.location.pathname || '').split('/').pop() || '';
      if (p && p.indexOf('.html') !== -1) return p;
    } catch (_) {}
    var t = document.title || '';
    if (t.indexOf('일간 통상 뉴스') !== -1) return 'daily-news.html';
    if (t.indexOf('주간 통상 뉴스') !== -1) return 'weekly-news.html';
    if (t.indexOf('주간 조사기관 공고') !== -1) return 'weekly-remedy.html';
    if (t.indexOf('조사기관 무역구제') !== -1) return 'authority-remedy.html';
    if (t.indexOf('WTO 무역구제') !== -1) return 'wto-remedy.html';
    if (t.indexOf('EU TRQ') !== -1) return 'eu-trq.html';
    if (t.indexOf('UK TRQ') !== -1) return 'uk-trq.html';
    if (t.indexOf('EU CBAM') !== -1) return 'eu-cbam.html';
    if (t.indexOf('UK CBAM') !== -1) return 'uk-cbam.html';
    if (t.indexOf('관제 현황') !== -1) return 'ops-status.html';
    return 'index.html';
  }

  function detectCurrentGroup(page) {
    if (page === 'index.html') return 'hub';
    if (page === 'ops-status.html') return 'ops';
    for (var i = 0; i < NAV_GROUPS.length; i++) {
      var items = NAV_GROUPS[i].items;
      for (var j = 0; j < items.length; j++) {
        if (items[j].page === page) return NAV_GROUPS[i].id;
      }
    }
    return (document.body && document.body.getAttribute('data-section')) || '';
  }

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
        /* 기본 타이포그래피 폴백 및 뉴스 타일 보기 토글 스타일 (공통 색상/헤더는 theme.css에서 관리) */
        ':root{--ft-font-serif:"Playfair Display","Noto Serif KR",Georgia,"Batang",serif;}' +
        'html,body,body *:not(code):not(pre):not(kbd):not(samp){' +
          'font-family:var(--ft-font-serif);' +
        '}' +
        'code,pre,kbd,samp{' +
          'font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;' +
        '}' +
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
          'grid-template-columns:repeat(auto-fill,minmax(360px,1fr)) !important;' +
          'gap:14px !important;align-items:stretch !important;' +
        '}' +
        'body.__news-tile-mode #cards.cards > .card{' +
          'display:flex !important;flex-direction:column !important;height:100% !important;margin:0 !important;' +
        '}' +
        'body.__news-tile-mode #cards.cards > .card .actions{' +
          'margin-top:auto !important;padding-top:8px !important;flex-wrap:wrap !important;' +
        '}' +
        'body.__news-tile-mode #cards.cards > .empty,body.__news-tile-mode #cards.cards > .empty-box{' +
          'grid-column:1 / -1 !important;' +
        '}' +
        '@media (max-width:760px){body.__news-tile-mode #cards.cards{grid-template-columns:1fr !important;}}' +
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
    syncGlobalBarHeight();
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

  function syncGlobalBarHeight() {
    var bar = document.getElementById(GLOBAL_BAR_ID);
    if (bar && document.documentElement) {
      document.documentElement.style.setProperty('--gnav-h', bar.offsetHeight + 'px');
    }
  }

  function injectGlobalBarStyles() {
    if (document.getElementById(WIDGET_STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = WIDGET_STYLE_ID;
    style.textContent =
      '#' + GLOBAL_BAR_ID + '{' +
        'position:sticky;top:0;z-index:120;' +
        'background:#081626;color:#f8fafc;' +
        'border-bottom:1px solid rgba(255,255,255,0.12);' +
        'box-shadow:0 2px 10px rgba(2,6,23,0.28);' +
        'font-family:-apple-system,BlinkMacSystemFont,"Malgun Gothic","Apple SD Gothic Neo","Segoe UI",sans-serif !important;' +
        'line-height:1.2;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' *{' +
        'font-family:-apple-system,BlinkMacSystemFont,"Malgun Gothic","Apple SD Gothic Neo","Segoe UI",sans-serif !important;' +
        'box-sizing:border-box;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-inner{' +
        'max-width:1520px;margin:0 auto;padding:6px 14px;' +
        'display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:42px;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-left{' +
        'display:flex;align-items:center;gap:6px;min-width:0;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-home,' +
      '#' + GLOBAL_BAR_ID + ' .gnav-trigger,' +
      '#' + GLOBAL_BAR_ID + ' .gnav-direct,' +
      '#' + GLOBAL_BAR_ID + ' .gnav-mobile-btn{' +
        'display:inline-flex;align-items:center;gap:5px;' +
        'height:30px;padding:0 10px;border-radius:8px;' +
        'border:1px solid transparent;background:transparent;' +
        'color:#e2e8f0;font-size:12.5px;font-weight:700;text-decoration:none;' +
        'white-space:nowrap;cursor:pointer;transition:background .15s,border-color .15s,color .15s;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-home{' +
        'background:rgba(255,255,255,0.12);border-color:rgba(255,255,255,0.22);color:#ffffff;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-home:hover,' +
      '#' + GLOBAL_BAR_ID + ' .gnav-trigger:hover,' +
      '#' + GLOBAL_BAR_ID + ' .gnav-direct:hover,' +
      '#' + GLOBAL_BAR_ID + ' .gnav-mobile-btn:hover{' +
        'background:rgba(255,255,255,0.2);color:#ffffff;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-home.active,' +
      '#' + GLOBAL_BAR_ID + ' .gnav-direct.active,' +
      '#' + GLOBAL_BAR_ID + ' .gnav-group.is-current > .gnav-trigger{' +
        'background:rgba(255,255,255,0.18);border-color:rgba(147,197,253,0.55);color:#ffffff;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-divider{' +
        'width:1px;height:18px;background:rgba(255,255,255,0.18);margin:0 2px;flex-shrink:0;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-menus{' +
        'display:flex;align-items:center;gap:4px;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-group{' +
        'position:relative;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-caret{' +
        'font-size:10px;opacity:0.75;transition:transform .15s;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-group.open > .gnav-trigger{background:rgba(255,255,255,0.22);color:#fff;}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-group.open > .gnav-trigger .gnav-caret{transform:rotate(180deg);}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-dropdown{' +
        'display:none;position:absolute;top:calc(100% + 6px);left:0;min-width:210px;' +
        'background:#ffffff;color:#0f172a;border:1px solid #cbd5e1;border-radius:11px;' +
        'box-shadow:0 12px 28px rgba(15,23,42,0.24);padding:6px;z-index:150;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-group.open > .gnav-dropdown{display:flex;flex-direction:column;gap:2px;}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-dropdown a{' +
        'display:flex;align-items:center;justify-content:space-between;gap:8px;' +
        'padding:8px 11px;border-radius:8px;color:#1e293b;text-decoration:none;' +
        'font-size:12.5px;font-weight:700;white-space:nowrap;transition:background .12s,color .12s;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-item-main{display:inline-flex;align-items:center;gap:7px;min-width:0;}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-ico-img{' +
        'width:17px;height:17px;display:block;object-fit:contain;flex-shrink:0;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-ico-lightbg{' +
        'background:rgba(255,255,255,0.92);border-radius:4px;padding:1px;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-ico-emoji{' +
        'width:17px;text-align:center;font-size:14px;line-height:1;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-ico-wrap{' +
        'width:18px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-flag{' +
        'display:block;border-radius:2px;box-shadow:0 0 0 1px rgba(15,23,42,0.16);' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-m-title{' +
        'display:flex;align-items:center;gap:6px;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-m-links a{' +
        'display:flex !important;align-items:center;gap:6px;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-m-links a span.gnav-m-lbl{' +
        'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-dropdown a:hover{background:#f1f5f9;color:#163a5f;}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-dropdown a.active{background:#e8eff6;color:#163a5f;}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-dropdown a.active::after{content:"●";font-size:8px;color:#163a5f;}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-standalone-title{' +
        'font-size:12.5px;font-weight:700;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-mobile-btn{' +
        'display:none;background:rgba(255,255,255,0.1);border-color:rgba(255,255,255,0.2);color:#fff;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-mobile-panel{' +
        'background:#0f243d;border-top:1px solid rgba(255,255,255,0.12);' +
        'padding:10px 14px 14px;max-height:75vh;overflow-y:auto;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-mobile-panel[hidden]{display:none !important;}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-m-sec{margin-bottom:10px;}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-m-sec:last-child{margin-bottom:0;}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-m-title{' +
        'font-size:11px;font-weight:800;color:#94a3b8;margin:0 0 6px 2px;letter-spacing:0.02em;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-m-links{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-m-links a{' +
        'display:block;padding:8px 10px;border-radius:8px;' +
        'background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);' +
        'color:#f1f5f9;text-decoration:none;font-size:12px;font-weight:700;' +
        'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-m-links a.active{' +
        'background:rgba(59,130,246,0.28);border-color:rgba(147,197,253,0.65);color:#ffffff;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-right{display:flex;align-items:center;flex-shrink:0;}' +
      /* Docked Font-Scale Control (no more bottom-right floating overlap!) */
      '#' + WIDGET_ID + '{' +
        'display:inline-flex;align-items:center;gap:1px;' +
        'padding:2px 4px;border-radius:999px;' +
        'background:rgba(255,255,255,0.1);color:#f8fafc;' +
        'border:1px solid rgba(255,255,255,0.2);' +
        'user-select:none;' +
      '}' +
      '#' + WIDGET_ID + ' button{' +
        'appearance:none;border:none;background:transparent;color:#fff;' +
        'font-size:11.5px;font-weight:700;line-height:1;cursor:pointer;' +
        'padding:5px 7px;border-radius:999px;transition:background .15s,opacity .15s;' +
      '}' +
      '#' + WIDGET_ID + ' button:hover:not(:disabled){background:rgba(255,255,255,0.2);}' +
      '#' + WIDGET_ID + ' button:disabled{opacity:0.35;cursor:default;}' +
      '#' + WIDGET_ID + ' #__tfsLabel{' +
        'min-width:40px;text-align:center;font-size:11px;font-weight:700;' +
        'color:#bae6fd;padding:5px 3px;font-variant-numeric:tabular-nums;' +
      '}' +
      '@media (max-width:820px){' +
        '#' + GLOBAL_BAR_ID + ' .gnav-menus, #' + GLOBAL_BAR_ID + ' .gnav-divider{display:none !important;}' +
        '#' + GLOBAL_BAR_ID + ' .gnav-mobile-btn{display:inline-flex !important;}' +
        '#' + GLOBAL_BAR_ID + ' .gnav-inner{padding:6px 10px;}' +
      '}' +
      '@media print{#' + GLOBAL_BAR_ID + ', #' + WIDGET_ID + '{display:none !important;}}';
    document.head.appendChild(style);
  }

  function buildFontScaleWidget() {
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
    return wrap;
  }

  function mountGlobalBar() {
    if (!document.body || document.getElementById(GLOBAL_BAR_ID)) return;

    injectGlobalBarStyles();

    var isStandaloneWeekly = !!document.getElementById('__STANDALONE_WEEKLY_READONLY__');
    var prefix = detectLinkPrefix();
    var currentPage = detectCurrentPage();
    var currentGroup = detectCurrentGroup(currentPage);

    var nav = document.createElement('nav');
    nav.id = GLOBAL_BAR_ID;
    nav.className = 'gnav-bar';
    nav.setAttribute('aria-label', '글로벌 통상규제 통합 대시보드 전체 이동');

    var inner = document.createElement('div');
    inner.className = 'gnav-inner';

    var left = document.createElement('div');
    left.className = 'gnav-left';

    var mobilePanel = null;

    if (isStandaloneWeekly) {
      var stTitle = document.createElement('span');
      stTitle.className = 'gnav-standalone-title';
      stTitle.textContent = '글로벌 통상규제 통합 대시보드 · 주간 통상 뉴스';
      left.appendChild(stTitle);
    } else {
      // 1. 홈 버튼 (통합 대시보드 지구본 아이콘 적용)
      var homeLink = document.createElement('a');
      homeLink.className = 'gnav-home' + (currentPage === 'index.html' ? ' active' : '');
      homeLink.href = prefix + 'index.html';
      homeLink.title = '글로벌 통상규제 통합 대시보드 초기 화면으로 이동';
      homeLink.innerHTML = renderNavIcon({ type: 'img', file: 'globe-icon.png' }, prefix, true) + '<span>홈</span>';
      left.appendChild(homeLink);

      var divider = document.createElement('span');
      divider.className = 'gnav-divider';
      left.appendChild(divider);

      // 2. 데스크톱 4대 도메인 드롭다운 + 관제
      var menus = document.createElement('div');
      menus.className = 'gnav-menus';

      var groups = [];
      for (var i = 0; i < NAV_GROUPS.length; i++) {
        (function (grp) {
          var gWrap = document.createElement('div');
          gWrap.className = 'gnav-group' + (currentGroup === grp.id ? ' is-current' : '');

          var trig = document.createElement('button');
          trig.type = 'button';
          trig.className = 'gnav-trigger';
          trig.setAttribute('aria-expanded', 'false');
          trig.innerHTML = renderNavIcon(grp.icon, prefix, true) + '<span>' + grp.label + '</span> <span class="gnav-caret">▾</span>';

          var dd = document.createElement('div');
          dd.className = 'gnav-dropdown';
          dd.setAttribute('role', 'menu');

          for (var j = 0; j < grp.items.length; j++) {
            var it = grp.items[j];
            var a = document.createElement('a');
            a.href = prefix + it.page;
            a.innerHTML = '<span class="gnav-item-main">' + renderNavIcon(it.icon, prefix, false) + '<span>' + it.label + '</span></span>';
            a.setAttribute('role', 'menuitem');
            if (currentPage === it.page) a.className = 'active';
            a.addEventListener('click', function () { closeAllMenus(); });
            dd.appendChild(a);
          }

          trig.addEventListener('click', function (ev) {
            ev.stopPropagation();
            var wasOpen = gWrap.classList.contains('open');
            closeAllMenus();
            if (!wasOpen) {
              gWrap.classList.add('open');
              trig.setAttribute('aria-expanded', 'true');
            }
          });

          gWrap.appendChild(trig);
          gWrap.appendChild(dd);
          menus.appendChild(gWrap);
          groups.push({ wrap: gWrap, trig: trig });
        })(NAV_GROUPS[i]);
      }

      var opsLink = document.createElement('a');
      opsLink.className = 'gnav-direct' + (currentPage === 'ops-status.html' ? ' active' : '');
      opsLink.href = prefix + 'ops-status.html';
      opsLink.innerHTML = renderNavIcon({ type: 'emoji', value: '🤖' }, prefix, true) + '<span>관제</span>';
      opsLink.title = 'AI 멀티에이전트 관제 현황';
      menus.appendChild(opsLink);

      left.appendChild(menus);

      // 3. 모바일 전체 메뉴 토글 버튼 & 패널
      var mobBtn = document.createElement('button');
      mobBtn.type = 'button';
      mobBtn.id = '__gnavMobileBtn';
      mobBtn.className = 'gnav-mobile-btn';
      mobBtn.setAttribute('aria-expanded', 'false');
      mobBtn.textContent = '☰ 전체 메뉴 ▾';
      left.appendChild(mobBtn);

      mobilePanel = document.createElement('div');
      mobilePanel.id = '__gnavMobilePanel';
      mobilePanel.className = 'gnav-mobile-panel';
      mobilePanel.hidden = true;

      for (var k = 0; k < NAV_GROUPS.length; k++) {
        var mg = NAV_GROUPS[k];
        var sec = document.createElement('div');
        sec.className = 'gnav-m-sec';
        var st = document.createElement('div');
        st.className = 'gnav-m-title';
        st.innerHTML = renderNavIcon(mg.icon, prefix, true) + '<span>' + mg.label + '</span>';
        var grid = document.createElement('div');
        grid.className = 'gnav-m-links';
        for (var m = 0; m < mg.items.length; m++) {
          var mit = mg.items[m];
          var ma = document.createElement('a');
          ma.href = prefix + mit.page;
          ma.innerHTML = renderNavIcon(mit.icon, prefix, true) + '<span class="gnav-m-lbl">' + mit.label + '</span>';
          if (currentPage === mit.page) ma.className = 'active';
          ma.addEventListener('click', function () { closeAllMenus(); });
          grid.appendChild(ma);
        }
        sec.appendChild(st);
        sec.appendChild(grid);
        mobilePanel.appendChild(sec);
      }

      // 모바일 관제 섹션
      var opsSec = document.createElement('div');
      opsSec.className = 'gnav-m-sec';
      var opsGrid = document.createElement('div');
      opsGrid.className = 'gnav-m-links';
      var mOps = document.createElement('a');
      mOps.href = prefix + 'ops-status.html';
      mOps.innerHTML = renderNavIcon({ type: 'emoji', value: '🤖' }, prefix, true) + '<span class="gnav-m-lbl">AI 관제 현황</span>';
      if (currentPage === 'ops-status.html') mOps.className = 'active';
      mOps.addEventListener('click', function () { closeAllMenus(); });
      opsGrid.appendChild(mOps);
      opsSec.appendChild(opsGrid);
      mobilePanel.appendChild(opsSec);

      function closeAllMenus() {
        for (var x = 0; x < groups.length; x++) {
          groups[x].wrap.classList.remove('open');
          groups[x].trig.setAttribute('aria-expanded', 'false');
        }
        if (mobilePanel) {
          mobilePanel.hidden = true;
          mobBtn.setAttribute('aria-expanded', 'false');
        }
      }

      mobBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var opening = mobilePanel.hidden;
        closeAllMenus();
        if (opening) {
          mobilePanel.hidden = false;
          mobBtn.setAttribute('aria-expanded', 'true');
        }
      });

      document.addEventListener('click', function (ev) {
        if (!nav.contains(ev.target)) closeAllMenus();
      });

      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape') closeAllMenus();
      });
    }

    var right = document.createElement('div');
    right.className = 'gnav-right';
    right.appendChild(buildFontScaleWidget());

    inner.appendChild(left);
    inner.appendChild(right);
    nav.appendChild(inner);
    if (mobilePanel) nav.appendChild(mobilePanel);

    document.body.insertBefore(nav, document.body.firstChild);
    document.body.classList.add('__has-global-bar');
    syncGlobalBarHeight();

    if (typeof window.ResizeObserver !== 'undefined') {
      try {
        var ro = new window.ResizeObserver(syncGlobalBarHeight);
        ro.observe(nav);
      } catch (_) {}
    }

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

  function applyTileMode(enabled) {
    if (!document.body) return;
    document.body.classList.toggle('__news-tile-mode', !!enabled);
    try {
      window.localStorage.setItem(TILE_STORAGE_KEY, enabled ? '1' : '0');
    } catch (_) {}
    var chk = document.getElementById('__newsTileSwitch');
    if (chk) chk.checked = !!enabled;
  }

  function mountNewsTileToggle() {
    var cardsEl = document.getElementById('cards');
    var toolbarEl = document.querySelector('.toolbar');
    if (!cardsEl || !toolbarEl || document.getElementById('__newsTileToggleWrap')) return;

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
      mountGlobalBar();
      mountNewsTileToggle();
    });
  } else {
    mountGlobalBar();
    mountNewsTileToggle();
  }
})();
