<template>
  <header class="song-header">
    <div class="start">
      <div class="sidebar-toggle">
        <SongIconButton
          :icon="isSidebarOpen ? 'menu_open' : 'menu'"
          label="サイドバー"
          @click="toggleSidebar"
        />
      </div>
      <SingerRow :trackId="selectedTrackId" />
    </div>
    <div class="center">
      <PlayheadPositionDisplay class="playhead-position" />
      <div class="transport">
        <SongIconButton icon="skip_previous" label="先頭へ" @click="goToZero" />
        <PlaybackButton
          :playing="nowPlaying"
          @click="nowPlaying ? stop() : play()"
        />
        <SongIconButton
          icon="repeat"
          label="ループ"
          variant="primary"
          :pressed="isLoopEnabled"
          @click="toggleLoop"
        />
      </div>
      <div class="song-settings">
        <div class="tempo">
          <SongPopover v-model:open="tempoPopoverOpen">
            <SongTooltip label="テンポ">
              <button
                type="button"
                class="tempo-button"
                :aria-label="`テンポ ${currentBpm}`"
              >
                <SongIcon name="music_note" filled />
                <span class="tempo-value">{{ currentBpm }}</span>
              </button>
            </SongTooltip>
            <template #content>
              <div
                ref="tempoContent"
                class="tempo-popover-content"
                @focusin="onTempoFocusin"
              >
                <SongNumberInput
                  :modelValue="currentBpm"
                  label="テンポ"
                  :min="MIN_BPM"
                  @update:modelValue="setBpm"
                  @keydown.enter="tempoPopoverOpen = false"
                  @keydown.esc="onTempoEscape"
                />
              </div>
            </template>
          </SongPopover>
        </div>
        <div class="time-signature">
          <SongSelect
            class="time-signature-select"
            :modelValue="currentTimeSignature.beats"
            aria-label="拍子の分子"
            @update:modelValue="setBeats"
          >
            <SongSelectItem
              v-for="beats in beatsOptions"
              :key="beats"
              :label="String(beats)"
              :value="beats"
            />
          </SongSelect>
          <span class="time-signature-separator">/</span>
          <SongSelect
            class="time-signature-select"
            :modelValue="currentTimeSignature.beatType"
            aria-label="拍子の分母"
            @update:modelValue="setBeatType"
          >
            <SongSelectItem
              v-for="beatType in BEAT_TYPES"
              :key="beatType"
              :label="String(beatType)"
              :value="beatType"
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
          @click="undo"
        />
        <SongIconButton
          icon="redo"
          label="やり直す"
          :disabled="!canRedo"
          @click="redo"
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
import PlayheadPositionDisplay from "../PlayheadPositionDisplay.vue";
import SingerRow from "../TrackCard/SingerRow.vue";
import PlaybackButton from "./PlaybackButton.vue";
import { useStore } from "@/store";
import SongIcon from "@/components/SongBase/SongIcon.vue";
import SongIconButton from "@/components/SongBase/SongIconButton.vue";
import SongNumberInput from "@/components/SongBase/SongNumberInput.vue";
import SongPopover from "@/components/SongBase/SongPopover.vue";
import SongSelect from "@/components/SongBase/SongSelect.vue";
import SongSelectItem from "@/components/SongBase/SongSelectItem.vue";
import SongSlider from "@/components/SongBase/SongSlider.vue";
import SongTooltip from "@/components/SongBase/SongTooltip.vue";

import {
  BEAT_TYPES,
  MIN_BPM,
  getMeasureDuration,
  getNoteDuration,
  getTimeSignaturePositions,
  isValidBeats,
  isValidBeatType,
  isValidBpm,
} from "@/song/music";
import { SEQUENCER_KEYS_WIDTH } from "@/song/viewHelper";
import { useHotkeyManager } from "@/plugins/hotkeyPlugin";
import { UnreachableError } from "@/type/utility";

const store = useStore();

const uiLocked = computed(() => store.getters.UI_LOCKED);
const editor = "song";
const canUndo = computed(() => store.getters.CAN_UNDO(editor));
const canRedo = computed(() => store.getters.CAN_REDO(editor));

const { registerHotkeyWithCleanup } = useHotkeyManager();
registerHotkeyWithCleanup({
  editor,
  name: "元に戻す",
  callback: () => {
    if (!uiLocked.value && canUndo.value) {
      undo();
    }
  },
});
registerHotkeyWithCleanup({
  editor,
  name: "やり直す",
  callback: () => {
    if (!uiLocked.value && canRedo.value) {
      redo();
    }
  },
});

registerHotkeyWithCleanup({
  editor,
  name: "再生/停止",
  callback: () => {
    if (nowPlaying.value) {
      stop();
    } else {
      play();
    }
  },
});

const undo = () => {
  void store.actions.UNDO({ editor });
};
const redo = () => {
  void store.actions.REDO({ editor });
};

const isSidebarOpen = computed(() => store.state.isSongSidebarOpen);
const toggleSidebar = () => {
  void store.actions.SET_SONG_SIDEBAR_OPEN({
    isSongSidebarOpen: !isSidebarOpen.value,
  });
};

const tempos = computed(() => store.state.tempos);
const timeSignatures = computed(() => store.state.timeSignatures);
const selectedTrackId = computed(() => store.getters.SELECTED_TRACK_ID);
const tpqn = computed(() => store.state.tpqn);
const playheadTicks = computed(() => store.getters.PLAYHEAD_POSITION);

const tsPositions = computed(() => {
  return getTimeSignaturePositions(timeSignatures.value, tpqn.value);
});

const snapTicks = computed(() => {
  return getNoteDuration(store.state.sequencerSnapType, tpqn.value);
});

