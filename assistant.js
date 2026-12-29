/**
 * 글로벌 통상규제 통합 대시보드 - 공통 AI 어시스턴트 위젯 (사내웹/PWA 전용)
 * - 단일 HTML 배포본에서는 build_single_file.py SKIP_NAMES + 런타임 프로토콜 가드로 자동 제외
 * - 하이브리드 전략:
 *   · 공통 호출 UI(플로팅 버튼 + 대화창 + Ctrl/Cmd+K)를 주요 페이지에 제공
 *   · 핵심 조회형 페이지(TRQ, CBAM, 조사당국, WTO, Case 캘린더)는 JSON 실시간 요약 + 딥링크 제공
 *   · 향후 window.ASSISTANT_CONFIG.apiUrl (Gemini Flash 경량 프록시) 설정 시 자연어 라우팅/요약 자동 연동
 */
(function () {
  'use strict';

  // 단일 HTML / 로컬 file:// / 샌드박스 환경에서는 UI를 생성하지 않음
  if (location.protocol === 'file:' || window.__SINGLE_FILE__ || window.__VFS_MODE__) {
    return;
  }

  const CURRENT_FILE = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const CONFIG = Object.assign({
    catalogUrl: './assistant_catalog.json',
    apiUrl: '', // 예: 'https://your-proxy.workers.dev/api/assistant' (Gemini Flash 프록시 연동 시 입력)
    shortcut: true
  }, window.ASSISTANT_CONFIG || {});

  let CATALOG = null;
  let DATA_CACHE = {};
  let isOpen = false;
  let isBusy = false;

  const PRODUCT_HINTS = ['열연', '냉연', '도금', '후판', '선재', '강관', '전기강판', '스테인리스', '형강', '철근', '봉강', 'octg'];
  const COUNTRY_MAP = [
    { ko: '미국', en: 'United States', aliases: ['미국', 'usa', 'us ', 'u.s.'] },
    { ko: '중국', en: 'China', aliases: ['중국', 'china'] },
    { ko: '일본', en: 'Japan', aliases: ['일본', 'japan'] },
    { ko: '인도', en: 'India', aliases: ['인도', 'india'] },
    { ko: '베트남', en: 'Viet Nam', aliases: ['베트남', 'vietnam', 'viet nam'] },
    { ko: '캐나다', en: 'Canada', aliases: ['캐나다', 'canada'] },
    { ko: '호주', en: 'Australia', aliases: ['호주', 'australia'] },
    { ko: '브라질', en: 'Brazil', aliases: ['브라질', 'brazil'] },
    { ko: '멕시코', en: 'Mexico', aliases: ['멕시코', 'mexico'] },
    { ko: '대만', en: 'Chinese Taipei', aliases: ['대만', 'taiwan', 'chinese taipei'] },
    { ko: '인도네시아', en: 'Indonesia', aliases: ['인도네시아', 'indonesia'] },
    { ko: '태국', en: 'Thailand', aliases: ['태국', 'thailand'] },
    { ko: '튀르키예', en: 'Türkiye', aliases: ['튀르키예', '터키', 'turkey', 'türkiye'] },
    { ko: 'EU', en: 'European Union', aliases: ['eu', '유럽연합', '유럽'] }
  ];

  function extractRemedyHints(rawQuery) {
    const q = normalize(rawQuery);
    const padded = ' ' + q + ' ';
    const product = extractProductHint(q);

    // 사건번호 패턴 (예: A-580-809, C-580-884)
    const caseNoMatch = String(rawQuery || '').match(/\b([AC]-\d{3}-\d{3}|AD[-/]\d+|CVD[-/]\d+)\b/i);
    const caseNo = caseNoMatch ? caseNoMatch[1] : '';

    // 규제 유형
    let regType = '';
    if (padded.includes(' cvd ') || q.includes('상계관세') || q.includes('상계')) regType = 'CVD';
    else if (padded.includes(' ad ') || q.includes('반덤핑') || q.includes('덤핑')) regType = 'AD';

    // 상태 / 단계
    let status = '';
    if (q.includes('조사중') || q.includes('investigation')) status = '조사중';
    else if (q.includes('규제중') || q.includes('measure')) status = '규제중';

    const wantNotices = q.includes('공고') || q.includes('이력');
    const wantSemi = q.includes('반기') || q.includes('세미애뉴얼') || q.includes('semiannual');
    const wantKoreaTarget = q.includes('한국') || q.includes('국내') || q.includes('korea') || q.includes('kr') || q.includes('posco') || q.includes('포스코');

    // 조사국 후보
    let country = null;
    for (const c of COUNTRY_MAP) {
      if (c.aliases.some(a => a.endsWith(' ') ? padded.includes(' ' + a) : q.includes(a))) {
        country = c;
        break;
      }
    }

    return { product, caseNo, regType, status, wantNotices, wantSemi, wantKoreaTarget, country };
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtNum(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return '-';
    return Math.round(n).toLocaleString('ko-KR');
  }

  function fmtPct(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return '-';
    return n.toFixed(1) + '%';
  }

  async function loadCatalog() {
    if (CATALOG) return CATALOG;
    const res = await fetch(CONFIG.catalogUrl + '?v=' + Date.now());
    if (!res.ok) throw new Error('카탈로그 로드 실패: ' + res.status);
    CATALOG = await res.json();
    return CATALOG;
  }

  async function fetchJsonCached(url) {
    if (DATA_CACHE[url]) return DATA_CACHE[url];
    const res = await fetch(url + (url.includes('?') ? '&' : '?') + 'v=' + Date.now());
    if (!res.ok) throw new Error('데이터 로드 실패: ' + res.status);
    const json = await res.json();
    DATA_CACHE[url] = json;
    return json;
  }

  function normalize(text) {
    return String(text || '').toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function isNavigationRequest(rawQuery) {
    const q = normalize(rawQuery);
    if (!q) return false;
    if (['홈', '메인', '첫화면', '처음', 'home', 'main', 'index'].includes(q)) return true;
    return /(이동|열어|열기|열어줘|열어주|가줘|가기|가자|들어가|돌아가|복귀|바로가기|홈으로|페이지로|대시보드로|화면으로|화면\s*열|페이지\s*열)/.test(q);
  }

  function extractProductHint(qNorm) {
    for (const p of PRODUCT_HINTS) {
      if (qNorm.includes(p)) return p;
    }
    return '';
  }

  // 1차 로컬 룰 기반 의도 매칭 (Gemini 프록시 미연동 시 & 폴백용)
  function routeLocally(query, catalog) {
    const q = normalize(query);
    if (!q) return null;

    const productHint = extractProductHint(q);

    // 페이지 점수 계산
    let bestPage = null;
    let bestScore = 0;

    for (const page of catalog.pages) {
      let score = 0;
      for (const kw of (page.keywords || [])) {
        if (q.includes(kw.toLowerCase())) {
          score += Math.max(2, kw.length);
        }
      }
      // 보너스: 한국/소진/쿼터 언급 시 TRQ 가중치
      if ((q.includes('소진') || q.includes('쿼터') || q.includes('trq')) && (page.id === 'eu-trq' || page.id === 'uk-trq')) {
        if (q.includes('uk') || q.includes('영국')) {
          if (page.id === 'uk-trq') score += 10;
        } else if (q.includes('eu') || q.includes('유럽')) {
          if (page.id === 'eu-trq') score += 10;
        } else if (page.id === 'eu-trq') {
          score += 2;
        }
      }
      if (q.includes('cbam') || q.includes('탄소')) {
        if (q.includes('uk') || q.includes('영국')) {
          if (page.id === 'uk-cbam') score += 10;
        } else if (page.id === 'eu-cbam') {
          score += 6;
        }
      }
      // 보너스: "주간" 키워드가 함께 있으면 주간 페이지 우선 매칭
      if (q.includes('주간') || q.includes('weekly')) {
        if (page.id === 'weekly-remedy' && (q.includes('조사기관') || q.includes('조사당국') || q.includes('공고') || q.includes('21개국') || q.includes('무역구제') || q.includes('구제'))) {
          score += 15;
        }
        if (page.id === 'weekly-news' && q.includes('뉴스')) {
          score += 10;
        }
      } else if (page.id === 'daily-news') {
        if (q.includes('국내산업') || q.includes('국내 산업') || q.includes('국내통상') || q.includes('국내 통상') || q.includes('해외통상') || q.includes('해외 통상') || q.includes('싱크탱크') || q.includes('싱크 탱크')) {
          score += 14;
        } else if ((q.includes('조사기관공고') || q.includes('조사기관 공고')) && !q.includes('21개국') && !q.includes('무역구제')) {
          score += 10;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestPage = page;
      }
    }

    if (!bestPage || bestScore === 0) return null;

    // 탭 매칭
    let matchedTab = '';
    if (bestPage.tabs) {
      let tabScore = 0;
      for (const [tabId, tabMeta] of Object.entries(bestPage.tabs)) {
        let s = 0;
        for (const kw of (tabMeta.keywords || [])) {
          if (q.includes(kw.toLowerCase())) {
            s += Math.max(2, kw.length);
          }
        }
        if (s > tabScore) {
          tabScore = s;
          matchedTab = tabId;
        }
      }
      if (!matchedTab) {
        if (productHint && bestPage.tabs.lookup) matchedTab = 'lookup';
        else matchedTab = 'overview';
      }
    }

    // URL 생성
    const params = new URLSearchParams();
    if (matchedTab && matchedTab !== 'overview') params.set('tab', matchedTab);
    if (productHint && (bestPage.id === 'eu-trq' || bestPage.id === 'uk-trq')) {
      params.set('q', productHint);
    }
    const qs = params.toString();
    const targetUrl = bestPage.url + (qs ? '?' + qs : '');

    return {
      source: 'local',
      page: bestPage,
      tab: matchedTab,
      queryHint: productHint,
      targetUrl
    };
  }

  // Gemini Flash 프록시 호출 (window.ASSISTANT_CONFIG.apiUrl 설정 시 사용)
  async function routeWithProxy(query, catalog) {
    if (!CONFIG.apiUrl) return null;
    try {
      const res = await fetch(CONFIG.apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          currentPage: CURRENT_FILE,
          catalog: catalog.pages.map(p => ({
            id: p.id,
            title: p.title,
            url: p.url,
            tabs: p.tabs ? Object.keys(p.tabs) : []
          }))
        })
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (!data || !data.pageId) return null;
      const page = catalog.pages.find(p => p.id === data.pageId);
      if (!page) return null;
      const params = new URLSearchParams();
      if (data.tab && data.tab !== 'overview') params.set('tab', data.tab);
      if (data.q) params.set('q', data.q);
      const qs = params.toString();
      return {
        source: 'gemini',
        page,
        tab: data.tab || '',
        queryHint: data.q || '',
        targetUrl: page.url + (qs ? '?' + qs : ''),
        customSummary: data.summary || ''
      };
    } catch (_e) {
      return null;
    }
  }

  function buildUrlFromState(baseUrl, filterState) {
    const params = new URLSearchParams();
    if (filterState) {
      if (filterState.tab && filterState.tab !== 'overview' && filterState.tab !== 'portal' && filterState.tab !== 'cases') {
        params.set('tab', filterState.tab);
      }
      for (const k of ['country', 'product', 'reporting', 'target', 'exporter', 'status', 'type', 'stage', 'q']) {
        if (filterState[k] !== undefined && filterState[k] !== null && filterState[k] !== '') {
          params.set(k, filterState[k]);
        }
      }
    }
    const qs = params.toString();
    return baseUrl + (qs ? '?' + qs : '');
  }

  // 핵심 페이지별 실시간 JSON 요약기 (요약 필터 조건 === 링크 filterState 1:1 통일)
  async function summarizeTrq(page, tab, queryHint) {
    const data = await fetchJsonCached(page.dataUrl);
    const meta = data.meta || {};
    const qtr = meta.activeQuarter || '';
    const region = page.id === 'uk-trq' ? 'UK' : 'EU';
    const records = (data.records || []).filter(r => r.quarter === qtr);

    if (queryHint) {
      const hits = records
        .filter(r => String(r.product_label || '').toLowerCase().includes(queryHint.toLowerCase()))
        .sort((a, b) => {
          const aKr = String(a.country || '').toLowerCase().includes('korea') ? 1 : 0;
          const bKr = String(b.country || '').toLowerCase().includes('korea') ? 1 : 0;
          if (aKr !== bKr) return bKr - aKr;
          return Number(b.rate || 0) - Number(a.rate || 0);
        });
      const top = hits.slice(0, 4);
      const first = top[0] || null;
      const bullets = top.map(r =>
        `<li><strong>${escapeHtml(r.product_label)}</strong> (${escapeHtml(r.country)}): ${fmtPct(r.rate)} (잔여 ${fmtNum(r.balance)}t)</li>`
      ).join('');

      const krFirst = hits.find(r => String(r.country || '').toLowerCase().includes('korea'));
      const filterState = {
        tab: 'lookup',
        country: first ? (tab === 'korea' && krFirst ? krFirst.country : first.country) : '',
        product: first ? first.product_code : '',
        q: queryHint
      };
      return {
        headline: `${region} TRQ '${queryHint}' 품목 소진현황 (${qtr})`,
        metaLine: `일치 ${hits.length}건 · 기준일 ${meta.latestDate || '-'}`,
        bulletsHtml: bullets ? `<ul class="asst-list">${bullets}</ul>` : `<div class="asst-note">해당 키워드로 일치하는 레코드가 없습니다.</div>`,
        buttonLabel: `${region} TRQ '${queryHint}' 결과 보기`,
        filterState
      };
    }

    if (tab === 'korea') {
      const kr = records.filter(r => String(r.country || '').toLowerCase().includes('korea'));
      kr.sort((a, b) => Number(b.rate || 0) - Number(a.rate || 0));
      const exhausted = kr.filter(r => Number(r.rate || 0) >= 100 || r.status === 'exhausted');
      const warning = kr.filter(r => Number(r.rate || 0) >= 85 && Number(r.rate || 0) < 100);
      const top = kr.slice(0, 4);

      const bullets = top.map(r => {
        const label = escapeHtml(r.product_label || r.product_code || '-');
        const rate = fmtPct(r.rate);
        const bal = fmtNum(r.balance);
        return `<li><strong>${label}</strong>: ${rate} 소진 (잔여 ${bal}t)</li>`;
      }).join('');

      const krCountry = (kr[0] && kr[0].country) ? kr[0].country : (region === 'UK' ? 'South Korea' : 'Korea');
      return {
        headline: `${region} TRQ 한국 쿼터 소진현황 (${qtr}, 기준일 ${meta.latestDate || '-'})`,
        metaLine: `총 ${kr.length}개 품목 · 소진완료 ${exhausted.length}건 · 임박(85%↑) ${warning.length}건 · 최고: ${meta.koreaMaxProduct || '-'} (${fmtPct(meta.koreaMaxRate)})`,
        bulletsHtml: bullets ? `<ul class="asst-list">${bullets}</ul>` : '',
        buttonLabel: `${region} TRQ 한국 탭 열기`,
        filterState: { tab: 'korea', country: krCountry }
      };
    }

    if (tab === 'exhausted') {
      const ex = records
        .filter(r => Number(r.rate || 0) >= 100 || r.status === 'exhausted')
        .sort((a, b) => String(b.exhaustion_date || '').localeCompare(String(a.exhaustion_date || '')));
      const top = ex.slice(0, 4);
      const bullets = top.map(r =>
        `<li><strong>${escapeHtml(r.product_label || r.product_code)}</strong> · ${escapeHtml(r.country)} (${escapeHtml(r.exhaustion_date || '소진완료')})</li>`
      ).join('');

      return {
        headline: `${region} TRQ 소진 완료 품목 (${qtr}, 기준일 ${meta.latestDate || '-'})`,
        metaLine: `소진완료 ${meta.exhaustedCount ?? ex.length}건 · 주의/임박 ${meta.warningCount ?? '-'}건`,
        bulletsHtml: bullets ? `<ul class="asst-list">${bullets}</ul>` : '',
        buttonLabel: `${region} TRQ 소진완료 탭 열기`,
        filterState: { tab: 'exhausted' }
      };
    }

    return {
      headline: `${region} TRQ 전체 소진현황 (${qtr}, 기준일 ${meta.latestDate || '-'})`,
      metaLine: `이월포함 소진율 ${fmtPct(meta.currRate)} (당분기 기준 ${fmtPct(meta.initRate)}) · 사용 ${fmtNum(meta.usedTotal)}t / 총 ${fmtNum(meta.amountTotal)}t`,
      bulletsHtml: `<ul class="asst-list"><li>소진완료: <strong>${meta.exhaustedCount ?? '-'}건</strong> · 임박: <strong>${meta.warningCount ?? '-'}건</strong></li><li>한국 최고 소진: <strong>${escapeHtml(meta.koreaMaxProduct || '-')} (${fmtPct(meta.koreaMaxRate)})</strong></li></ul>`,
      buttonLabel: `${region} TRQ 열기`,
      filterState: { tab: tab || 'overview' }
    };
  }

  async function summarizeCbam(page) {
    const m = await fetchJsonCached(page.dataUrl);
    const region = page.id === 'uk-cbam' ? 'UK' : 'EU';
    return {
      headline: `${region} CBAM 가격 현황 (기준일 ${m.latestDate || m.fileDate || '-'})`,
      metaLine: `${escapeHtml(m.currentCbamLabel || 'CBAM')} · 상태: ${escapeHtml(m.currentCbamStatus || '-')}`,
      bulletsHtml: `<ul class="asst-list"><li>현재 CBAM 가격: <strong>${escapeHtml(m.currentCbamPrice ?? '-')}</strong></li><li>최신 EUA 가격: <strong>${escapeHtml(m.latestEuaPrice ?? '-')}</strong></li></ul>`,
      buttonLabel: `${region} CBAM 화면 열기`
    };
  }

  async function summarizeAuthority(page, rawQuery) {
    const hints = extractRemedyHints(rawQuery);
    const hasFilter = Boolean(hints.country || hints.wantKoreaTarget || hints.product || hints.caseNo || hints.regType || hints.status || hints.wantNotices);

    if (!hasFilter) {
      const m = await fetchJsonCached(page.dataUrl);
      return {
        headline: `조사당국 무역구제 공고 현황 (기준일 ${m.fileDate || '-'})`,
        metaLine: `전체 사건 ${fmtNum(m.totalCases)}건 · 공고 ${fmtNum(m.totalNotices)}건 · ${m.countryCount || '-'}개국`,
        bulletsHtml: `<ul class="asst-list"><li>한국 대상 사건: <strong>${fmtNum(m.koreaTargetCases)}건</strong></li><li>한국 대상 공고: <strong>${fmtNum(m.koreaTargetNotices)}건</strong></li></ul>`,
        buttonLabel: '조사당국 무역구제 열기',
        filterState: { tab: 'cases' }
      };
    }

    const casesData = await fetchJsonCached('./data/authority_cases.json');
    const rows = Array.isArray(casesData.records) ? casesData.records : [];
    const qText = hints.caseNo || hints.product || '';

    const matched = rows.filter(r => {
      if (hints.country && r.rc !== hints.country.ko && !String(r.rc || '').includes(hints.country.ko)) return false;
      if (hints.wantKoreaTarget && !(r.kr === 1 || String(r.tc || '').includes('한국'))) return false;
      if (hints.regType && String(r.rt || '').toUpperCase() !== hints.regType) return false;
      if (hints.status && !String(r.ps || '').includes(hints.status)) return false;
      if (qText) {
        const hay = `${r.cn || ''} ${r.pk || ''} ${r.pe || ''} ${r.pc || ''} ${r.nt || ''} ${r.cs || ''}`.toLowerCase();
        if (!hay.includes(qText.toLowerCase())) return false;
      }
      return true;
    }).sort((a, b) => String(b.ld || '').localeCompare(String(a.ld || '')));

    const titleParts = [
      hints.country ? hints.country.ko : '',
      hints.wantKoreaTarget ? '한국 대상' : '',
      hints.regType || '',
      qText || '',
      hints.status || ''
    ].filter(Boolean);

    const top = matched.slice(0, 4);
    const bullets = top.map(r =>
      `<li><strong>${escapeHtml(r.rc)} · ${escapeHtml(r.cn || '-')}</strong> (${escapeHtml(r.rt || '-')}/${escapeHtml(r.ps || '-')}) — ${escapeHtml(r.pk || r.pc || r.pe || '-')}</li>`
    ).join('');

    const filterState = {
      tab: hints.wantNotices ? 'notices' : 'cases',
      reporting: hints.country ? hints.country.ko : '',
      target: hints.wantKoreaTarget ? '한국' : '',
      type: hints.regType || '',
      status: hints.status || '',
      q: qText
    };

    return {
      headline: `조사당국 Case 조회: ${titleParts.join(' ')}`,
      metaLine: `일치 ${fmtNum(matched.length)}건 (기준일 ${casesData.fileDate || '-'})`,
      bulletsHtml: bullets ? `<ul class="asst-list">${bullets}</ul>` : `<div class="asst-note">해당 조건과 일치하는 사건이 없습니다.</div>`,
      buttonLabel: `조사당국 화면에서 ${fmtNum(matched.length)}건 보기`,
      filterState
    };
  }

  async function summarizeWto(page, rawQuery) {
    const hints = extractRemedyHints(rawQuery);
    const hasFilter = Boolean(hints.country || hints.wantKoreaTarget || hints.product || hints.caseNo || hints.regType || hints.status || hints.wantSemi);

    if (!hasFilter) {
      const m = await fetchJsonCached(page.dataUrl);
      return {
        headline: `WTO 무역구제 포털 통계`,
        metaLine: `포털 기준 ${m.portalDate || '-'} · 반기보고 기준 ${m.semiannualDate || '-'}`,
        bulletsHtml: `<ul class="asst-list"><li>포털 누적: <strong>${fmtNum(m.portalTotal)}건</strong></li><li>반기보고: <strong>${fmtNum(m.semiannualTotal)}건</strong></li></ul>`,
        buttonLabel: 'WTO 무역구제 열기',
        filterState: { tab: 'portal' }
      };
    }

    const portalData = await fetchJsonCached('./data/wto_portal.json');
    const rows = Array.isArray(portalData.records) ? portalData.records : [];
    const qText = hints.caseNo || hints.product || '';
    const wtoStage = hints.status === '조사중' ? 'Investigation' : (hints.status === '규제중' ? 'Measure' : '');

    const matched = rows.filter(r => {
      if (hints.country && !String(r.reportingMember || '').toLowerCase().includes(hints.country.en.toLowerCase())) return false;
      if (hints.wantKoreaTarget && !String(r.exporter || '').toLowerCase().includes('korea')) return false;
      if (hints.regType && String(r.measureType || '').toUpperCase() !== hints.regType) return false;
      if (wtoStage && String(r.stage || '').toLowerCase() !== wtoStage.toLowerCase()) return false;
      if (qText) {
        const hay = `${r.idNumber || ''} ${r.productCategory || ''} ${r.subjectProduct || ''}`.toLowerCase();
        if (!hay.includes(qText.toLowerCase())) return false;
      }
      return true;
    }).sort((a, b) => String(b.primaryDate || '').localeCompare(String(a.primaryDate || '')));

    const titleParts = [
      hints.country ? hints.country.ko : '',
      hints.wantKoreaTarget ? '한국 대상' : '',
      hints.regType || '',
      qText || '',
      hints.status || ''
    ].filter(Boolean);

    const top = matched.slice(0, 4);
    const bullets = top.map(r =>
      `<li><strong>${escapeHtml(r.reportingMember || '-')} · ${escapeHtml(r.idNumber || '-')}</strong> (${escapeHtml(r.measureType || '-')}) — ${escapeHtml(r.productCategory || r.subjectProduct || '-')}</li>`
    ).join('');

    const filterState = {
      tab: hints.wantSemi ? 'semiannual' : 'portal',
      reporting: hints.country ? hints.country.en : '',
      exporter: hints.wantKoreaTarget ? 'Korea' : '',
      type: hints.regType || '',
      stage: wtoStage,
      q: qText
    };

    return {
      headline: `WTO 무역구제 조회: ${titleParts.join(' ')}`,
      metaLine: `일치 ${fmtNum(matched.length)}건 (기준일 ${portalData.fileDate || '-'})`,
      bulletsHtml: bullets ? `<ul class="asst-list">${bullets}</ul>` : `<div class="asst-note">해당 조건과 일치하는 WTO 건이 없습니다.</div>`,
      buttonLabel: `WTO 화면에서 ${fmtNum(matched.length)}건 보기`,
      filterState
    };
  }

  async function buildSummary(route, rawQuery) {
    if (route.customSummary) {
      return {
        headline: route.page.title,
        metaLine: route.source === 'gemini' ? 'Gemini 분석 요약' : '',
        bulletsHtml: `<div class="asst-note">${escapeHtml(route.customSummary)}</div>`,
        buttonLabel: `${route.page.title} 열기`
      };
    }
    const id = route.page.id;
    if (id === 'eu-trq' || id === 'uk-trq') return summarizeTrq(route.page, route.tab, route.queryHint);
    if (id === 'eu-cbam' || id === 'uk-cbam') return summarizeCbam(route.page);
    if (id === 'authority-remedy') return summarizeAuthority(route.page, rawQuery);
    if (id === 'wto-remedy') return summarizeWto(route.page, rawQuery);
    if (id === 'daily-news' && route.tab && route.tab !== 'overview') {
      return {
        headline: `일간 통상 뉴스 · ${route.tab}`,
        metaLine: route.page.description || '',
        bulletsHtml: '',
        buttonLabel: `${route.tab} 열기`,
        filterState: { tab: route.tab }
      };
    }
    if (id === 'home') {
      return {
        headline: route.page.title,
        metaLine: route.page.description || '',
        bulletsHtml: '',
        buttonLabel: '홈 화면 열기',
        filterState: { tab: 'calendar' },
        directUrl: './index.html#calendar'
      };
    }
    if (id === 'detailed-dashboard') {
      return {
        headline: route.page.title,
        metaLine: route.page.description || '',
        bulletsHtml: '',
        buttonLabel: '상세 대시보드 열기',
        filterState: { tab: 'modules' },
        directUrl: './index.html#modules'
      };
    }
    return {
      headline: route.page.title,
      metaLine: route.page.description || '',
      bulletsHtml: '',
      buttonLabel: `${route.page.title} 열기`
    };
  }

  function injectStyles() {
    if (document.getElementById('dash-asst-style')) return;
    const style = document.createElement('style');
    style.id = 'dash-asst-style';
    style.textContent = `
      .asst-fab {
        position: fixed;
        right: 22px;
        bottom: 22px;
        z-index: 9980;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 12px 16px;
        border: 0;
        border-radius: 999px;
        background: linear-gradient(135deg, #163a5f 0%, #1e3a8a 100%);
        color: #fff;
        font: 700 13.5px/1 'Malgun Gothic', 'Apple SD Gothic Neo', 'Segoe UI', sans-serif;
        box-shadow: 0 8px 24px rgba(15, 23, 42, 0.28);
        cursor: pointer;
        transition: transform .15s ease, box-shadow .15s ease;
      }
      .asst-fab:hover { transform: translateY(-2px); box-shadow: 0 12px 28px rgba(15, 23, 42, 0.34); }
      .asst-fab-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: rgba(255,255,255,.18);
        font-size: 13px;
      }
      .asst-panel {
        position: fixed;
        right: 22px;
        bottom: 78px;
        z-index: 9981;
        width: 380px;
        max-width: calc(100vw - 24px);
        max-height: min(560px, calc(100vh - 110px));
        display: none;
        flex-direction: column;
        background: #ffffff;
        border: 1px solid #cbd5e1;
        border-radius: 16px;
        box-shadow: 0 18px 46px rgba(15, 23, 42, 0.26);
        overflow: hidden;
        font-family: 'Malgun Gothic', 'Apple SD Gothic Neo', 'Segoe UI', sans-serif;
        color: #0f172a;
      }
      .asst-panel.open { display: flex; }
      .asst-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 13px 15px;
        background: linear-gradient(135deg, #0f172a 0%, #163a5f 100%);
        color: #fff;
      }
      .asst-head-title { font-size: 14px; font-weight: 800; display: flex; align-items: center; gap: 7px; }
      .asst-mode-pill {
        font-size: 10px;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 999px;
        background: rgba(255,255,255,.16);
        color: #e2e8f0;
      }
      .asst-close {
        border: 0;
        background: transparent;
        color: rgba(255,255,255,.85);
        font-size: 20px;
        line-height: 1;
        cursor: pointer;
        padding: 2px 6px;
      }
      .asst-close:hover { color: #fff; }
      .asst-body {
        flex: 1;
        overflow-y: auto;
        padding: 14px;
        background: #f8fafc;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .asst-msg {
        max-width: 92%;
        padding: 10px 12px;
        border-radius: 12px;
        font-size: 12.5px;
        line-height: 1.5;
        word-break: break-word;
      }
      .asst-msg.user {
        align-self: flex-end;
        background: #163a5f;
        color: #fff;
        border-bottom-right-radius: 4px;
      }
      .asst-msg.bot {
        align-self: flex-start;
        background: #fff;
        color: #0f172a;
        border: 1px solid #e2e8f0;
        border-bottom-left-radius: 4px;
      }
      .asst-card-title { font-size: 13px; font-weight: 800; color: #0f172a; margin-bottom: 4px; }
      .asst-card-meta { font-size: 11.5px; color: #475569; margin-bottom: 7px; }
      .asst-list { margin: 0 0 9px; padding-left: 16px; font-size: 12px; color: #1e293b; }
      .asst-list li { margin-bottom: 3px; }
      .asst-note { font-size: 12px; color: #334155; margin-bottom: 8px; }
      .asst-open-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 12px;
        border-radius: 8px;
        background: #163a5f;
        color: #fff !important;
        text-decoration: none;
        font-size: 12px;
        font-weight: 700;
        transition: background .15s ease;
      }
      .asst-open-btn:hover { background: #1e3a8a; }
      .asst-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
      .asst-chip {
        border: 1px solid #cbd5e1;
        background: #fff;
        color: #1e293b;
        font-size: 11.5px;
        font-weight: 600;
        padding: 5px 9px;
        border-radius: 999px;
        cursor: pointer;
      }
      .asst-chip:hover { border-color: #163a5f; color: #163a5f; background: #eff6ff; }
      .asst-foot {
        display: flex;
        gap: 6px;
        padding: 10px 12px;
        border-top: 1px solid #e2e8f0;
        background: #fff;
      }
      .asst-input {
        flex: 1;
        border: 1px solid #cbd5e1;
        border-radius: 10px;
        padding: 9px 11px;
        font-size: 12.5px;
        outline: none;
        font-family: inherit;
      }
      .asst-input:focus { border-color: #163a5f; box-shadow: 0 0 0 2px rgba(22,58,95,.12); }
      .asst-send {
        border: 0;
        border-radius: 10px;
        background: #163a5f;
        color: #fff;
        font-size: 12.5px;
        font-weight: 700;
        padding: 0 14px;
        cursor: pointer;
      }
      .asst-send:disabled { opacity: .55; cursor: default; }
      @media (max-width: 520px) {
        .asst-fab { right: 14px; bottom: 14px; padding: 10px 14px; }
        .asst-panel { right: 12px; bottom: 68px; width: calc(100vw - 24px); }
      }
    `;
    document.head.appendChild(style);
  }

  function appendMsg(bodyEl, kind, html) {
    const div = document.createElement('div');
    div.className = 'asst-msg ' + kind;
    div.innerHTML = html;
    bodyEl.appendChild(div);
    bodyEl.scrollTop = bodyEl.scrollHeight;
    return div;
  }

  async function handleQuery(rawText, bodyEl, inputEl, sendBtn) {
    const query = String(rawText || '').trim();
    if (!query || isBusy) return;
    isBusy = true;
    sendBtn.disabled = true;
    inputEl.value = '';

    appendMsg(bodyEl, 'user', escapeHtml(query));
    const loadingEl = appendMsg(bodyEl, 'bot', '조회 중입니다...');

    try {
      const catalog = await loadCatalog();
      const route = (await routeWithProxy(query, catalog)) || routeLocally(query, catalog);

      if (!route) {
        loadingEl.innerHTML =
          `<div class="asst-card-title">일치하는 조회 화면을 찾지 못했습니다.</div>` +
          `<div class="asst-note">예: "EU TRQ 한국 소진현황은?", "EU CBAM 현재 가격은?", "조사당국 한국 대상 건수는?" 처럼 질문해 보세요.</div>`;
        return;
      }

      const navRequested = isNavigationRequest(query);
      const summary = await buildSummary(route, query);
      const finalUrl = summary.directUrl
        ? summary.directUrl
        : (summary.filterState
            ? buildUrlFromState(route.page.url, summary.filterState)
            : route.targetUrl);
      const pageFile = (route.page.url.split('#')[0].split('/').pop() || '').toLowerCase();
      const stateAttr = summary.filterState
        ? ` data-page-file="${escapeHtml(pageFile)}" data-state="${escapeHtml(JSON.stringify(summary.filterState))}"`
        : '';

      const navNotice = navRequested
        ? `<div class="asst-card-meta" style="color:#163a5f;font-weight:700">→ ${escapeHtml(route.page.title)} 화면으로 이동합니다...</div>`
        : '';

      loadingEl.innerHTML =
        `<div class="asst-card-title">${escapeHtml(summary.headline)}</div>` +
        navNotice +
        (summary.metaLine ? `<div class="asst-card-meta">${summary.metaLine}</div>` : '') +
        (summary.bulletsHtml || '') +
        `<a class="asst-open-btn" href="${escapeHtml(finalUrl)}"${stateAttr}>${escapeHtml(summary.buttonLabel)} ↗</a>`;

      if (navRequested) {
        setTimeout(() => {
          if (summary.filterState && pageFile === CURRENT_FILE && typeof window.__DASHBOARD_APPLY_STATE__ === 'function') {
            window.__DASHBOARD_APPLY_STATE__(summary.filterState);
            if (history && history.replaceState) history.replaceState(null, '', finalUrl);
            const panel = document.getElementById('dash-asst-panel');
            if (panel) panel.classList.remove('open');
            isOpen = false;
          } else {
            location.href = finalUrl;
          }
        }, 350);
      }
    } catch (err) {
      loadingEl.innerHTML = `<div class="asst-note">데이터를 조회하는 중 오류가 발생했습니다: ${escapeHtml(err.message)}</div>`;
    } finally {
      isBusy = false;
      sendBtn.disabled = false;
      bodyEl.scrollTop = bodyEl.scrollHeight;
    }
  }

  function renderWidget(catalog) {
    if (document.getElementById('dash-asst-fab')) return;
    injectStyles();

    const fab = document.createElement('button');
    fab.id = 'dash-asst-fab';
    fab.className = 'asst-fab';
    fab.type = 'button';
    fab.setAttribute('aria-label', '대시보드 어시스턴트 열기');
    fab.innerHTML = `<span class="asst-fab-badge">💬</span><span>대시보드 도우미</span>`;

    const modeLabel = CONFIG.apiUrl ? 'Gemini 연동' : '실시간 조회';
    const panel = document.createElement('div');
    panel.id = 'dash-asst-panel';
    panel.className = 'asst-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', '대시보드 어시스턴트');
    panel.innerHTML = `
      <div class="asst-head">
        <div class="asst-head-title">
          <span>대시보드 도우미</span>
          <span class="asst-mode-pill">${modeLabel}</span>
        </div>
        <button type="button" class="asst-close" id="dash-asst-close" aria-label="닫기">×</button>
      </div>
      <div class="asst-body" id="dash-asst-body"></div>
      <form class="asst-foot" id="dash-asst-form">
        <input class="asst-input" id="dash-asst-input" type="text" placeholder="예: EU TRQ 한국 소진현황은?" autocomplete="off" />
        <button class="asst-send" id="dash-asst-send" type="submit">질문</button>
      </form>
    `;

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    const bodyEl = panel.querySelector('#dash-asst-body');
    const formEl = panel.querySelector('#dash-asst-form');
    const inputEl = panel.querySelector('#dash-asst-input');
    const sendBtn = panel.querySelector('#dash-asst-send');
    const closeBtn = panel.querySelector('#dash-asst-close');

    // 초기 안내 메시지 + 빠른 질문 칩
    const chipsHtml = (catalog.quickPrompts || [])
      .map(q => `<button type="button" class="asst-chip" data-q="${escapeHtml(q)}">${escapeHtml(q)}</button>`)
      .join('');
    appendMsg(
      bodyEl,
      'bot',
      `<div class="asst-card-title">무엇을 조회할까요?</div>` +
      `<div class="asst-note">핵심 수치를 요약하고 해당 화면으로 바로 이동할 수 있는 버튼을 보여드립니다.</div>` +
      `<div class="asst-chips">${chipsHtml}</div>`
    );

    bodyEl.addEventListener('click', (e) => {
      const chip = e.target.closest('.asst-chip');
      if (chip && chip.dataset.q) {
        handleQuery(chip.dataset.q, bodyEl, inputEl, sendBtn);
        return;
      }
      const openBtn = e.target.closest('.asst-open-btn');
      if (openBtn && openBtn.dataset.state && openBtn.dataset.pageFile === CURRENT_FILE && typeof window.__DASHBOARD_APPLY_STATE__ === 'function') {
        e.preventDefault();
        try {
          const st = JSON.parse(openBtn.dataset.state);
          window.__DASHBOARD_APPLY_STATE__(st);
          if (history && history.replaceState) {
            history.replaceState(null, '', openBtn.getAttribute('href'));
          }
          setOpen(false);
        } catch (_err) {
          location.href = openBtn.getAttribute('href');
        }
      }
    });

    function setOpen(next) {
      isOpen = next;
      panel.classList.toggle('open', isOpen);
      if (isOpen) setTimeout(() => inputEl.focus(), 50);
    }

    fab.addEventListener('click', () => setOpen(!isOpen));
    closeBtn.addEventListener('click', () => setOpen(false));
    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      handleQuery(inputEl.value, bodyEl, inputEl, sendBtn);
    });

    if (CONFIG.shortcut) {
      document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          setOpen(!isOpen);
        } else if (e.key === 'Escape' && isOpen) {
          setOpen(false);
        }
      });
    }
  }

  async function boot() {
    try {
      const catalog = await loadCatalog();
      const excluded = (catalog.excludedPages || []).map(x => String(x).toLowerCase());
      if (excluded.includes(CURRENT_FILE)) return;
      renderWidget(catalog);
    } catch (_e) {
      // 카탈로그 로드 실패 시 대시보드 본문 동작에는 영향을 주지 않음
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
