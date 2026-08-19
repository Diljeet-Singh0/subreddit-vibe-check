# 🧠 The Subreddit Vibe Check

> Client-side sentiment analysis on any subreddit's top 50 hot posts — powered by React, Vite, and the `sentiment` npm package.

---

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18
- npm ≥ 9

### Install & Run

```bash
# 1. Navigate into the project
cd subreddit-vibe-check

# 2. Install dependencies (already done if you followed setup)
npm install

# 3. Start the dev server
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## 📦 Build for Production

```bash
npm run build
npm run preview   # preview the built app locally
```

---

## 📁 Project Structure

```
subreddit-vibe-check/
├── index.html              # App entry HTML
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx            # React root
    ├── App.jsx             # Single-page app component
    ├── sentimentUtils.js   # Reddit fetch + sentiment analysis helpers
    └── index.css           # Design system & all styles
```

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔍 Subreddit Search | Type any subreddit (with or without `r/`) |
| 📊 Sentiment Analysis | Uses the `sentiment` npm package (AFINN-165 lexicon) |
| 📈 Stats Summary | Average score, Positive / Neutral / Negative counts |
| 🎨 Vibe Distribution Bar | Visual breakdown of sentiment proportions |
| 🃏 Post Cards | Each of the 50 posts shows title + label + score |
| 🔽 Filter Tabs | Filter cards by All / Positive / Neutral / Negative |
| ⏳ Loading State | Spinner + status text while fetching |
| ❌ Error Handling | Friendly messages for invalid/private subreddits |

---

## ⚙️ How Sentiment Scoring Works

The app uses the [AFINN-165](https://github.com/thisandagain/sentiment) lexicon via the `sentiment` package.

- Each word in a post title is matched against a dictionary of ±5 valence scores.
- The **raw score** is the sum of all matched word scores.
- Classification thresholds:
  - **Positive**: score > +1
  - **Neutral**: −1 ≤ score ≤ +1
  - **Negative**: score < −1

---

## 📡 API

Reddit's public JSON API is used — no API key required:

```
GET https://www.reddit.com/r/{subreddit}/hot.json?limit=50
```

> **Note:** Reddit blocks requests without a proper `Accept` header. This app sets `Accept: application/json` automatically.
