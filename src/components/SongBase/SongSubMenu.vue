<template>
  <DropdownMenuSub v-model:open="open">
    <DropdownMenuSubTrigger
      class="song-sub-menu-trigger"
      :class="{ selected }"
      :disabled
    >
      <slot name="icon" />
      <span class="label">{{ label }}</span>
      <SongIcon class="chevron" name="chevron_right" size="small" />
    </DropdownMenuSubTrigger>
    <DropdownMenuPortal>
      <DropdownMenuSubContent
        class="song-sub-menu"
        :sideOffset="4"
        :alignOffset="-5"
        avoidCollisions
        :collisionPadding="8"
      >
        <SongScrollArea>
          <div class="items">
            <slot />
          </div>
        </SongScrollArea>
      </DropdownMenuSubContent>
    </DropdownMenuPortal>
  </DropdownMenuSub>
</template>

<script setup lang="ts">
import { inject, watch } from "vue";
import {
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "reka-ui";
import SongIcon from "./SongIcon.vue";
import SongScrollArea from "./SongScrollArea.vue";
import { songMenuScrollCountKey } from "./songMenuScroll";

defineProps<{
  label: string;
  disabled?: boolean;
  selected?: boolean;
}>();

const open = defineModel<boolean>("open", { default: false });

const menuScrollCount = inject(songMenuScrollCountKey, undefined);
if (menuScrollCount != undefined) {
  watch(menuScrollCount, () => {
    open.value = false;
  });
}
</script>

<style scoped lang="scss">
@use "@/styles/v2/variables" as vars;
@use "@/styles/v2/song-mixin" as song-mixin;

.song-sub-menu-trigger {
  @include song-mixin.menu-item;

  // 入れ子のメニューへカーソルを移しても、どの項目から開いたかが分かるようにする
  &[data-state="open"] {
    background-image: linear-gradient(
      var(--scheme-color-song-control-hovered),
      var(--scheme-color-song-control-hovered)
    );
  }
}

.chevron {
  margin-left: auto;
  color: var(--scheme-color-song-on-surface-sub);
}

:deep(.song-sub-menu) {
  @include song-mixin.menu-surface;
  z-index: vars.$z-index-dropdown;
  max-height: var(--reka-dropdown-menu-content-available-height);
}
</style>
