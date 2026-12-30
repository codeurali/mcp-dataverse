<script setup lang="ts">
import { withBase } from 'vitepress'
import { useSidebar } from 'vitepress/theme'

const { hasSidebar } = useSidebar()
const llms = withBase('/llms.txt')
</script>

<template>
  <footer class="site-footer" :class="{ 'with-sidebar': hasSidebar }">
    <div>
      <span>Created and maintained by Ali Taggaz, Power Platform developer. Free, MIT-licensed. <a :href="llms">llms.txt</a></span>
      <span>Unofficial community project, not made or endorsed by Microsoft. Microsoft and Dataverse are trademarks of the Microsoft group of companies.</span>
    </div>
  </footer>
</template>
