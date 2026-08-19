export default async function handler(req, res) {
  const { subreddit } = req.query;

  if (!subreddit) {
    return res.status(400).json({ error: "Subreddit is required" });
  }

  try {
    const response = await fetch(
      `https://www.reddit.com/r/${subreddit}/hot.rss?limit=50`,
      {
        headers: {
          "User-Agent": "SubredditVibeCheck/1.0 by yourusername",
          "Accept": "application/rss+xml, application/xml, text/xml"
        }
      }
    );

    if (!response.ok) {
      // Reddit blocked us → return sample data so UI still works
      return res.status(200).json({
        fallback: true,
        posts: getSamplePosts(subreddit)
      });
    }

    const text = await response.text();
    res.setHeader("Content-Type", "application/xml");
    return res.status(200).send(text);

  } catch {
    return res.status(200).json({
      fallback: true,
      posts: getSamplePosts(subreddit)
    });
  }
}

function getSamplePosts(subreddit) {
  return [
    { title: `Amazing post about ${subreddit} 1` },
    { title: `Why I love ${subreddit}` },
    { title: `${subreddit} is the best community` },
    { title: `Hot take on ${subreddit}` },
    { title: `Daily discussion in r/${subreddit}` },
    { title: `This is why ${subreddit} rocks` },
    { title: `Question about ${subreddit}` },
    { title: `My experience with ${subreddit}` },
    { title: `${subreddit} tips and tricks` },
    { title: `Funny moment in ${subreddit}` }
  ];
}
