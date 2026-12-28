<template>
  <Presentation
    v-model:editTarget="editTarget"
    v-model:volumeTool="volumeTool"
    v-model:tensionTool="tensionTool"
    v-model:phonemeTimingTool="phonemeTimingTool"
    :isTensionSupported
  />
</template>

<script setup lang="ts">
import { computed, watch } from "vue";
import Presentation from "./Presentation.vue";
import { useStore } from "@/store";

defineOptions({
  name: "ParameterPanelEditToolBar",
});

const store = useStore();

const editTarget = computed({
  get: () => store.state.parameterPanelEditTarget,
  set: (editTarget) => {
    void store.actions.SET_PARAMETER_PANEL_EDIT_TARGET({ editTarget });
  },
});

const volumeTool = computed({
  get: () => store.state.sequencerVolumeTool,
  set: (sequencerVolumeTool) => {
    void store.actions.SET_SEQUENCER_VOLUME_TOOL({ sequencerVolumeTool });
  },
});

const tensionTool = computed({
  get: () => store.state.sequencerTensionTool,
  set: (sequencerTensionTool) => {
    void store.actions.SET_SEQUENCER_TENSION_TOOL({ sequencerTensionTool });
  },
});

const phonemeTimingTool = computed({
  get: () => store.state.sequencerPhonemeTimingTool,
  set: (sequencerPhonemeTimingTool) => {
    void store.actions.SET_SEQUENCER_PHONEME_TIMING_TOOL({
      sequencerPhonemeTimingTool,
    });
  },
});

// 選択中のトラックのシンガーのエンジンが、テンションに対応しているか。
// シンガーが未設定のトラックは、対応しているものとして扱う
const isTensionSupported = computed(() => {
  const singer = store.getters.SELECTED_TRACK.singer;
  if (singer == undefined) {
    return true;
  }
  return (
    store.state.engineManifests[singer.engineId]?.supportedFeatures
      .adjustSongFrameTension === true
  );
});

// テンションに対応していないのに編集対象がテンションになっている場合は、先頭の音素タイミングに切り替える
watch(
  isTensionSupported,
  (isSupported) => {
    if (!isSupported && editTarget.value === "TENSION") {
      editTarget.value = "PHONEME_TIMING";
    }
  },
  { immediate: true },
);
</script>
