/**
 * CineAHO BigTech AI Debt Risk Traffic Light Dashboard
 */

const STORAGE_KEY = 'cineaho_ai_debt_radar_v1';

const DEFAULT_COMPANIES = [
  {
    id: 'oracle',
    name: '오라클 (Oracle)',
    ticker: 'ORCL · 클라우드/AI 인프라',
    cds5y: 195,
    cdsChange1y: 120,
    ocfCapexRatio: 74,
    debtType: 'long_unsecured',
    debtDetail: '장기 무담보 회사채 중심 (차입 규모 확대 중)',
    issuance: '데이터센터 증설용 장기 무담보 회사채 대규모 발행 및 리스 약정 증가',
    comment: 'OCI 수주는 급증했으나 막대한 CAPEX로 인해 수개월 새 CDS 프리미엄이 빠르게 상승해 주의 구간 진입.',
    checkpoint: '분기 잉여현금흐름(FCF) 추이 및 추가 회사채 발행 금리 스프레드 확인'
  },
  {
    id: 'softbank',
    name: '소프트뱅크 그룹 (SoftBank)',
    ticker: '9984.T · AI 투자/인프라',
    cds5y: 265,
    cdsChange1y: 85,
    ocfCapexRatio: 62,
    debtType: 'mixed',
    debtDetail: '혼합형 (회사채 + Arm 지분 담보 마진론/프로젝트 파이낸싱)',
    issuance: '엔화/달러 하이브리드 채권 차환 및 Arm 담보대출 한도 활용',
    comment: 'Arm 지분 가치에 의존하는 레버리지 구조. 스타게이트 등 대규모 AI 투자 약정 시 현금 유출 압박 확대.',
    checkpoint: 'LTV(순부채/보유주식가치) 비율 25% 상회 여부 및 Arm 주가 변동성 점검'
  },
  {
    id: 'spacex',
    name: '스페이스X (SpaceX / xAI 연계)',
    ticker: '비상장 · 위성통신/AI 인프라',
    cds5y: 175,
    cdsChange1y: 40,
    ocfCapexRatio: 92,
    debtType: 'mixed',
    debtDetail: '혼합형 (비상장 지분 투자 + 설비/위성 프로젝트 금융)',
    issuance: '사모펀드·구주 매출 유동성 확보 및 스타링크 인프라 투자 확대',
    comment: '스타링크 현금흐름이 빠르게 개선 중이나, 발사체·AI 데이터센터 연계 투자 시 자금 소요가 큼.',
    checkpoint: '스타링크 영업현금흐름 흑자 폭 및 xAI 인프라 공동 투자 자금 조달 공시'
  },
  {
    id: 'coreweave',
    name: '코어위브 (CoreWeave)',
    ticker: 'CRWV · GPU 클라우드',
    cds5y: 460,
    cdsChange1y: 185,
    ocfCapexRatio: 32,
    debtType: 'gpu_collateral',
    debtDetail: 'GPU 담보 집중 (H100/B200 담보 고금리 단기·중기 대출)',
    issuance: '엔비디아 GPU 자산을 담보로 한 수십억 달러 규모 사모 신용대출(SPV)',
    comment: '전형적인 GPU 담보 레버리지 모델. 차세대 칩 교체 주기 도래 시 담보가치 하락과 차환 부담이 최대 리스크.',
    checkpoint: '단기 만기 도래 대출 차환 금리 및 대형 고객사(MS 등) 장기 계약 유지 여부'
  },
  {
    id: 'nvidia',
    name: '엔비디아 (NVIDIA)',
    ticker: 'NVDA · AI 가속기',
    cds5y: 42,
    cdsChange1y: 5,
    ocfCapexRatio: 1650,
    debtType: 'long_unsecured',
    debtDetail: '장기 무담보 (초저레버리지 · 순현금 압도적 우위)',
    issuance: '신규 대규모 차입 없음 (자체 영업현금흐름으로 R&D·자사주 매입 충당)',
    comment: 'AI 인프라 생태계에서 부채 리스크가 가장 낮은 현금 창출 머신. 다만 고객사의 차입 여력이 매출 지속성에 영향.',
    checkpoint: '주요 클라우드 고객(하이퍼스케일러)들의 CAPEX 가이던스 둔화 신호 여부'
  },
  {
    id: 'meta',
    name: '메타 (Meta Platforms)',
    ticker: 'META · 빅테크 AI 플랫폼',
    cds5y: 68,
    cdsChange1y: 18,
    ocfCapexRatio: 175,
    debtType: 'long_unsecured',
    debtDetail: '장기 무담보 (우량 투자등급 장기 회사채)',
    issuance: '초장기(10~40년 만기) 저금리 무담보 회사채 선제적 발행',
    comment: '연간 600억 달러 이상 AI CAPEX를 집행하면서도 광고 사업의 막대한 영업현금흐름으로 100% 이상 자체 감당.',
    checkpoint: '차기 분기 CAPEX 상향 폭 대비 영업현금흐름(OCF) 커버리지 120% 유지 여부'
  }
];

