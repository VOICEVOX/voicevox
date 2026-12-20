<template>
  <DropdownMenuLabel class="song-menu-label">{{ label }}</DropdownMenuLabel>
</template>

<script setup lang="ts">
import { DropdownMenuLabel } from "reka-ui";

defineProps<{
  label: string;
}>();
</script>

<style scoped lang="scss">
@use "@/styles/v2/song-variables" as song-vars;

.song-menu-label {
  padding: song-vars.$space-8 song-vars.$space-8 song-vars.$space-4;
  color: var(--scheme-color-song-on-surface-sub);
  font-size: song-vars.$font-size-caption;
}
</style>
