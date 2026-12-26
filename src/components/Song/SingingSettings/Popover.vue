<template>
  <SongPopover :open="popoverOpen" @update:open="setOpen">
    <slot />
    <template #content>
      <div ref="content" class="settings">
        <span class="field-label">歌い方</span>
        <SongSelect
          :modelValue="singingTeacherStyleId"
          aria-label="歌い方"
          :disabled="uiLocked || singingTeacherOptions.length === 0"
          @update:modelValue="setSingingTeacher"
        >
          <template #value>
            <span
              v-if="selectedSingingTeacherOption != undefined"
              class="teacher-option"
            >
              <SongAvatar
                size="20px"
                :src="selectedSingingTeacherOption.iconPath"
              />
              <span class="teacher-label">{{
                selectedSingingTeacherOption.label
              }}</span>
            </span>
            <template v-else>未設定</template>
          </template>
          <SongSelectItem
            v-for="option in singingTeacherOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          >
            <span class="teacher-option">
              <SongAvatar size="20px" :src="option.iconPath" />
              {{ option.label }}
            </span>
          </SongSelectItem>
        </SongSelect>
        <span class="field-label">声量</span>
        <SongNumberInput
          :modelValue="track.volumeRangeAdjustment"
          label="声量"
          :min="MIN_VOLUME_RANGE_ADJUSTMENT"
          :max="MAX_VOLUME_RANGE_ADJUSTMENT"
          :disabled="uiLocked"
          @update:modelValue="setVolumeRangeAdjustment"
        />
        <span class="field-label">音域</span>
        <SongNumberInput
          :modelValue="track.keyRangeAdjustment"
          label="音域"
          :min="MIN_KEY_RANGE_ADJUSTMENT"
          :max="MAX_KEY_RANGE_ADJUSTMENT"
          :disabled="uiLocked"
          @update:modelValue="setKeyRangeAdjustment"
        />
      </div>
    </template>
  </SongPopover>
</template>

<script setup lang="ts">
import { computed, ref, useTemplateRef } from "vue";
import SongAvatar from "@/components/SongBase/SongAvatar.vue";
import SongNumberInput from "@/components/SongBase/SongNumberInput.vue";
import SongPopover from "@/components/SongBase/SongPopover.vue";
import SongSelect from "@/components/SongBase/SongSelect.vue";
import SongSelectItem from "@/components/SongBase/SongSelectItem.vue";
import { getOrThrow } from "@/helpers/mapHelper";
import {
  isValidKeyRangeAdjustment,
  isValidVolumeRangeAdjustment,
  MAX_KEY_RANGE_ADJUSTMENT,
  MAX_VOLUME_RANGE_ADJUSTMENT,
  MIN_KEY_RANGE_ADJUSTMENT,
  MIN_VOLUME_RANGE_ADJUSTMENT,
} from "@/song/domain";
import { useStore } from "@/store";
import {
  DEFAULT_STYLE_NAME,
  filterCharacterInfosByStyle,
  isSingingTeacherStyle,
} from "@/store/utility";
import type { StyleId, TrackId } from "@/type/preload";

defineOptions({
  name: "SingingSettingsPopover",
});

const props = defineProps<{
  trackId: TrackId;
}>();

const store = useStore();
const uiLocked = computed(() => store.getters.UI_LOCKED);
const track = computed(() => getOrThrow(store.state.tracks, props.trackId));

const content = useTemplateRef<HTMLElement>("content");
const popoverOpen = ref(false);

const setOpen = (open = false) => {
  // 入力欄が消える前にフォーカスを外し、変更を確定する
  if (!open) {
    content.value?.querySelector<HTMLInputElement>("input:focus")?.blur();
  }
  popoverOpen.value = open;
};

type SingingTeacherOption = {
  label: string;
  value: StyleId;
  iconPath: string;
};

const singingTeacherOptions = computed<SingingTeacherOption[]>(() => {
  const singer = track.value.singer;
  if (singer == undefined) {
    return [];
  }
  const characterInfos =
    store.getters.USER_ORDERED_CHARACTER_INFOS("all") ?? [];
  const singingTeacherCharacters = filterCharacterInfosByStyle(
    characterInfos,
    (style) =>
      style.engineId === singer.engineId && isSingingTeacherStyle(style),
  );

  return singingTeacherCharacters.flatMap((characterInfo) =>
    characterInfo.metas.styles.map((style) => ({
      label: `${characterInfo.metas.speakerName}・${style.styleName ?? DEFAULT_STYLE_NAME}`,
      value: style.styleId,
      iconPath: style.iconPath,
    })),
  );
});

const singingTeacherStyleId = computed(() => {
  return track.value.singingTeacher?.styleId;
});

const selectedSingingTeacherOption = computed(() =>
  singingTeacherOptions.value.find(
    (option) => option.value === singingTeacherStyleId.value,
  ),
);

const setSingingTeacher = (styleId: StyleId | undefined) => {
  if (styleId == undefined) {
    return;
  }
  void store.actions.COMMAND_SET_SINGING_TEACHER({
    trackId: props.trackId,
    singingTeacher: { styleId },
  });
};

const setKeyRangeAdjustment = (keyRangeAdjustment: number) => {
  if (!isValidKeyRangeAdjustment(keyRangeAdjustment)) {
    return;
  }
  void store.actions.COMMAND_SET_KEY_RANGE_ADJUSTMENT({
    trackId: props.trackId,
    keyRangeAdjustment,
  });
};

const setVolumeRangeAdjustment = (volumeRangeAdjustment: number) => {
  if (!isValidVolumeRangeAdjustment(volumeRangeAdjustment)) {
    return;
  }
  void store.actions.COMMAND_SET_VOLUME_RANGE_ADJUSTMENT({
    trackId: props.trackId,
    volumeRangeAdjustment,
  });
};
</script>

<style scoped lang="scss">
@use "@/styles/v2/song-variables" as song-vars;

.settings {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: song-vars.$space-8 song-vars.$space-12;
  width: 240px;
}

.field-label {
  color: var(--scheme-color-song-on-surface-sub);
  font-size: song-vars.$font-size-caption;
  white-space: nowrap;
}

.teacher-option {
  display: flex;
  align-items: center;
  gap: song-vars.$space-8;
}

.teacher-label {
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
