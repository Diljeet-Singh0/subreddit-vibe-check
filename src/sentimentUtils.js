import Sentiment from 'sentiment';

const analyzer = new Sentiment();

/**
 * Classifies a raw sentiment score into a label.
 * @param {number} score
 * @returns {'positive'|'neutral'|'negative'}
 */
export function classifyScore(score) {
  if (score > 1) return 'positive';
  if (score < -1) return 'negative';
  return 'neutral';
}

/**
 * Analyzes a single text string.
 * @param {string} text
 * @returns {{ score: number, label: string }}
 */
export function analyzeText(text) {
  const result = analyzer.analyze(text);
  return {
    score: result.score,
    label: classifyScore(result.score),
  };
}

/**
 * Fetches the hot posts from a subreddit, either as JSON mock posts or parsed RSS posts.
 * @param {string} subreddit
 * @returns {Promise<Array>}
 */
export async function fetchHotPosts(subreddit) {
  const response = await fetch(`/api/reddit?subreddit=${subreddit}`);
  
  if (!response.ok) {
    throw new Error("Failed to fetch");
  }

  const contentType = response.headers.get("content-type");

  // If we got JSON → it means fallback sample data
  if (contentType && contentType.includes("application/json")) {
    const data = await response.json();
    return data.posts;
  }

  // Normal RSS response
  const text = await response.text();
  const parser = new DOMParser();
  const xml = parser.parseFromString(text, "text/xml");
  
  // Reddit RSS feed uses the Atom format, which uses 'entry' instead of 'item'
  let items = xml.querySelectorAll("entry");
  if (items.length === 0) {
    items = xml.querySelectorAll("item");
  }

  return Array.from(items).map((item, i) => {
    const title = item.querySelector("title")?.textContent || "No title";
    const linkEl = item.querySelector("link");
    const postUrl = linkEl?.getAttribute("href") || linkEl?.textContent || "";
    const id = item.querySelector("id")?.textContent || item.querySelector("guid")?.textContent || String(i);
    return {
      id,
      title,
      postUrl
    };
  });
}

/**
 * Fetches and analyzes the top hot posts from a subreddit.
 * @param {string} subreddit
 * @returns {Promise<Array>}
 */
export async function fetchAndAnalyze(subreddit) {
  const cleanSub = subreddit.trim().replace(/^r\//, '');
  if (!cleanSub) throw new Error('Please enter a valid subreddit name.');

  const posts = await fetchHotPosts(cleanSub);

  if (posts.length === 0) {
    throw new Error(`No posts found in r/${cleanSub}.`);
  }

  // Parse and analyze each post
  return posts.map((post, i) => {
    const sentiment = analyzeText(post.title);
    return {
      id: post.id || String(i + 1),
      index: i + 1,
      title: post.title,
      upvotes: null,
      postUrl: post.postUrl || "",
      ...sentiment,
    };
  });
}

/**
 * Computes summary statistics from analyzed posts.
 * @param {Array} posts
 * @returns {{ average: number, positive: number, neutral: number, negative: number }}
 */
export function computeStats(posts) {
  const total = posts.length;
  const sum = posts.reduce((acc, p) => acc + p.score, 0);
  const positive = posts.filter((p) => p.label === 'positive').length;
  const neutral  = posts.filter((p) => p.label === 'neutral').length;
  const negative = posts.filter((p) => p.label === 'negative').length;
  return {
    average: total ? +(sum / total).toFixed(2) : 0,
    positive,
    neutral,
    negative,
    total,
  };
}
