<template>
  <Presentation
    v-model:sidebarOpen="sidebarOpen"
    v-model:bpm="bpm"
    v-model:beats="beats"
    v-model:beatType="beatType"
    v-model:volume="volume"
    :playing
    :loopEnabled
    :canUndo
    :canRedo
    @goToZero="goToZero"
    @play="play"
    @stop="stop"
    @toggleLoop="toggleLoop"
    @undo="undo"
    @redo="redo"
  >
    <template #singer>
      <SingerRow :trackId="selectedTrackId" />
    </template>
    <template #playheadPosition>
      <PlayheadPositionDisplay />
    </template>
  </Presentation>
</template>

<script setup lang="ts">
import { computed } from "vue";
import PlayheadPositionDisplay from "../PlayheadPositionDisplay.vue";
import SingerRow from "../TrackCard/SingerRow.vue";
import Presentation from "./Presentation.vue";
import { useStore } from "@/store";
import {
  getMeasureDuration,
  getNoteDuration,
  getTimeSignaturePositions,
  isValidBeats,
  isValidBeatType,
  isValidBpm,
} from "@/song/music";
import { useHotkeyManager } from "@/plugins/hotkeyPlugin";
import { UnreachableError } from "@/type/utility";

defineOptions({
  name: "SongHeader",
});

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
    if (playing.value) {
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

const sidebarOpen = computed({
  get: () => store.state.isSongSidebarOpen,
  set: (isSongSidebarOpen) => {
    void store.actions.SET_SONG_SIDEBAR_OPEN({ isSongSidebarOpen });
  },
});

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

const beats = computed({
  get: () => currentTimeSignature.value.beats,
  set: (beats) => {
    if (!isValidBeats(beats)) {
      return;
    }
    void store.actions.COMMAND_SET_TIME_SIGNATURE({
      timeSignature: {
        measureNumber: currentTimeSignature.value.measureNumber,
        beats,
        beatType: currentTimeSignature.value.beatType,
      },
    });
  },
});

const beatType = computed({
  get: () => currentTimeSignature.value.beatType,
  set: (beatType) => {
    if (!isValidBeatType(beatType)) {
      return;
    }
    void store.actions.COMMAND_SET_TIME_SIGNATURE({
      timeSignature: {
        measureNumber: currentTimeSignature.value.measureNumber,
        beats: currentTimeSignature.value.beats,
        beatType,
      },
    });
  },
});

const currentTempo = computed(() => {
  const maybeTempo = tempos.value.findLast(
    (tempo) => tempo.position <= playheadTicks.value,
  );
  if (!maybeTempo) {
    throw new UnreachableError("assert: at least one tempo exists");
  }
  return maybeTempo;
});

const bpm = computed({
  get: () => currentTempo.value.bpm,
  set: (bpm) => {
    if (!isValidBpm(bpm)) {
      return;
    }
    void store.actions.COMMAND_SET_TEMPO({
      tempo: {
        position: currentTempo.value.position,
        bpm,
      },
    });
  },
});

const playing = computed(() => store.state.nowPlaying);

const play = () => {
  void store.actions.SING_PLAY_AUDIO();
};

const stop = () => {
  void store.actions.SING_STOP_AUDIO();
};

const goToZero = () => {
  void store.actions.SET_PLAYHEAD_POSITION({ position: 0 });
};

const loopEnabled = computed(() => store.state.isLoopEnabled);

const toggleLoop = () => {
  // ループを有効にする場合
  if (!loopEnabled.value) {
    // ループ範囲が未設定の場合のみ、現在のplayheadが含まれる1小節をループ範囲とする
    if (store.state.loopStartTick === 0 && store.state.loopEndTick === 0) {
      // NOTE: LoopLaneのaddOneMeasureLoopと基本的なロジックは同じなものの、
      // 開始位置の指定方法が異なるため共通化はしていない。
      // ヘッダー内はplayhead位置を基準に設定
      // LoopLaneはユーザーのクリック位置を基準に設定
      // 共通化の意味ではむしろ特定の位置の拍子記号を取得する関数を作った方がいいかもです

      const currentTs = currentTimeSignature.value;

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
    isLoopEnabled: !loopEnabled.value,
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
