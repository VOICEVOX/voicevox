<template>
  <ScrollAreaRoot class="song-scroll-area" type="hover">
    <ScrollAreaViewport class="viewport">
      <slot />
    </ScrollAreaViewport>
    <ScrollAreaScrollbar class="scrollbar" orientation="vertical">
      <ScrollAreaThumb class="thumb" />
    </ScrollAreaScrollbar>
    <ScrollAreaScrollbar class="scrollbar" orientation="horizontal">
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
</script>

<style scoped lang="scss">
@use "@/styles/v2/song-variables" as song-vars;

// 高さの上限は親で決め、それを超えた分だけスクロールさせる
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

// 中身の上に重ねて描き、スクロールバーの分だけ中身の幅が変わらないようにする
.scrollbar {
  display: flex;
  padding: song-vars.$space-2;
  user-select: none;
  touch-action: none;

  &[data-orientation="vertical"] {
    width: 10px;
  }

  &[data-orientation="horizontal"] {
    flex-direction: column;
    height: 10px;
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
