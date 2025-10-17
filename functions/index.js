// functions/index.js
app.use(cors({ origin: true }));
app.use(express.json());


// Környezetváltozóban kell elhelyezned az API kulcsot (pl. WEATHER_API_KEY)
// Telepítésnél: firebase functions:config:set weather.key="YOUR_KEY"
// majd a funkcióban process.env.WEATHER_API_KEY vagy functions.config().weather.key


const WEATHER_API_BASE = 'https://api.openweathermap.org/data/2.5';


app.get('/getWeather', async (req, res) => {
try {
const { q, lat, lon, units = 'metric', lang = 'hu' } = req.query;


// Kulcs: először próbáljuk functions.config()-ból olvasni, majd process.env-ből
const functionsConfigKey = (functions.config && functions.config().weather && functions.config().weather.key) || null;
const apiKey = functionsConfigKey || process.env.WEATHER_API_KEY;


if (!apiKey) {
return res.status(500).json({ error: 'API kulcs nincs beállítva a Cloud Function környezetben.' });
}


// Támogatjuk a városnév szerinti keresést (q), illetve lat/lon-t
let url;
const params = { appid: apiKey, units, lang };


if (q) {
url = `${WEATHER_API_BASE}/weather`;
params.q = q;
} else if (lat && lon) {
url = `${WEATHER_API_BASE}/weather`;
params.lat = lat;
params.lon = lon;
} else {
return res.status(400).json({ error: 'Kérlek add meg a q (város) vagy lat és lon paramétereket.' });
}


const response = await axios.get(url, { params });
const data = response.data;


// Opcionálisan: ide lehet írni a lekérdezést Firestore-ba (ha szeretnéd):
// const admin = require('firebase-admin');
// if (!admin.apps.length) admin.initializeApp();
// const db = admin.firestore();
// await db.collection('search_history').add({ query: q || `${lat},${lon}`, result: data, ts: Date.now() });


res.json({ ok: true, data });
} catch (err) {
console.error('Error in getWeather:', err.message || err);


// Ha a távoli API hibát adott vissza, küldjük tovább a státuszt és üzenetet
if (err.response) {
return res.status(err.response.status).json({ error: err.response.data || err.response.statusText });
}


res.status(500).json({ error: 'Szerverhiba a Cloud Function-ben.' });
}
});


exports.api = functions.https.onRequest(app);