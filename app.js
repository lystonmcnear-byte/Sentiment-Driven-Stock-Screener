// ── State ──
let allStocks = [];
let selectedTicker = null;
let trendChart = null;

// ── Helpers ──
const fmt$ = v => '$' + v.toFixed(2);
const fmtChg = v => (v >= 0 ? '+' : '') + v.toFixed(1) + '%';

function scoreToLabel(s) {
  if (s >= 60) return 'Bullish';
  if (s >= 40) return 'Neutral';
  return 'Bearish';
}

function scoreColor(s) {
  if (s >= 60) return '#0a7c4a';
  if (s >= 40) return '#898781';
  return '#b31d1d';
}

// Simulate 7-day sentiment trend with realistic noise
function generateTrend(ticker) {
  const base = BASE_SCORES[ticker] || 50;
  return Array.from({ length: 7 }, (_, i) => {
    const wave = Math.sin(ticker.charCodeAt(0) * 0.3 + i * 0.9) * 7;
    const noise = (Math.random() - 0.5) * 8;
    return Math.max(5, Math.min(97, Math.round(base + wave + noise)));
  });
}

// ── Main scan ──
function runScan() {
  const btn = document.getElementById('scanBtn');
  btn.disabled = true;

  document.getElementById('tableWrap').innerHTML = `
    <div class="loading">
      <div class="spinner"></div>
      <span>Running NLP sentiment analysis across ${STOCKS.length} stocks…</span>
    </div>`;

  // Simulate async ML inference delay
  setTimeout(() => {
    allStocks = STOCKS.map(s => ({
      ...s,
      score: BASE_SCORES[s.ticker] || 50,
      label: scoreToLabel(BASE_SCORES[s.ticker] || 50),
      trend: generateTrend(s.ticker),
    })).sort((a, b) => b.score - a.score);

    renderKPIs(allStocks);
    renderTable(allStocks);
    btn.disabled = false;
  }, 1400);
}

// ── KPIs ──
function renderKPIs(stocks) {
  document.getElementById('kpiTotal').textContent = stocks.length;
  document.getElementById('kpiBull').textContent = stocks.filter(s => s.label === 'Bullish').length;
  document.getElementById('kpiBear').textContent = stocks.filter(s => s.label === 'Bearish').length;
  const avg = stocks.reduce((a, s) => a + s.score, 0) / stocks.length;
  document.getElementById('kpiAvg').textContent = Math.round(avg);
}

// ── Table ──
function renderTable(stocks) {
  const wrap = document.getElementById('tableWrap');

  if (!stocks.length) {
    wrap.innerHTML = '<div class="empty-state">No stocks match your filters</div>';
    return;
  }

  wrap.innerHTML = `
    <table class="stock-table">
      <thead>
        <tr>
          <th>Ticker</th>
          <th>Sentiment</th>
          <th>Score</th>
          <th>Price</th>
          <th>1D change</th>
        </tr>
      </thead>
      <tbody>
        ${stocks.map(s => `
          <tr onclick="selectStock('${s.ticker}')" class="${s.ticker === selectedTicker ? 'selected' : ''}" tabindex="0" role="button" aria-label="Select ${s.ticker} ${s.name}">
            <td>
              <div class="ticker">${s.ticker}</div>
              <div class="company-name">${s.name}</div>
              <div class="sector-tag">${s.sector}</div>
            </td>
            <td>
              <span class="badge badge-${s.label.toLowerCase()}">${s.label}</span>
            </td>
            <td>
              <div class="score-bar">
                <div class="bar-track">
                  <div class="bar-fill" style="width:${s.score}%; background:${scoreColor(s.score)}"></div>
                </div>
                <span class="score-num" style="color:${scoreColor(s.score)}">${s.score}</span>
              </div>
            </td>
            <td><span style="font-family:var(--font-mono);font-size:13px;font-weight:500">${fmt$(s.price)}</span></td>
            <td><span class="${s.change >= 0 ? 'price-up' : 'price-dn'}">${fmtChg(s.change)}</span></td>
          </tr>
        `).join('')}
      </tbody>
    </table>`;
}

// ── Filter ──
function filterTable() {
  if (!allStocks.length) return;

  const q = document.getElementById('searchInput').value.toLowerCase();
  const sector = document.getElementById('sectorFilter').value;
  const sentiment = document.getElementById('sentimentFilter').value;

  const filtered = allStocks.filter(s =>
    (!q || s.ticker.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)) &&
    (!sector || s.sector === sector) &&
    (!sentiment || s.label === sentiment)
  );

  renderTable(filtered);
}

