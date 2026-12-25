<template>
  <span class="song-skeleton" aria-hidden="true" />
</template>

<script setup lang="ts">
defineProps<{
  width: string;
  height: string;
}>();
</script>

<style scoped lang="scss">
@use "@/styles/v2/song-variables" as song-vars;

.song-skeleton {
  display: inline-block;
  flex-shrink: 0;
  width: v-bind(width);
  max-width: 100%;
  height: v-bind(height);
  border-radius: song-vars.$radius-full;
  background-color: color-mix(
    in srgb,
    var(--scheme-color-on-surface) 18%,
    transparent
  );
  vertical-align: middle;

  @media (prefers-reduced-motion: no-preference) {
    animation: pulse 1.6s ease-in-out infinite;
  }
}

@keyframes pulse {
  0%,
  100% {
    opacity: 0.66;
  }
  50% {
    opacity: 1;
  }
}
</style>
