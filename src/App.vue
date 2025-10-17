<!-- src/App.vue -->
<template>
<div class="app">
<header class="app-header">
<h1>Egyszerű Időjárás App</h1>
</header>


<main>
<HomeView />
</main>


<footer class="app-footer">
<small>Adatok: OpenWeatherMap (proxy-val).</small>
</footer>
</div>
</template>


<script setup>
import HomeView from './views/HomeView.vue';


</script>


<style scoped>
.app { max-width: 820px; margin: 2rem auto; font-family: system-ui, Arial; padding: 0 1rem; }
.app-header { text-align: center; margin-bottom: 1rem; }
.app-footer { text-align: center; margin-top: 2rem; color: #666; }
</style>