/**
 * CineAHO DART Financial Statement Analyzer & Multi-Year Integrator
 */

const STATEMENT_FIELDS = [
  { section: '손익계산서 · 수익성 & 성장성' },
  { key: 'revenue', label: '매출액 (영업수익)', unit: '억원' },
  { key: 'revenueYoY', label: '매출액 성장률 (YoY)', unit: '%' },
  { key: 'opIncome', label: '영업이익', unit: '억원' },
  { key: 'opYoY', label: '영업이익 성장률 (YoY)', unit: '%' },
  { key: 'netIncome', label: '당기순이익', unit: '억원' },
  { key: 'controllingNetIncome', label: '지배주주순이익', unit: '억원' },
  { key: 'opMargin', label: '영업이익률', unit: '%' },
  { key: 'netMargin', label: '순이익률', unit: '%' },

  { section: '재무상태표 · 안정성 지표' },
  { key: 'totalAssets', label: '자산총계', unit: '억원' },
  { key: 'currentAssets', label: '유동자산', unit: '억원' },
  { key: 'totalLiabilities', label: '부채총계', unit: '억원' },
  { key: 'currentLiabilities', label: '유동부채', unit: '억원' },
  { key: 'totalEquity', label: '자본총계', unit: '억원' },
  { key: 'equityRatio', label: '자기자본비율', unit: '%' },
  { key: 'debtRatio', label: '부채비율', unit: '%' },
  { key: 'currentRatio', label: '유동비율', unit: '%' },
  { key: 'quickRatio', label: '당좌비율', unit: '%' },
  { key: 'reserveRatio', label: '유보율', unit: '%' },

  { section: '현금흐름표 · 주주가치 & 밸류에이션' },
  { key: 'operatingCashFlow', label: '영업활동현금흐름 (OCF)', unit: '억원' },
  { key: 'investingCashFlow', label: '투자활동현금흐름 (ICF)', unit: '억원' },
  { key: 'financingCashFlow', label: '재무활동현금흐름 (FCF)', unit: '억원' },
  { key: 'roe', label: 'ROE (자기자본이익률)', unit: '%' },
  { key: 'eps', label: 'EPS (주당순이익)', unit: '원' },
  { key: 'per', label: 'PER (주가수익비율)', unit: '배' },
  { key: 'bps', label: 'BPS (주당순자산)', unit: '원' },
  { key: 'pbr', label: 'PBR (주가순자산비율)', unit: '배' },
  { key: 'dps', label: '주당배당금 (DPS)', unit: '원' },
  { key: 'dividendYield', label: '시가배당률', unit: '%' },
  { key: 'payoutRatio', label: '배당성향', unit: '%' }
];

const ACCOUNT_SYNONYMS = {
  revenue: ['매출액', '영업수익', '수익(매출액)', '매출'],
  opIncome: ['영업이익', '영업손익', '영업이익(손실)'],
  netIncome: ['당기순이익', '당기순손익', '당기순이익(손실)', '분기순이익', '반기순이익'],
  controllingNetIncome: ['지배주주순이익', '지배기업의소유주에게귀속되는당기순이익'],
  totalAssets: ['자산총계', '총자산'],
  currentAssets: ['유동자산'],
  totalLiabilities: ['부채총계', '총부채'],
  currentLiabilities: ['유동부채'],
  totalEquity: ['자본총계', '총자본'],
  operatingCashFlow: ['영업활동현금흐름', '영업활동으로인한현금흐름'],
  investingCashFlow: ['투자활동현금흐름', '투자활동으로인한현금흐름'],
  financingCashFlow: ['재무활동현금흐름', '재무활동으로인한현금흐름'],
  roe: ['roe', '자기자본이익률'],
  debtRatio: ['부채비율'],
  quickRatio: ['당좌비율'],
  currentRatio: ['유동비율'],
  reserveRatio: ['유보율'],
  eps: ['eps', '주당순이익', '기본주당이익'],
  per: ['per', '주가수익비율'],
  bps: ['bps', '주당순자산'],
  pbr: ['pbr', '주가순자산비율'],
  dps: ['주당배당금', 'dps', '현금배당금'],
  dividendYield: ['시가배당률', '배당수익률'],
  payoutRatio: ['배당성향'],
  opMargin: ['영업이익률'],
  netMargin: ['순이익률']
};

