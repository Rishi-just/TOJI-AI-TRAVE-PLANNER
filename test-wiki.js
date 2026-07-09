async function test() {
  const res = await fetch("https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&format=json&piprop=original&titles=Eiffel_Tower&origin=*");
  const data = await res.json();
  console.log(JSON.stringify(data, null, 2));
}
test();
