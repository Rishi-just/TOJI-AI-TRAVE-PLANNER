const fetch = require('node-fetch');
async function run() {
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&titles=Bengal_tiger&prop=pageimages&format=json&pithumbsize=960`;
    const searchRes = await fetch(searchUrl, { headers: { 'User-Agent': 'TravelApp/1.0' } });
    const searchData = await searchRes.json();
    console.log(JSON.stringify(searchData, null, 2));
}
run();
