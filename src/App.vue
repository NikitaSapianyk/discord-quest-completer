<script setup lang="ts">
import MainLayout from './components/MainLayout.vue';
import { Pages, useGlobalState } from './composables/app-state';
import HomeView from './pages/HomeView.vue';
import ActivityView from './pages/ActivityView.vue';
import SettingsView from './pages/SettingsView.vue';
import Playground from './pages/Playground.vue';

const { page } = useGlobalState();
</script>

<template>
  <MainLayout>
    <!-- v-show keeps HomeView state (game list, running games) alive between pages -->
    <HomeView v-show="page === Pages.HOME" />
    <ActivityView v-if="page === Pages.ACTIVITY" />
    <Playground v-if="page === Pages.PLAYGROUND" />
    <SettingsView v-if="page === Pages.SETTINGS" />
  </MainLayout>
</template>
