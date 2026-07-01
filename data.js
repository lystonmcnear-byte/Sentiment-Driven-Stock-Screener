// ── Stock universe ──
// In a production app, this data would come from:
//   - Prices: Alpha Vantage API / Finnhub API / Yahoo Finance API
//   - Headlines: NewsAPI / Benzinga / Alpaca News API
//   - Sentiment scores: FinBERT model or VADER (finance-tuned)

const STOCKS = [
  { ticker: 'NVDA', name: 'NVIDIA Corp',       sector: 'Tech',       price: 875.20, change: +4.3 },
  { ticker: 'AAPL', name: 'Apple Inc',          sector: 'Tech',       price: 191.50, change: -0.8 },
  { ticker: 'MSFT', name: 'Microsoft Corp',     sector: 'Tech',       price: 415.80, change: +1.2 },
  { ticker: 'TSLA', name: 'Tesla Inc',          sector: 'Tech',       price: 242.00, change: -3.1 },
  { ticker: 'JPM',  name: 'JPMorgan Chase',     sector: 'Finance',    price: 198.40, change: +0.6 },
  { ticker: 'GS',   name: 'Goldman Sachs',      sector: 'Finance',    price: 450.10, change: +2.1 },
  { ticker: 'PFE',  name: 'Pfizer Inc',         sector: 'Healthcare', price:  27.60, change: -1.4 },
  { ticker: 'UNH',  name: 'UnitedHealth Group', sector: 'Healthcare', price: 512.30, change: +0.9 },
  { ticker: 'XOM',  name: 'ExxonMobil Corp',    sector: 'Energy',     price: 104.80, change: +1.7 },
  { ticker: 'AMZN', name: 'Amazon.com Inc',     sector: 'Consumer',   price: 184.20, change: +2.4 },
  { ticker: 'META', name: 'Meta Platforms',     sector: 'Tech',       price: 508.70, change: +3.6 },
  { ticker: 'GOOG', name: 'Alphabet Inc',       sector: 'Tech',       price: 175.40, change: +1.1 },
];

// ── NLP base sentiment scores (0–100) ──
// Derived from weighted average of headline classifications
// In production: output of FinBERT inference pipeline
const BASE_SCORES = {
  NVDA: 82, AAPL: 38, MSFT: 71, TSLA: 22,
  JPM:  65, GS:   70, PFE:  21, UNH:  74,
  XOM:  68, AMZN: 75, META: 69, GOOG: 62,
};

