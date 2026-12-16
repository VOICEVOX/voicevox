<template>
  <header class="song-header">
    <div class="start">
      <div class="sidebar-toggle">
        <SongIconButton
          :icon="isSidebarOpen ? 'menu_open' : 'menu'"
          label="トラック一覧"
          @click="toggleSidebar"
        />
      </div>
      <SingerRow :trackId="selectedTrackId" />
    </div>
    <div class="center">
      <div class="song-settings">
        <TempoInput :modelValue="currentBpm" @update:modelValue="setBpm" />
        <TimeSignatureInput
          :beats="currentTimeSignature.beats"
          :beatType="currentTimeSignature.beatType"
          @update:beats="setBeats"
          @update:beatType="setBeatType"
        />
      </div>
      <div class="transport">
        <SongIconButton icon="skip_previous" label="先頭へ" @click="goToZero" />
        <PlaybackButton :playing="nowPlaying" @click="togglePlayback" />
        <SongIconButton
          icon="repeat"
          label="ループ"
          variant="primary"
          :pressed="isLoopEnabled"
          @click="toggleLoop"
        />
      </div>
      <PlayheadPositionDisplay class="playhead-position-display" />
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
import { computed } from "vue";
import SingerRow from "../TrackCard/SingerRow.vue";
import PlaybackButton from "./PlaybackButton.vue";
import PlayheadPositionDisplay from "./PlayheadPositionDisplay.vue";
import TempoInput from "./TempoInput.vue";
import TimeSignatureInput from "./TimeSignatureInput.vue";
import { useStore } from "@/store";
import SongIcon from "@/components/SongBase/SongIcon.vue";
import SongIconButton from "@/components/SongBase/SongIconButton.vue";
import SongSlider from "@/components/SongBase/SongSlider.vue";

import {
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
  callback: () => togglePlayback(),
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

const togglePlayback = () => {
  if (nowPlaying.value) {
    void store.actions.SING_STOP_AUDIO();
  } else {
    void store.actions.SING_PLAY_AUDIO();
  }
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
      // Toolbar内はplayhead位置を基準に設定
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
    // 浮動小数点の誤差がツールチップに表示されないよう、整数に丸める
    return Math.round(store.state.volume * 100);
  },
  set(value: number) {
    void store.actions.SET_VOLUME({ volume: value / 100 });
  },
});
</script>

<style scoped lang="scss">
@use "@/styles/v2/song-variables" as song-vars;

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

.song-settings {
  justify-self: end;
  gap: song-vars.$space-2;
  // 拍子の右側の余白分だけ右に寄せ、再生操作の左右の間隔を揃える
  margin-right: calc(-1 * #{song-vars.$space-4});
}

.transport {
  gap: song-vars.$space-8;
}

.playhead-position-display {
  justify-self: start;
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
  // 余白があるときだけ右寄せし、幅が足りないときは「元に戻す」より先に音量スライダーが見切れるようにする
  margin-left: auto;

  // 矢印のアイコンは縦中央に置くと下にずれて見えるので、少し上に寄せる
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

// 時刻とテンポ・拍子の幅を揃えるための余白をなくし、右側の操作ボタンの幅を確保する
@container song-header (max-width: 1000px) {
  .center {
    display: flex;
    column-gap: song-vars.$space-8;
  }
}

// さらに幅が狭くなったら、音量、再生位置、テンポと拍子の順に隠す
@container song-header (max-width: 940px) {
  .master-volume {
    display: none;
  }
}

@container song-header (max-width: 820px) {
  .playhead-position-display {
    display: none;
  }
}

@container song-header (max-width: 740px) {
  .song-settings {
    display: none;
  }
}
</style>
