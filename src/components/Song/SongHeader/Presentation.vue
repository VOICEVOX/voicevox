<template>
  <header class="song-header">
    <div class="start">
      <div class="sidebar-toggle">
        <SongIconButton
          :icon="sidebarOpen ? 'menu_open' : 'menu'"
          label="サイドバー"
          @click="sidebarOpen = !sidebarOpen"
        />
      </div>
      <slot name="singer" />
    </div>
    <div class="center">
      <div class="playhead-position">
        <slot name="playheadPosition" />
      </div>
      <div class="transport">
        <SongIconButton
          icon="skip_previous"
          label="先頭へ"
          @click="emit('goToZero')"
        />
        <PlaybackButton
          :playing
          @click="playing ? emit('stop') : emit('play')"
        />
        <SongIconButton
          icon="repeat"
          label="ループ"
          variant="primary"
          :pressed="loopEnabled"
          @click="emit('toggleLoop')"
        />
      </div>
      <div class="song-settings">
        <div class="tempo">
          <SongPopover v-model:open="tempoPopoverOpen">
            <SongTooltip label="テンポ" :disabled="tempoPopoverOpen">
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
                ref="tempoContent"
                class="tempo-popover-content"
                @focusin="onTempoFocusin"
              >
                <SongNumberInput
                  v-model="bpm"
                  label="テンポ"
                  :min="MIN_BPM"
                  @keydown.enter="onTempoEnter"
                  @keydown.esc="onTempoEscape"
                />
              </div>
            </template>
          </SongPopover>
        </div>
        <div class="time-signature">
          <SongSelect
            v-model="beats"
            class="time-signature-select"
            aria-label="拍子の分子"
          >
            <SongSelectItem
              v-for="option in beatsOptions"
              :key="option"
              :label="String(option)"
              :value="option"
            />
          </SongSelect>
          <span class="time-signature-separator">/</span>
          <SongSelect
            v-model="beatType"
            class="time-signature-select"
            aria-label="拍子の分母"
          >
            <SongSelectItem
              v-for="option in BEAT_TYPES"
              :key="option"
              :label="String(option)"
              :value="option"
            />
          </SongSelect>
        </div>
      </div>
    </div>
    <div class="end">
      <div class="history">
        <SongIconButton
          icon="undo"
          label="元に戻す"
          :disabled="!canUndo"
          @click="emit('undo')"
        />
        <SongIconButton
          icon="redo"
          label="やり直す"
          :disabled="!canRedo"
          @click="emit('redo')"
        />
      </div>
      <div class="master-volume">
        <SongIcon name="volume_up" filled />
        <SongSlider v-model="volume" label="全体の音量" />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, ref, useTemplateRef } from "vue";
import PlaybackButton from "./PlaybackButton.vue";
import SongIcon from "@/components/SongBase/SongIcon.vue";
import SongIconButton from "@/components/SongBase/SongIconButton.vue";
import SongNumberInput from "@/components/SongBase/SongNumberInput.vue";
import SongPopover from "@/components/SongBase/SongPopover.vue";
import SongSelect from "@/components/SongBase/SongSelect.vue";
import SongSelectItem from "@/components/SongBase/SongSelectItem.vue";
import SongSlider from "@/components/SongBase/SongSlider.vue";
import SongTooltip from "@/components/SongBase/SongTooltip.vue";
import { BEAT_TYPES, MIN_BPM } from "@/song/music";
import { SEQUENCER_KEYS_WIDTH } from "@/song/viewHelper";

defineOptions({
  name: "SongHeaderPresentation",
});

defineProps<{
  playing: boolean;
  loopEnabled: boolean;
  canUndo: boolean;
  canRedo: boolean;
}>();

const sidebarOpen = defineModel<boolean>("sidebarOpen", { required: true });
const bpm = defineModel<number>("bpm", { required: true });
const beats = defineModel<number>("beats", { required: true });
const beatType = defineModel<number>("beatType", { required: true });
const volume = defineModel<number>("volume", { required: true });

const emit = defineEmits<{
  goToZero: [];
  play: [];
  stop: [];
  toggleLoop: [];
  undo: [];
  redo: [];
}>();

defineSlots<{
  singer(): unknown;
  playheadPosition(): unknown;
}>();

const beatsOptions = Array.from({ length: 32 }, (_, i) => i + 1);

const tempoContent = useTemplateRef<HTMLElement>("tempoContent");
const isEditingTempo = ref(false);

