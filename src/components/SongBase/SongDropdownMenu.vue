<template>
  <DropdownMenuRoot v-model:open="open">
    <DropdownMenuTrigger v-bind="$attrs" asChild>
      <slot name="trigger" />
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent
        class="song-menu"
        side="bottom"
        align="start"
        :sideOffset="4"
        avoidCollisions
        :collisionPadding="8"
      >
        <SongScrollArea
          size="small"
          verticalOnly
          @scroll.capture="scrollCount++"
        >
          <div class="items">
            <slot />
          </div>
        </SongScrollArea>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>

<script setup lang="ts">
import { provide, readonly, ref } from "vue";
import {
  DropdownMenuContent,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from "reka-ui";
import SongScrollArea from "./SongScrollArea.vue";
import { songMenuScrollCountKey } from "./songMenuScroll";

defineOptions({
  inheritAttrs: false,
});

const open = defineModel<boolean>("open", { default: false });

// Portalに描画されたサブメニューだけが親項目から離れて残らないよう、スクロール時に閉じる
// NOTE: 親メニューがスクロールされたことだけ分かればよいため、位置は保持せずカウンターで通知する
const scrollCount = ref(0);
provide(songMenuScrollCountKey, readonly(scrollCount));
</script>

<style scoped lang="scss">
@use "@/styles/v2/variables" as vars;
@use "@/styles/v2/song-mixin" as song-mixin;

:deep(.song-menu) {
  @include song-mixin.menu-surface;
  z-index: vars.$z-index-dropdown;
  min-width: 200px;
  max-height: var(--reka-dropdown-menu-content-available-height);
}
</style>
