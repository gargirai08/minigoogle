// ========================================================
// MiniGoogle - Real Image Search Service
// Queries Wikimedia Commons & Wikipedia Media APIs directly
// ========================================================

const ImageService = {
  async searchImages(query) {
    const cleanQuery = query.trim();
    if (!cleanQuery) return [];

    const googleImagesUrl = `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(cleanQuery)}`;

    try {
      // 1. Fetch images from Wikipedia articles matching query with thumbnails
      const wikiEndpoint = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(cleanQuery)}&gsrlimit=20&prop=pageimages|extracts|info&inprop=url&piprop=thumbnail&pithumbsize=600&format=json&origin=*`;

      // 2. Fetch images directly from Wikimedia Commons repository matching query
      const commonsEndpoint = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(cleanQuery)}&gsrnamespace=6&gsrlimit=20&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=600&format=json&origin=*`;

      const [wikiRes, commonsRes] = await Promise.allSettled([
        fetch(wikiEndpoint).then(r => r.json()),
        fetch(commonsEndpoint).then(r => r.json())
      ]);

      const results = [];
      const seenUrls = new Set();

      // Process Wikipedia article page images
      if (wikiRes.status === 'fulfilled' && wikiRes.value?.query?.pages) {
        const pages = Object.values(wikiRes.value.query.pages);
        for (const p of pages) {
          if (p.thumbnail && p.thumbnail.source && !seenUrls.has(p.thumbnail.source)) {
            seenUrls.add(p.thumbnail.source);
            results.push({
              id: 'w_' + p.pageid,
              title: p.title,
              imageUrl: p.thumbnail.source,
              originalUrl: p.thumbnail.source,
              sourceUrl: p.fullurl || `https://en.wikipedia.org/?curid=${p.pageid}`,
              sourceDomain: 'en.wikipedia.org',
              sourceTitle: 'Wikipedia Article: ' + p.title,
              width: p.thumbnail.width || 400,
              height: p.thumbnail.height || 300,
              aspectRatio: p.thumbnail.width && p.thumbnail.height ? (p.thumbnail.height / p.thumbnail.width) : 0.75,
              description: p.extract || p.title
            });
          }
        }
      }

      // Process Wikimedia Commons specific images
      if (commonsRes.status === 'fulfilled' && commonsRes.value?.query?.pages) {
        const commonsPages = Object.values(commonsRes.value.query.pages);
        for (const cp of commonsPages) {
          if (cp.imageinfo && cp.imageinfo[0]) {
            const info = cp.imageinfo[0];
            const thumbUrl = info.thumburl || info.url;
            if (thumbUrl && !seenUrls.has(thumbUrl)) {
              seenUrls.add(thumbUrl);
              const cleanTitle = (cp.title || '').replace(/^File:/i, '').replace(/\.[^/.]+$/, '');
              results.push({
                id: 'c_' + cp.pageid,
                title: cleanTitle || 'Wikimedia Image',
                imageUrl: thumbUrl,
                originalUrl: info.url,
                sourceUrl: info.descriptionurl || `https://commons.wikimedia.org/?curid=${cp.pageid}`,
                sourceDomain: 'commons.wikimedia.org',
                sourceTitle: 'Wikimedia Commons: ' + cleanTitle,
                width: info.thumbwidth || info.width || 500,
                height: info.thumbheight || info.height || 380,
                aspectRatio: (info.thumbwidth && info.thumbheight) ? (info.thumbheight / info.thumbwidth) : 0.75,
                description: info.extmetadata?.ObjectName?.value || cleanTitle
              });
            }
          }
        }
      }

      return {
        query: cleanQuery,
        results: results,
        googleImagesUrl: googleImagesUrl
      };
    } catch (e) {
      console.warn('Image search error:', e);
      return {
        query: cleanQuery,
        results: [],
        googleImagesUrl: googleImagesUrl,
        error: e.message
      };
    }
  }
};

