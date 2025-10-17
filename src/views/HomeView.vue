<!-- src/views/HomeView.vue -->
<template>
  <div class="home">
    <form @submit.prevent="onSearch" class="search-form">
      <input v-model="query" placeholder="Város (pl. Budapest)" aria-label="város" />
      <button :disabled="loading">Keresés</button>
      <button type="button" @click="useGeo" :disabled="loading">Helyzet használata</button>
    </form>

    <div v-if="error" class="error">{{ error }}</div>

    <WeatherCard v-if="weather" :data="weather" />

    <section v-if="history.length" class="history">
      <h3>Keresési előzmények</h3>
      <ul>
        <li v-for="(h, i) in history" :key="i">
          <button @click="searchFromHistory(h.query)">{{ h.query }}</button>
          <small>{{ new Date(h.ts).toLocaleString() }}</small>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { fetchWeather } from '../services/api'
import WeatherCard from '../components/WeatherCard.vue'

const query = ref('')
const weather = ref(null)
const loading = ref(false)
const error = ref(null)
const HISTORY_KEY = 'weather_search_history_v1'
const history = ref([])

function saveToHistory(q, data) {
  const entry = { query: q, ts: Date.now() }
  history.value.unshift(entry)
  history.value = history.value.slice(0, 20)
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.value))
}

async function onSearch() {
  if (!query.value) return
  await doFetch({ q: query.value })
}

async function searchFromHistory(q) {
  query.value = q
  await doFetch({ q })
}

async function useGeo() {
  if (!navigator.geolocation) {
    error.value = 'A böngésződ nem támogatja a helymeghatározást.'
    return
  }
  loading.value = true
  error.value = null
  navigator.geolocation.getCurrentPosition(
    async pos => {
      const { latitude: lat, longitude: lon } = pos.coords
      await doFetch({ lat, lon })
    },
    err => {
      error.value = 'Helyzet lekérése sikertelen: ' + err.message
      loading.value = false
    }
  )
}

async function doFetch(opts) {
  loading.value = true
  error.value = null
  weather.value = null
  try {
    const data = await fetchWeather(opts)
    weather.value = data
    saveToHistory(opts.q || `${opts.lat},${opts.lon}`, data)
  } catch (e) {
    error.value = e.message || 'Hiba a lekérés során.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  const raw = localStorage.getItem(HISTORY_KEY)
  if (raw) history.value = JSON.parse(raw)
})
</script>

<style scoped>
.search-form {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}
.search-form input {
  flex: 1;
  padding: 0.5rem;
}
.search-form button {
  padding: 0.5rem 1rem;
}
.error {
  color: #b00020;
}
.history {
  margin-top: 1.25rem;
}
.history ul {
  list-style: none;
  padding: 0;
}
.history li {
  display: flex;
  gap: 1rem;
  align-items: center;
  margin-bottom: 0.5rem;
}
.history button {
  background: none;
  border: 1px solid #ddd;
  padding: 0.25rem 0.5rem;
  border-radius: 6px;
}
</style>