// ── Select stock ──
function selectStock(ticker) {
  selectedTicker = ticker;
  const stock = allStocks.find(s => s.ticker === ticker);
  if (!stock) return;

  // Re-render table to update selected row highlight
  filterTable();

  renderNews(ticker, stock);
  renderTrendChart(stock);
  renderSignals(stock);
}

// ── News panel ──
function renderNews(ticker, stock) {
  document.getElementById('newsTitle').textContent = `Headlines — ${ticker}`;
  const headlines = HEADLINES[ticker] || [];

  document.getElementById('newsWrap').innerHTML = headlines.map(h => `
    <div class="news-item">
      <div class="news-top">
        <span class="news-headline">${h.h}</span>
        <span class="badge badge-${h.s}">${h.s}</span>
      </div>
      <div class="news-meta">${h.src} &middot; ${h.ago} ago</div>
    </div>
  `).join('') || '<div class="empty-state small">No headlines found</div>';
}

// ── Trend chart ──
function renderTrendChart(stock) {
  document.getElementById('chartTicker').textContent = stock.ticker;
  const labels = ['6d ago', '5d ago', '4d ago', '3d ago', '2d ago', 'Yesterday', 'Today'];
  const color = scoreColor(stock.score);
  const ctx = document.getElementById('trendChart').getContext('2d');

  if (trendChart) trendChart.destroy();

  trendChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        data: stock.trend,
        borderColor: color,
        backgroundColor: color + '15',
        borderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: color,
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        fill: true,
        tension: 0.4,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => ` Sentiment score: ${ctx.raw}/100`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#9a9892', font: { size: 10 } },
          border: { color: '#e1e0d9' }
        },
        y: {
          min: 0, max: 100,
          grid: { color: '#e1e0d9' },
          border: { display: false },
          ticks: { color: '#9a9892', font: { size: 10 }, callback: v => v }
        }
      }
    }
  });
}

// ── Signal breakdown ──
function renderSignals(stock) {
  document.getElementById('sigTicker').textContent = stock.ticker;
  const headlines = HEADLINES[stock.ticker] || [];
  const bull = headlines.filter(h => h.s === 'bullish').length;
  const bear = headlines.filter(h => h.s === 'bearish').length;
  const neu  = headlines.filter(h => h.s === 'neutral').length;
  const momentum = stock.change >= 1 ? 'Positive' : stock.change <= -1 ? 'Negative' : 'Flat';
  const momColor = stock.change >= 1 ? 'var(--success)' : stock.change <= -1 ? 'var(--danger)' : 'var(--text-secondary)';
  const trendDir = stock.trend[6] > stock.trend[0] ? 'Rising ↑' : stock.trend[6] < stock.trend[0] ? 'Falling ↓' : 'Stable →';
  const trendColor = stock.trend[6] > stock.trend[0] ? 'var(--success)' : stock.trend[6] < stock.trend[0] ? 'var(--danger)' : 'var(--text-secondary)';

  document.getElementById('signalWrap').innerHTML = `
    <div class="signal-grid">
      <div class="signal-item">
        <div class="signal-label">Bullish headlines</div>
        <div class="signal-val" style="color:var(--success)">${bull}</div>
        <div class="signal-sub">of ${headlines.length} total</div>
      </div>
      <div class="signal-item">
        <div class="signal-label">Bearish headlines</div>
        <div class="signal-val" style="color:var(--danger)">${bear}</div>
        <div class="signal-sub">of ${headlines.length} total</div>
      </div>
      <div class="signal-item">
        <div class="signal-label">Neutral headlines</div>
        <div class="signal-val" style="color:var(--text-secondary)">${neu}</div>
        <div class="signal-sub">of ${headlines.length} total</div>
      </div>
      <div class="signal-item">
        <div class="signal-label">Price momentum</div>
        <div class="signal-val" style="color:${momColor}">${momentum}</div>
        <div class="signal-sub">${fmtChg(stock.change)} today</div>
      </div>
      <div class="signal-item">
        <div class="signal-label">7-day trend</div>
        <div class="signal-val" style="color:${trendColor}">${trendDir}</div>
        <div class="signal-sub">${stock.trend[0]} → ${stock.trend[6]}</div>
      </div>
      <div class="signal-item">
        <div class="signal-label">Composite NLP score</div>
        <div class="signal-val" style="color:${scoreColor(stock.score)}">${stock.score}<span style="font-size:13px;font-weight:400;color:var(--text-muted)">/100</span></div>
        <div class="signal-sub"><span class="badge badge-${stock.label.toLowerCase()}">${stock.label}</span></div>
      </div>
    </div>`;
}
