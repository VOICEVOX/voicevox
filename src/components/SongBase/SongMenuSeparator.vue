<template>
  <DropdownMenuSeparator class="song-menu-separator" />
</template>

<script setup lang="ts">
import { DropdownMenuSeparator } from "reka-ui";
</script>

<style scoped lang="scss">
@use "@/styles/v2/song-variables" as song-vars;

.song-menu-separator {
  height: 1px;
  margin: song-vars.$space-8 song-vars.$space-4;
  background-color: var(--scheme-color-song-divider);
}
</style>
