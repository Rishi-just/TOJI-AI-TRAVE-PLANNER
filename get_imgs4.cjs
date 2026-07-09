async function search(q) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(q)}&prop=pageimages&format=json&pithumbsize=800`;
  const res = await fetch(url);
  const data = await res.json();
  const pages = Object.values(data.query.pages);
  if (pages[0].thumbnail) console.log(q, pages[0].thumbnail.source);
  else console.log(q, "No image");
}
async function run() {
  await search("Taj Mahal Palace Hotel");
  await search("Hampi");
  await search("Pushkar");
  await search("Kerala Backwaters");
  await search("Manali, Himachal Pradesh");
  await search("Paharganj");
  await search("Houseboat");
}
run();
