
async function geocodeCity(city) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}&limit=1`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Hiba a geokód lekérésénél');
  const data = await res.json();
  if (!data.length) throw new Error('Nem található ilyen város');
  return {
    lat: parseFloat(data[0].lat),
    lon: parseFloat(data[0].lon),
    display_name: data[0].display_name,
  };
}


async function fetchWeatherByCoords(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Hiba az időjárás lekérésénél');
  const data = await res.json();
  return data.current_weather;
}

export async function fetchWeather({ q, lat, lon }) {
  try {
    let coords = { lat, lon };
    if (q && (!lat || !lon)) {
      coords = await geocodeCity(q);
    }
    const weather = await fetchWeatherByCoords(coords.lat, coords.lon);

  
    return {
      name: q || coords.display_name || 'Ismeretlen hely',
      coord: coords,
      main: {
        temp: weather.temperature,
        feels_like: weather.apparent_temperature ?? weather.temperature,
        pressure: null,
        humidity: null,
      },
      wind: {
        speed: weather.windspeed,
      },
      weather: [
        { description: codeToDescription(weather.weathercode) },
      ],
      dt: new Date(weather.time).getTime() / 1000,
      sys: { country: '' },
    };
  } catch (err) {
    console.error(err);
    throw new Error(err.message || 'Nem sikerült lekérni az időjárást');
  }
}


function codeToDescription(code) {
  const map = {
    0: 'Derült',
    1: 'Többnyire derült',
    2: 'Részben felhős',
    3: 'Borult',
    45: 'Köd',
    48: 'Zúzmarás köd',
    51: 'Enyhe szitálás',
    53: 'Közepes szitálás',
    55: 'Erős szitálás',
    61: 'Enyhe eső',
    63: 'Közepes eső',
    65: 'Erős eső',
    71: 'Enyhe havazás',
    73: 'Közepes havazás',
    75: 'Erős havazás',
    80: 'Záporok',
    95: 'Zivatar',
    99: 'Heves zivatar jéggel',
  };
  return map[code] || 'Ismeretlen időjárás';
}
