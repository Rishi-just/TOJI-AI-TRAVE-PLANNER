(async () => {
  const google = await import('googlethis');
  try {
    const images = await google.default.image('Kota Garh City Palace', { safe: false });
    console.log(images.slice(0, 1));
  } catch(e) {
    console.error(e);
  }
})();
