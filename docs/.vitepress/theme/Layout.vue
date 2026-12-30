<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import BrandMark from './components/BrandMark.vue'
import SiteFooter from './SiteFooter.vue'

const { Layout } = DefaultTheme
const version = __PKG_VERSION__
</script>

<template>
  <Layout>
    <template #nav-bar-title-before>
      <BrandMark />
    </template>
    <template #nav-bar-title-after>
      <span class="ver">v{{ version }}</span>
    </template>
    <template #layout-bottom>
      <SiteFooter />
    </template>
  </Layout>
</template>
