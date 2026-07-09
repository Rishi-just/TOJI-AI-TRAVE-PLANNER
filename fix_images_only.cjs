const fs = require('fs');

function replaceFile(path, replacements) {
    if (!fs.existsSync(path)) return;
    let file = fs.readFileSync(path, 'utf8');
    for (const [search, replace] of replacements) {
        file = file.split(search).join(replace);
    }
    fs.writeFileSync(path, file);
}

const reps = [
    ['https://images.unsplash.com/photo-1502672260266-1c1de2d9d000', 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267'],
    ['https://images.unsplash.com/photo-1506461883276-594a12b11cc3?auto=format&fit=crop&w=800&q=70', 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Vidhana_Soudha_illuminated.jpg/800px-Vidhana_Soudha_illuminated.jpg'],
    ['https://images.unsplash.com/photo-1558431382-27e393116d21?auto=format&fit=crop&w=800&q=70', 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Victoria_Memorial_Illuminated_at_Night.jpg/800px-Victoria_Memorial_Illuminated_at_Night.jpg'],
    ['https://images.unsplash.com/photo-1590050752117-238cb0612b1b?auto=format&fit=crop&w=800&q=70', 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Pushkar_lake_and_ghats.jpg/800px-Pushkar_lake_and_ghats.jpg'],
    ['https://images.unsplash.com/photo-1608958416715-db14e7a8fb73?auto=format&fit=crop&w=800&q=70', 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Brihadeeswarar_Temple_at_Thanjavur.jpg/800px-Brihadeeswarar_Temple_at_Thanjavur.jpg']
];

replaceFile('src/pages/Bookings.tsx', reps);
replaceFile('src/pages/Itineraries.tsx', reps);
replaceFile('server.ts', reps);

