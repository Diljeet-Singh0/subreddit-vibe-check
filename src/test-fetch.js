const sub = 'javascript';
const url = 'https://www.reddit.com/r/javascript/hot.json?limit=2';

console.log('Fetching:', url);

fetch(url, {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'application/json, text/plain, */*',
    'Accept-Language': 'en-US,en;q=0.9',
    'sec-ch-ua': '"Not_A Brand";v="8", "Chromium";v="120", "Google Chrome";v="120"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    'Sec-Fetch-Dest': 'empty',
    'Sec-Fetch-Mode': 'cors',
    'Sec-Fetch-Site': 'same-origin',
  }
})
.then(async r => {
  console.log('Status:', r.status);
  console.log('Content-Type:', r.headers.get('content-type'));
  const text = await r.text();
  console.log('Body snippet:', text.slice(0, 300));
})
.catch(e => console.error('Fetch error:', e));