const DEBT_LABELS = {
  long_unsecured: '장기 무담보',
  mixed: '혼합형',
  gpu_collateral: 'GPU 담보 집중'
};

// Signal Evaluation Rules
function evalCds5y(bp) {
  if (bp < 150) return { level: 'green', label: '안정', emoji: '🟢' };
  if (bp < 400) return { level: 'amber', label: '주의', emoji: '🟡' };
  return { level: 'red', label: '경계', emoji: '🔴' };
}

function evalCdsChange1y(bp) {
  if (bp <= 50) return { level: 'green', label: '안정', emoji: '🟢' };
  if (bp < 150) return { level: 'amber', label: '주의', emoji: '🟡' };
  return { level: 'red', label: '경계', emoji: '🔴' };
}

function evalOcfCapex(pct) {
  if (pct >= 100) return { level: 'green', label: '안정', emoji: '🟢' };
  if (pct >= 50) return { level: 'amber', label: '주의', emoji: '🟡' };
  return { level: 'red', label: '경계', emoji: '🔴' };
}

function evalDebtType(type) {
  if (type === 'long_unsecured') return { level: 'green', label: '안정', emoji: '🟢' };
  if (type === 'mixed') return { level: 'amber', label: '주의', emoji: '🟡' };
  return { level: 'red', label: '경계', emoji: '🔴' };
}

function evalCompositeSignal(company) {
  const s1 = evalCds5y(company.cds5y).level;
  const s2 = evalCdsChange1y(company.cdsChange1y).level;
  const s3 = evalOcfCapex(company.ocfCapexRatio).level;
  const s4 = evalDebtType(company.debtType).level;
  const levels = [s1, s2, s3, s4];

  const redCount = levels.filter(l => l === 'red').length;
  const amberCount = levels.filter(l => l === 'amber').length;

  if (redCount >= 2 || (redCount === 1 && amberCount >= 2)) {
    return { level: 'red', label: '경계 (Red)', emoji: '🔴' };
  }
  if (redCount >= 1 || amberCount >= 2) {
    return { level: 'amber', label: '주의 (Yellow)', emoji: '🟡' };
  }
  return { level: 'green', label: '안정 (Green)', emoji: '🟢' };
}

