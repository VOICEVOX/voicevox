<template>
  <ScrollAreaRoot class="song-scroll-area" :class="size" type="hover">
    <ScrollAreaViewport class="viewport">
      <slot />
    </ScrollAreaViewport>
    <ScrollAreaScrollbar class="scrollbar" orientation="vertical">
      <ScrollAreaThumb class="thumb" />
    </ScrollAreaScrollbar>
    <ScrollAreaScrollbar
      v-if="!verticalOnly"
      class="scrollbar"
      orientation="horizontal"
    >
      <ScrollAreaThumb class="thumb" />
    </ScrollAreaScrollbar>
  </ScrollAreaRoot>
</template>

<script setup lang="ts">
import {
  ScrollAreaRoot,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "reka-ui";

defineProps<{
  size?: "default" | "small";
  verticalOnly?: boolean;
}>();
</script>

<style scoped lang="scss">
@use "@/styles/v2/song-variables" as song-vars;

.song-scroll-area {
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.viewport {
  flex: 0 1 auto;
  min-height: 0;
}

.scrollbar {
  display: flex;
  padding: song-vars.$space-2;
  user-select: none;
  touch-action: none;

  &[data-orientation="vertical"] {
    width: 10px;

    .small & {
      width: song-vars.$space-8;
      padding-block: song-vars.$space-8;
    }
  }

  &[data-orientation="horizontal"] {
    flex-direction: column;
    height: 10px;

    .small & {
      height: song-vars.$space-8;
      padding-inline: song-vars.$space-8;
    }
  }
}

.thumb {
  flex: 1;
  border-radius: song-vars.$radius-full;
  background-color: var(--scheme-color-song-border);

  .scrollbar:hover & {
    background-image: linear-gradient(
      var(--scheme-color-song-control-pressed),
      var(--scheme-color-song-control-pressed)
    );
  }
}
</style>
