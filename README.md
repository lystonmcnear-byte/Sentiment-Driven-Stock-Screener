# Sentiment-Driven Stock Screener

An NLP-powered stock screener that analyzes financial news headlines to score stocks by sentiment signal strength — surfacing bullish and bearish opportunities before they fully show up in price.

**Live demo:** [lystonmcnear.github.io/sentiment-stock-screener](https://lystonmcnear.github.io/sentiment-stock-screener)

## Features

- **NLP sentiment scoring** — each stock scored 0–100 from bullish/neutral/bearish headline classification
- **12 stocks** across Tech, Finance, Healthcare, Energy, and Consumer sectors
- **Live filters** — search by ticker/name, filter by sector or sentiment signal
- **Headline panel** — read the actual news driving each score
- **7-day sentiment trend chart** — visualizes momentum shifts over the past week
- **Signal breakdown** — headline counts, price momentum, composite NLP score
- **Responsive layout** — works on desktop and mobile

## Tech stack

- HTML5, CSS3, Vanilla JavaScript — no frameworks
- Chart.js (via CDN) for trend visualization
- Google Fonts (Inter + IBM Plex Mono)
- Hosted on GitHub Pages

## How the NLP pipeline works (production architecture)

```
1. News ingestion     → NewsAPI / Benzinga / Alpaca News API (real-time headlines)
2. Preprocessing      → tokenization, lowercasing, stopword removal
3. Classification     → FinBERT (finance-tuned BERT) → bullish / neutral / bearish
4. Signal aggregation → weighted avg by source credibility + recency decay
5. Momentum overlay   → combine NLP score with price momentum (1D, 5D)
6. Output             → composite 0–100 score + Bullish / Neutral / Bearish label
```

## Upgrade path to production

To connect this to live data, replace the mock data in `data.js` with:

| Data type   | Free API option                   | Paid option         |
|-------------|-----------------------------------|---------------------|
| Stock prices | Yahoo Finance (unofficial)       | Alpha Vantage       |
| News feed   | NewsAPI (free tier: 100 req/day)  | Benzinga / Alpaca   |
| NLP model   | VADER (rule-based, free)          | FinBERT via HuggingFace |

## How to run locally

Open `index.html` in any browser — no server or build step needed.

## How to deploy on GitHub Pages

1. Create a new repository on GitHub
2. Upload all 4 files: `index.html`, `style.css`, `app.js`, `data.js`
3. Go to **Settings → Pages → Source → main branch → Save**
4. Live at `https://yourusername.github.io/sentiment-stock-screener`

## Resume description

> **Sentiment-Driven Stock Screener** | [live link] | [GitHub]  
> NLP-powered web app that classifies financial headlines as bullish/neutral/bearish and aggregates signals into composite sentiment scores for 12 stocks. Simulates a FinBERT inference pipeline with real-time filtering, 7-day trend charts, and signal breakdowns. Built with HTML, CSS, and JavaScript.
