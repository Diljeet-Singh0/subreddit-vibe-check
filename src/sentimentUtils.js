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
 * Fetches and analyzes the top hot posts from a subreddit using the RSS/Atom XML feed.
 * This avoids Reddit's anonymous .json endpoint blocks.
 * @param {string} subreddit
 * @returns {Promise<Array>}
 */
export async function fetchAndAnalyze(subreddit) {
  const cleanSub = subreddit.trim().replace(/^r\//, '');
  if (!cleanSub) throw new Error('Please enter a valid subreddit name.');

  // Fetch using the Vite built-in proxy (/api/reddit/ -> https://www.reddit.com/)
  // We request the .rss feed to bypass the May 2026 JSON API block.
  const response = await fetch(`/api/reddit/r/${cleanSub}/hot.rss?limit=50`);
  
  if (!response.ok) {
    if (response.status === 404) throw new Error(`r/${cleanSub} does not exist.`);
    if (response.status === 403) throw new Error(`r/${cleanSub} is private or restricted.`);
    throw new Error(`Failed to fetch: ${response.status}`);
  }

  const text = await response.text();
  
  // Parse the RSS/Atom XML
  const parser = new DOMParser();
  const xml = parser.parseFromString(text, "text/xml");
  
  // Reddit RSS feed uses the Atom format, which uses 'entry' instead of 'item'
  let items = xml.querySelectorAll("entry");
  if (items.length === 0) {
    items = xml.querySelectorAll("item"); // Fallback to standard RSS 'item'
  }

  if (items.length === 0) {
    throw new Error(`No posts found in r/${cleanSub}.`);
  }

  // Parse and analyze each post
  return Array.from(items).map((item, i) => {
    // Atom uses <title>, RSS uses <title>
    const title = item.querySelector("title")?.textContent || "No title";
    
    // Atom uses <link href="...">, RSS uses <link>text</link>
    const linkEl = item.querySelector("link");
    const link = linkEl?.getAttribute("href") || linkEl?.textContent || "";
    
    // Atom uses <id>, RSS uses <guid>
    const id = item.querySelector("id")?.textContent || item.querySelector("guid")?.textContent || String(i);

    const sentiment = analyzeText(title);
    return {
      id,
      index: i + 1,
      title,
      upvotes: null, // RSS feed doesn't contain upvotes count
      postUrl: link,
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
