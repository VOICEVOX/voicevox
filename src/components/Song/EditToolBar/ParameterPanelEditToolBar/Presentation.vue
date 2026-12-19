<template>
  <EditToolBar>
    <template #start>
      <SongToggleGroup v-model="editTarget" class="edit-target" type="single">
        <SongToggleGroupItem label="ボリューム" value="VOLUME" />
        <SongToggleGroupItem label="音素タイミング" value="PHONEME_TIMING" />
      </SongToggleGroup>
    </template>
    <template #center>
      <template v-if="editTarget === 'VOLUME'">
        <SongIconButton
          icon="stylus"
          :label="drawEraseEditToolLabels.DRAW"
          size="small"
          :pressed="volumeTool === 'DRAW'"
          @click="volumeTool = 'DRAW'"
        />
        <SongIconButton
          icon="ink_eraser"
          :label="drawEraseEditToolLabels.ERASE"
          size="small"
          :pressed="volumeTool === 'ERASE'"
          @click="volumeTool = 'ERASE'"
        />
      </template>
      <template v-else-if="editTarget === 'PHONEME_TIMING'">
        <SongIconButton
          icon="swap_horiz"
          :label="phonemeTimingEditToolLabels.MOVE"
          size="small"
          :pressed="phonemeTimingTool === 'MOVE'"
          @click="phonemeTimingTool = 'MOVE'"
        />
        <SongIconButton
          icon="ink_eraser"
          :label="phonemeTimingEditToolLabels.ERASE"
          size="small"
          :pressed="phonemeTimingTool === 'ERASE'"
          @click="phonemeTimingTool = 'ERASE'"
        />
      </template>
    </template>
  </EditToolBar>
</template>

<script setup lang="ts">
import EditToolBar from "../EditToolBar.vue";
import SongToggleGroup from "@/components/SongBase/SongToggleGroup.vue";
import SongToggleGroupItem from "@/components/SongBase/SongToggleGroupItem.vue";
import SongIconButton from "@/components/SongBase/SongIconButton.vue";
import {
  drawEraseEditToolLabels,
  phonemeTimingEditToolLabels,
} from "@/song/editToolLabels";
import { SEQUENCER_KEYS_WIDTH } from "@/song/viewHelper";
import type {
  ParameterPanelEditTarget,
  PhonemeTimingEditTool,
  VolumeEditTool,
} from "@/store/type";

defineOptions({
  name: "ParameterPanelEditToolBarPresentation",
});

const editTarget = defineModel<ParameterPanelEditTarget>("editTarget", {
  required: true,
});
const volumeTool = defineModel<VolumeEditTool>("volumeTool", {
  required: true,
});
const phonemeTimingTool = defineModel<PhonemeTimingEditTool>(
  "phonemeTimingTool",
  { required: true },
);
</script>

<style scoped lang="scss">
@use "@/styles/v2/song-variables" as song-vars;

.edit-target {
  margin-left: calc(
    v-bind("`${SEQUENCER_KEYS_WIDTH}px`") + #{song-vars.$space-8}
  );
}
</style>
