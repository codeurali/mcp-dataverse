<script setup lang="ts">
const clients = ['VS Code Copilot', 'Claude Desktop', 'Claude Code', 'Cursor', 'Windsurf', 'Gemini CLI', 'Codex CLI']
</script>

<template>
  <div class="compat-section">
    <p class="compat-title">Setup guides for</p>
    <div class="compat-logos">
      <span v-for="name in clients" :key="name" class="compat-badge">{{ name }}</span>
    </div>
  </div>
</template>
