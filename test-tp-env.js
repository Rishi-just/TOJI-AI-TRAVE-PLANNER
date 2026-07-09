import 'dotenv/config';
import https from 'https';

async function test() {
  const token = process.env.TRAVELPAYOUTS_API_TOKEN;
  if (!token) {
    console.log("No token found");
    return;
  }
  const location = "Paris";
  const url = `https://api.travelpayouts.com/hotellook/v2/cache.json?location=Paris&currency=usd&limit=5`;
  
  try {
    const res = await fetch(url, {
      headers: {
        'X-Access-Token': token
      }
    });
    const data = await res.text();
    console.log("Status:", res.status);
    console.log("Data:", data.substring(0, 500));
  } catch(e) {
    console.log("Error:", e);
  }
}
test();
