(async () => {
  const google = require('googlethis');
  try {
    const images = await google.image('Kota Garh City Palace', { safe: false });
    console.log(images.slice(0, 2));
  } catch(e) {
    console.error(e);
  }
})();
