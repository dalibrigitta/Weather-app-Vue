<!-- src/components/WeatherCard.vue -->
<template>
  <div class="card">
    <h2>{{ city }}, {{ country }}</h2>
    <p class="desc">{{ description }}</p>

    <div class="main-row">
      <div class="temp">{{ Math.round(main.temp) }}°</div>
      <div class="details">
        <div>Hőérzet: {{ Math.round(main.feels_like) }}°</div>
        <div>Min / Max: {{ Math.round(main.temp_min) }}° / {{ Math.round(main.temp_max) }}°</div>
        <div>Légnyomás: {{ main.pressure }} hPa</div>
        <div>Páratartalom: {{ main.humidity }}%</div>
      </div>
    </div>

    <div class="extra">
      <div>Szél: {{ wind.speed }} m/s</div>
      <div>Idő: {{ new Date(dt * 1000).toLocaleString() }}</div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({ data: Object })

const city = props.data.name
const country = props.data.sys && props.data.sys.country
const description = props.data.weather && props.data.weather[0] && props.data.weather[0].description
const main = props.data.main || {}
const wind = props.data.wind || {}
const dt = props.data.dt || Date.now() / 1000
</script>

<style scoped>
.card {
  border: 1px solid #e6e6e6;
  padding: 1rem;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
}
.main-row {
  display: flex;
  gap: 1rem;
  align-items: center;
}
.temp {
  font-size: 2.5rem;
  font-weight: 700;
}
.desc {
  text-transform: capitalize;
  margin: 0.25rem 0 1rem 0;
}
.details div {
  margin-bottom: 0.25rem;
}
.extra {
  margin-top: 0.75rem;
  color: #555;
  display: flex;
  gap: 1rem;
}
</style>
