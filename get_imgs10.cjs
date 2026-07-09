async function search(q) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(q)}&prop=pageimages&format=json&pithumbsize=800`;
  const res = await fetch(url);
  const data = await res.json();
  const pages = Object.values(data.query.pages);
  if (pages[0].thumbnail) console.log(q, pages[0].thumbnail.source);
  else console.log(q, "No image");
}
async function run() {
  await search("Ghats in Varanasi");
  await search("Arambol Beach");
  await search("Dharamshala");
  await search("Ooty");
  await search("Dal Lake");
}
run();