const DebtRadarApp = {
  companies: [],
  activeFilter: 'all',
  cdsChart: null,
  capexChart: null,

  init() {
    this.loadCompanies();
    this.initTheme();
    this.bindEvents();
    this.renderAll();
  },

  loadCompanies() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.companies = parsed;
          return;
        }
      }
    } catch (e) {}
    this.companies = JSON.parse(JSON.stringify(DEFAULT_COMPANIES));
  },

  saveCompanies() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.companies));
    } catch (e) {}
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
      this.renderCharts();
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
    // Filter buttons
    document.querySelectorAll('#risk-filter-pills .filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#risk-filter-pills .filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.activeFilter = btn.dataset.filter;
        this.renderTable();
      });
    });

    // Add company modal
    document.getElementById('btn-open-add-modal').addEventListener('click', () => this.openModal(null));
    document.getElementById('btn-close-modal').addEventListener('click', () => this.closeModal());
    document.getElementById('btn-cancel-modal').addEventListener('click', () => this.closeModal());

    // Reset defaults
    document.getElementById('btn-reset-defaults').addEventListener('click', () => {
      if (confirm('기본 6개 빅테크·AI 인프라 기업 샘플 데이터로 초기화하시겠습니까?')) {
        this.companies = JSON.parse(JSON.stringify(DEFAULT_COMPANIES));
        this.saveCompanies();
        this.renderAll();
      }
    });

    // Save company form
    document.getElementById('company-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this.saveCompanyFromForm();
    });

    // Export Markdown
    document.getElementById('btn-export-markdown').addEventListener('click', () => this.exportMarkdown());
  },

  renderAll() {
    this.updateSummaryCounts();
    this.renderTable();
    this.renderCharts();
  },

  updateSummaryCounts() {
    let green = 0, amber = 0, red = 0;
    this.companies.forEach(c => {
      const comp = evalCompositeSignal(c).level;
      if (comp === 'green') green++;
      else if (comp === 'amber') amber++;
      else red++;
    });
    document.getElementById('count-green').textContent = `${green}곳`;
    document.getElementById('count-amber').textContent = `${amber}곳`;
    document.getElementById('count-red').textContent = `${red}곳`;
  },

  renderTable() {
    const tbody = document.getElementById('radar-table-body');
    const filtered = this.companies.filter(c => {
      if (this.activeFilter === 'all') return true;
      return evalCompositeSignal(c).level === this.activeFilter;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="10" style="text-align:center; padding: 2.5rem; color: var(--text-muted);">해당 신호등 등급에 속하는 기업이 없습니다.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(c => {
      const comp = evalCompositeSignal(c);
      const s1 = evalCds5y(c.cds5y);
      const s2 = evalCdsChange1y(c.cdsChange1y);
      const s3 = evalOcfCapex(c.ocfCapexRatio);
      const s4 = evalDebtType(c.debtType);
      const sign = c.cdsChange1y > 0 ? '+' : '';

      return `
        <tr>
          <td class="company-cell">
            <strong>${c.name}</strong>
            <span>${c.ticker || ''}</span>
          </td>
          <td><span class="signal-badge sig-${comp.level}">${comp.emoji} ${comp.label}</span></td>
          <td>
            <span class="signal-badge sig-${s1.level}">${s1.emoji} ${c.cds5y}bp</span>
            <span class="metric-sub">${s1.label}</span>
          </td>
          <td>
            <span class="signal-badge sig-${s2.level}">${s2.emoji} ${sign}${c.cdsChange1y}bp</span>
            <span class="metric-sub">${s2.label}</span>
          </td>
          <td>
            <span class="signal-badge sig-${s3.level}">${s3.emoji} ${c.ocfCapexRatio}%</span>
            <span class="metric-sub">${s3.label}</span>
          </td>
          <td>
            <span class="signal-badge sig-${s4.level}">${s4.emoji} ${DEBT_LABELS[c.debtType] || c.debtType}</span>
            <span class="metric-sub">${c.debtDetail || ''}</span>
          </td>
          <td class="issuance-cell">${c.issuance || '-'}</td>
          <td class="comment-cell">${c.comment || '-'}</td>
          <td class="checkpoint-cell">${c.checkpoint || '-'}</td>
          <td>
            <div class="row-actions">
              <button type="button" class="btn-icon" title="수정" onclick="DebtRadarApp.openModal('${c.id}')">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button type="button" class="btn-icon del" title="삭제" onclick="DebtRadarApp.deleteCompany('${c.id}')">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  renderCharts() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const textColor = isLight ? '#475569' : '#cbd5e1';
    const gridColor = isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.06)';

    const labels = this.companies.map(c => c.name.split(' (')[0]);
    const cds5yData = this.companies.map(c => c.cds5y);
    const cds1yData = this.companies.map(c => c.cdsChange1y);
    const ocfCapexData = this.companies.map(c => Math.min(300, c.ocfCapexRatio)); // Cap visual bar at 300% for readability

    const cdsColors = this.companies.map(c => {
      const lv = evalCds5y(c.cds5y).level;
      return lv === 'green' ? '#10b981' : lv === 'amber' ? '#f59e0b' : '#ef4444';
    });

    const capexColors = this.companies.map(c => {
      const lv = evalOcfCapex(c.ocfCapexRatio).level;
      return lv === 'green' ? '#10b981' : lv === 'amber' ? '#f59e0b' : '#ef4444';
    });

    if (this.cdsChart) this.cdsChart.destroy();
    this.cdsChart = new Chart(document.getElementById('cdsChart').getContext('2d'), {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label: '5년 CDS 프리미엄 (bp)', data: cds5yData, backgroundColor: cdsColors, borderRadius: 6 },
          { label: '최근 1년 CDS 상승 폭 (bp)', data: cds1yData, backgroundColor: 'rgba(56, 189, 248, 0.55)', borderRadius: 6 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: textColor } } },
        scales: {
          x: { ticks: { color: textColor }, grid: { display: false } },
          y: { ticks: { color: textColor }, grid: { color: gridColor } }
        }
      }
    });

    if (this.capexChart) this.capexChart.destroy();
    this.capexChart = new Chart(document.getElementById('capexChart').getContext('2d'), {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label: 'OCF / CAPEX (%) [차트 상한 300%]', data: ocfCapexData, backgroundColor: capexColors, borderRadius: 6 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: textColor } },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const raw = this.companies[ctx.dataIndex].ocfCapexRatio;
                return ` 자체 충당률: ${raw}%`;
              }
            }
          }
        },
        scales: {
          x: { ticks: { color: textColor }, grid: { display: false } },
          y: { ticks: { color: textColor }, grid: { color: gridColor }, suggestedMax: 200 }
        }
      }
    });
  },

  openModal(companyId) {
    const modal = document.getElementById('company-modal');
    const titleEl = document.getElementById('modal-title');
    if (companyId) {
      const c = this.companies.find(x => x.id === companyId);
      if (!c) return;
      titleEl.innerHTML = `<i class="fa-solid fa-pen"></i> ${c.name} 지표 수정`;
      document.getElementById('edit-company-id').value = c.id;
      document.getElementById('f-name').value = c.name;
      document.getElementById('f-ticker').value = c.ticker || '';
      document.getElementById('f-cds5y').value = c.cds5y;
      document.getElementById('f-cdsChange1y').value = c.cdsChange1y;
      document.getElementById('f-ocfCapexRatio').value = c.ocfCapexRatio;
      document.getElementById('f-debtType').value = c.debtType;
      document.getElementById('f-debtDetail').value = c.debtDetail || '';
      document.getElementById('f-issuance').value = c.issuance || '';
      document.getElementById('f-comment').value = c.comment || '';
      document.getElementById('f-checkpoint').value = c.checkpoint || '';
    } else {
      titleEl.innerHTML = `<i class="fa-solid fa-plus"></i> 새 AI 기업 리스크 추가`;
      document.getElementById('company-form').reset();
      document.getElementById('edit-company-id').value = '';
    }
    modal.classList.add('active');
  },

  closeModal() {
    document.getElementById('company-modal').classList.remove('active');
  },

  saveCompanyFromForm() {
    const editId = document.getElementById('edit-company-id').value;
    const item = {
      id: editId || 'comp_' + Date.now(),
      name: document.getElementById('f-name').value.trim(),
      ticker: document.getElementById('f-ticker').value.trim(),
      cds5y: parseFloat(document.getElementById('f-cds5y').value) || 0,
      cdsChange1y: parseFloat(document.getElementById('f-cdsChange1y').value) || 0,
      ocfCapexRatio: parseFloat(document.getElementById('f-ocfCapexRatio').value) || 0,
      debtType: document.getElementById('f-debtType').value,
      debtDetail: document.getElementById('f-debtDetail').value.trim(),
      issuance: document.getElementById('f-issuance').value.trim(),
      comment: document.getElementById('f-comment').value.trim(),
      checkpoint: document.getElementById('f-checkpoint').value.trim()
    };

    if (editId) {
      const idx = this.companies.findIndex(x => x.id === editId);
      if (idx !== -1) this.companies[idx] = item;
    } else {
      this.companies.push(item);
    }

    this.saveCompanies();
    this.closeModal();
    this.renderAll();
  },

  deleteCompany(companyId) {
    const target = this.companies.find(x => x.id === companyId);
    if (!target) return;
    if (confirm(`'${target.name}' 항목을 대시보드에서 삭제하시겠습니까?`)) {
      this.companies = this.companies.filter(x => x.id !== companyId);
      this.saveCompanies();
      this.renderAll();
    }
  },

  exportMarkdown() {
    const today = new Date().toLocaleDateString('ko-KR');
    let md = `### 🚦 빅테크 AI 부채 리스크 신호등 브리핑 (${today})\n\n`;
    md += `| 기업명 | 종합 신호등 | 5년 CDS | 1년 CDS 변동 | OCF/CAPEX | 부채 성격 | 최근 발행 내역 | 한 줄 코멘트 | 다음 주 체크포인트 |\n`;
    md += `|---|---|---|---|---|---|---|---|---|\n`;

    this.companies.forEach(c => {
      const comp = evalCompositeSignal(c);
      const s1 = evalCds5y(c.cds5y);
      const s2 = evalCdsChange1y(c.cdsChange1y);
      const s3 = evalOcfCapex(c.ocfCapexRatio);
      const s4 = evalDebtType(c.debtType);
      const sign = c.cdsChange1y > 0 ? '+' : '';
      md += `| ${c.name} | ${comp.emoji} ${comp.label} | ${s1.emoji} ${c.cds5y}bp | ${s2.emoji} ${sign}${c.cdsChange1y}bp | ${s3.emoji} ${c.ocfCapexRatio}% | ${s4.emoji} ${DEBT_LABELS[c.debtType]} | ${c.issuance || '-'} | ${c.comment || '-'} | ${c.checkpoint || '-'} |\n`;
    });

    navigator.clipboard.writeText(md).then(() => {
      const toast = document.getElementById('toast-banner');
      toast.classList.add('active');
      setTimeout(() => toast.classList.remove('active'), 2200);
    }).catch(() => {
      alert('클립보드 복사에 실패했습니다.');
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  DebtRadarApp.init();
});
