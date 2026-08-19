import { useState, useCallback } from 'react';
import { fetchAndAnalyze, computeStats } from './sentimentUtils';

/* ───────────────────────────── helpers ───────────────────────────── */

function labelEmoji(label) {
  if (label === 'positive') return '😄';
  if (label === 'negative') return '😞';
  return '😐';
}

function scoreSign(score) {
  return score > 0 ? `+${score}` : String(score);
}

/* ───────────────────────────── sub-components ───────────────────────── */

function VibeBar({ stats }) {
  const { positive, neutral, negative, total } = stats;
  const pct = (n) => `${((n / total) * 100).toFixed(1)}%`;

  return (
    <div className="vibe-bar-wrapper">
      <div className="vibe-bar-label">Sentiment Distribution</div>
      <div className="vibe-bar-track">
        <div className="vibe-bar-seg positive" style={{ width: pct(positive) }} />
        <div className="vibe-bar-seg neutral"  style={{ width: pct(neutral) }} />
        <div className="vibe-bar-seg negative" style={{ width: pct(negative) }} />
      </div>
      <div className="vibe-bar-legend">
        <span className="legend-item">
          <span className="legend-dot positive" />
          Positive {pct(positive)}
        </span>
        <span className="legend-item">
          <span className="legend-dot neutral" />
          Neutral {pct(neutral)}
        </span>
        <span className="legend-item">
          <span className="legend-dot negative" />
          Negative {pct(negative)}
        </span>
      </div>
    </div>
  );
}

function StatsGrid({ stats, subreddit }) {
  const vibeLabel =
    stats.average > 1 ? 'Positive Vibes 🎉' :
    stats.average < -1 ? 'Negative Vibes 😬' :
    'Mixed Vibes 🤔';

  return (
    <div className="summary-section">
      <div className="summary-header">
        <span className="summary-title">Vibe Report</span>
        <span className="subreddit-tag">r/{subreddit}</span>
      </div>
      <div className="stats-grid">
        <div className="stat-card overall">
          <span className="stat-label">Avg. Score</span>
          <span className="stat-value">{scoreSign(stats.average)}</span>
          <span className="stat-sub">{vibeLabel}</span>
        </div>
        <div className="stat-card positive">
          <span className="stat-label">Positive</span>
          <span className="stat-value">{stats.positive}</span>
          <span className="stat-sub">posts 😄</span>
        </div>
        <div className="stat-card neutral">
          <span className="stat-label">Neutral</span>
          <span className="stat-value">{stats.neutral}</span>
          <span className="stat-sub">posts 😐</span>
        </div>
        <div className="stat-card negative">
          <span className="stat-label">Negative</span>
          <span className="stat-value">{stats.negative}</span>
          <span className="stat-sub">posts 😞</span>
        </div>
      </div>
    </div>
  );
}

function PostCard({ post }) {
  return (
    <div className={`post-card ${post.label}`}>
      <span className="post-index">#{post.index}</span>
      <div className="post-body">
        <p className="post-title">{post.title}</p>
        <div className="post-meta">
          <span className={`sentiment-badge ${post.label}`}>
            {labelEmoji(post.label)} {post.label}
          </span>
          <span className="sentiment-score">Score: {scoreSign(post.score)}</span>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────────── main App ────────────────────────────── */

const FILTERS = ['all', 'positive', 'neutral', 'negative'];

export default function App() {
  const [input,      setInput]      = useState('');
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState(null);
  const [posts,      setPosts]      = useState(null);
  const [stats,      setStats]      = useState(null);
  const [subreddit,  setSubreddit]  = useState('');
  const [filter,     setFilter]     = useState('all');

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    const sub = input.trim().replace(/^r\//, '');
    if (!sub) return;

    setLoading(true);
    setError(null);
    setPosts(null);
    setStats(null);
    setFilter('all');

    try {
      const analyzed = await fetchAndAnalyze(sub);
      const computed  = computeStats(analyzed);
      setPosts(analyzed);
      setStats(computed);
      setSubreddit(sub);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [input]);

  const visiblePosts = posts
    ? (filter === 'all' ? posts : posts.filter((p) => p.label === filter))
    : [];

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-badge">
          <span className="header-badge-dot" />
          Powered by Reddit API + Sentiment NLP
        </div>
        <h1>The Subreddit Vibe Check</h1>
        <p>Enter any subreddit and instantly see the emotional pulse of its hottest posts.</p>
      </header>

      {/* ── Main ── */}
      <main className="main">

        {/* Search */}
        <section className="search-section">
          <form className="search-form" onSubmit={handleSubmit} id="search-form">
            <div className="input-wrapper">
              <span className="input-prefix">r /</span>
              <input
                id="subreddit-input"
                className="search-input"
                type="text"
                placeholder="javascript, webdev, reactjs…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                autoComplete="off"
                spellCheck="false"
              />
            </div>
            <button
              id="analyze-btn"
              className="search-btn"
              type="submit"
              disabled={loading || !input.trim()}
            >
              {loading ? (
                <>
                  <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                  Analyzing…
                </>
              ) : (
                <>✨ Vibe Check</>
              )}
            </button>
          </form>
        </section>

        {/* Loading */}
        {loading && (
          <div className="loading-wrapper" role="status" aria-live="polite">
            <div className="spinner" />
            <p className="loading-text">Fetching hot posts…</p>
            <p className="loading-subtext">Running sentiment analysis on each title</p>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="error-card" role="alert">
            <span className="error-icon">⚠️</span>
            <div>
              <h3>Couldn&apos;t fetch that subreddit</h3>
              <p>{error}</p>
            </div>
          </div>
        )}

        {/* Results */}
        {posts && stats && !loading && (
          <>
            <StatsGrid stats={stats} subreddit={subreddit} />
            <VibeBar stats={stats} />

            {/* Posts */}
            <section className="posts-section">
              <div className="posts-header">
                <span className="posts-title">
                  {visiblePosts.length} Post{visiblePosts.length !== 1 ? 's' : ''}
                </span>
                <div className="filter-tabs" role="group" aria-label="Filter posts by sentiment">
                  {FILTERS.map((f) => (
                    <button
                      key={f}
                      id={`filter-${f}`}
                      className={`filter-tab ${f !== 'all' ? f : ''} ${filter === f ? 'active' : ''}`}
                      onClick={() => setFilter(f)}
                    >
                      {f === 'all' ? `All (${stats.total})` :
                       f === 'positive' ? `😄 ${stats.positive}` :
                       f === 'neutral'  ? `😐 ${stats.neutral}` :
                                          `😞 ${stats.negative}`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="posts-list">
                {visiblePosts.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">🔍</div>
                    <p>No posts match this filter.</p>
                  </div>
                ) : (
                  visiblePosts.map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))
                )}
              </div>
            </section>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="footer">
        Built with React + Vite · Sentiment analysis by{' '}
        <a href="https://www.npmjs.com/package/sentiment" target="_blank" rel="noreferrer">
          sentiment npm
        </a>{' '}
        · Data from the{' '}
        <a href="https://www.reddit.com/dev/api/" target="_blank" rel="noreferrer">
          Reddit JSON API
        </a>
      </footer>
    </div>
  );
}