const DartApp = {
  state: {
    company: { code: '005930', name: '삼성전자', market: 'KOSPI', currentPrice: 0, dartUrl: 'https://dart.fss.or.kr/' },
    records: [], // integrated multi-year records sorted chronologically
    quarter: null,
    activeTab: 'all'
  },
  charts: { radar: null, profit: null, ratio: null },

  init() {
    this.initTheme();
    this.bindEvents();
    // Initial load: Samsung Electronics
    this.fetchCompanyFinancials('005930');
  },

  initTheme() {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    const saved = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    this._syncThemeBtn(btn, saved);

    btn.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme');
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      this._syncThemeBtn(btn, next);
      if (this.state.records.length > 0) this.renderCharts();
    });
  },

  _syncThemeBtn(btn, theme) {
    const icon = btn.querySelector('i');
    const span = btn.querySelector('span');
    if (theme === 'light') {
      icon.className = 'fa-solid fa-moon';
      span.textContent = '다크';
    } else {
      icon.className = 'fa-solid fa-sun';
      span.textContent = '라이트';
    }
  },

  bindEvents() {
    const input = document.getElementById('company-search-input');
    const acBox = document.getElementById('autocomplete-dropdown');
    let acTimer = null;

    input.addEventListener('input', () => {
      clearTimeout(acTimer);
      const q = input.value.trim();
      if (q.length < 1) {
        acBox.classList.remove('active');
        return;
      }
      acTimer = setTimeout(() => this.fetchAutocomplete(q), 250);
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        acBox.classList.remove('active');
        this.fetchCompanyFinancials(input.value.trim());
      }
    });

    document.getElementById('btn-search-financials').addEventListener('click', () => {
      acBox.classList.remove('active');
      this.fetchCompanyFinancials(input.value.trim());
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-autocomplete-wrap')) {
        acBox.classList.remove('active');
      }
    });

    document.querySelectorAll('.quick-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        input.value = btn.textContent;
        this.fetchCompanyFinancials(btn.dataset.code);
      });
    });

    // Multi-file DART Dropzone
    const dropzone = document.getElementById('dart-dropzone');
    const fileInput = document.getElementById('dart-file-input');
    dropzone.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer.files.length > 0) this.handleFiles(e.dataTransfer.files);
    });
    fileInput.addEventListener('change', (e) => {
      if (e.target.files.length > 0) this.handleFiles(e.target.files);
      fileInput.value = '';
    });

    // Paste modal
    const pasteModal = document.getElementById('paste-modal');
    document.getElementById('btn-open-paste-modal').addEventListener('click', () => pasteModal.classList.add('active'));
    document.getElementById('btn-close-paste').addEventListener('click', () => pasteModal.classList.remove('active'));
    document.getElementById('btn-cancel-paste').addEventListener('click', () => pasteModal.classList.remove('active'));
    document.getElementById('btn-apply-paste').addEventListener('click', () => this.applyPastedTable());

    // Clear all
    document.getElementById('btn-clear-all').addEventListener('click', () => {
      this.state.records = [];
      this.state.quarter = null;
      document.getElementById('analysis-dashboard').style.display = 'none';
      this.showToast('통합 재무제표 데이터가 초기화되었습니다.');
    });

    // Table tabs
    document.querySelectorAll('#statement-tabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#statement-tabs .tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.state.activeTab = btn.dataset.tab;
        this.renderTable();
      });
    });

    // Downloads
    document.getElementById('btn-dl-xlsx').addEventListener('click', () => this.downloadExcel());
    document.getElementById('btn-dl-csv').addEventListener('click', () => this.downloadCSV());
    document.getElementById('btn-dl-json').addEventListener('click', () => this.downloadJSON());
  },

  async fetchAutocomplete(query) {
    const acBox = document.getElementById('autocomplete-dropdown');
    try {
      const res = await fetch(`/api/dart/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (!data.success || !data.items || data.items.length === 0) {
        acBox.classList.remove('active');
        return;
      }
      acBox.innerHTML = data.items.map(it => `
        <div class="ac-item" data-code="${it.code}" data-name="${it.name}">
          <strong>${it.name}</strong>
          <span>${it.code} · ${it.market}</span>
        </div>
      `).join('');
      acBox.querySelectorAll('.ac-item').forEach(el => {
        el.addEventListener('click', () => {
          document.getElementById('company-search-input').value = el.dataset.name;
          acBox.classList.remove('active');
          this.fetchCompanyFinancials(el.dataset.code);
        });
      });
      acBox.classList.add('active');
    } catch (e) {
      acBox.classList.remove('active');
    }
  },

  async fetchCompanyFinancials(codeOrName) {
    if (!codeOrName) return;
    const loading = document.getElementById('loading-banner');
    loading.style.display = 'flex';
    document.getElementById('loading-text').textContent = `'${codeOrName}'의 다년도 재무제표 데이터를 웹에서 조회 중입니다...`;

    try {
      const res = await fetch(`/api/dart/financials?code=${encodeURIComponent(codeOrName)}`);
      const data = await res.json();
      loading.style.display = 'none';

      if (!data.success || !data.records || data.records.length === 0) {
        alert(data.error || '해당 기업의 재무제표를 찾지 못했습니다.');
        return;
      }

      const isMerge = document.getElementById('chk-merge-mode').checked;
      // Same company or non-merge replaces; different company replaces unless user intentionally merges
      if (!isMerge || this.state.company.code !== data.company.code) {
        this.state.records = [];
      }
      this.state.company = data.company;
      this.state.quarter = data.quarter || null;
      this.mergeRecords(data.records);
      this.renderDashboard();
      this.showToast(`${data.company.name} 재무제표 조회 완료 (${this.state.records.length}개 기간 통합)`);
    } catch (err) {
      loading.style.display = 'none';
      alert('재무제표 서버 연결에 실패했습니다. 잠시 후 다시 시도하거나 DART 파일을 직접 업로드해 주세요.');
    }
  },

  // --- Multi-File DART Excel / CSV / JSON Parser ---
  async handleFiles(fileList) {
    const isMerge = document.getElementById('chk-merge-mode').checked;
    if (!isMerge) this.state.records = [];

    let totalAdded = 0;
    let detectedCompany = null;

    for (const file of Array.from(fileList)) {
      const ext = file.name.split('.').pop().toLowerCase();
      try {
        if (ext === 'json') {
          const text = await file.text();
          const parsed = JSON.parse(text);
          const recs = Array.isArray(parsed) ? parsed : (parsed.records || []);
          if (parsed.company?.name) detectedCompany = parsed.company.name;
          this.mergeRecords(recs);
          totalAdded += recs.length;
        } else if (ext === 'csv' || ext === 'txt') {
          const text = await file.text();
          const rows = text.split(/\r?\n/).map(line => line.split(/,|\t/).map(c => c.replace(/^"|"$/g, '').trim()));
          const parsed = this.parseDartTableRows(rows, file.name);
          if (parsed.companyName) detectedCompany = parsed.companyName;
          this.mergeRecords(parsed.records);
          totalAdded += parsed.records.length;
        } else if (ext === 'xlsx' || ext === 'xls') {
          if (typeof XLSX === 'undefined') {
            alert('엑셀 파싱 라이브러리(SheetJS)가 아직 로드되지 않았습니다.');
            continue;
          }
          const buf = await file.arrayBuffer();
          const wb = XLSX.read(buf, { type: 'array' });
          for (const sheetName of wb.SheetNames) {
            const ws = wb.Sheets[sheetName];
            const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
            const parsed = this.parseDartTableRows(rows, file.name);
            if (parsed.companyName) detectedCompany = parsed.companyName;
            if (parsed.records.length > 0) {
              this.mergeRecords(parsed.records);
              totalAdded += parsed.records.length;
            }
          }
        }
      } catch (err) {
        console.warn('File parse failed:', file.name, err);
      }
    }

    if (totalAdded > 0) {
      if (detectedCompany && !isMerge) {
        this.state.company = {
          code: 'DART-FILE',
          name: detectedCompany,
          market: 'DART 업로드',
          currentPrice: 0,
          dartUrl: 'https://dart.fss.or.kr/'
        };
      }
      this.renderDashboard();
      this.showToast(`파일 ${fileList.length}건에서 ${totalAdded}개 연도 데이터를 통합했습니다.`);
    } else {
      alert('파일에서 인식 가능한 재무제표 연도 및 계정과목을 찾지 못했습니다.');
    }
  },

  applyPastedTable() {
    const raw = document.getElementById('paste-textarea').value.trim();
    if (!raw) return;
    const compName = document.getElementById('paste-company-name').value.trim();
    const defYear = document.getElementById('paste-default-year').value.trim() || '2024.12';
    const rows = raw.split(/\r?\n/).map(line => line.split(/\t|,/).map(c => c.trim()));
    const parsed = this.parseDartTableRows(rows, defYear);

    if (parsed.records.length === 0) {
      alert('붙여넣은 텍스트에서 연도 및 수치를 인식하지 못했습니다.');
      return;
    }

    const isMerge = document.getElementById('chk-merge-mode').checked;
    if (!isMerge) this.state.records = [];
    if (compName) {
      this.state.company = { code: 'CUSTOM', name: compName, market: '직접 입력', currentPrice: 0, dartUrl: 'https://dart.fss.or.kr/' };
    }
    this.mergeRecords(parsed.records);
    document.getElementById('paste-modal').classList.remove('active');
    this.renderDashboard();
    this.showToast(`${parsed.records.length}개 기간 재무 데이터가 통합되었습니다.`);
  },

  parseDartTableRows(rows, fallbackHint = '') {
    if (!rows || rows.length < 2) return { companyName: null, records: [] };

    // 1. Detect unit multiplier to normalize to 억원
    let unitDivisor = 1; // default: already 억원
    const topText = rows.slice(0, 6).map(r => r.join(' ')).join(' ');
    if (topText.includes('단위: 원') || topText.includes('단위 : 원') || topText.includes('(단위:원)')) {
      unitDivisor = 100000000;
    } else if (topText.includes('백만원')) {
      unitDivisor = 100;
    } else if (topText.includes('천원')) {
      unitDivisor = 100000;
    }

    // 2. Find header row containing years (2018..2030)
    let headerRowIdx = -1;
    let periodCols = []; // { colIdx, period }
    for (let r = 0; r < Math.min(12, rows.length); r++) {
      const cols = [];
      rows[r].forEach((cell, cIdx) => {
        const s = String(cell || '').trim();
        const ym = s.match(/(20\d{2})[.\-\/년\s]*(\d{1,2})?/);
        if (ym) {
          const period = ym[2] ? `${ym[1]}.${ym[2].padStart(2, '0')}` : `${ym[1]}.12`;
          cols.push({ colIdx: cIdx, period });
        }
      });
      if (cols.length > 0) {
        headerRowIdx = r;
        periodCols = cols;
        break;
      }
    }

    if (headerRowIdx === -1) {
      const hm = fallbackHint.match(/(20\d{2})/);
      const p = hm ? `${hm[1]}.12` : '2024.12';
      periodCols = [{ colIdx: 1, period: p }];
      headerRowIdx = 0;
    }

    const recordMap = {};
    periodCols.forEach(pc => { recordMap[pc.period] = { period: pc.period }; });

    // 3. Parse account rows
    for (let r = headerRowIdx + 1; r < rows.length; r++) {
      const rawLabel = String(rows[r][0] || rows[r][1] || '').replace(/\s+/g, '').toLowerCase();
      if (!rawLabel) continue;

      let matchedKey = null;
      for (const [key, syns] of Object.entries(ACCOUNT_SYNONYMS)) {
        if (syns.some(s => rawLabel === s.toLowerCase() || rawLabel.includes(s.toLowerCase()))) {
          matchedKey = key;
          break;
        }
      }
      if (!matchedKey) continue;

      const isRatioOrPerShare = ['roe', 'debtRatio', 'quickRatio', 'currentRatio', 'reserveRatio', 'eps', 'per', 'bps', 'pbr', 'dps', 'dividendYield', 'payoutRatio', 'opMargin', 'netMargin'].includes(matchedKey);

      periodCols.forEach(pc => {
        const cellVal = String(rows[r][pc.colIdx] ?? '').replace(/,/g, '').replace(/\s/g, '');
        if (!cellVal || cellVal === '-' || cellVal === 'N/A') return;
        const num = parseFloat(cellVal.replace(/^\((.+)\)$/, '-$1'));
        if (isNaN(num)) return;

        let finalVal = num;
        if (!isRatioOrPerShare && unitDivisor === 1 && Math.abs(num) > 100000000) {
          // Auto-detect 원 unit if values are huge (> 1억)
          finalVal = Math.round((num / 100000000) * 10) / 10;
        } else if (!isRatioOrPerShare && unitDivisor > 1) {
          finalVal = Math.round((num / unitDivisor) * 10) / 10;
        }
        if (recordMap[pc.period][matchedKey] === undefined) {
          recordMap[pc.period][matchedKey] = finalVal;
        }
      });
    }

    const records = Object.values(recordMap).filter(rec => Object.keys(rec).length > 1);
    return { companyName: fallbackHint.replace(/\.[^/.]+$/, ''), records };
  },

  mergeRecords(newRecords) {
    const map = {};
    this.state.records.forEach(r => { map[r.period] = { ...r }; });
    newRecords.forEach(nr => {
      if (!nr.period) return;
      if (!map[nr.period]) {
        map[nr.period] = { ...nr };
      } else {
        Object.keys(nr).forEach(k => {
          if (nr[k] !== null && nr[k] !== undefined) {
            map[nr.period][k] = nr[k];
          }
        });
      }
    });

    const sorted = Object.values(map).sort((a, b) => a.period.localeCompare(b.period));

    // Compute derived ratios & YoY growth rates
    sorted.forEach((rec, idx) => {
      if (rec.opMargin == null && rec.revenue && rec.opIncome != null) {
        rec.opMargin = Math.round((rec.opIncome / rec.revenue) * 1000) / 10;
      }
      if (rec.netMargin == null && rec.revenue && rec.netIncome != null) {
        rec.netMargin = Math.round((rec.netIncome / rec.revenue) * 1000) / 10;
      }
      if (rec.debtRatio == null && rec.totalLiabilities != null && rec.totalEquity > 0) {
        rec.debtRatio = Math.round((rec.totalLiabilities / rec.totalEquity) * 1000) / 10;
      }
      if (rec.equityRatio == null && rec.totalAssets > 0 && rec.totalEquity != null) {
        rec.equityRatio = Math.round((rec.totalEquity / rec.totalAssets) * 1000) / 10;
      }
      if (rec.currentRatio == null && rec.currentAssets != null && rec.currentLiabilities > 0) {
        rec.currentRatio = Math.round((rec.currentAssets / rec.currentLiabilities) * 1000) / 10;
      }
      if (rec.roe == null && rec.netIncome != null && rec.totalEquity > 0) {
        rec.roe = Math.round((rec.netIncome / rec.totalEquity) * 1000) / 10;
      }
      if (idx > 0) {
        const prev = sorted[idx - 1];
        if (prev.revenue && prev.revenue > 0 && rec.revenue != null) {
          rec.revenueYoY = Math.round(((rec.revenue - prev.revenue) / prev.revenue) * 1000) / 10;
        }
        if (prev.opIncome && prev.opIncome > 0 && rec.opIncome != null) {
          rec.opYoY = Math.round(((rec.opIncome - prev.opIncome) / prev.opIncome) * 1000) / 10;
        }
      }
    });

    this.state.records = sorted;
  },

  // --- Rendering ---
  renderDashboard() {
    if (this.state.records.length === 0) return;
    document.getElementById('analysis-dashboard').style.display = 'flex';

    const c = this.state.company;
    document.getElementById('comp-market').textContent = c.market || 'KOSPI';
    document.getElementById('comp-code').textContent = c.code || '-';
    document.getElementById('comp-years-count').textContent = `통합 기간: ${this.state.records.length}개년`;
    document.getElementById('comp-name').textContent = c.name;
    document.getElementById('comp-sub-info').textContent =
      `${c.currentPrice ? `현재가: ${c.currentPrice.toLocaleString()}원 · ` : ''}재무금액 단위: 억원 (비율: % · 주당지표: 원/배)`;
    document.getElementById('btn-dart-origin').href = c.dartUrl || 'https://dart.fss.or.kr/';

    this.renderKPIs();
    const opinion = this.generateFinancialOpinion();
    this.renderOpinion(opinion);
    this.renderCharts(opinion.scores);
    this.renderTable();
  },

  getLatestActualRecord() {
    const actuals = this.state.records.filter(r => !r.isConsensus && r.revenue != null);
    return actuals.length > 0 ? actuals[actuals.length - 1] : this.state.records[this.state.records.length - 1];
  },

  renderKPIs() {
    const latest = this.getLatestActualRecord();
    const fmtEok = (v) => (v == null ? '-' : `${Math.round(v).toLocaleString()}억원`);
    const fmtPct = (v) => (v == null ? '-' : `${v > 0 ? '+' : ''}${v.toFixed(1)}%`);

    const kpis = [
      {
        label: `최신 매출액 (${latest.period})`,
        val: fmtEok(latest.revenue),
        delta: latest.revenueYoY != null ? `YoY ${fmtPct(latest.revenueYoY)}` : '전년 데이터 대기',
        cls: latest.revenueYoY > 0 ? 'delta-up' : (latest.revenueYoY < 0 ? 'delta-down' : 'delta-neutral')
      },
      {
        label: `영업이익 & 영업이익률`,
        val: fmtEok(latest.opIncome),
        delta: latest.opMargin != null ? `영업이익률 ${latest.opMargin.toFixed(1)}%` : '-',
        cls: latest.opMargin >= 10 ? 'delta-up' : (latest.opMargin < 0 ? 'delta-down' : 'delta-neutral')
      },
      {
        label: `재무 안정성 (부채비율)`,
        val: latest.debtRatio != null ? `${latest.debtRatio.toFixed(1)}%` : '-',
        delta: latest.currentRatio != null ? `유동비율 ${latest.currentRatio.toFixed(1)}%` : (latest.quickRatio != null ? `당좌비율 ${latest.quickRatio.toFixed(1)}%` : '안정성 지표'),
        cls: latest.debtRatio != null && latest.debtRatio <= 100 ? 'delta-up' : 'delta-down'
      },
      {
        label: `자기자본이익률 (ROE) · 밸류`,
        val: latest.roe != null ? `${latest.roe.toFixed(1)}%` : '-',
        delta: `PER ${latest.per ?? '-'}배 · PBR ${latest.pbr ?? '-'}배`,
        cls: latest.roe >= 12 ? 'delta-up' : 'delta-neutral'
      }
    ];

    document.getElementById('kpi-grid').innerHTML = kpis.map(k => `
      <div class="kpi-card">
        <small>${k.label}</small>
        <strong>${k.val}</strong>
        <span class="kpi-delta ${k.cls}">${k.delta}</span>
      </div>
    `).join('');
  },

  generateFinancialOpinion() {
    const actuals = this.state.records.filter(r => !r.isConsensus);
    const list = actuals.length > 0 ? actuals : this.state.records;
    const latest = list[list.length - 1];
    const first = list[0];

    // 1. Growth score (0..100)
    let growthScore = 60;
    let multiYearGrowth = null;
    if (list.length >= 2 && first.revenue > 0 && latest.revenue != null) {
      multiYearGrowth = Math.round(((latest.revenue - first.revenue) / first.revenue) * 1000) / 10;
      if (multiYearGrowth >= 30) growthScore = 92;
      else if (multiYearGrowth >= 10) growthScore = 80;
      else if (multiYearGrowth >= 0) growthScore = 68;
      else growthScore = 45;
    }

    // 2. Profitability score
    let profitScore = 60;
    const opm = latest.opMargin ?? 0;
    const roe = latest.roe ?? 0;
    if (opm >= 15 && roe >= 15) profitScore = 95;
    else if (opm >= 8 && roe >= 10) profitScore = 82;
    else if (opm > 0 && roe > 0) profitScore = 68;
    else profitScore = 38;

    // 3. Stability score
    let stabilityScore = 65;
    const dr = latest.debtRatio;
    if (dr != null) {
      if (dr <= 60) stabilityScore = 94;
      else if (dr <= 120) stabilityScore = 80;
      else if (dr <= 200) stabilityScore = 62;
      else stabilityScore = 38;
    }

    // 4. Cashflow & Shareholder return score
    let cashScore = 65;
    if (latest.operatingCashFlow != null && latest.operatingCashFlow > 0) cashScore += 15;
    if (latest.dps != null && latest.dps > 0) cashScore += 12;
    cashScore = Math.min(98, cashScore);

    const avgScore = Math.round((growthScore + profitScore + stabilityScore + cashScore) / 4);
    let grade = 'B';
    if (avgScore >= 90) grade = 'S';
    else if (avgScore >= 80) grade = 'A';
    else if (avgScore >= 68) grade = 'B';
    else if (avgScore >= 52) grade = 'C';
    else grade = 'D';

    const strengths = [];
    const risks = [];

    if (multiYearGrowth !== null) {
      if (multiYearGrowth >= 0) {
        strengths.push(`${first.period}~${latest.period} 기간 매출액이 ${Math.round(first.revenue).toLocaleString()}억원에서 ${Math.round(latest.revenue).toLocaleString()}억원으로 +${multiYearGrowth}% 외형 성장을 기록했습니다.`);
      } else {
        risks.push(`${first.period}~${latest.period} 기간 매출액이 ${multiYearGrowth}% 감소하여 외형 성장 모멘텀 회복이 필요합니다.`);
      }
    }

    if (latest.opMargin != null) {
      if (latest.opMargin >= 10) {
        strengths.push(`영업이익률 ${latest.opMargin.toFixed(1)}%${latest.roe != null ? `, ROE ${latest.roe.toFixed(1)}%` : ''}로 본업의 수익 창출력 및 자본 효율성이 매우 우수합니다.`);
      } else if (latest.opMargin > 0) {
        risks.push(`영업이익률이 ${latest.opMargin.toFixed(1)}%로 한 자릿수 마진에 머물러 있어 원가 구조 개선이 요구됩니다.`);
      } else {
        risks.push(`영업손실(${Math.round(latest.opIncome).toLocaleString()}억원, 이익률 ${latest.opMargin.toFixed(1)}%) 상태이므로 수익성 턴어라운드 여부가 핵심입니다.`);
      }
    }

    if (latest.debtRatio != null) {
      if (latest.debtRatio <= 100) {
        strengths.push(`부채비율 ${latest.debtRatio.toFixed(1)}%로 재무 구조가 매우 탄탄하며 금리 변동 및 외부 충격에 대한 방어력이 높습니다.`);
      } else {
        risks.push(`부채비율이 ${latest.debtRatio.toFixed(1)}%로 100%를 상회하고 있어 차입금 관리 및 현금흐름 점검이 필요합니다.`);
      }
    }

    if (latest.operatingCashFlow != null) {
      if (latest.operatingCashFlow > 0) {
        strengths.push(`영업활동현금흐름이 +${Math.round(latest.operatingCashFlow).toLocaleString()}억원 흑자를 기록해 실제 현금 유입이 뒷받침되고 있습니다.`);
      } else {
        risks.push(`영업활동현금흐름이 ${Math.round(latest.operatingCashFlow).toLocaleString()}억원 순유출 상태입니다.`);
      }
    }

    if (latest.dps != null && latest.dps > 0) {
      strengths.push(`주당배당금 ${latest.dps.toLocaleString()}원${latest.dividendYield ? `(시가배당률 ${latest.dividendYield}%)` : ''}으로 주주환원 정책을 유지하고 있습니다.`);
    }

    const verdict = avgScore >= 80
      ? `${this.state.company.name}은(는) 종합 ${avgScore}점(${grade}등급)으로 수익성과 재무 안정성이 조화를 이룬 우량 재무 구조를 보유하고 있습니다.`
      : avgScore >= 65
        ? `${this.state.company.name}은(는) 종합 ${avgScore}점(${grade}등급)으로 전반적으로 양호하나, 일부 수익성 또는 레버리지 지표의 개선 추이를 함께 모니터링할 필요가 있습니다.`
        : `${this.state.company.name}은(는) 종합 ${avgScore}점(${grade}등급)으로 수익성 둔화 또는 부채 부담 요인이 관찰되므로 현금흐름과 차기 분기 실적 회복 여부를 신중히 확인해야 합니다.`;

    return {
      grade,
      avgScore,
      scores: { growth: growthScore, profit: profitScore, stability: stabilityScore, cash: cashScore },
      strengths,
      risks,
      verdict
    };
  },

  renderOpinion(op) {
    document.getElementById('overall-grade-pill').textContent = `${op.grade}등급 (${op.avgScore}점)`;
    document.getElementById('opinion-content').innerHTML = `
      <div class="opinion-block verdict">
        <strong>📌 종합 현황 의견</strong>
        ${op.verdict}
      </div>
      <div class="opinion-block strength">
        <strong>✅ 수치로 확인된 재무 강점</strong>
        ${op.strengths.length > 0 ? op.strengths.map(s => `• ${s}`).join('<br>') : '• 안정적인 기본 영업 기반 유지'}
      </div>
      <div class="opinion-block risk">
        <strong>⚠️ 점검이 필요한 리스크 · 유의 사항</strong>
        ${op.risks.length > 0 ? op.risks.map(r => `• ${r}`).join('<br>') : '• 단기 재무 지표상 특이한 적신호 미발견'}
      </div>
    `;
  },

  renderCharts(scores) {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const textColor = isLight ? '#475569' : '#cbd5e1';
    const gridColor = isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.06)';

    if (scores) {
      if (this.charts.radar) this.charts.radar.destroy();
      this.charts.radar = new Chart(document.getElementById('radarChart').getContext('2d'), {
        type: 'radar',
        data: {
          labels: ['성장성', '수익성', '재무안정성', '현금/주주환원'],
          datasets: [{
            label: '재무 점수',
            data: [scores.growth, scores.profit, scores.stability, scores.cash],
            backgroundColor: 'rgba(56, 189, 248, 0.2)',
            borderColor: '#38bdf8',
            borderWidth: 2
          }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { r: { min: 0, max: 100, ticks: { display: false }, pointLabels: { color: textColor }, grid: { color: gridColor } } }
        }
      });
    }

    const labels = this.state.records.map(r => r.period + (r.isConsensus ? '(E)' : ''));
    if (this.charts.profit) this.charts.profit.destroy();
    this.charts.profit = new Chart(document.getElementById('profitChart').getContext('2d'), {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label: '매출액', data: this.state.records.map(r => r.revenue), backgroundColor: 'rgba(56, 189, 248, 0.65)', borderRadius: 6 },
          { label: '영업이익', data: this.state.records.map(r => r.opIncome), backgroundColor: 'rgba(16, 185, 129, 0.75)', borderRadius: 6 },
          { label: '당기순이익', data: this.state.records.map(r => r.netIncome), backgroundColor: 'rgba(168, 85, 247, 0.75)', borderRadius: 6 }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: textColor } } },
        scales: { x: { ticks: { color: textColor }, grid: { display: false } }, y: { ticks: { color: textColor }, grid: { color: gridColor } } }
      }
    });

    if (this.charts.ratio) this.charts.ratio.destroy();
    this.charts.ratio = new Chart(document.getElementById('ratioChart').getContext('2d'), {
      type: 'line',
      data: {
        labels,
        datasets: [
          { label: '영업이익률 (%)', data: this.state.records.map(r => r.opMargin), borderColor: '#10b981', tension: 0.3 },
          { label: 'ROE (%)', data: this.state.records.map(r => r.roe), borderColor: '#38bdf8', tension: 0.3 },
          { label: '부채비율 (%)', data: this.state.records.map(r => r.debtRatio), borderColor: '#f59e0b', tension: 0.3 }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { color: textColor } } },
        scales: { x: { ticks: { color: textColor }, grid: { display: false } }, y: { ticks: { color: textColor }, grid: { color: gridColor } } }
      }
    });
  },

  renderTable() {
    const table = document.getElementById('integrated-fin-table');
    if (this.state.activeTab === 'quarter') {
      const q = this.state.quarter;
      if (!q || !q.periods || q.periods.length === 0) {
        table.innerHTML = '<tbody><tr><td style="text-align:center;padding:2rem;">분기별 실적 데이터가 없습니다.</td></tr></tbody>';
        return;
      }
      const head = `<thead><tr><th>계정과목</th>${q.periods.map(p => `<th>${p.title}${p.isConsensus ? '(E)' : ''}</th>`).join('')}</tr></thead>`;
      const rows = Object.keys(q.rows).map(k => {
        const vals = q.periods.map(p => {
          const v = q.rows[k][p.title];
          return `<td>${v == null ? '-' : v.toLocaleString()}</td>`;
        }).join('');
        return `<tr><td>${k}</td>${vals}</tr>`;
      }).join('');
      table.innerHTML = `${head}<tbody>${rows}</tbody>`;
      return;
    }

    const tabFilter = this.state.activeTab;
    const head = `<thead><tr><th>계정과목 (단위)</th>${this.state.records.map(r => `<th>${r.period}${r.isConsensus ? ' (E)' : ''}</th>`).join('')}</tr></thead>`;
    let currentSection = '';
    const bodyRows = [];

    STATEMENT_FIELDS.forEach(f => {
      if (f.section) {
        currentSection = f.section;
        if (tabFilter === 'all' ||
          (tabFilter === 'income' && f.section.includes('손익')) ||
          (tabFilter === 'balance' && f.section.includes('재무상태')) ||
          (tabFilter === 'cash' && f.section.includes('현금흐름'))) {
          bodyRows.push(`<tr class="section-divider"><td colspan="${this.state.records.length + 1}">${f.section}</td></tr>`);
        }
        return;
      }

      if (tabFilter === 'income' && !currentSection.includes('손익')) return;
      if (tabFilter === 'balance' && !currentSection.includes('재무상태')) return;
      if (tabFilter === 'cash' && !currentSection.includes('현금흐름')) return;

      const cells = this.state.records.map(r => {
        const v = r[f.key];
        if (v == null) return '<td>-</td>';
        return `<td>${v.toLocaleString()}</td>`;
      }).join('');
      bodyRows.push(`<tr><td>${f.label} <span style="color:#64748b;font-size:11px;">(${f.unit})</span></td>${cells}</tr>`);
    });

    table.innerHTML = `${head}<tbody>${bodyRows.join('')}</tbody>`;
  },

  // --- Downloads (Excel, CSV, JSON) ---
  downloadExcel() {
    if (typeof XLSX === 'undefined' || this.state.records.length === 0) return;
    const aoa = [['계정과목', '단위', ...this.state.records.map(r => r.period + (r.isConsensus ? '(E)' : ''))]];
    STATEMENT_FIELDS.forEach(f => {
      if (f.section) return;
      aoa.push([f.label, f.unit, ...this.state.records.map(r => r[f.key] ?? '')]);
    });
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    XLSX.utils.book_append_sheet(wb, ws, '통합재무제표');
    XLSX.writeFile(wb, `${this.state.company.name}_DART_통합재무제표.xlsx`);
    this.showToast('Excel(.xlsx) 파일이 다운로드되었습니다.');
  },

  downloadCSV() {
    if (this.state.records.length === 0) return;
    const lines = [['계정과목', '단위', ...this.state.records.map(r => r.period)].join(',')];
    STATEMENT_FIELDS.forEach(f => {
      if (f.section) return;
      lines.push([`"${f.label}"`, f.unit, ...this.state.records.map(r => r[f.key] ?? '')].join(','));
    });
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${this.state.company.name}_DART_통합재무제표.csv`;
    a.click();
    this.showToast('CSV 파일이 다운로드되었습니다.');
  },

  downloadJSON() {
    if (this.state.records.length === 0) return;
    const blob = new Blob([JSON.stringify({ company: this.state.company, records: this.state.records }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${this.state.company.name}_DART_통합재무제표.json`;
    a.click();
    this.showToast('JSON 파일이 다운로드되었습니다.');
  },

  showToast(msg) {
    const t = document.getElementById('toast-banner');
    t.textContent = msg;
    t.classList.add('active');
    setTimeout(() => t.classList.remove('active'), 2400);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  DartApp.init();
});
