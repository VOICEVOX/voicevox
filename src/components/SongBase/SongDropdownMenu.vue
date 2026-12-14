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
        <SongScrollArea @scroll.capture="scrollCount++">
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

// スロットに入れたボタンなどに、親から渡したclassやイベントを付与するための設定
// ルートのDropdownMenuRootは要素を描画しないので、自動で付けるのを止め、DropdownMenuTriggerからasChildでスロットの要素に付ける
defineOptions({
  inheritAttrs: false,
});

const open = defineModel<boolean>("open", { default: false });

// 入れ子のメニューは開いた項目の横に出るので、スクロールでその項目が隠れると、入れ子だけが離れて残ってしまう
// そこでスクロールされたら入れ子のメニューを閉じられるよう、スクロールを伝える
const scrollCount = ref(0);
provide(songMenuScrollCountKey, readonly(scrollCount));
</script>

<style scoped lang="scss">
@use "@/styles/v2/variables" as vars;
@use "@/styles/v2/song-mixin" as song-mixin;

:deep(.song-menu) {
  @include song-mixin.menu-surface;
  z-index: vars.$z-index-dropdown;
  max-height: var(--reka-dropdown-menu-content-available-height);
}
</style>
