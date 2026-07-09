const fs = require('fs');
const data = JSON.parse(fs.readFileSync('db.json', 'utf8'));
data.trips = [];
fs.writeFileSync('db.json', JSON.stringify(data, null, 2));
