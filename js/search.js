// ========================================================
// MiniGoogle - Real Web & Knowledge Search Engine Service
// ========================================================

const SearchService = {
  // Query Wikipedia Action API for live, authentic web knowledge results
  async searchWikipedia(query) {
    const cleanQuery = query.trim();
    if (!cleanQuery) return [];

    const endpoint = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(cleanQuery)}&gsrlimit=12&prop=pageimages|extracts|info&inprop=url&exintro=1&explaintext=1&exsentences=3&piprop=thumbnail&pithumbsize=300&format=json&origin=*`;

    try {
      const response = await fetch(endpoint, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      const data = await response.json();
      if (!data.query || !data.query.pages) {
        return [];
      }

      const pages = Object.values(data.query.pages);
      // Sort pages by search rank index
      pages.sort((a, b) => (a.index || 0) - (b.index || 0));

      return pages.map(page => {
        const fullUrl = page.fullurl || `https://en.wikipedia.org/?curid=${page.pageid}`;
        let domainBreadcrumb = 'en.wikipedia.org › wiki › ' + encodeURIComponent(page.title.replace(/\s+/g, '_'));

        return {
          id: page.pageid,
          title: page.title,
          url: fullUrl,
          displayUrl: domainBreadcrumb,
          snippet: page.extract || 'Explore detailed information, history, and verified facts about this topic on Wikipedia.',
          thumbnail: page.thumbnail ? page.thumbnail.source : null,
          source: 'Wikipedia Encyclopedia',
          favicon: 'https://en.wikipedia.org/static/favicon/wikipedia.ico',
          category: 'Encyclopedia'
        };
      });
    } catch (error) {
      console.warn('Wikipedia Search API failed:', error);
      return [];
    }
  },

  // Query DuckDuckGo Instant Answer API for quick summary or definition
  async getInstantAnswer(query) {
    try {
      const endpoint = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&origin=*`;
      const response = await fetch(endpoint);
      if (!response.ok) return null;
      const data = await response.json();

      if (data.AbstractText && data.AbstractURL) {
        return {
          heading: data.Heading || query,
          text: data.AbstractText,
          source: data.AbstractSource || 'DuckDuckGo',
          url: data.AbstractURL,
          image: data.Image || null
        };
      }
      return null;
    } catch (e) {
      return null;
    }
  },

  // Get live search suggestions via Wikipedia OpenSearch API
  async getSuggestions(query) {
    if (!query || query.trim().length < 2) return [];
    try {
      const endpoint = `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(query.trim())}&limit=6&namespace=0&format=json&origin=*`;
      const res = await fetch(endpoint);
      if (!res.ok) return [];
      const data = await res.json();
      // data[1] is array of titles
      return Array.isArray(data[1]) ? data[1] : [];
    } catch (e) {
      return [];
    }
  },

  // Primary unified search function
  async search(query) {
    const startTime = performance.now();
    const cleanQuery = query.trim();

    if (!cleanQuery) {
      return {
        query: '',
        results: [],
        instantAnswer: null,
        duration: 0,
        googleFallbackUrl: ''
      };
    }

    const googleFallbackUrl = `https://www.google.com/search?q=${encodeURIComponent(cleanQuery)}`;

    try {
      // Execute in parallel: Wikipedia search and instant answer
      const [wikiResults, instantAnswer] = await Promise.all([
        this.searchWikipedia(cleanQuery),
        this.getInstantAnswer(cleanQuery)
      ]);

      const endTime = performance.now();
      const durationSeconds = ((endTime - startTime) / 1000).toFixed(2);

      return {
        query: cleanQuery,
        results: wikiResults,
        instantAnswer: instantAnswer,
        duration: durationSeconds,
        googleFallbackUrl: googleFallbackUrl
      };
    } catch (err) {
      console.error('Unified search error:', err);
      const endTime = performance.now();
      return {
        query: cleanQuery,
        results: [],
        instantAnswer: null,
        duration: ((endTime - startTime) / 1000).toFixed(2),
        googleFallbackUrl: googleFallbackUrl,
        error: err.message
      };
    }
  },

  // I'm Feeling Lucky handler
  async feelingLucky(query) {
    const clean = query ? query.trim() : '';
    if (!clean) {
      // If empty query, take user to a fun discovery or Google feeling lucky
      window.open('https://en.wikipedia.org/wiki/Special:Random', '_blank');
      return { type: 'random', url: 'https://en.wikipedia.org/wiki/Special:Random' };
    }

    try {
      const results = await this.searchWikipedia(clean);
      if (results && results.length > 0) {
        const topResultUrl = results[0].url;
        window.open(topResultUrl, '_blank');
        return { type: 'result', url: topResultUrl, title: results[0].title };
      } else {
        // Fallback to Google Feeling Lucky
        const luckyGoogleUrl = `https://www.google.com/search?btnI=1&q=${encodeURIComponent(clean)}`;
        window.open(luckyGoogleUrl, '_blank');
        return { type: 'google', url: luckyGoogleUrl, title: clean };
      }
    } catch (e) {
      const luckyGoogleUrl = `https://www.google.com/search?btnI=1&q=${encodeURIComponent(clean)}`;
      window.open(luckyGoogleUrl, '_blank');
      return { type: 'google', url: luckyGoogleUrl, title: clean };
    }
  }
};

