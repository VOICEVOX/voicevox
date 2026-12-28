<template>
  <Presentation
    :viewportInfo="props.viewportInfo"
    :effectiveFramewise
    :notes
    :previewEraseRanges
    :tempos
    :tpqn
    :editorFrameRate
    :previewMode
    :editableFrameRanges
    :tool
    :isDark
    :uiLocked
    :valueScale
    @pointerEvent="processPointerEvent"
    @update:tool="setTool"
    @panTimeline="(deltaX) => emit('panTimeline', deltaX)"
    @zoomTimeline="(anchorX, deltaY) => emit('zoomTimeline', anchorX, deltaY)"
  >
    <template #grid>
      <SequencerParameterGrid :viewportInfo="props.viewportInfo" />
    </template>
  </Presentation>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, toRaw, watch } from "vue";
import SequencerParameterGrid from "../SequencerParameterGrid.vue";
import type { TensionEditorPointerEvent } from "./useTensionEditorPointerInput";
import Presentation from "./Presentation.vue";
import { useStore } from "@/store";
import type { TensionEditTool } from "@/store/type";
import { useTensionEditorStateMachine } from "@/composables/useTensionEditorStateMachine";
import { getDefaultLyric } from "@/song/domain";
import { buildTensionEffectiveValues } from "@/song/tensionEditDisplay";
import { tensionEditMode } from "@/song/tensionEditMode";
import { deriveTensionEditableFrameRanges } from "@/song/tensionEditRanges";
import {
  getOverlappingVolumeEditableFrameRanges,
  type VolumeEditableFrameRange,
  type VolumeEditFrameRange,
} from "@/song/volumeEditRanges";
import type { ViewportInfo } from "@/song/viewHelper";
import { ExhaustiveError } from "@/type/utility";

defineOptions({
  name: "SequencerTensionEditor",
});

const props = defineProps<{
  viewportInfo: ViewportInfo;
}>();

const emit = defineEmits<{
  "update:needsAutoScroll": [value: boolean];
  panTimeline: [deltaX: number];
  zoomTimeline: [anchorX: number, deltaY: number];
}>();

const store = useStore();
const { valueScale, toStoredValue } = tensionEditMode;

const tool = computed<TensionEditTool>(() => store.state.sequencerTensionTool);
const selectedTrackId = computed(() => store.getters.SELECTED_TRACK_ID);
const selectedTrack = computed(() => store.getters.SELECTED_TRACK);
const notes = computed(() =>
  selectedTrack.value.notes.map((note) => ({
    ...note,
    lyric:
      note.lyric ??
      getDefaultLyric(note.noteNumber, store.state.defaultLyricMode),
  })),
);
const tempos = computed(() => store.state.tempos);
const tpqn = computed(() => store.state.tpqn);
const editorFrameRate = computed(() => store.state.editorFrameRate);
const isDark = computed(() => store.state.currentTheme === "Dark");
const uiLocked = computed(() => store.getters.UI_LOCKED);

const editableFrameRanges = computed<readonly VolumeEditableFrameRange[]>(() =>
  deriveTensionEditableFrameRanges({
    phrases: store.state.phrases.values(),
    phraseQueries: store.state.phraseQueries,
    phonemeTimingEditData: selectedTrack.value.phonemeTimingEditData,
    trackId: selectedTrackId.value,
    frameRate: editorFrameRate.value,
  }),
);

const { previewEdit, stateMachineProcess, previewMode } =
  useTensionEditorStateMachine(store, {
    getEditableFrameRanges: () => editableFrameRanges.value,
    toStoredValue,
  });

const effectiveFramewise = computed(() =>
  buildTensionEffectiveValues({
    // Store側では、tensionEditDataは要素を書き換えず配列ごと差し替えるようになっているので、要素単位の変更を追う必要がない。
    // 要素まで追うと依存がフレーム数に比例して増えるため、toRawで要素を追跡の対象から外す。
    editData: toRaw(selectedTrack.value.tensionEditData),
    previewEdit: previewEdit.value,
    editableRanges: editableFrameRanges.value,
  }),
);

// 描画中にポインタが動くたびに作り直さないように、プレビューは消去中のときだけ読む
const previewEraseRanges = computed<readonly VolumeEditFrameRange[]>(() => {
  const mode = previewMode.value;
  switch (mode) {
    case "IDLE":
    case "DRAW":
      return [];
    case "ERASE": {
      const erasePreview = previewEdit.value;
      if (erasePreview == undefined || erasePreview.type !== "erase") {
        throw new Error("previewEdit is not erase while erasing.");
      }
      return getOverlappingVolumeEditableFrameRanges(
        erasePreview.startFrame,
        erasePreview.frameLength,
        editableFrameRanges.value,
      );
    }
    default:
      throw new ExhaustiveError(mode);
  }
});

watch(previewMode, (mode) => {
  emit("update:needsAutoScroll", mode !== "IDLE");
});

onBeforeUnmount(() => {
  if (previewMode.value !== "IDLE") {
    emit("update:needsAutoScroll", false);
  }
});

const setTool = (value: TensionEditTool) => {
  if (value === tool.value) {
    return;
  }
  void store.actions.SET_SEQUENCER_TENSION_TOOL({
    sequencerTensionTool: value,
  });
};

const processPointerEvent = (event: TensionEditorPointerEvent) => {
  stateMachineProcess({
    type: "pointerEvent",
    targetArea: event.targetArea,
    pointerEvent: event.pointerEvent,
    pointerInfo: event.pointerInfo,
  });
};
</script>
