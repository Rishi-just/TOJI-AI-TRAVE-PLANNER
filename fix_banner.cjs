const fs = require('fs');

function replaceFile(path, replacements) {
    if (!fs.existsSync(path)) return;
    let file = fs.readFileSync(path, 'utf8');
    for (const [search, replace] of replacements) {
        file = file.split(search).join(replace);
    }
    fs.writeFileSync(path, file);
}

replaceFile('src/pages/Dashboard.tsx', [
    ['Your Journey,', 'Your Journey,'],
    ['My Rules.', 'Made Simple.'],
    ["I'll plan the perfect trip.", "Let me plan your perfect trip."],
    ['You just enjoy the world.', "So you can enjoy the world."],
    ['conquer your next adventure?', 'plan your next trip?']
]);

