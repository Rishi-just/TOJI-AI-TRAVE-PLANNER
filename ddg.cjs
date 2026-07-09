(async () => {
  const { search } = await import('duckduckgo-search');
  try {
    const results = await search('Kota Garh Palace Wikimedia Commons', { type: 'images' });
    console.log(results[0].image);
  } catch(e) {}
})();
