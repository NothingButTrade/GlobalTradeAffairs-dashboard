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
  var BASE_FONT_BOOST_PX = 2.67; // 기본 페이지 폰트 크기 +2pt (1pt = 4/3px) 상향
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
    if (t.indexOf('글로벌 통상규제 캘린더') !== -1 || t.indexOf('케이스 캘린더') !== -1) return 'case-calendar.html';
    if (t.indexOf('관제 현황') !== -1) return 'ops-status.html';
    return 'index.html';
  }

  function detectCurrentGroup(page) {
    if (page === 'index.html' || page === 'case-calendar.html') return 'hub';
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
  var baseInlineSizes = new WeakMap();
  var currentScale = loadSavedScale();

  function parseFontPx(fs) {
    if (!fs) return NaN;
    var val = parseFloat(fs);
    if (!isFinite(val) || val <= 0) return NaN;
    if (fs.indexOf('px') !== -1) return val;
    if (fs.indexOf('pt') !== -1) return val * (4 / 3);
    return NaN;
  }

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
        if (fs && (fs.indexOf('px') !== -1 || fs.indexOf('pt') !== -1)) {
          var base = baseRuleSizes.get(rule);
          if (base === undefined) {
            var parsed = parseFontPx(fs);
            if (!isFinite(parsed)) continue;
            base = parsed;
            baseRuleSizes.set(rule, base);
          }
          var prio = rule.style.getPropertyPriority('font-size');
          rule.style.setProperty('font-size', ((base + BASE_FONT_BOOST_PX) * scale).toFixed(2) + 'px', prio);
        }
      } else if (rule.cssRules) {
        walkRules(rule.cssRules, scale);
      }
    }
  }

  function scaleInlineElements(scale) {
    if (!document.body || !document.body.querySelectorAll) return;
    var bar = document.getElementById(GLOBAL_BAR_ID);
    var nodes = document.body.querySelectorAll('[style*="font-size"]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (bar && bar.contains(el)) continue;
      var fs = el.style && el.style.fontSize;
      if (!fs || (fs.indexOf('px') === -1 && fs.indexOf('pt') === -1)) continue;
      var base = baseInlineSizes.get(el);
      if (base === undefined) {
        var parsed = parseFontPx(fs);
        if (!isFinite(parsed)) continue;
        base = parsed;
        baseInlineSizes.set(el, base);
      }
      var prio = el.style.getPropertyPriority('font-size');
      el.style.setProperty('font-size', ((base + BASE_FONT_BOOST_PX) * scale).toFixed(2) + 'px', prio);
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

    scaleInlineElements(scale);

    if (document.documentElement) {
      document.documentElement.style.fontSize = ((16 + BASE_FONT_BOOST_PX) * scale).toFixed(2) + 'px';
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
        'height:32px;padding:0 10px;border-radius:8px;' +
        'border:1px solid transparent;background:transparent;' +
        'color:#e2e8f0;font-size:14px;font-weight:700;text-decoration:none;' +
        'white-space:nowrap;cursor:pointer;transition:background .15s,border-color .15s,color .15s;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-home{' +
        'background:rgba(255,255,255,0.08);border-color:rgba(255,255,255,0.16);color:#e2e8f0;' +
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
        'background:rgba(59,130,246,0.28);border-color:rgba(147,197,253,0.68);color:#ffffff;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-hub-pair{' +
        'display:inline-flex;align-items:center;gap:4px;flex-shrink:0;' +
      '}' +
      '#' + GLOBAL_BAR_ID + ' .gnav-hub-short{display:none;}' +
      '@media (max-width:560px){' +
        '#' + GLOBAL_BAR_ID + ' .gnav-hub-full{display:none;}' +
        '#' + GLOBAL_BAR_ID + ' .gnav-hub-short{display:inline;}' +
        '#' + GLOBAL_BAR_ID + ' .gnav-home{padding:0 7px;font-size:12px;}' +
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
        'padding:9px 12px;border-radius:8px;color:#1e293b;text-decoration:none;' +
        'font-size:14px;font-weight:700;white-space:nowrap;transition:background .12s,color .12s;' +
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
        'display:block;padding:9px 11px;border-radius:8px;' +
        'background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);' +
        'color:#f1f5f9;text-decoration:none;font-size:13.5px;font-weight:700;' +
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
      // 1. 허브 2-탭 직행 버튼 (홈 / 상세 대시보드) — 모바일 포함 항상 노출
      var hubPair = document.createElement('div');
      hubPair.className = 'gnav-hub-pair';

      var activeHubTab = 'calendar';
      if (currentPage === 'index.html') {
        var initHash = window.__VFS_HASH__ || window.location.hash || '';
        if (initHash === '#modules') activeHubTab = 'modules';
        else if (initHash === '#calendar') activeHubTab = 'calendar';
        else if (typeof window.__HUB_ACTIVE_TAB__ === 'string') activeHubTab = window.__HUB_ACTIVE_TAB__;
        else {
          try { activeHubTab = sessionStorage.getItem('hub_active_tab') || 'calendar'; } catch (_) {}
        }
      }

      var homeCalLink = document.createElement('a');
      homeCalLink.id = '__gnavHubCalendar';
      homeCalLink.className = 'gnav-home' + ((currentPage === 'index.html' && activeHubTab !== 'modules') || currentPage === 'case-calendar.html' ? ' active' : '');
      homeCalLink.href = (currentPage === 'index.html') ? '#calendar' : (prefix + 'index.html#calendar');
      homeCalLink.title = '홈 (통상규제 캘린더 및 월간 통상보고)';
      homeCalLink.innerHTML =
        renderNavIcon({ type: 'img', file: 'globe-icon.png' }, prefix, true) +
        '<span>홈</span>';

      var homeModLink = document.createElement('a');
      homeModLink.id = '__gnavHubModules';
      homeModLink.className = 'gnav-home' + (currentPage === 'index.html' && activeHubTab === 'modules' ? ' active' : '');
      homeModLink.href = (currentPage === 'index.html') ? '#modules' : (prefix + 'index.html#modules');
      homeModLink.title = '상세 대시보드 (뉴스 · 무역구제 · 쿼터 · CBAM)';
      homeModLink.innerHTML =
        renderNavIcon({ type: 'emoji', value: '🗂️' }, prefix, true) +
        '<span class="gnav-hub-full">상세 대시보드</span><span class="gnav-hub-short">대시보드</span>';

      function syncHubButtons(tab) {
        if (currentPage !== 'index.html') return;
        var isMod = (tab === 'modules');
        homeCalLink.classList.toggle('active', !isMod);
        homeModLink.classList.toggle('active', isMod);
      }

      homeCalLink.addEventListener('click', function (ev) {
        try { sessionStorage.setItem('hub_active_tab', 'calendar'); } catch (_) {}
        if (currentPage === 'index.html' && typeof window.switchHubTab === 'function') {
          ev.preventDefault();
          window.switchHubTab('calendar');
          syncHubButtons('calendar');
          closeAllMenus();
        }
      });

      homeModLink.addEventListener('click', function (ev) {
        try { sessionStorage.setItem('hub_active_tab', 'modules'); } catch (_) {}
        if (currentPage === 'index.html' && typeof window.switchHubTab === 'function') {
          ev.preventDefault();
          window.switchHubTab('modules');
          syncHubButtons('modules');
          closeAllMenus();
        }
      });

      window.addEventListener('hubtabchange', function (ev) {
        if (ev && ev.detail) syncHubButtons(ev.detail);
      });

      hubPair.appendChild(homeCalLink);
      hubPair.appendChild(homeModLink);
      left.appendChild(hubPair);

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

      // 모바일 메인 섹션 (홈 / 상세 대시보드)
      var mHubSec = document.createElement('div');
      mHubSec.className = 'gnav-m-sec';
      var mHubTitle = document.createElement('div');
      mHubTitle.className = 'gnav-m-title';
      mHubTitle.innerHTML = renderNavIcon({ type: 'img', file: 'globe-icon.png' }, prefix, true) + '<span>메인</span>';
      var mHubGrid = document.createElement('div');
      mHubGrid.className = 'gnav-m-links';

      var mHomeCal = document.createElement('a');
      mHomeCal.href = (currentPage === 'index.html') ? '#calendar' : (prefix + 'index.html#calendar');
      mHomeCal.innerHTML = renderNavIcon({ type: 'img', file: 'globe-icon.png' }, prefix, true) + '<span class="gnav-m-lbl">홈 (캘린더·통상보고)</span>';
      if ((currentPage === 'index.html' && activeHubTab !== 'modules') || currentPage === 'case-calendar.html') mHomeCal.className = 'active';
      mHomeCal.addEventListener('click', function (ev) {
        try { sessionStorage.setItem('hub_active_tab', 'calendar'); } catch (_) {}
        if (currentPage === 'index.html' && typeof window.switchHubTab === 'function') {
          ev.preventDefault();
          window.switchHubTab('calendar');
        }
        closeAllMenus();
      });

      var mHomeMod = document.createElement('a');
      mHomeMod.href = (currentPage === 'index.html') ? '#modules' : (prefix + 'index.html#modules');
      mHomeMod.innerHTML = renderNavIcon({ type: 'emoji', value: '🗂️' }, prefix, true) + '<span class="gnav-m-lbl">상세 대시보드</span>';
      if (currentPage === 'index.html' && activeHubTab === 'modules') mHomeMod.className = 'active';
      mHomeMod.addEventListener('click', function (ev) {
        try { sessionStorage.setItem('hub_active_tab', 'modules'); } catch (_) {}
        if (currentPage === 'index.html' && typeof window.switchHubTab === 'function') {
          ev.preventDefault();
          window.switchHubTab('modules');
        }
        closeAllMenus();
      });

      window.addEventListener('hubtabchange', function (ev) {
        if (currentPage !== 'index.html' || !ev || !ev.detail) return;
        var isMod = (ev.detail === 'modules');
        mHomeCal.classList.toggle('active', !isMod);
        mHomeMod.classList.toggle('active', isMod);
      });

      mHubGrid.appendChild(mHomeCal);
      mHubGrid.appendChild(mHomeMod);
      mHubSec.appendChild(mHubTitle);
      mHubSec.appendChild(mHubGrid);
      mobilePanel.appendChild(mHubSec);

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
    var edPill = buildEditorStatusButton();
    if (edPill) right.appendChild(edPill);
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

    applyScale(currentScale);
    window.addEventListener('load', function () {
      applyScale(currentScale);
    });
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
    } else if (e.key === EDITOR_CFG_KEY || e.key === SYNC_STATE_KEY || e.key === BM_LEGACY_KEY || e.key === HIDDEN_LEGACY_KEY) {
      applyEditorModeClass();
      dispatchEditorEvent('trade-editor-synced');
    }
  });

  /* ==========================================================================
     Strategy 1: Owner-Only Editor Mode & Private GitHub Sync (TradeEditor)
     - Default Public view: 100% read-only (bookmark / publish UI hidden)
     - Owner unlocks per device via verified GitHub PAT (Private Repo / Secret Gist)
     - Token & repo/gist ID live ONLY in the owner's localStorage (never in public code)
     ========================================================================== */
  var EDITOR_CFG_KEY = 'trade_editor_sync_cfg_v1';
  var SYNC_STATE_KEY = 'trade_editor_lww_state_v1';
  var BM_LEGACY_KEY = 'trade_news_bookmarks_v1';
  var HIDDEN_LEGACY_KEY = 'trade_weekly_hidden_v1';

  var editorSyncTimer = null;
  var editorSyncInFlight = false;
  var editorPendingPush = false;
  var editorLastPullAt = 0;
  var editorStatusState = 'idle'; // idle | syncing | synced | error
  var editorStatusDetail = '';

  function safeGetLS(key) {
    try { return window.localStorage.getItem(key); } catch (_) { return null; }
  }
  function safeSetLS(key, val) {
    try { window.localStorage.setItem(key, val); } catch (_) {}
  }
  function safeDelLS(key) {
    try { window.localStorage.removeItem(key); } catch (_) {}
  }

  function utf8ToB64(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function b64ToUtf8(b64) {
    var bin = atob(String(b64 || '').replace(/\s+/g, ''));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function loadEditorCfg() {
    try {
      var raw = JSON.parse(safeGetLS(EDITOR_CFG_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return null;
      return raw;
    } catch (_) {
      return null;
    }
  }

  function isEditorEnabled() {
    var cfg = loadEditorCfg();
    if (!cfg || !cfg.verified || !cfg.token || String(cfg.token).length < 10) return false;
    if (cfg.provider === 'gist') return !!cfg.gistId;
    return !!(cfg.repo && cfg.repo.indexOf('/') > 0);
  }

  function emptyLwwState() {
    return { version: 1, updatedAt: '', bookmarks: {}, hiddenByWeek: {} };
  }

  function loadLwwState() {
    var st = emptyLwwState();
    try {
      var raw = JSON.parse(safeGetLS(SYNC_STATE_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        st.updatedAt = raw.updatedAt || '';
        if (raw.bookmarks && typeof raw.bookmarks === 'object') st.bookmarks = raw.bookmarks;
        if (raw.hiddenByWeek && typeof raw.hiddenByWeek === 'object') st.hiddenByWeek = raw.hiddenByWeek;
      }
    } catch (_) {}
    // Seed any legacy localStorage bookmarks that aren't tracked in LWW state yet
    try {
      var legBm = JSON.parse(safeGetLS(BM_LEGACY_KEY) || '[]');
      if (Array.isArray(legBm)) {
        var seedTs = 1;
        for (var i = 0; i < legBm.length; i++) {
          var k = String(legBm[i] || '');
          if (k && !st.bookmarks[k]) {
            st.bookmarks[k] = { saved: true, ts: seedTs };
          }
        }
      }
    } catch (_) {}
    try {
      var legHid = JSON.parse(safeGetLS(HIDDEN_LEGACY_KEY) || '{}');
      if (legHid && typeof legHid === 'object' && !Array.isArray(legHid)) {
        var wids = Object.keys(legHid);
        for (var w = 0; w < wids.length; w++) {
          var wid = wids[w];
          var arr = legHid[wid];
          if (!Array.isArray(arr)) continue;
          if (!st.hiddenByWeek[wid]) st.hiddenByWeek[wid] = {};
          for (var j = 0; j < arr.length; j++) {
            var hk = String(arr[j] || '');
            if (hk && !st.hiddenByWeek[wid][hk]) {
              st.hiddenByWeek[wid][hk] = { hidden: true, ts: 1 };
            }
          }
        }
      }
    } catch (_) {}
    return st;
  }

  function mirrorLwwToLegacy(st) {
    var bmList = [];
    var bKeys = Object.keys(st.bookmarks || {});
    for (var i = 0; i < bKeys.length; i++) {
      var k = bKeys[i];
      if (st.bookmarks[k] && st.bookmarks[k].saved) bmList.push(k);
    }
    safeSetLS(BM_LEGACY_KEY, JSON.stringify(bmList));

    var hidObj = {};
    var wids = Object.keys(st.hiddenByWeek || {});
    for (var w = 0; w < wids.length; w++) {
      var wid = wids[w];
      var wkMap = st.hiddenByWeek[wid] || {};
      var arr = [];
      var hKeys = Object.keys(wkMap);
      for (var j = 0; j < hKeys.length; j++) {
        if (wkMap[hKeys[j]] && wkMap[hKeys[j]].hidden) arr.push(hKeys[j]);
      }
      if (arr.length) hidObj[wid] = arr;
    }
    safeSetLS(HIDDEN_LEGACY_KEY, JSON.stringify(hidObj));
  }

  function saveLwwState(st) {
    st.version = 1;
    st.updatedAt = new Date().toISOString();
    safeSetLS(SYNC_STATE_KEY, JSON.stringify(st));
    mirrorLwwToLegacy(st);
  }

  function mergeLwwStates(localSt, remoteSt) {
    var merged = emptyLwwState();
    var lBm = (localSt && localSt.bookmarks) || {};
    var rBm = (remoteSt && remoteSt.bookmarks) || {};
    var allBm = {};
    Object.keys(lBm).forEach(function (k) { allBm[k] = 1; });
    Object.keys(rBm).forEach(function (k) { allBm[k] = 1; });
    var needsPush = false;
    var localChanged = false;

    Object.keys(allBm).forEach(function (k) {
      var lv = lBm[k];
      var rv = rBm[k];
      if (lv && !rv) {
        merged.bookmarks[k] = lv;
        needsPush = true;
      } else if (!lv && rv) {
        merged.bookmarks[k] = rv;
        localChanged = true;
      } else {
        var lts = Number(lv.ts || 0);
        var rts = Number(rv.ts || 0);
        if (rts > lts) {
          merged.bookmarks[k] = rv;
          if (!!rv.saved !== !!lv.saved) localChanged = true;
        } else if (lts > rts) {
          merged.bookmarks[k] = lv;
          needsPush = true;
        } else {
          merged.bookmarks[k] = rv;
        }
      }
    });

    var lHw = (localSt && localSt.hiddenByWeek) || {};
    var rHw = (remoteSt && remoteSt.hiddenByWeek) || {};
    var allWids = {};
    Object.keys(lHw).forEach(function (w) { allWids[w] = 1; });
    Object.keys(rHw).forEach(function (w) { allWids[w] = 1; });

    Object.keys(allWids).forEach(function (wid) {
      var lm = lHw[wid] || {};
      var rm = rHw[wid] || {};
      var keys = {};
      Object.keys(lm).forEach(function (k) { keys[k] = 1; });
      Object.keys(rm).forEach(function (k) { keys[k] = 1; });
      merged.hiddenByWeek[wid] = {};
      Object.keys(keys).forEach(function (k) {
        var lv = lm[k];
        var rv = rm[k];
        if (lv && !rv) {
          merged.hiddenByWeek[wid][k] = lv;
          needsPush = true;
        } else if (!lv && rv) {
          merged.hiddenByWeek[wid][k] = rv;
          localChanged = true;
        } else {
          var lts = Number(lv.ts || 0);
          var rts = Number(rv.ts || 0);
          if (rts > lts) {
            merged.hiddenByWeek[wid][k] = rv;
            if (!!rv.hidden !== !!lv.hidden) localChanged = true;
          } else if (lts > rts) {
            merged.hiddenByWeek[wid][k] = lv;
            needsPush = true;
          } else {
            merged.hiddenByWeek[wid][k] = rv;
          }
        }
      });
    });

    merged.updatedAt = new Date().toISOString();
    return { merged: merged, needsPush: needsPush, localChanged: localChanged };
  }

  function ghHeaders(token) {
    return {
      'Authorization': 'Bearer ' + token,
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json'
    };
  }

  function ghPullRemote(cfg) {
    if (cfg.provider === 'gist') {
      return fetch('https://api.github.com/gists/' + encodeURIComponent(cfg.gistId) + '?t=' + Date.now(), {
        headers: ghHeaders(cfg.token),
        cache: 'no-store'
      }).then(function (res) {
        if (!res.ok) throw new Error('Gist 조회 실패 (HTTP ' + res.status + ')');
        return res.json();
      }).then(function (data) {
        var fileObj = data.files && (data.files['trade_bookmarks.json'] || data.files[Object.keys(data.files)[0]]);
        var parsed = emptyLwwState();
        if (fileObj && fileObj.content) {
          try { parsed = JSON.parse(fileObj.content); } catch (_) {}
        }
        return { state: parsed, sha: null, isPrivate: data.public === false };
      });
    }
    var path = cfg.path || 'bookmarks.json';
    var url = 'https://api.github.com/repos/' + cfg.repo + '/contents/' + encodeURIComponent(path).replace(/%2F/g, '/') + '?t=' + Date.now();
    return fetch(url, {
      headers: ghHeaders(cfg.token),
      cache: 'no-store'
    }).then(function (res) {
      if (res.status === 404) {
        return { state: emptyLwwState(), sha: null, missing: true };
      }
      if (!res.ok) throw new Error('저장소 조회 실패 (HTTP ' + res.status + ')');
      return res.json().then(function (data) {
        var parsed = emptyLwwState();
        if (data && data.content) {
          try { parsed = JSON.parse(b64ToUtf8(data.content)); } catch (_) {}
        }
        return { state: parsed, sha: data.sha || null, missing: false };
      });
    });
  }

  function ghPushRemote(cfg, stateObj, sha) {
    var contentStr = JSON.stringify(stateObj, null, 2);
    if (cfg.provider === 'gist') {
      var body = { files: { 'trade_bookmarks.json': { content: contentStr } } };
      return fetch('https://api.github.com/gists/' + encodeURIComponent(cfg.gistId), {
        method: 'PATCH',
        headers: ghHeaders(cfg.token),
        body: JSON.stringify(body)
      }).then(function (res) {
        if (!res.ok) throw new Error('Gist 저장 실패 (HTTP ' + res.status + ')');
        return res.json();
      });
    }
    var path = cfg.path || 'bookmarks.json';
    var url = 'https://api.github.com/repos/' + cfg.repo + '/contents/' + encodeURIComponent(path).replace(/%2F/g, '/');
    var payload = {
      message: 'Sync trade bookmarks ' + new Date().toISOString().slice(0, 16),
      content: utf8ToB64(contentStr)
    };
    if (sha) payload.sha = sha;
    return fetch(url, {
      method: 'PUT',
      headers: ghHeaders(cfg.token),
      body: JSON.stringify(payload)
    }).then(function (res) {
      if (res.status === 409) {
        var err = new Error('CONFLICT');
        err.code = 409;
        throw err;
      }
      if (!res.ok) throw new Error('저장소 쓰기 실패 (HTTP ' + res.status + ')');
      return res.json();
    });
  }

  function dispatchEditorEvent(name) {
    try {
      window.dispatchEvent(new CustomEvent(name, { detail: { enabled: isEditorEnabled(), status: editorStatusState } }));
    } catch (_) {}
  }

  function setEditorStatus(st, detail) {
    editorStatusState = st;
    editorStatusDetail = detail || '';
    var btn = document.getElementById('__editorStatusBtn');
    if (btn) {
      var enabled = isEditorEnabled();
      btn.style.display = enabled ? 'inline-flex' : 'none';
      if (enabled) {
        btn.className = 'gnav-editor-btn st-' + st;
        var lbl = st === 'syncing' ? '🔄 동기화중'
          : (st === 'error' ? '⚠️ 동기화 오류'
          : '✏️ 편집 · 동기화됨');
        btn.textContent = lbl;
        btn.title = detail || '편집자 모드 설정 및 북마크 동기화';
      }
    }
    var mStatus = document.getElementById('__edModalSyncStatus');
    if (mStatus) {
      mStatus.textContent = detail || (st === 'synced' ? '최신 동기화 완료' : (st === 'syncing' ? 'GitHub와 동기화 중...' : ''));
    }
  }

  function applyEditorModeClass() {
    var enabled = isEditorEnabled();
    if (document.body) {
      document.body.classList.toggle('__editor-mode', enabled);
    }
    setEditorStatus(enabled ? (editorStatusState === 'idle' ? 'synced' : editorStatusState) : 'idle', editorStatusDetail);
  }

  function syncWithGitHub(forcePush, retryCount) {
    var cfg = loadEditorCfg();
    if (!isEditorEnabled()) return Promise.resolve(false);
    if (editorSyncInFlight) {
      if (forcePush) editorPendingPush = true;
      return Promise.resolve(false);
    }
    editorSyncInFlight = true;
    editorLastPullAt = Date.now();
    setEditorStatus('syncing', 'GitHub 동기화 중...');

    return ghPullRemote(cfg).then(function (remote) {
      var local = loadLwwState();
      var res = mergeLwwStates(local, remote.state);
      saveLwwState(res.merged);
      if (res.localChanged) {
        dispatchEditorEvent('trade-editor-synced');
      }
      if (forcePush || res.needsPush || remote.missing) {
        return ghPushRemote(cfg, res.merged, remote.sha).then(function () {
          var t = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          setEditorStatus('synced', '동기화 완료 (' + t + ')');
          return true;
        });
      }
      var t2 = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setEditorStatus('synced', '최신 상태 (' + t2 + ')');
      return true;
    }).catch(function (err) {
      if (err && err.code === 409 && (retryCount || 0) < 2) {
        editorSyncInFlight = false;
        return syncWithGitHub(true, (retryCount || 0) + 1);
      }
      setEditorStatus('error', err && err.message ? err.message : '동기화 실패');
      return false;
    }).finally(function () {
      editorSyncInFlight = false;
      if (editorPendingPush) {
        editorPendingPush = false;
        scheduleEditorPush();
      }
    });
  }

  function scheduleEditorPush() {
    if (!isEditorEnabled()) return;
    if (editorSyncTimer) clearTimeout(editorSyncTimer);
    editorSyncTimer = setTimeout(function () {
      editorSyncTimer = null;
      syncWithGitHub(true, 0);
    }, 650);
  }

  function recordBookmark(key, saved) {
    if (!isEditorEnabled() || !key) return;
    var st = loadLwwState();
    st.bookmarks[String(key)] = { saved: !!saved, ts: Date.now() };
    saveLwwState(st);
    scheduleEditorPush();
  }

  function recordHidden(weekId, key, hidden) {
    if (!isEditorEnabled() || !weekId || !key) return;
    var st = loadLwwState();
    if (!st.hiddenByWeek[weekId]) st.hiddenByWeek[weekId] = {};
    st.hiddenByWeek[weekId][String(key)] = { hidden: !!hidden, ts: Date.now() };
    saveLwwState(st);
    scheduleEditorPush();
  }

  function recordHiddenBatch(weekId, keys, hidden) {
    if (!isEditorEnabled() || !weekId || !Array.isArray(keys)) return;
    var st = loadLwwState();
    if (!st.hiddenByWeek[weekId]) st.hiddenByWeek[weekId] = {};
    var now = Date.now();
    for (var i = 0; i < keys.length; i++) {
      var k = String(keys[i] || '');
      if (k) st.hiddenByWeek[weekId][k] = { hidden: !!hidden, ts: now };
    }
    saveLwwState(st);
    scheduleEditorPush();
  }

  function lockEditorMode() {
    safeDelLS(EDITOR_CFG_KEY);
    editorStatusState = 'idle';
    editorStatusDetail = '';
    applyEditorModeClass();
    dispatchEditorEvent('trade-editor-changed');
    dispatchEditorEvent('trade-editor-synced');
    closeEditorModal();
  }

  function verifyAndActivateEditor(opts) {
    var provider = opts.provider === 'gist' ? 'gist' : 'repo';
    var token = String(opts.token || '').trim();
    var repo = String(opts.repo || '').trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/^\/+|\/+$/g, '');
    var path = String(opts.path || 'bookmarks.json').trim().replace(/^\/+/, '') || 'bookmarks.json';
    var gistId = String(opts.gistId || '').trim().replace(/^https?:\/\/gist\.github\.com\/[^/]+\//i, '').replace(/^\/+|\/+$/g, '');

    if (!token || token.length < 10) {
      return Promise.reject(new Error('GitHub Personal Access Token을 입력해 주세요.'));
    }

    if (provider === 'repo') {
      if (!repo || repo.indexOf('/') === -1) {
        return Promise.reject(new Error('저장소를 "소유자/저장소명" 형식으로 입력해 주세요. (예: NothingButTrade/my-trade-bookmarks)'));
      }
      return fetch('https://api.github.com/repos/' + repo + '?t=' + Date.now(), {
        headers: ghHeaders(token),
        cache: 'no-store'
      }).then(function (res) {
        if (res.status === 401) throw new Error('토큰 인증에 실패했습니다 (401). 토큰을 다시 확인해 주세요.');
        if (res.status === 403) throw new Error('저장소 접근 권한이 없습니다 (403). Fine-grained PAT에 해당 저장소 Contents(Read and write) 권한을 부여해 주세요.');
        if (res.status === 404) throw new Error('저장소를 찾을 수 없습니다 (404). 저장소 이름 또는 토큰 권한을 확인해 주세요.');
        if (!res.ok) throw new Error('저장소 확인 실패 (HTTP ' + res.status + ')');
        return res.json();
      }).then(function (repoInfo) {
        if (repoInfo.private !== true) {
          throw new Error('공개(Public) 저장소는 보안상 차단됩니다. 비공개(Private) 저장소로 설정한 뒤 다시 시도해 주세요.');
        }
        var cfg = {
          provider: 'repo',
          token: token,
          repo: repoInfo.full_name || repo,
          path: path,
          verified: true,
          activatedAt: new Date().toISOString()
        };
        // Pull + merge + push once to verify real write permission
        return ghPullRemote(cfg).then(function (remote) {
          var local = loadLwwState();
          var m = mergeLwwStates(local, remote.state);
          return ghPushRemote(cfg, m.merged, remote.sha).then(function () {
            saveLwwState(m.merged);
            safeSetLS(EDITOR_CFG_KEY, JSON.stringify(cfg));
            applyEditorModeClass();
            setEditorStatus('synced', '비공개 저장소 연동 완료 (' + cfg.repo + ')');
            dispatchEditorEvent('trade-editor-changed');
            dispatchEditorEvent('trade-editor-synced');
            return cfg;
          });
        });
      });
    } else {
      // Secret Gist provider
      if (!gistId) {
        var initSt = loadLwwState();
        initSt.updatedAt = new Date().toISOString();
        return fetch('https://api.github.com/gists', {
          method: 'POST',
          headers: ghHeaders(token),
          body: JSON.stringify({
            description: 'Global Trade Dashboard Private Bookmarks',
            public: false,
            files: { 'trade_bookmarks.json': { content: JSON.stringify(initSt, null, 2) } }
          })
        }).then(function (res) {
          if (!res.ok) throw new Error('비공개 Gist 자동 생성 실패 (HTTP ' + res.status + '). 토큰에 Gist 권한이 있는지 확인해 주세요.');
          return res.json();
        }).then(function (created) {
          var cfg = {
            provider: 'gist',
            token: token,
            gistId: created.id,
            verified: true,
            activatedAt: new Date().toISOString()
          };
          saveLwwState(initSt);
          safeSetLS(EDITOR_CFG_KEY, JSON.stringify(cfg));
          applyEditorModeClass();
          setEditorStatus('synced', '비공개 Gist 생성 및 연동 완료');
          dispatchEditorEvent('trade-editor-changed');
          dispatchEditorEvent('trade-editor-synced');
          return cfg;
        });
      }
      var gCfg = { provider: 'gist', token: token, gistId: gistId, verified: true, activatedAt: new Date().toISOString() };
      return ghPullRemote(gCfg).then(function (remote) {
        if (!remote.isPrivate) {
          throw new Error('공개(Public) Gist는 보안상 차단됩니다. 비공개(Secret) Gist를 사용해 주세요.');
        }
        var local = loadLwwState();
        var m = mergeLwwStates(local, remote.state);
        return ghPushRemote(gCfg, m.merged, null).then(function () {
          saveLwwState(m.merged);
          safeSetLS(EDITOR_CFG_KEY, JSON.stringify(gCfg));
          applyEditorModeClass();
          setEditorStatus('synced', '비공개 Gist 연동 완료');
          dispatchEditorEvent('trade-editor-changed');
          dispatchEditorEvent('trade-editor-synced');
          return gCfg;
        });
      });
    }
  }

  function buildEditorStatusButton() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = '__editorStatusBtn';
    btn.className = 'gnav-editor-btn st-synced';
    btn.style.display = isEditorEnabled() ? 'inline-flex' : 'none';
    btn.textContent = '✏️ 편집 · 동기화됨';
    btn.addEventListener('click', function () {
      openEditorModal();
    });
    return btn;
  }

  function closeEditorModal() {
    var ov = document.getElementById('__editorModalOverlay');
    if (ov) ov.remove();
  }

  function escEdHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
    });
  }

  function openEditorModal() {
    closeEditorModal();
    var cfg = loadEditorCfg() || {};
    var enabled = isEditorEnabled();
    var provider = cfg.provider === 'gist' ? 'gist' : 'repo';

    var ov = document.createElement('div');
    ov.id = '__editorModalOverlay';
    ov.className = 'ed-modal-overlay';
    ov.addEventListener('click', function (ev) {
      if (ev.target === ov) closeEditorModal();
    });

    var card = document.createElement('div');
    card.className = 'ed-modal-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-label', '편집자 전용 북마크 동기화 설정');

    var bmCount = 0;
    try {
      var arr = JSON.parse(safeGetLS(BM_LEGACY_KEY) || '[]');
      if (Array.isArray(arr)) bmCount = arr.length;
    } catch (_) {}

    var html = ''
      + '<div class="ed-modal-head">'
      + '  <div><strong>🔐 편집자 전용 모드 (본인 인증 · 비공개 동기화)</strong>'
      + '  <div class="ed-modal-sub">일반 접속자는 읽기 전용이며, 인증된 본인 기기에서만 북마크·주간 발행 UI가 열립니다.</div></div>'
      + '  <button type="button" class="ed-close-btn" id="__edCloseBtn" aria-label="닫기">✕</button>'
      + '</div>';

    if (enabled) {
      var targetLabel = cfg.provider === 'gist'
        ? ('비공개 Gist ID: <code>' + escEdHtml(cfg.gistId) + '</code>')
        : ('비공개 저장소: <code>' + escEdHtml(cfg.repo) + '/' + escEdHtml(cfg.path || 'bookmarks.json') + '</code>');
      html += ''
        + '<div class="ed-active-box">'
        + '  <div class="ed-active-row"><span class="ed-badge-ok">● 편집자 인증 활성</span><span>현재 북마크 <b>' + bmCount + '건</b></span></div>'
        + '  <div class="ed-active-target">' + targetLabel + '</div>'
        + '  <div class="ed-sync-msg" id="__edModalSyncStatus">' + escEdHtml(editorStatusDetail || '자동 동기화 활성 상태') + '</div>'
        + '  <div class="ed-btn-row">'
        + '    <button type="button" class="ed-btn ed-btn-primary" id="__edSyncNowBtn">🔄 지금 동기화</button>'
        + '    <button type="button" class="ed-btn" id="__edExportBtn">📤 백업 JSON 저장</button>'
        + '    <label class="ed-btn" style="cursor:pointer;">📥 백업 병합<input type="file" id="__edImportFile" accept=".json" style="display:none;" /></label>'
        + '  </div>'
        + '  <div class="ed-btn-row" style="margin-top:8px;padding-top:10px;border-top:1px solid #e2e8f0;justify-content:space-between;">'
        + '    <span style="font-size:11.5px;color:#64748b;">공용 PC에서는 사용 후 반드시 잠금을 눌러 토큰을 삭제하세요.</span>'
        + '    <button type="button" class="ed-btn ed-btn-danger" id="__edLockBtn">🔒 편집자 잠금 (토큰 삭제)</button>'
        + '  </div>'
        + '</div>';
    } else {
      html += ''
        + '<div class="ed-tabs">'
        + '  <button type="button" class="ed-tab ' + (provider === 'repo' ? 'active' : '') + '" data-prov="repo">🔒 비공개 저장소 (권장 · 읽기/쓰기 완전차단)</button>'
        + '  <button type="button" class="ed-tab ' + (provider === 'gist' ? 'active' : '') + '" data-prov="gist">📝 비공개 Gist</button>'
        + '</div>'
        + '<div class="ed-form" id="__edFormRepo" style="display:' + (provider === 'repo' ? 'flex' : 'none') + ';">'
        + '  <label>비공개 GitHub 저장소 (owner/repo)'
        + '    <input type="text" id="__edRepoInput" placeholder="예: NothingButTrade/my-trade-bookmarks" value="' + escEdHtml(cfg.repo || '') + '" autocomplete="off" />'
        + '  </label>'
        + '  <label>저장 파일명'
        + '    <input type="text" id="__edPathInput" placeholder="bookmarks.json" value="' + escEdHtml(cfg.path || 'bookmarks.json') + '" autocomplete="off" />'
        + '  </label>'
        + '</div>'
        + '<div class="ed-form" id="__edFormGist" style="display:' + (provider === 'gist' ? 'flex' : 'none') + ';">'
        + '  <label>비공개 Gist ID (최초 설정 시 비워두면 자동 생성)'
        + '    <input type="text" id="__edGistInput" placeholder="비워두면 Secret Gist 자동 생성" value="' + escEdHtml(cfg.gistId || '') + '" autocomplete="off" />'
        + '  </label>'
        + '</div>'
        + '<div class="ed-form" style="margin-top:8px;">'
        + '  <label>GitHub Personal Access Token (이 기기 브라우저에만 보관 · 공개 코드 미저장)'
        + '    <input type="password" id="__edTokenInput" placeholder="github_pat_... 또는 ghp_..." autocomplete="off" />'
        + '  </label>'
        + '</div>'
        + '<div class="ed-err" id="__edErrBox" style="display:none;"></div>'
        + '<div class="ed-btn-row" style="margin-top:12px;">'
        + '  <button type="button" class="ed-btn ed-btn-primary" id="__edVerifyBtn" style="flex:1;justify-content:center;">🔐 인증 및 편집자 모드 열기</button>'
        + '</div>'
        + '<div class="ed-help">'
        + '  <b>발급 가이드:</b> GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → '
        + '  <b>Only select repositories</b>에서 북마크 전용 <b>Private 저장소 1개</b> 선택 → Repository permissions → <b>Contents: Read and write</b>만 부여 후 생성.'
        + '</div>';
    }

    card.innerHTML = html;
    ov.appendChild(card);
    document.body.appendChild(ov);

    var closeBtn = document.getElementById('__edCloseBtn');
    if (closeBtn) closeBtn.onclick = closeEditorModal;

    if (enabled) {
      var syncBtn = document.getElementById('__edSyncNowBtn');
      if (syncBtn) {
        syncBtn.onclick = function () {
          syncBtn.disabled = true;
          syncWithGitHub(true, 0).then(function () {
            syncBtn.disabled = false;
          });
        };
      }
      var lockBtn = document.getElementById('__edLockBtn');
      if (lockBtn) lockBtn.onclick = lockEditorMode;

      var expBtn = document.getElementById('__edExportBtn');
      if (expBtn) {
        expBtn.onclick = function () {
          var st = loadLwwState();
          var blob = new Blob([JSON.stringify(st, null, 2)], { type: 'application/json;charset=utf-8' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'trade_bookmarks_backup_' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '.json';
          document.body.appendChild(a);
          a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 100);
        };
      }
      var impInput = document.getElementById('__edImportFile');
      if (impInput) {
        impInput.onchange = function (e) {
          var f = e.target.files && e.target.files[0];
          if (!f) return;
          f.text().then(function (txt) {
            var parsed = JSON.parse(txt);
            var remoteLike = parsed.bookmarks ? parsed : { version: 1, bookmarks: {}, hiddenByWeek: {} };
            if (Array.isArray(parsed)) {
              var now = Date.now();
              parsed.forEach(function (k) { remoteLike.bookmarks[String(k)] = { saved: true, ts: now }; });
            }
            var m = mergeLwwStates(loadLwwState(), remoteLike);
            saveLwwState(m.merged);
            dispatchEditorEvent('trade-editor-synced');
            syncWithGitHub(true, 0);
            openEditorModal();
          }).catch(function () {
            var ms = document.getElementById('__edModalSyncStatus');
            if (ms) ms.textContent = '올바른 북마크 백업 JSON 파일이 아닙니다.';
          });
        };
      }
    } else {
      var curProv = provider;
      var tabs = card.querySelectorAll('.ed-tab');
      tabs.forEach(function (tb) {
        tb.onclick = function () {
          curProv = tb.getAttribute('data-prov');
          tabs.forEach(function (x) { x.classList.toggle('active', x === tb); });
          document.getElementById('__edFormRepo').style.display = curProv === 'repo' ? 'flex' : 'none';
          document.getElementById('__edFormGist').style.display = curProv === 'gist' ? 'flex' : 'none';
        };
      });
      var verBtn = document.getElementById('__edVerifyBtn');
      var errBox = document.getElementById('__edErrBox');
      if (verBtn) {
        verBtn.onclick = function () {
          errBox.style.display = 'none';
          verBtn.disabled = true;
          verBtn.textContent = '⏳ GitHub 인증 및 동기화 중...';
          verifyAndActivateEditor({
            provider: curProv,
            repo: (document.getElementById('__edRepoInput') || {}).value,
            path: (document.getElementById('__edPathInput') || {}).value,
            gistId: (document.getElementById('__edGistInput') || {}).value,
            token: (document.getElementById('__edTokenInput') || {}).value
          }).then(function () {
            openEditorModal();
          }).catch(function (err) {
            verBtn.disabled = false;
            verBtn.textContent = '🔐 인증 및 편집자 모드 열기';
            errBox.textContent = err && err.message ? err.message : '인증에 실패했습니다.';
            errBox.style.display = 'block';
          });
        };
      }
    }
  }

  function initEditorTriggers() {
    // 1) Keyboard shortcut: Ctrl + Shift + E
    document.addEventListener('keydown', function (ev) {
      if (ev.ctrlKey && ev.shiftKey && (ev.key === 'E' || ev.key === 'e')) {
        ev.preventDefault();
        openEditorModal();
      } else if (ev.key === 'Escape') {
        closeEditorModal();
      }
    });

    // 2) Secret 5-tap trigger on page header <h1> (ideal for tablet / mobile)
    var tapCount = 0;
    var tapTimer = null;
    document.addEventListener('click', function (ev) {
      var h1 = ev.target && ev.target.closest ? ev.target.closest('header h1') : null;
      if (!h1) return;
      tapCount++;
      if (tapTimer) clearTimeout(tapTimer);
      if (tapCount >= 5) {
        tapCount = 0;
        openEditorModal();
      } else {
        tapTimer = setTimeout(function () { tapCount = 0; }, 2500);
      }
    });

    // 3) URL hash #editor (clears hash cleanly after opening)
    function checkEditorHash() {
      if (window.location.hash === '#editor') {
        try {
          if (window.history && window.history.replaceState) {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          }
        } catch (_) {}
        openEditorModal();
      }
    }
    window.addEventListener('hashchange', checkEditorHash);
    setTimeout(checkEditorHash, 80);

    // 4) Auto pull when returning to browser tab (tablet <-> PC seamless sync)
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && isEditorEnabled()) {
        if (Date.now() - editorLastPullAt > 15000) {
          syncWithGitHub(false, 0);
        }
      }
    });
  }

  window.TradeEditor = {
    isEnabled: isEditorEnabled,
    openModal: openEditorModal,
    closeModal: closeEditorModal,
    lock: lockEditorMode,
    syncNow: function () { return syncWithGitHub(true, 0); },
    pullNow: function () { return syncWithGitHub(false, 0); },
    recordBookmark: recordBookmark,
    recordHidden: recordHidden,
    recordHiddenBatch: recordHiddenBatch
  };

  function bootAll() {
    injectFtTypography();
    applyEditorModeClass();
    mountGlobalBar();
    mountNewsTileToggle();
    initEditorTriggers();
    if ('serviceWorker' in navigator && !window.__VFS_KEYS__) {
      try {
        navigator.serviceWorker.register(detectLinkPrefix() + 'sw.js').then(function (reg) {
          reg.update().catch(function () {});
        }).catch(function () {});
      } catch (_) {}
    }
    if (isEditorEnabled()) {
      dispatchEditorEvent('trade-editor-changed');
      var p = detectCurrentPage();
      if (p === 'daily-news.html' || p === 'weekly-news.html') {
        syncWithGitHub(false, 0);
      }
    }
  }

  injectFtTypography();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootAll);
  } else {
    bootAll();
  }
})();
