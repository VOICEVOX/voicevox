<template>
  <DropdownMenuItem
    class="song-menu-item"
    :class="{ selected }"
    :disabled
    @select="$emit('select', $event)"
  >
    <slot name="icon" />
    <span class="label">{{ label }}</span>
  </DropdownMenuItem>
</template>

<script setup lang="ts">
import { DropdownMenuItem } from "reka-ui";

// のちのち統合する可能性があるため、BaseContextMenuItemと共通のpropsとイベントは揃える
defineProps<{
  label: string;
  disabled?: boolean;
  selected?: boolean;
}>();

defineEmits<{
  select: [event: Event];
}>();
</script>

<style scoped lang="scss">
@use "@/styles/v2/song-mixin" as song-mixin;

.song-menu-item {
  @include song-mixin.menu-item;
}
</style>