const beatsOptions = Array.from({ length: 32 }, (_, i) => i + 1);

const currentTimeSignature = computed(() => {
  const maybeTimeSignature = timeSignatures.value.findLast(
    (_timeSignature, i) => tsPositions.value[i] <= playheadTicks.value,
  );
  if (!maybeTimeSignature) {
    throw new UnreachableError("assert: at least one time signature exists");
  }
  return maybeTimeSignature;
});

const setBeats = (beats: number | undefined) => {
  if (beats == undefined || !isValidBeats(beats)) {
    return;
  }

  void store.actions.COMMAND_SET_TIME_SIGNATURE({
    timeSignature: {
      measureNumber: currentTimeSignature.value.measureNumber,
      beats,
      beatType: currentTimeSignature.value.beatType,
    },
  });
};

const setBeatType = (beatType: number | undefined) => {
  if (beatType == undefined || !isValidBeatType(beatType)) {
    return;
  }
  void store.actions.COMMAND_SET_TIME_SIGNATURE({
    timeSignature: {
      measureNumber: currentTimeSignature.value.measureNumber,
      beats: currentTimeSignature.value.beats,
      beatType,
    },
  });
};

const setBpm = (bpm: number) => {
  if (!isValidBpm(bpm)) {
    return;
  }
  const position = tempos.value.findLast(
    (tempo) => tempo.position <= playheadTicks.value,
  )?.position;
  if (position == undefined) {
    throw new UnreachableError("assert: at least one tempo exists");
  }
  void store.actions.COMMAND_SET_TEMPO({
    tempo: {
      position,
      bpm,
    },
  });
};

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

// Escでは確定せずに閉じたいので、入力中の値を元に戻してから閉じる
const onTempoEscape = (event: KeyboardEvent) => {
  if (event.target instanceof HTMLInputElement) {
    event.target.value = String(currentBpm.value);
  }
};

const currentBpm = computed(() => {
  const currentTempo = tempos.value.findLast(
    (tempo) => tempo.position <= playheadTicks.value,
  );
  if (!currentTempo) {
    throw new UnreachableError("assert: at least one tempo exists");
  }
  return currentTempo.bpm;
});

const nowPlaying = computed(() => store.state.nowPlaying);

const play = () => {
  void store.actions.SING_PLAY_AUDIO();
};

const stop = () => {
  void store.actions.SING_STOP_AUDIO();
};

const goToZero = () => {
  void store.actions.SET_PLAYHEAD_POSITION({ position: 0 });
};

const isLoopEnabled = computed(() => store.state.isLoopEnabled);

const toggleLoop = async () => {
  // ループを有効にする場合
  if (!isLoopEnabled.value) {
    // ループ範囲が未設定の場合のみ、現在のplayheadが含まれる1小節をループ範囲とする
    if (store.state.loopStartTick === 0 && store.state.loopEndTick === 0) {
      // NOTE: LoopLaneのaddOneMeasureLoopと基本的なロジックは同じなものの、
      // 開始位置の指定方法が異なるため共通化はしていない。
      // ヘッダー内はplayhead位置を基準に設定
      // LoopLaneはユーザーのクリック位置を基準に設定
      // 共通化の意味ではむしろ特定の位置の拍子記号を取得する関数を作った方がいいかもです

      // 現在のplayhead位置のTimeSignature位置index
      const playheadTsIndex = tsPositions.value.findIndex(
        (pos) => pos > playheadTicks.value,
      );
      // 現在の拍子index
      const currentTsIndex =
        playheadTsIndex === -1
          ? tsPositions.value.length - 1
          : playheadTsIndex - 1;
      // 現在のplayheadがある拍子
      const currentTs = timeSignatures.value[currentTsIndex];

      if (!currentTs) {
        throw new Error("Could not find current time signature");
      }

      // 現在のplayheadがある小節の長さ
      const oneMeasureTicks = getMeasureDuration(
        currentTs.beats,
        currentTs.beatType,
        tpqn.value,
      );

      // 現在のplayheadがある位置をスナップ位置に調整
      const currentMeasureStartTick =
        Math.round(playheadTicks.value / snapTicks.value) * snapTicks.value;

      // 現在のplayheadがある小節の終了位置
      const currentMeasureEndTick = currentMeasureStartTick + oneMeasureTicks;

      // 小節の頭から1小節分のループ範囲を設定
      void store.actions.SET_LOOP_RANGE({
        loopStartTick: currentMeasureStartTick,
        loopEndTick: currentMeasureEndTick,
      });
    }
    // ループ範囲が設定済みの場合は何もしない (SET_LOOP_ENABLED のみ実行される)
  }

  // ループをトグルする
  void store.actions.SET_LOOP_ENABLED({
    isLoopEnabled: !isLoopEnabled.value,
  });
};

const volume = computed({
  get() {
    // 0.56 * 100 が 56.00000000000001 になるような誤差を表示に出さないよう、整数に丸める
    return Math.round(store.state.volume * 100);
  },
  set(value: number) {
    void store.actions.SET_VOLUME({ volume: value / 100 });
  },
});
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

.tempo-value {
  @include song-mixin.text-box-trim;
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
  @include song-mixin.text-box-trim;
}

.end {
  justify-content: flex-end;
  gap: song-vars.$space-2;
  min-width: 0;
  padding-right: song-vars.$space-12;
  overflow: hidden;
}

.history {
  display: flex;
  gap: song-vars.$space-2;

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
@container song-header (max-width: 840px) {
  .master-volume {
    display: none;
  }
}

@container song-header (max-width: 620px) {
  .playhead-position,
  .song-settings {
    display: none;
  }
}
</style>