// 閉じると入力欄ごと消えてchangeが起きないので、閉じる前にフォーカスを外して確定させる
const tempoPopoverOpen = computed({
  get: () => isEditingTempo.value,
  set: (open: boolean) => {
    if (!open) {
      const active = document.activeElement;
      if (
        active instanceof HTMLInputElement &&
        tempoContent.value?.contains(active)
      ) {
        active.blur();
      }
    }
    isEditingTempo.value = open;
  },
});

const onTempoFocusin = (event: FocusEvent) => {
  if (event.target instanceof HTMLInputElement) {
    event.target.select();
  }
};

// 増減ボタンでのEnterはボタンを押す操作なので、入力欄でのEnterだけで閉じる
const onTempoEnter = (event: KeyboardEvent) => {
  if (!(event.target instanceof HTMLInputElement) || event.isComposing) {
    return;
  }
  // 閉じるとフォーカスがテンポのボタンに戻り、このEnterがボタンを押して開き直してしまうので止める
  event.preventDefault();
  tempoPopoverOpen.value = false;
};

// Escでは確定せずに閉じたいので、入力中の値を元に戻してから閉じる
const onTempoEscape = (event: KeyboardEvent) => {
  if (event.target instanceof HTMLInputElement) {
    event.target.value = String(bpm.value);
  }
};
</script>

<style scoped lang="scss">
@use "@/styles/v2/song-variables" as song-vars;
@use "@/styles/v2/song-mixin" as song-mixin;

.song-header {
  $border-width: 1px;

  container: song-header / inline-size;
  display: grid;
  // 左右列の幅によらず、中央列がヘッダー全体の中央になるようにする
  // 溢れた場合は、左列と中央列をなるべく残したまま、右列から見切れていく
  grid-template-columns: minmax(max-content, 1fr) auto minmax(0, 1fr);
  align-items: center;
  column-gap: song-vars.$space-16;
  flex-shrink: 0;
  height: calc(64px + #{$border-width});
  border-bottom: $border-width solid var(--scheme-color-song-divider);
  background-color: var(--scheme-color-surface-container-highest);
  color: var(--scheme-color-on-surface);
  overflow: hidden;
}

.start,
.end,
.transport,
.song-settings,
.time-signature,
.master-volume {
  display: flex;
  align-items: center;
}

.sidebar-toggle {
  display: flex;
  justify-content: center;
  width: v-bind("`${SEQUENCER_KEYS_WIDTH}px`");
}

.center {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  column-gap: song-vars.$space-16;
}

.playhead-position {
  justify-self: end;
}

.transport {
  // 両隣を隠したときに、自動配置で左の列へ詰められないようにする
  grid-column: 2;
  gap: song-vars.$space-8;
}

.song-settings {
  justify-self: start;
  gap: song-vars.$space-2;
  // テンポのボタンの余白の分だけ左に寄せ、時刻側と見た目の間隔を揃える
  margin-left: calc(-1 * #{song-vars.$space-6});
}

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

.time-signature :deep(.time-signature-select) {
  height: song-vars.$size-control;
  padding: 0 song-vars.$space-4;
  border-radius: song-vars.$radius-6;

  .value {
    @include song-mixin.value-text;
  }

  .song-icon {
    display: none;
  }
}

.time-signature-separator {
  color: var(--scheme-color-song-on-surface-sub);
}

.end {
  gap: song-vars.$space-2;
  min-width: 0;
  padding-right: song-vars.$space-12;
  overflow: hidden;
}

.history {
  display: flex;
  gap: song-vars.$space-2;
  // 右寄せをjustify-contentではなくautoのmarginで行い、溢れたときに右端の音量から切れるようにする
  margin-left: auto;

  // 矢印の重さが下側の線に寄っていて、中央に置くと下にずれて見えるので、少し上に寄せる
  :deep(.song-icon) {
    transform: translateY(-1px);
  }
}

.master-volume {
  gap: song-vars.$space-8;
  margin-left: song-vars.$space-8;
  color: var(--scheme-color-song-on-surface-sub);

  .song-slider {
    width: 72px;
  }
}

// 幅が足りないときは、優先度の低いものから隠す
// 境目は各列の実際の幅から求め、時刻や拍子の桁が増えても収まるよう少し余裕をもたせている
@container song-header (max-width: 940px) {
  .master-volume {
    display: none;
  }
}

@container song-header (max-width: 820px) {
  .playhead-position,
  .song-settings {
    display: none;
  }
}
</style>
