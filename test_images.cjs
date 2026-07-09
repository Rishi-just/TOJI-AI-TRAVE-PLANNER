const https = require('https');
const urls = [
  'https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Hawa_Mahal_1.jpg/800px-Hawa_Mahal_1.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Jaisalmer_Fort_04.jpg/800px-Jaisalmer_Fort_04.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Taj_Mahal_in_March_2004.jpg/800px-Taj_Mahal_in_March_2004.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Munnar_hill_station.jpg/800px-Munnar_hill_station.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Pangong_Tso_Panorama.jpg/800px-Pangong_Tso_Panorama.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Palolem_Beach_Goa.jpg/800px-Palolem_Beach_Goa.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Tiger_in_Ranthambhore.jpg/800px-Tiger_in_Ranthambhore.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/India_Gate_in_New_Delhi_03-2016.jpg/800px-India_Gate_in_New_Delhi_03-2016.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Gateway_of_India_%28Mumbai%29.jpg/800px-Gateway_of_India_%28Mumbai%29.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Charminar_Hyderabad_1.jpg/800px-Charminar_Hyderabad_1.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Kapaleeshwarar_Temple_Chennai_India.jpg/800px-Kapaleeshwarar_Temple_Chennai_India.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Garadia_Mahadev.jpg/800px-Garadia_Mahadev.jpg',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Ajmer_Sharif_Dargah.jpg/800px-Ajmer_Sharif_Dargah.jpg'
];

urls.forEach(url => {
  https.get(url, (res) => {
    console.log(`${res.statusCode} ${url}`);
  });
});