// ── Headline database ──
// In production: live feed from NewsAPI / Benzinga / Alpaca
// Sentiment labels simulated from FinBERT classification
const HEADLINES = {
  NVDA: [
    { h: 'NVIDIA smashes earnings expectations with record data center revenue',        s: 'bullish', src: 'Reuters',   ago: '2h' },
    { h: 'Analysts raise NVDA price targets after AI chip demand surge',                s: 'bullish', src: 'Bloomberg', ago: '4h' },
    { h: 'NVIDIA expands partnerships with major cloud providers for H100 deployment',  s: 'bullish', src: 'WSJ',       ago: '6h' },
  ],
  AAPL: [
    { h: 'Apple iPhone sales slow in China amid intensifying local competition',        s: 'bearish', src: 'FT',        ago: '1h' },
    { h: 'Apple Vision Pro shipments disappoint analysts in first commercial quarter',  s: 'bearish', src: 'Reuters',   ago: '3h' },
    { h: 'Apple announces expanded services revenue, beating consensus estimates',      s: 'bullish', src: 'CNBC',      ago: '5h' },
  ],
  MSFT: [
    { h: 'Microsoft Azure cloud growth re-accelerates to 29%, beating Wall Street',    s: 'bullish', src: 'Bloomberg', ago: '2h' },
    { h: 'Microsoft Copilot adoption rising sharply across enterprise customer base',   s: 'bullish', src: 'WSJ',       ago: '5h' },
    { h: 'Regulatory scrutiny of Microsoft AI partnerships intensifies in EU',          s: 'bearish', src: 'FT',        ago: '7h' },
  ],
  TSLA: [
    { h: 'Tesla misses delivery estimates for third consecutive quarter',               s: 'bearish', src: 'Reuters',   ago: '1h' },
    { h: 'Tesla faces intensifying price war in China EV market from BYD',             s: 'bearish', src: 'Bloomberg', ago: '3h' },
    { h: 'Cybertruck demand concerns raise questions about 2025 production ramp',       s: 'bearish', src: 'CNBC',      ago: '6h' },
  ],
  JPM: [
    { h: 'JPMorgan reports record investment banking revenue amid deal revival',        s: 'bullish', src: 'WSJ',       ago: '2h' },
    { h: 'Strong consumer spending supports JPMorgan net interest income beat',        s: 'bullish', src: 'Reuters',   ago: '4h' },
    { h: 'JPMorgan warns of credit loss normalization in consumer loan portfolio',      s: 'neutral', src: 'FT',        ago: '8h' },
  ],
  GS: [
    { h: 'Goldman Sachs sees M&A pipeline at strongest level since 2021',              s: 'bullish', src: 'Bloomberg', ago: '3h' },
    { h: 'Goldman reports trading and advisory revenue beat across all divisions',      s: 'bullish', src: 'Reuters',   ago: '5h' },
    { h: 'Goldman restructures consumer banking unit after sustained losses',           s: 'neutral', src: 'WSJ',       ago: '9h' },
  ],
  PFE: [
    { h: 'Pfizer cuts revenue guidance as COVID vaccine demand continues steep decline',s: 'bearish', src: 'Reuters',   ago: '1h' },
    { h: 'Pfizer pipeline disappoints as key oncology trial misses primary endpoint',   s: 'bearish', src: 'FT',        ago: '4h' },
    { h: 'Pfizer accelerates cost-cutting program, targeting $4B in annualized savings',s:'neutral', src: 'Bloomberg', ago: '7h' },
  ],
  UNH: [
    { h: 'UnitedHealth raises full-year EPS guidance on stronger-than-expected enrollment',s:'bullish',src:'Reuters',  ago: '2h' },
    { h: 'UnitedHealth Optum segment drives margin expansion well above estimates',     s: 'bullish', src: 'WSJ',       ago: '5h' },
    { h: 'Healthcare regulatory environment remains a watch item for UNH investors',    s: 'neutral', src: 'CNBC',      ago: '8h' },
  ],
  XOM: [
    { h: 'ExxonMobil benefits from tight oil supply, beats production volume targets',  s: 'bullish', src: 'Reuters',   ago: '2h' },
    { h: 'Exxon Pioneer acquisition synergies running ahead of management schedule',    s: 'bullish', src: 'Bloomberg', ago: '4h' },
    { h: 'Energy transition pressures weigh on long-term ExxonMobil capital outlook',   s: 'neutral', src: 'FT',        ago: '9h' },
  ],
  AMZN: [
    { h: 'Amazon AWS growth re-accelerates to 17%, topping analyst estimates by 200bps',s:'bullish', src: 'Bloomberg', ago: '1h' },
    { h: 'Amazon advertising revenue surges as retail media market continues to expand', s: 'bullish', src: 'Reuters',   ago: '3h' },
    { h: 'Amazon Prime membership growth stabilizes after post-COVID boom',              s: 'neutral', src: 'WSJ',       ago: '6h' },
  ],
  META: [
    { h: "Meta's ad revenue beats estimates as AI targeting improvements lift advertiser ROI",s:'bullish',src:'Reuters',ago:'2h'},
    { h: 'Meta AI assistant reaches 400M monthly active users across all platforms',    s: 'bullish', src: 'Bloomberg', ago: '4h' },
    { h: 'Meta Reality Labs losses widen as VR headset sales remain soft in Q3',        s: 'bearish', src: 'FT',        ago: '7h' },
  ],
  GOOG: [
    { h: 'Google Search market share holds firm despite rising AI competition fears',   s: 'bullish', src: 'WSJ',       ago: '2h' },
    { h: 'YouTube ad revenue beats expectations with 21% year-over-year growth',        s: 'bullish', src: 'Reuters',   ago: '5h' },
    { h: 'Google faces landmark antitrust ruling on default search distribution deals', s: 'bearish', src: 'FT',        ago: '8h' },
  ],
};
