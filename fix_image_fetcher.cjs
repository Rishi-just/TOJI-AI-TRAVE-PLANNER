const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const replacement = `async function fetchWikipediaImage(query: string, skipDestinationCheck: boolean = false): Promise<string | undefined> {
  query = query.replace(/^(Explore|Visit|See|Discover|Experience|Tour|Go to|Walk through|Enjoy|Attend|Watch|Shop at|Relax at|Hike|Trek) /i, "");
  
  if (!skipDestinationCheck) {
    const norm = query.toLowerCase();
    for (const [key, url] of Object.entries(FAMOUS_INDIAN_DESTINATIONS_IMAGES)) {
      if (norm.includes(key)) {
        return url;
      }
    }
  }

  // If Unsplash API key is configured, use it for best results
  if (process.env.UNSPLASH_API_KEY) {
    try {
      const unsplashUrl = \`https://api.unsplash.com/search/photos?query=\${encodeURIComponent(query)}&per_page=1&orientation=landscape&client_id=\${process.env.UNSPLASH_API_KEY}\`;
      const res = await fetchWithTimeout(unsplashUrl, {}, 2500);
      if (res.ok) {
        const data = await res.json();
        if (data && data.results && data.results.length > 0) {
          return data.results[0].urls.regular;
        }
      }
    } catch (err) {
      console.log("Unsplash error, falling back...");
    }
  }

  // Better Wikipedia Search: Search for article first, then get its main image
  try {
    const searchUrl = \`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=\${encodeURIComponent(query)}&utf8=&format=json&srlimit=1\`;
    const searchRes = await fetchWithTimeout(searchUrl, { headers: { 'User-Agent': 'AuraTravelPlanner/1.0 (contact@example.com)' } }, 2500);
    const searchData = await searchRes.json();
    
    if (searchData && searchData.query && searchData.query.search && searchData.query.search.length > 0) {
      const title = searchData.query.search[0].title;
      const pageUrl = \`https://en.wikipedia.org/w/api.php?action=query&titles=\${encodeURIComponent(title)}&prop=pageimages&format=json&pithumbsize=1000\`;
      const pageRes = await fetchWithTimeout(pageUrl, { headers: { 'User-Agent': 'AuraTravelPlanner/1.0 (contact@example.com)' } }, 2500);
      const pageData = await pageRes.json();
      
      if (pageData && pageData.query && pageData.query.pages) {
        const pages = Object.values(pageData.query.pages) as any[];
        if (pages.length > 0 && pages[0].thumbnail) {
          return pages[0].thumbnail.source;
        }
      }
    }
  } catch (err) {
    // Fall back
  }

  // Safe default high-quality travel background fallback
  return undefined;
}`;

content = content.replace(/async function fetchWikipediaImage[\s\S]*?async function fetchActivityImage/m, replacement + '\n\nasync function fetchActivityImage');

fs.writeFileSync('server.ts', content);
