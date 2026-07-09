const fs = require('fs');
const https = require('https');

async function getWikiImageUrl(pageTitle) {
    return new Promise((resolve, reject) => {
        const url = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(pageTitle)}&prop=pageimages&format=json&pithumbsize=800`;
        https.get(url, { headers: { 'User-Agent': 'Nodejs/1.0' } }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const json = JSON.parse(data);
                    const pages = json.query.pages;
                    const page = Object.values(pages)[0];
                    if (page && page.thumbnail && page.thumbnail.source) {
                        resolve(page.thumbnail.source);
                    } else {
                        resolve(null);
                    }
                } catch (e) {
                    resolve(null);
                }
            });
        }).on('error', () => resolve(null));
    });
}

const map = {
    jaipur: "Hawa_Mahal",
    udaipur: "City_Palace,_Udaipur",
    jodhpur: "Mehrangarh",
    jaisalmer: "Jaisalmer_Fort",
    agra: "Taj_Mahal",
    munnar: "Munnar",
    ladakh: "Pangong_Tso",
    goa: "Goa",
    varanasi: "Ghats_in_Varanasi",
    ranthambore: "Ranthambore_National_Park",
    delhi: "India_Gate",
    mumbai: "Gateway_of_India",
    bengaluru: "Vidhana_Soudha",
    bangalore: "Vidhana_Soudha",
    hyderabad: "Charminar",
    chennai: "Kapaleeshwarar_Temple",
    kolkata: "Victoria_Memorial,_Kolkata",
    kota: "Kota,_Rajasthan",
    pushkar: "Pushkar_Lake",
    ajmer: "Ajmer_Sharif_Dargah"
};

async function run() {
    for (const [key, title] of Object.entries(map)) {
        const url = await getWikiImageUrl(title);
        console.log(`${key}: ${url}`);
    }
}
run();
