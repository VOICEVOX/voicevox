<template>
  <div class="tempo">
    <SongPopover :open="popoverOpen" @update:open="setOpen">
      <SongTooltip label="テンポ" :disabled="popoverOpen">
        <button
          type="button"
          class="tempo-button"
          :aria-label="`テンポ ${bpm}`"
        >
          <SongIcon name="music_note" filled />
          {{ bpm }}
        </button>
      </SongTooltip>
      <template #content>
        <div
          ref="content"
          class="tempo-popover-content"
          @keydown.enter="onEnter"
          @keydown.esc="onEscape"
        >
          <SongNumberInput v-model="bpm" label="テンポ" :min="MIN_BPM" />
        </div>
      </template>
    </SongPopover>
  </div>
</template>

<script setup lang="ts">
import { ref, useTemplateRef } from "vue";
import SongIcon from "@/components/SongBase/SongIcon.vue";
import SongNumberInput from "@/components/SongBase/SongNumberInput.vue";
import SongPopover from "@/components/SongBase/SongPopover.vue";
import SongTooltip from "@/components/SongBase/SongTooltip.vue";
import { MIN_BPM } from "@/song/music";

const bpm = defineModel<number>({ required: true });

const content = useTemplateRef<HTMLElement>("content");
const popoverOpen = ref(false);

const setOpen = (open = false) => {
  // 入力欄が消える前にフォーカスを外し、変更を確定する
  if (!open) {
    content.value?.querySelector("input")?.blur();
  }
  popoverOpen.value = open;
};

// 増減ボタンでのEnterはボタンを押す操作なので、入力欄でのEnterだけで閉じる
const onEnter = (event: KeyboardEvent) => {
  if (!(event.target instanceof HTMLInputElement) || event.isComposing) {
    return;
  }
  // 閉じるとフォーカスがテンポのボタンに戻り、このEnterがボタンを押して開き直してしまうので止める
  event.preventDefault();
  setOpen(false);
};

// Escでは確定せずに閉じたいので、入力中の値を元に戻してから閉じる
const onEscape = (event: KeyboardEvent) => {
  if (event.target instanceof HTMLInputElement) {
    event.target.value = String(bpm.value);
  }
};
</script>

<style scoped lang="scss">
@use "@/styles/v2/song-variables" as song-vars;
@use "@/styles/v2/song-mixin" as song-mixin;

.tempo-button {
  display: flex;
  align-items: center;
  gap: song-vars.$space-2;
  height: song-vars.$size-control;
  padding: 0 song-vars.$space-6;
  border: none;
  border-radius: song-vars.$radius-6;
  background-color: transparent;
  cursor: pointer;
  @include song-mixin.value-text;
  @include song-mixin.state-layer;
  @include song-mixin.focus-ring;

  .song-icon {
    color: var(--scheme-color-song-on-surface-sub);
  }
}

.tempo-popover-content {
  width: 120px;
}
</style>
