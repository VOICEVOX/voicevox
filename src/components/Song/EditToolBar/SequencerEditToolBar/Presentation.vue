<template>
  <EditToolBar>
    <template #start>
      <SongToggleGroup v-model="editTarget" class="edit-target" type="single">
        <SongToggleGroupItem label="ノート" value="NOTE" />
        <SongToggleGroupItem label="ピッチ" value="PITCH" />
      </SongToggleGroup>
    </template>
    <template #center>
      <template v-if="editTarget === 'NOTE'">
        <SongIconButton
          icon="arrow_selector_tool"
          :label="noteEditToolLabels.SELECT_FIRST"
          size="small"
          :pressed="noteTool === 'SELECT_FIRST'"
          @click="noteTool = 'SELECT_FIRST'"
        />
        <SongIconButton
          icon="stylus"
          :label="noteEditToolLabels.EDIT_FIRST"
          size="small"
          :pressed="noteTool === 'EDIT_FIRST'"
          @click="noteTool = 'EDIT_FIRST'"
        />
      </template>
      <template v-else-if="editTarget === 'PITCH'">
        <SongIconButton
          icon="stylus"
          :label="drawEraseEditToolLabels.DRAW"
          size="small"
          :pressed="pitchTool === 'DRAW'"
          @click="pitchTool = 'DRAW'"
        />
        <SongIconButton
          icon="ink_eraser"
          :label="drawEraseEditToolLabels.ERASE"
          size="small"
          :pressed="pitchTool === 'ERASE'"
          @click="pitchTool = 'ERASE'"
        />
      </template>
    </template>
    <template #end>
      <div class="snap-type">
        <SongSelect v-model="snapType" size="small" flat label="スナップ">
          <SongSelectItem
            v-for="option in snapTypeOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </SongSelect>
      </div>
    </template>
  </EditToolBar>
</template>

<script setup lang="ts">
import { computed } from "vue";
import EditToolBar from "../EditToolBar.vue";
import SongToggleGroup from "@/components/SongBase/SongToggleGroup.vue";
import SongToggleGroupItem from "@/components/SongBase/SongToggleGroupItem.vue";
import SongIconButton from "@/components/SongBase/SongIconButton.vue";
import SongSelect from "@/components/SongBase/SongSelect.vue";
import SongSelectItem from "@/components/SongBase/SongSelectItem.vue";
import {
  drawEraseEditToolLabels,
  noteEditToolLabels,
} from "@/song/editToolLabels";
import { isTriplet } from "@/song/music";
import { SEQUENCER_KEYS_WIDTH } from "@/song/viewHelper";
import type {
  NoteEditTool,
  PitchEditTool,
  SequencerEditTarget,
} from "@/store/type";

defineOptions({
  name: "SequencerEditToolBarPresentation",
});

const props = defineProps<{
  snapTypes: number[];
}>();

const editTarget = defineModel<SequencerEditTarget>("editTarget", {
  required: true,
});
const noteTool = defineModel<NoteEditTool>("noteTool", { required: true });
const pitchTool = defineModel<PitchEditTool>("pitchTool", { required: true });
const snapType = defineModel<number>("snapType", { required: true });

const snapTypeOptions = computed(() =>
  props.snapTypes
    .toSorted((a, b) => {
      if (isTriplet(a) === isTriplet(b)) {
        return a - b;
      } else {
        return isTriplet(a) ? 1 : -1;
      }
    })
    .map((snapType) => ({
      value: snapType,
      label: isTriplet(snapType)
        ? `1/${(snapType / 3) * 2} T`
        : `1/${snapType}`,
    })),
);
</script>

<style scoped lang="scss">
@use "@/styles/v2/song-variables" as song-vars;

.edit-target {
  margin-left: calc(
    v-bind("`${SEQUENCER_KEYS_WIDTH}px`") + #{song-vars.$space-8}
  );
}

.snap-type {
  margin-right: song-vars.$space-12;
}
</style>
